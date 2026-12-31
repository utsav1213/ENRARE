import "server-only";
import { addGold, purities, type ChosenDesign, type Purity } from "@/lib/designs";
import { submissionReference, type PastSelection, type Submission, type SubmissionSummary } from "@/lib/submissions";
import { allowAttempt, requireAdmin, requireCustomer } from "./auth";
import { db } from "./db";
import { isId, photoUrl } from "./designs";

export type SubmitResult = { reference: string } | { error: string };
type Item = { id: string; code: string; name: string; weight_9k: number; weight_14k: number; weight_18k: number; diamond_ct: number; categories: { name: string } };

export const BAD_SELECTION = "Please select between 1 and 500 designs. If you did, refresh the page and try again.";

/** Checks the designs and purities sent by the browser. Returns null if anything is wrong. */
export function readChosen(input: unknown): Map<string, Purity> | null {
  if (!Array.isArray(input) || input.length === 0 || input.length > 500) return null;
  const chosen = new Map<string, Purity>();
  for (const item of input as (Partial<ChosenDesign> | null)[]) {
    const purity = purities.find((p) => p === item?.purity);
    if (!isId(item?.id) || !purity) return null;
    chosen.set(item.id.toLowerCase(), purity);
  }
  return chosen;
}

/**
 * `input` comes from the browser, so only the ids and gold purities are used. Weights come from our database.
 * If it was a saved catalogue, `savedId` takes it out of the saved list.
 */
export async function submitSelection(input: unknown, savedId: unknown): Promise<SubmitResult> {
  const customer = await requireCustomer();
  const chosen = readChosen(input);
  if (!chosen) return { error: BAD_SELECTION };
  const ids = [...chosen.keys()];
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
        .map(({ categories, ...item }) => ({ ...item, category: categories.name, purity: chosen.get(item.id) })),
    })
    .select("number")
    .single<{ number: number }>();
  if (error) throw new Error(`Could not save the submission: ${error.message}`);
  if (isId(savedId)) {
    const removed = await db.from("saved_catalogues").delete().eq("id", savedId).eq("customer_id", customer.id);
    // The submission itself is safe, so this is not worth an error for the customer.
    if (removed.error) console.error(`Could not remove the saved catalogue: ${removed.error.message}`);
  }
  return { reference: submissionReference(data.number) };
}

/** `id` and `purity` are missing on the earliest submissions. */
type SavedItem = Omit<Item, "categories" | "id"> & { id?: string; purity?: Purity; category: string };
type Row = { number: number; business_name: string; mobile: string; created_at: string; items: SavedItem[] };
const COLUMNS = "number, business_name, mobile, created_at, items";
const PAGE_SIZE = 50;
const HISTORY_PAGE_SIZE = 20;

export const showDate = (iso: string) => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short", hour12: true }).format(new Date(iso));

const about = (row: Row) => ({
  number: row.number,
  reference: submissionReference(row.number),
  businessName: row.business_name,
  mobile: row.mobile,
  date: showDate(row.created_at),
});
const weights = (item: SavedItem) => ({ gold: { "9K": item.weight_9k, "14K": item.weight_14k, "18K": item.weight_18k }, diamond: item.diamond_ct });

/** Older submissions have no purity: their lists always showed 14K. */
const picked = (item: SavedItem) => {
  const purity = item.purity ?? "14K";
  return { purity, weight: weights(item).gold[purity] };
};
const summary = (items: SavedItem[]) => ({ gold: addGold(items.map(picked)), diamond: items.reduce((n, item) => n + item.diamond_ct, 0) });

const designKey = (item: SavedItem) => item.id ?? `code:${item.code}`;

/** Today's version of submitted designs, found by `designKey`. Deleted designs are missing. */
async function findDesigns(items: SavedItem[]) {
  const ids = [...new Set(items.flatMap((item) => item.id ?? []))];
  const codes = [...new Set(items.flatMap((item) => (item.id ? [] : item.code)))];
  const found = new Map<string, { active: boolean; photo: string | null }>();
  const load = async (column: "id" | "code", values: string[]) => {
    const { data, error } = await db.from("designs").select("id, code, image_path, updated_at, is_active").in(column, values);
    if (error) throw new Error(`Could not load the submitted designs: ${error.message}`);
    for (const d of data) found.set(column === "id" ? d.id : `code:${d.code}`, { active: d.is_active, photo: photoUrl(d) });
  };
  // In groups, because very long requests are refused.
  const groups = (values: string[]) => Array.from({ length: Math.ceil(values.length / 100) }, (_, i) => values.slice(i * 100, i * 100 + 100));
  await Promise.all([...groups(ids).map((g) => load("id", g)), ...groups(codes).map((g) => load("code", g))]);
  return found;
}

/** How many selections the logged-in customer has submitted. */
export async function countHistory(): Promise<number> {
  const customer = await requireCustomer();
  const { count, error } = await db.from("submissions").select("number", { count: "exact", head: true }).eq("mobile", customer.mobile);
  if (error) throw new Error(`Could not count the submissions: ${error.message}`);
  return count ?? 0;
}

/**
 * The logged-in customer's own past selections, newest first. They are found by
 * mobile number, so a customer who was deleted and added again keeps them.
 */
export async function getHistory(page: number): Promise<{ history: PastSelection[]; hasOlder: boolean }> {
  const customer = await requireCustomer();
  const start = (page - 1) * HISTORY_PAGE_SIZE;
  const { data, error } = await db
    .from("submissions")
    .select(COLUMNS)
    .eq("mobile", customer.mobile)
    .order("number", { ascending: false })
    .range(start, start + HISTORY_PAGE_SIZE)
    .overrideTypes<Row[], { merge: false }>();
  if (error) throw new Error(`Could not load the history: ${error.message}`);
  const rows = data.slice(0, HISTORY_PAGE_SIZE);
  const designs = await findDesigns(rows.flatMap((row) => row.items));
  return {
    hasOlder: data.length > HISTORY_PAGE_SIZE,
    history: rows.map((row) => {
      const { reference, date } = about(row);
      return {
        reference,
        date,
        ...summary(row.items),
        items: row.items.map((item, i) => {
          // Customers cannot open photos of hidden designs.
          const design = designs.get(designKey(item));
          return { key: `${i}-${item.code}`, code: item.code, ...picked(item), diamond: item.diamond_ct, photo: design?.active ? design.photo : null };
        }),
      };
    }),
  };
}

// Admin -----------------------------------------------------------------------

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
      return { ...about(row), count: row.items.length, ...summary(row.items) };
    }),
  };
}

export async function getSubmission(number: string): Promise<Submission | null> {
  await requireAdmin();
  if (!/^\d{1,12}$/.test(number)) return null;
  const { data, error } = await db.from("submissions").select(COLUMNS).eq("number", Number(number)).maybeSingle<Row>();
  if (error) throw new Error(`Could not load the submission: ${error.message}`);
  if (!data) return null;

  // Weights are the saved copy. Photos come from the design, if it still exists.
  const designs = await findDesigns(data.items);
  return {
    ...about(data),
    items: data.items.map((item, i) => ({
      key: `${i}-${item.code}`,
      code: item.code,
      category: item.category,
      purity: item.purity ?? null,
      ...weights(item),
      photo: designs.get(designKey(item))?.photo ?? null,
    })),
  };
}
