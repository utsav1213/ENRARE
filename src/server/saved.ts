import "server-only";
import { addGold, type Purity } from "@/lib/designs";
import type { SavedCatalogue } from "@/lib/submissions";
import { allowAttempt, requireAdmin, requireCustomer } from "./auth";
import { db } from "./db";
import { isId, photoUrl } from "./designs";
import { BAD_SELECTION, readChosen, showDate } from "./submissions";

const MAX_SAVED = 50;
const PAGE_SIZE = 50;
// "*" also works on a database where 004_saved_gold.sql has not been run yet.
const COLUMNS = "*, customers (business_name, mobile)";
type Row = { id: string; design_ids: string[]; purities?: Purity[]; updated_at: string; customers: { business_name: string; mobile: string } };
type DesignRow = { id: string; code: string; weight_9k: number; weight_14k: number; weight_18k: number; diamond_ct: number; image_path: string | null; updated_at: string };

/** False until 004_saved_gold.sql has been run. Saving still works then, without the gold type. */
async function hasPurities() {
  const { error } = await db.from("saved_catalogues").select("purities").limit(1);
  if (error && error.code !== "42703") throw new Error(`Could not check the saved catalogues: ${error.message}`);
  return !error;
}

/**
 * Keeps a selection without submitting it. With `savedInput`, that saved
 * catalogue is updated, but only if it belongs to this customer.
 */
export async function saveCatalogue(input: unknown, savedInput: unknown): Promise<string | null> {
  const customer = await requireCustomer();
  const chosen = readChosen(input);
  if (!chosen) return BAD_SELECTION;
  if (!(await allowAttempt(`save:${customer.id}`, 60, 60))) return "You have saved many times. Please try again in an hour.";
  const design_ids = [...chosen.keys()];
  const columns = (await hasPurities()) ? { design_ids, purities: [...chosen.values()] } : { design_ids };

  if (isId(savedInput)) {
    const { data, error } = await db
      .from("saved_catalogues")
      .update({ ...columns, updated_at: new Date().toISOString() })
      .eq("id", savedInput)
      .eq("customer_id", customer.id)
      .select("id")
      .maybeSingle();
    if (error) throw new Error(`Could not update the saved catalogue: ${error.message}`);
    if (data) return null;
    // It was deleted in the meantime, so save it as a new one.
  }
  if ((await countSaved()) >= MAX_SAVED) return `You can keep ${MAX_SAVED} saved catalogues. Please delete an old one first.`;
  const { error } = await db.from("saved_catalogues").insert({ customer_id: customer.id, ...columns });
  if (error) throw new Error(`Could not save the catalogue: ${error.message}`);
  return null;
}

export async function deleteSaved(id: unknown): Promise<string | null> {
  const customer = await requireCustomer();
  if (!isId(id)) return "This saved catalogue no longer exists.";
  const { error } = await db.from("saved_catalogues").delete().eq("id", id).eq("customer_id", customer.id);
  if (error) throw new Error(`Could not delete the saved catalogue: ${error.message}`);
  return null;
}

export async function countSaved(): Promise<number> {
  const customer = await requireCustomer();
  const { count, error } = await db.from("saved_catalogues").select("id", { count: "exact", head: true }).eq("customer_id", customer.id);
  if (error) throw new Error(`Could not count the saved catalogues: ${error.message}`);
  return count ?? 0;
}

/** The logged-in customer's own saved catalogues. Hidden designs are left out. */
export async function getSaved(): Promise<SavedCatalogue[]> {
  const customer = await requireCustomer();
  const { data, error } = await db
    .from("saved_catalogues")
    .select(COLUMNS)
    .eq("customer_id", customer.id)
    .order("updated_at", { ascending: false })
    .limit(MAX_SAVED)
    .overrideTypes<Row[], { merge: false }>();
  if (error) throw new Error(`Could not load the saved catalogues: ${error.message}`);
  return withDesigns(data, [true]);
}

/** Every customer's saved catalogues for the admin, newest first. */
export async function getAllSaved(page: number): Promise<{ saved: SavedCatalogue[]; hasOlder: boolean }> {
  await requireAdmin();
  const start = (page - 1) * PAGE_SIZE;
  const { data, error } = await db
    .from("saved_catalogues")
    .select(COLUMNS)
    .order("updated_at", { ascending: false })
    .order("id")
    .range(start, start + PAGE_SIZE)
    .overrideTypes<Row[], { merge: false }>();
  if (error) throw new Error(`Could not load the saved catalogues: ${error.message}`);
  return { saved: await withDesigns(data.slice(0, PAGE_SIZE), [true, false]), hasOlder: data.length > PAGE_SIZE };
}

async function withDesigns(rows: Row[], active: boolean[]): Promise<SavedCatalogue[]> {
  const ids = [...new Set(rows.flatMap((row) => row.design_ids))];
  const designs = new Map<string, DesignRow>();
  // In groups, because very long requests are refused.
  const groups = Array.from({ length: Math.ceil(ids.length / 100) }, (_, i) => ids.slice(i * 100, i * 100 + 100));
  await Promise.all(
    groups.map(async (group) => {
      const { data, error } = await db.from("designs").select("id, code, weight_9k, weight_14k, weight_18k, diamond_ct, image_path, updated_at").in("id", group).in("is_active", active);
      if (error) throw new Error(`Could not load the saved designs: ${error.message}`);
      for (const d of data) designs.set(d.id, d);
    }),
  );
  return rows.map((row) => {
    const items = row.design_ids.flatMap((id, i) => {
      const d = designs.get(id);
      if (!d) return [];
      const purity = row.purities?.[i] ?? "14K";
      const weight = { "9K": d.weight_9k, "14K": d.weight_14k, "18K": d.weight_18k }[purity];
      return { key: d.id, code: d.code, purity, weight, diamond: d.diamond_ct, photo: photoUrl(d) };
    });
    return {
      id: row.id,
      businessName: row.customers.business_name,
      mobile: row.customers.mobile,
      date: showDate(row.updated_at),
      gold: addGold(items),
      diamond: items.reduce((n, item) => n + item.diamond, 0),
      items,
      unavailable: row.design_ids.length - items.length,
    };
  });
}
