"use client";

import Image from "next/image";
import Link from "next/link";
import { productPrice } from "@/lib/format";
import { useShop } from "@/lib/shop-store";
import { WishlistButton } from "./wishlist-button";

export function WishlistView() {
  const { wishlist } = useShop();
  return (
    <div className="px-4 py-12 lg:px-10 lg:py-16">
      <h1 className="mb-10 text-[30px] tracking-normal lg:text-[38px]">Wishlist</h1>
      {wishlist.length === 0 ? (
        <>
          <p className="mb-8 font-light">You haven’t saved any pieces yet. Tap the heart on a piece to keep it here.</p>
          <Link href="/jewellery/fine-jewellery" className="btn-dark">Shop jewellery</Link>
        </>
      ) : (
        <ul className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          {wishlist.map((p) => (
            <li key={p.slug} className="relative bg-tile pb-4">
              <WishlistButton item={p} className="absolute right-3 top-3 z-10 p-1" />
              <Link href={`/product/${p.slug}`}>
                <Image src={p.image} alt="" width={600} height={600} sizes="(min-width: 1024px) 25vw, 50vw" className="aspect-square w-full object-cover" />
                <span className="block px-3">{p.name}</span>
                <span className="block px-3 pt-1 text-muted">{productPrice(p)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
