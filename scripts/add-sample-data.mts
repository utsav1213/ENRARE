/**
 * Adds 10 sample designs and one demo customer. Safe to run again: existing
 * designs are left alone, and the demo customer gets a new password.
 *
 *   node --env-file=.env.local --experimental-strip-types scripts/add-sample-data.mts
 */
import { randomBytes, randomInt } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
import { hashPassword } from "../src/server/password.ts";

const db = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
const must = <T,>(r: { data: T; error: { message: string } | null }) => {
  if (r.error) throw new Error(r.error.message);
  return r.data;
};

// code, name, folder, 9K, 14K, 18K, diamond, photo
const samples: [string, string, string, number, number, number, number, string][] = [
  ["LR-101", "Solitaire Halo Ring", "Ladies Ring", 2.15, 2.85, 3.45, 0.45, "solitaire-white"],
  ["LR-104", "Marquise Cluster Ring", "Ladies Ring", 2.9, 3.8, 4.55, 0.72, "flower-white"],
  ["LW-201", "Minimalist Band Ring", "Light Weight Ladies Ring", 1.1, 1.45, 1.75, 0.12, "band-yellow"],
  ["LW-208", "Twist Rope Ring", "Light Weight Ladies Ring", 1.3, 1.7, 2.05, 0.18, "eternity-rose"],
  ["LN-302", "V-Drop Diamond Necklace", "Light Weight Necklace", 6.4, 8.5, 10.2, 1.15, "pendant-white-1"],
  ["SN-401", "Single Dot Nose Pin", "Small Nose Pin", 0.35, 0.45, 0.55, 0.06, "studs-white"],
  ["NP-409", "Floral Star Nose Pin", "Nose Pin", 0.55, 0.72, 0.88, 0.14, "flowerstuds-yellow"],
  ["LB-503", "Delicate Tennis Bracelet", "Light Bracelet", 5.1, 6.75, 8.1, 1.4, "tennis-white"],
  ["MD-601", "Classic Oval Kada", "Medium", 11.2, 14.8, 17.75, 2.1, "bangle-yellow"],
  ["HV-701", "Bridal Heritage Set", "Heavy", 24.5, 32.4, 38.9, 4.25, "riviere-white"],
];

const folders = new Map(must(await db.from("categories").select("id, name"))!.map((c) => [c.name, c.id]));
const existing = new Set(must(await db.from("designs").select("code"))!.map((d) => d.code));
await Promise.all(
  samples.filter(([code]) => !existing.has(code)).map(async ([code, name, folder, w9, w14, w18, diamond, photo]) => {
    const image_path = `designs/${randomBytes(16).toString("hex")}.webp`;
    must(await db.storage.from("b2b").upload(image_path, await readFile(`public/placeholder/products/${photo}.webp`), { contentType: "image/webp" }));
    must(await db.from("designs").insert({ code, name, category_id: folders.get(folder), weight_9k: w9, weight_14k: w14, weight_18k: w18, diamond_ct: diamond, image_path }));
    console.log("Added", code);
  }),
);

const letters = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const part = () => Array.from({ length: 4 }, () => letters[randomInt(letters.length)]).join("");
const password = `${part()}-${part()}-${part()}`;
const mobile = "1000000001"; // Not a real Indian mobile number.
must(
  await db.from("customers").upsert(
    {
      business_name: "Demo Jewellers",
      mobile,
      password_hash: await hashPassword(password),
      link_hash: randomBytes(32).toString("hex"),
      expires_at: new Date(Date.now() + 30 * 86_400_000).toISOString(),
      revoked_at: null,
    },
    { onConflict: "mobile" },
  ),
);
console.log(`\nDemo login (works for 30 days)\n  Mobile:   ${mobile}\n  Password: ${password}`);
