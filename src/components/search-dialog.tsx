"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { productPrice } from "@/lib/format";
import type { Product } from "@/lib/types";
import { Icon } from "./icons";

const popular = ["Flora", "Solitaire", "Eternity", "Hoop earrings", "Pendant"];
type Result = { query: string; products: Product[]; failed?: boolean };

export function SearchDialog({ ref }: { ref: React.RefObject<HTMLDialogElement | null> }) {
  const [text, setText] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const query = text.trim();

  useEffect(() => {
    if (!query) return;
    const abort = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(query)}`, { signal: abort.signal });
        if (!res.ok) throw new Error(`Search failed: ${res.status}`);
        setResult({ query, products: (await res.json()).products });
      } catch {
        if (!abort.signal.aborted) setResult({ query, products: [], failed: true });
      }
    }, 200);
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [query]);

  const close = () => ref.current?.close();
  const current = query && result?.query === query ? result : null;

  return (
    <dialog ref={ref} aria-label="Search" className="m-0 max-h-dvh w-full max-w-none overflow-y-auto bg-white">
      <div className="mx-auto max-w-5xl px-4 pb-12 pt-5">
        <div className="mb-8 flex items-center justify-between">
          <p className="uppercase">Search</p>
          <button type="button" aria-label="Close search" onClick={close}><Icon name="close" /></button>
        </div>
        <label className="flex items-center gap-3 border-b border-ink pb-3">
          <Icon name="search" />
          <span className="sr-only">Search for jewellery</span>
          <input autoFocus type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="What are you looking for?" className="w-full text-xl font-light outline-none" />
        </label>

        {!query && (
          <div className="mt-8">
            <p className="mb-4 text-sm uppercase">Popular searches</p>
            <div className="flex flex-wrap gap-3">
              {popular.map((term) => (
                <button key={term} type="button" onClick={() => setText(term)} className="border border-line px-4 py-2 hover:border-ink">{term}</button>
              ))}
            </div>
          </div>
        )}

        <div aria-live="polite" className="mt-8">
          {current?.failed && <p>Search isn’t available right now. Please try again.</p>}
          {current && !current.failed && (
            <p className="mb-5 text-sm text-muted">
              {current.products.length === 0 ? `No pieces match “${query}”.` : `${current.products.length} ${current.products.length === 1 ? "piece" : "pieces"}`}
            </p>
          )}
        </div>
        {current && current.products.length > 0 && (
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {current.products.slice(0, 8).map((p) => (
              <li key={p.id}>
                <Link href={`/product/${p.slug}`} onClick={close}>
                  <Image src={p.images[0]} alt="" width={300} height={300} className="aspect-square w-full bg-tile object-cover" />
                  <span className="mt-2 block text-sm">{p.name}</span>
                  <span className="text-sm text-muted">{productPrice(p)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </dialog>
  );
}
