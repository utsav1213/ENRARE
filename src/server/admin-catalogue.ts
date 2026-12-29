import "server-only";
import { randomBytes } from "node:crypto";
import sharp from "sharp";
import { requireAdmin } from "./auth";
import { db } from "./db";
import { BUCKET, isId } from "./designs";

/** An error message for the admin, or null when it worked. */
type Result = string | null;

const DUPLICATE = "23505";
const STILL_LINKED = "23503";
const field = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
};

export async function saveCategory(id: unknown, nameInput: unknown): Promise<Result> {
  await requireAdmin();
  const name = typeof nameInput === "string" ? nameInput.trim().replace(/\s+/g, " ") : "";
  if (!name || name.length > 60) return "Please enter a folder name of up to 60 characters.";
  if (id !== null && !isId(id)) return "This folder no longer exists.";

  let error;
  if (id === null) {
    const last = await db.from("categories").select("sort_order").order("sort_order", { ascending: false }).limit(1).maybeSingle<{ sort_order: number }>();
    if (last.error) throw new Error(`Could not read folders: ${last.error.message}`);
    ({ error } = await db.from("categories").insert({ name, sort_order: (last.data?.sort_order ?? 0) + 1 }));
  } else {
    ({ error } = await db.from("categories").update({ name }).eq("id", id));
  }
  if (error?.code === DUPLICATE) return "There is already a folder with this name.";
  if (error) throw new Error(`Could not save the folder: ${error.message}`);
  return null;
}

export async function deleteCategory(id: unknown): Promise<Result> {
  await requireAdmin();
  if (!isId(id)) return "This folder no longer exists.";
  const { error } = await db.from("categories").delete().eq("id", id);
  if (error?.code === STILL_LINKED) return "This folder still has designs. Move or delete them first.";
  if (error) throw new Error(`Could not delete the folder: ${error.message}`);
  return null;
}

/**
 * Never stores the uploaded file itself. The picture is decoded and saved
 * again, which drops anything hidden in the file and the photo's location.
 */
async function cleanPhoto(file: File): Promise<Buffer | null> {
  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 50_000_000 });
    const { format } = await image.metadata();
    if (!["jpeg", "png", "webp"].includes(format ?? "")) return null;
    return await image.rotate().resize(1600, 1600, { fit: "inside", withoutEnlargement: true }).webp({ quality: 85 }).toBuffer();
  } catch {
    return null;
  }
}

async function removePhoto(path: string | null | undefined) {
  if (!path) return;
  const { error } = await db.storage.from(BUCKET).remove([path]);
  // The design is already saved, so a leftover private file is not worth failing for.
  if (error) console.error(`Could not remove photo ${path}: ${error.message}`);
}

/** Adds a design, or changes one when the form has an id. */
export async function saveDesign(form: FormData): Promise<Result> {
  await requireAdmin();
  const id = field(form, "id");
  const code = field(form, "code").toUpperCase();
  const name = field(form, "name").replace(/\s+/g, " ");
  const category_id = field(form, "category");
  const [w9, w14, w18, diamond] = ["w9", "w14", "w18", "diamond"].map((key) => field(form, key));

  if (id && !isId(id)) return "This design no longer exists.";
  if (!/^[A-Z0-9][A-Z0-9-]{1,19}$/.test(code)) return "The item code can use letters, numbers and dashes, like LR-209.";
  if (!name || name.length > 100) return "Please enter a name of up to 100 characters.";
  if (!isId(category_id)) return "Please choose a folder.";
  if (![w9, w14, w18].every((w) => /^\d{1,5}(\.\d{1,2})?$/.test(w) && Number(w) > 0)) return "Each gold weight must be more than 0, with up to 2 decimals.";
  if (!/^\d{1,4}(\.\d{1,2})?$/.test(diamond)) return "The diamond weight must be a number with up to 2 decimals. Use 0 for none.";

  let oldPhoto: string | null = null;
  if (id) {
    const { data, error } = await db.from("designs").select("image_path").eq("id", id).maybeSingle<{ image_path: string | null }>();
    if (error) throw new Error(`Could not find the design: ${error.message}`);
    if (!data) return "This design no longer exists.";
    oldPhoto = data.image_path;
  }

  const upload = form.get("photo");
  let newPhoto: string | null = null;
  if (upload instanceof File && upload.size > 0) {
    const photo = await cleanPhoto(upload);
    if (!photo) return "This photo could not be read. Please use a JPG, PNG or WebP picture.";
    newPhoto = `designs/${randomBytes(16).toString("hex")}.webp`;
    const { error } = await db.storage.from(BUCKET).upload(newPhoto, photo, { contentType: "image/webp" });
    if (error) throw new Error(`Could not save the photo: ${error.message}`);
  }

  const row = {
    code, name, category_id,
    weight_9k: Number(w9), weight_14k: Number(w14), weight_18k: Number(w18), diamond_ct: Number(diamond),
    updated_at: new Date().toISOString(),
    ...(newPhoto && { image_path: newPhoto }),
  };
  const { error } = id ? await db.from("designs").update(row).eq("id", id) : await db.from("designs").insert(row);
  if (error) {
    await removePhoto(newPhoto);
    if (error.code === DUPLICATE) return `The item code ${code} is already used.`;
    if (error.code === STILL_LINKED) return "This folder no longer exists. Please choose another.";
    throw new Error(`Could not save the design: ${error.message}`);
  }
  if (newPhoto) await removePhoto(oldPhoto);
  return null;
}

export async function setDesignHidden(id: unknown, hidden: unknown): Promise<Result> {
  await requireAdmin();
  if (!isId(id) || typeof hidden !== "boolean") return "This design no longer exists.";
  const { error } = await db.from("designs").update({ is_active: !hidden }).eq("id", id);
  if (error) throw new Error(`Could not change the design: ${error.message}`);
  return null;
}

/** Past submissions keep their own copy of the details, so they are not affected. */
export async function deleteDesign(id: unknown): Promise<Result> {
  await requireAdmin();
  if (!isId(id)) return "This design no longer exists.";
  const { data, error } = await db.from("designs").delete().eq("id", id).select("image_path").maybeSingle<{ image_path: string | null }>();
  if (error) throw new Error(`Could not delete the design: ${error.message}`);
  await removePhoto(data?.image_path);
  return null;
}
