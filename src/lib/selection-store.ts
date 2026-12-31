"use client";

import { useCallback, useSyncExternalStore } from "react";
import { purities, type ChosenDesign, type Purity } from "./designs";

/** Selected design ids, saved on this device separately for each customer and the admin. */
const EMPTY: string[] = [];
const cache = new Map<string, string[]>();
const listeners = new Set<() => void>();
const keyFor = (owner: string) => `enrare-selection:${owner}`;
/** The designs the admin is collecting for a PDF. */
export const ADMIN_SELECTION = "admin-pdf";
/** Remembers which saved catalogue the customer is changing, so saving updates it. */
export const savedKey = (customerId: string) => `${customerId}:saved`;

function read(key: string): string[] {
  const known = cache.get(key);
  if (known) return known;
  let ids = EMPTY;
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    if (Array.isArray(saved)) ids = saved.filter((id) => typeof id === "string");
  } catch {
    // Storage is blocked or damaged: start with nothing selected.
  }
  cache.set(key, ids);
  return ids;
}

function subscribe(notify: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === null) cache.clear();
    else cache.delete(e.key);
    notify();
  };
  listeners.add(notify);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", onStorage);
  };
}

export function useSelection(owner: string) {
  const key = keyFor(owner);
  const ids = useSyncExternalStore(subscribe, () => read(key), () => EMPTY);
  const save = useCallback((next: string[]) => {
    cache.set(key, next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Storage is blocked or full: the selection lasts until the page is closed.
    }
    listeners.forEach((notify) => notify());
  }, [key]);
  const toggle = useCallback((id: string) => {
    const now = read(key);
    save(now.includes(id) ? now.filter((x) => x !== id) : [...now, id]);
  }, [key, save]);
  return { ids, toggle, save };
}

/** The gold purity each selected design was added with, saved as "id:9K". */
export function usePurities(owner: string) {
  const { ids: entries, save } = useSelection(`${owner}:purity`);
  const purityOf = (id: string): Purity => purities.find((p) => entries.includes(`${id}:${p}`)) ?? "14K";
  /** null forgets the design. */
  const choose = (id: string, purity: Purity | null) => save([...entries.filter((entry) => !entry.startsWith(`${id}:`)), ...(purity ? [`${id}:${purity}`] : [])]);
  const replace = (chosen: ChosenDesign[]) => save(chosen.map((c) => `${c.id}:${c.purity}`));
  return { purityOf, choose, replace };
}
