"use client";

import { useSyncExternalStore } from "react";
import type { SavedProduct } from "./types";

export type BagLine = SavedProduct & { size: string | null; quantity: number };
type ShopState = { bag: BagLine[]; wishlist: SavedProduct[] };

const KEY = "enrare-shop";
const EMPTY: ShopState = { bag: [], wishlist: [] };
const listeners = new Set<() => void>();
let state: ShopState | null = null;

function read(): ShopState {
  if (state) return state;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    state = Array.isArray(saved?.bag) && Array.isArray(saved?.wishlist) ? saved : EMPTY;
  } catch {
    state = EMPTY;
  }
  return state!;
}

function write(next: ShopState) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage is blocked or full: the bag still works until the page reloads.
  }
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    state = null;
    notify();
  };
  listeners.add(notify);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", onStorage);
  };
}

export const useShop = () => useSyncExternalStore(subscribe, read, () => EMPTY);

const sameLine = (a: BagLine, slug: string, size: string | null) => a.slug === slug && a.size === size;

export function addToBag(item: SavedProduct, size: string | null) {
  const s = read();
  const exists = s.bag.some((l) => sameLine(l, item.slug, size));
  write({
    ...s,
    bag: exists
      ? s.bag.map((l) => (sameLine(l, item.slug, size) ? { ...l, quantity: l.quantity + 1 } : l))
      : [...s.bag, { ...item, size, quantity: 1 }],
  });
}

export function setQuantity(slug: string, size: string | null, quantity: number) {
  const s = read();
  write({
    ...s,
    bag: s.bag.flatMap((l) => (!sameLine(l, slug, size) ? [l] : quantity > 0 ? [{ ...l, quantity }] : [])),
  });
}

export function toggleWishlist(item: SavedProduct) {
  const s = read();
  const saved = s.wishlist.some((w) => w.slug === item.slug);
  write({ ...s, wishlist: saved ? s.wishlist.filter((w) => w.slug !== item.slug) : [...s.wishlist, item] });
}
