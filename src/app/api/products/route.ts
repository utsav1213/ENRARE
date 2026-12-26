import type { NextRequest } from "next/server";
import { getListing } from "@/lib/listings";
import { getProducts, getProductsForListing, searchProducts } from "@/server/products";

/** GET /api/products, optionally with ?q=<search> or ?listing=<slug> */
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q");
  const listingSlug = request.nextUrl.searchParams.get("listing");

  if (q !== null) return Response.json({ products: await searchProducts(q.slice(0, 100)) });
  if (listingSlug !== null) {
    const listing = getListing(listingSlug);
    if (!listing) return Response.json({ error: "Listing not found" }, { status: 404 });
    return Response.json({ products: await getProductsForListing(listing) });
  }
  return Response.json({ products: await getProducts() });
}
