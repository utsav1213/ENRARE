import "server-only";
import { allowAttempt, requireCustomer } from "./auth";
import { db } from "./db";
import { isId } from "./designs";

export type SubmitResult = { reference: string } | { error: string };
type Item = { code: string; name: string; weight_9k: number; weight_14k: number; weight_18k: number; diamond_ct: number; categories: { name: string } };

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
      .select("code, name, weight_9k, weight_14k, weight_18k, diamond_ct, categories (name)")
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
  return { reference: `SUB-${data.number}` };
}
