"use client";

import { toggleWishlist, useShop } from "@/lib/shop-store";
import type { SavedProduct } from "@/lib/types";
import { Icon } from "./icons";

export function WishlistButton({ item, className = "" }: { item: SavedProduct; className?: string }) {
  const saved = useShop().wishlist.some((w) => w.slug === item.slug);
  return (
    <button type="button" aria-pressed={saved} aria-label={`Wishlist: ${item.name}`} onClick={() => toggleWishlist(item)} className={className}>
      <Icon name="heart" filled={saved} />
    </button>
  );
}
