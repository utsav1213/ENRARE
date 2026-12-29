import "server-only";
import { totals } from "@/lib/designs";
import { submissionReference, type Submission, type SubmissionSummary } from "@/lib/submissions";
import { allowAttempt, requireAdmin, requireCustomer } from "./auth";
import { db } from "./db";
import { isId, photoUrl } from "./designs";

export type SubmitResult = { reference: string } | { error: string };
type Item = { id: string; code: string; name: string; weight_9k: number; weight_14k: number; weight_18k: number; diamond_ct: number; categories: { name: string } };

/** `input` comes from the browser, so only the ids are used. Weights come from our database. */
export async function submitSelection(input: unknown): Promise<SubmitResult> {
  const customer = await requireCustomer();
  if (!Array.isArray(input) || input.length === 0 || input.length > 500 || !input.every(isId)) {
    return { error: "Please select between 1 and 500 designs." };
  }
  const ids = [...new Set(input.map((id: string) => id.toLowerCase()))];
  if (!(await allowAttempt(`submit:${customer.id}`, 20, 60))) return { error: "Too many submissions. Please try again in an hour." };

  const items: Item[] = [];
  // In groups, because very long requests are refused.
  for (let i = 0; i < ids.length; i += 100) {
    const { data, error } = await db
      .from("designs")
      .select("id, code, name, weight_9k, weight_14k, weight_18k, diamond_ct, categories (name)")
      .in("id", ids.slice(i, i + 100))
      .eq("is_active", true)
      .overrideTypes<Item[], { merge: false }>();
    if (error) throw new Error(`Could not load the selected designs: ${error.message}`);
    items.push(...data);
  }
  if (items.length !== ids.length) return { error: "Some of these designs are no longer available. Please refresh the page and check your selection." };

  const { data, error } = await db
    .from("submissions")
    .insert({
      customer_id: customer.id,
      business_name: customer.businessName,
      mobile: customer.mobile,
      items: items
        .sort((a, b) => a.code.localeCompare(b.code))
        .map(({ categories, ...item }) => ({ ...item, category: categories.name })),
    })
    .select("number")
    .single<{ number: number }>();
  if (error) throw new Error(`Could not save the submission: ${error.message}`);
  return { reference: submissionReference(data.number) };
}

// Admin -----------------------------------------------------------------------

/** `id` is missing on the earliest submissions. */
type SavedItem = Omit<Item, "categories" | "id"> & { id?: string; category: string };
type Row = { number: number; business_name: string; mobile: string; created_at: string; items: SavedItem[] };
const COLUMNS = "number, business_name, mobile, created_at, items";
const PAGE_SIZE = 50;

const about = (row: Row) => ({
  number: row.number,
  reference: submissionReference(row.number),
  businessName: row.business_name,
  mobile: row.mobile,
  date: new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short", hour12: true }).format(new Date(row.created_at)),
});
const weights = (item: SavedItem) => ({ gold: { "9K": item.weight_9k, "14K": item.weight_14k, "18K": item.weight_18k }, diamond: item.diamond_ct });

/** Newest first, a page at a time. */
export async function getSubmissions(page: number): Promise<{ submissions: SubmissionSummary[]; hasOlder: boolean }> {
  await requireAdmin();
  const start = (page - 1) * PAGE_SIZE;
  // One extra row tells us whether there is another page.
  const { data, error } = await db
    .from("submissions")
    .select(COLUMNS)
    .order("number", { ascending: false })
    .range(start, start + PAGE_SIZE)
    .overrideTypes<Row[], { merge: false }>();
  if (error) throw new Error(`Could not load submissions: ${error.message}`);
  return {
    hasOlder: data.length > PAGE_SIZE,
    submissions: data.slice(0, PAGE_SIZE).map((row) => {
      const sum = totals(row.items.map(weights));
      return { ...about(row), count: row.items.length, gold14: sum["14K"], diamond: sum.diamond };
    }),
  };
}

export async function getSubmission(number: string): Promise<Submission | null> {
  await requireAdmin();
  if (!/^\d{1,12}$/.test(number)) return null;
  const { data, error } = await db.from("submissions").select(COLUMNS).eq("number", Number(number)).maybeSingle<Row>();
  if (error) throw new Error(`Could not load the submission: ${error.message}`);
  if (!data) return null;

  // Weights and names are the saved copy. Photos come from the design, if it still exists.
  const photos = new Map<string, string | null>();
  for (let i = 0; i < data.items.length; i += 100) {
    const codes = data.items.slice(i, i + 100).map((item) => item.code);
    const ids = data.items.slice(i, i + 100).flatMap((item) => item.id ?? []);
    const [byCode, byId] = await Promise.all([
      db.from("designs").select("id, code, image_path, updated_at").in("code", codes),
      db.from("designs").select("id, code, image_path, updated_at").in("id", ids),
    ]);
    if (byCode.error || byId.error) throw new Error("Could not load the photos of this submission");
    for (const d of byCode.data) photos.set(`code:${d.code}`, photoUrl(d));
    for (const d of byId.data) photos.set(d.id, photoUrl(d));
  }
  return {
    ...about(data),
    items: data.items.map((item, i) => ({
      key: `${i}-${item.code}`,
      code: item.code,
      name: item.name,
      category: item.category,
      ...weights(item),
      photo: photos.get(item.id ?? `code:${item.code}`) ?? null,
    })),
  };
}
