"use client";

import { useCallback, useSyncExternalStore } from "react";

/** Selected design ids, saved on this device separately for each customer. */
const EMPTY: string[] = [];
const cache = new Map<string, string[]>();
const listeners = new Set<() => void>();
const keyFor = (customerId: string) => `enrare-selection:${customerId}`;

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

export function useSelection(customerId: string) {
  const key = keyFor(customerId);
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
