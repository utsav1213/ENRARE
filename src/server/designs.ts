import "server-only";
import sharp from "sharp";
import type { AdminDesign, Category, Design } from "@/lib/designs";
import { getCustomer, isAdmin, requireAdmin, requireCustomer } from "./auth";
import { db } from "./db";

export const BUCKET = "b2b";
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export const isId = (value: unknown): value is string => typeof value === "string" && UUID.test(value);

type Row = {
  id: string; code: string; name: string; weight_9k: number; weight_14k: number; weight_18k: number;
  diamond_ct: number; image_path: string | null; updated_at: string; is_active: boolean; categories: Category;
};

/** The version changes with every edit, so browsers never show an old photo. */
export const photoUrl = (row: Pick<Row, "id" | "image_path" | "updated_at">) => row.image_path && `/api/designs/${row.id}/photo?v=${Date.parse(row.updated_at)}`;

const toDesign = (row: Row): Design => ({
  id: row.id,
  code: row.code,
  name: row.name,
  category: row.categories,
  gold: { "9K": row.weight_9k, "14K": row.weight_14k, "18K": row.weight_18k },
  diamond: row.diamond_ct,
  photo: photoUrl(row),
});

/** Everything a logged-in customer may see. Anyone else is sent to the login page. */
export async function getCatalogue(): Promise<{ categories: Category[]; designs: Design[] }> {
  await requireCustomer();
  const [categories, rows] = await Promise.all([loadCategories(), loadDesigns({ hidden: false })]);
  return { categories, designs: rows.map(toDesign) };
}

/** The admin also sees hidden designs. */
export async function getAdminCatalogue(): Promise<{ categories: Category[]; designs: AdminDesign[] }> {
  await requireAdmin();
  const [categories, rows] = await Promise.all([loadCategories(), loadDesigns({ hidden: true })]);
  return { categories, designs: rows.map((row) => ({ ...toDesign(row), hidden: !row.is_active })) };
}

async function loadCategories(): Promise<Category[]> {
  const { data, error } = await db.from("categories").select("id, name").order("sort_order").order("name");
  if (error) throw new Error(`Could not load folders: ${error.message}`);
  return data;
}

/** Supabase returns at most 1000 rows at a time, so read page by page. */
async function loadDesigns({ hidden }: { hidden: boolean }): Promise<Row[]> {
  const size = 1000;
  const rows: Row[] = [];
  for (;;) {
    const { data, error } = await db
      .from("designs")
      .select("id, code, name, weight_9k, weight_14k, weight_18k, diamond_ct, image_path, updated_at, is_active, categories (id, name)")
      .in("is_active", hidden ? [true, false] : [true])
      .order("code")
      .range(rows.length, rows.length + size - 1)
      .overrideTypes<Row[], { merge: false }>();
    if (error) throw new Error(`Could not load designs: ${error.message}`);
    rows.push(...data);
    if (data.length < size) return rows;
  }
}

/** Photos sit in a private folder and are only passed on to logged-in customers and the admin. */
export async function getDesignPhoto(id: string, small: boolean): Promise<{ status: 401 | 404 } | { status: 200; photo: Blob }> {
  const admin = await isAdmin();
  if (!admin && !(await getCustomer())) return { status: 401 };
  if (!isId(id)) return { status: 404 };
  const { data, error } = await db.from("designs").select("image_path").eq("id", id).in("is_active", admin ? [true, false] : [true]).maybeSingle<{ image_path: string | null }>();
  if (error) throw new Error(`Could not find the photo: ${error.message}`);
  if (!data?.image_path) return { status: 404 };
  const file = await db.storage.from(BUCKET).download(data.image_path);
  if (file.error || !PHOTO_TYPES.includes(file.data.type)) return { status: 404 };
  if (!small) return { status: 200, photo: file.data };
  // Full-size photos would make a PDF with many designs too big to send.
  const resized = await sharp(await file.data.arrayBuffer()).resize(500, 500, { fit: "inside", withoutEnlargement: true }).flatten({ background: "#fff" }).jpeg({ quality: 85 }).toBuffer();
  return { status: 200, photo: new Blob([new Uint8Array(resized)], { type: "image/jpeg" }) };
}
