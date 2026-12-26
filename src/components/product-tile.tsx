import Link from "next/link";
import { productPrice, toSaved } from "@/lib/format";
import type { Product } from "@/lib/types";
import { ProductPhoto } from "./product-photo";
import { WishlistButton } from "./wishlist-button";

export function ProductTile({ product, eager = false }: { product: Product; eager?: boolean }) {
  return (
    <article className="group relative flex h-full flex-col bg-tile">
      {product.isNew && <span className="absolute left-2 top-2 z-10 bg-white px-2 py-1 text-sm leading-snug lg:left-4 lg:top-5">New</span>}
      <WishlistButton item={toSaved(product)} className="tile-reveal absolute right-1 top-1 z-10 p-2 lg:right-3 lg:top-3" />
      <Link href={`/product/${product.slug}`} className="flex flex-1 flex-col">
        <ProductPhoto images={product.images} eager={eager} sizes="(min-width: 1024px) 33vw, 50vw" />
        <span className="flex flex-1 flex-col p-2 lg:px-4 lg:py-3">
          <span className="line-clamp-2 min-h-[2lh] text-sm tracking-wide lg:text-lg lg:leading-[1.6]">{product.name}</span>
          <span className="mt-2 text-sm lg:mt-3">{productPrice(product)}</span>
        </span>
      </Link>
    </article>
  );
}
