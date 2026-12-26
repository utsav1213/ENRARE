"use client";

import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { setQuantity, useShop } from "@/lib/shop-store";

export function BagView() {
  const { bag } = useShop();
  const total = bag.reduce((sum, l) => sum + l.price * l.quantity, 0);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 lg:py-16">
      <h1 className="mb-10 text-[30px] tracking-normal lg:text-[38px]">Shopping Bag</h1>
      {bag.length === 0 ? (
        <>
          <p className="mb-8 font-light">Your bag is empty.</p>
          <Link href="/jewellery/fine-jewellery" className="btn-dark">Shop jewellery</Link>
        </>
      ) : (
        <div className="grid gap-12 lg:grid-cols-[1fr_300px]">
          <ul className="border-t border-line">
            {bag.map((l) => (
              <li key={`${l.slug}-${l.size}`} className="flex gap-5 border-b border-line py-5">
                <Image src={l.image} alt="" width={140} height={140} className="size-24 bg-tile object-cover lg:size-36" />
                <div className="flex flex-1 flex-col">
                  <Link href={`/product/${l.slug}`} className="text-lg leading-snug">{l.name}</Link>
                  {l.size && <p className="font-light text-muted">Size {l.size}</p>}
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <div className="flex items-center border border-line">
                      <button type="button" aria-label={`Remove one ${l.name}`} onClick={() => setQuantity(l.slug, l.size, l.quantity - 1)} className="px-3 py-1">−</button>
                      <span className="min-w-6 text-center">{l.quantity}</span>
                      <button type="button" aria-label={`Add one ${l.name}`} onClick={() => setQuantity(l.slug, l.size, l.quantity + 1)} className="px-3 py-1">+</button>
                    </div>
                    <span>{formatPrice(l.price * l.quantity)}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <aside className="self-start bg-tile p-6">
            <p className="flex justify-between text-lg"><span>Total</span><span>{formatPrice(total)}</span></p>
            <button type="button" disabled className="btn-dark mt-6 w-full disabled:bg-ink/50">Checkout</button>
            <p className="mt-3 text-sm font-light text-muted">Checkout isn’t available in this preview.</p>
          </aside>
        </div>
      )}
    </div>
  );
}
