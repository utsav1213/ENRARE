import "server-only";
import type { Category, Design } from "@/lib/designs";
import { getCustomer, requireCustomer } from "./auth";
import { db } from "./db";

const BUCKET = "b2b";
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export const isId = (value: unknown): value is string => typeof value === "string" && UUID.test(value);

type Row = {
  id: string; code: string; name: string; weight_9k: number; weight_14k: number; weight_18k: number;
  diamond_ct: number; image_path: string | null; updated_at: string; categories: Category;
};

const toDesign = (row: Row): Design => ({
  id: row.id,
  code: row.code,
  name: row.name,
  category: row.categories,
  gold: { "9K": row.weight_9k, "14K": row.weight_14k, "18K": row.weight_18k },
  diamond: row.diamond_ct,
  photo: row.image_path && `/api/designs/${row.id}/photo?v=${Date.parse(row.updated_at)}`,
});

/** Everything a logged-in customer may see. Anyone else is sent to the login page. */
export async function getCatalogue(): Promise<{ categories: Category[]; designs: Design[] }> {
  await requireCustomer();
  const [categories, designs] = await Promise.all([
    db.from("categories").select("id, name").order("sort_order").order("name"),
    allActiveDesigns(),
  ]);
  if (categories.error) throw new Error(`Could not load folders: ${categories.error.message}`);
  return { categories: categories.data, designs };
}

/** Supabase returns at most 1000 rows at a time, so read page by page. */
async function allActiveDesigns(): Promise<Design[]> {
  const size = 1000;
  const designs: Design[] = [];
  for (;;) {
    const { data, error } = await db
      .from("designs")
      .select("id, code, name, weight_9k, weight_14k, weight_18k, diamond_ct, image_path, updated_at, categories (id, name)")
      .eq("is_active", true)
      .order("code")
      .range(designs.length, designs.length + size - 1)
      .overrideTypes<Row[], { merge: false }>();
    if (error) throw new Error(`Could not load designs: ${error.message}`);
    designs.push(...data.map(toDesign));
    if (data.length < size) return designs;
  }
}

/** Photos sit in a private folder and are only passed on to logged-in customers. */
export async function getDesignPhoto(id: string): Promise<{ status: 401 | 404 } | { status: 200; photo: Blob }> {
  if (!(await getCustomer())) return { status: 401 };
  if (!isId(id)) return { status: 404 };
  const { data, error } = await db.from("designs").select("image_path").eq("id", id).eq("is_active", true).maybeSingle<{ image_path: string | null }>();
  if (error) throw new Error(`Could not find the photo: ${error.message}`);
  if (!data?.image_path) return { status: 404 };
  const file = await db.storage.from(BUCKET).download(data.image_path);
  if (file.error || !PHOTO_TYPES.includes(file.data.type)) return { status: 404 };
  return { status: 200, photo: file.data };
}
