import data from "@/data/products.json";
import type { Product } from "@/lib/types";
import type { Listing } from "@/lib/listings";

/**
 * The only place that knows where products are stored. Pages and API routes
 * call these functions, so moving to Supabase means rewriting this file only.
 */
const products = data as Product[];

export async function getProducts(): Promise<Product[]> {
  return products;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  return products.find((p) => p.slug === slug) ?? null;
}

export async function getProductsBySlugs(slugs: string[]): Promise<Product[]> {
  return slugs.map((slug) => {
    const product = products.find((p) => p.slug === slug);
    if (!product) throw new Error(`Unknown product slug: ${slug}`);
    return product;
  });
}

export async function getProductsForListing(listing: Listing): Promise<Product[]> {
  return products.filter(listing.match);
}

export async function searchProducts(query: string): Promise<Product[]> {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  return products.filter((p) => {
    const text = `${p.name} ${p.category} ${p.collection} ${p.tags.join(" ")}`.toLowerCase().split(/\s+/);
    // Match word beginnings, so "ring" finds rings but not earrings.
    return words.every((word) => text.some((t) => t.startsWith(word)));
  });
}
