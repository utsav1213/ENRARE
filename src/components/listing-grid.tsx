"use client";

import Image from "next/image";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { collectionLabels, metalLabels } from "@/lib/format";
import type { Product } from "@/lib/types";
import { Icon } from "./icons";
import { ProductTile } from "./product-tile";

const categoryLabels = { rings: "Rings", earrings: "Earrings", necklaces: "Necklaces", bracelets: "Bracelets" };
const facets = [
  { key: "category", title: "Category", labels: categoryLabels as Record<string, string> },
  { key: "metal", title: "Material", labels: metalLabels as Record<string, string> },
  { key: "collection", title: "Collection", labels: collectionLabels as Record<string, string> },
] as const;
type FacetKey = (typeof facets)[number]["key"];
type Filters = Record<FacetKey, string[]>;
const none: Filters = { category: [], metal: [], collection: [] };

const sorts = {
  featured: { label: "Featured", compare: () => 0 },
  low: { label: "Price: low to high", compare: (a: Product, b: Product) => a.price - b.price },
  high: { label: "Price: high to low", compare: (a: Product, b: Product) => b.price - a.price },
};
type SortKey = keyof typeof sorts;
type Look = { image: string; label: string; href: string };

function Dropdown({ title, open, onToggle, align = "left", children }: { title: string; open: boolean; onToggle: () => void; align?: "left" | "right"; children: ReactNode }) {
  return (
    <div className="relative">
      <button type="button" aria-expanded={open} onClick={onToggle} className="flex w-full items-center justify-between gap-3 py-2">
        {title}
        <span className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`}><Icon name="down" size={12} /></span>
      </button>
      <div className={`absolute top-full z-20 min-w-48 border border-line bg-white p-4 font-light transition-[opacity,translate,visibility] duration-300 ${align === "right" ? "right-0" : "left-0"} ${open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"}`}>
        {children}
      </div>
    </div>
  );
}

export function ListingGrid({ products, look }: { products: Product[]; look: Look }) {
  const [filters, setFilters] = useState(none);
  const [sort, setSort] = useState<SortKey>("featured");
  const [showFilters, setShowFilters] = useState(false);
  const [menu, setMenu] = useState<FacetKey | "sort" | null>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menu) return;
    const onPointer = (e: PointerEvent) => !bar.current?.contains(e.target as Node) && setMenu(null);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(null);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  const active = facets.some((f) => filters[f.key].length > 0);
  // Only offer filters that would narrow this page down.
  const useful = facets.filter((f) => new Set(products.map((p) => p[f.key])).size > 1);
  const visible = products
    .filter((p) => facets.every((f) => filters[f.key].length === 0 || filters[f.key].includes(p[f.key])))
    .sort(sorts[sort].compare);
  const showLook = !active && visible.length >= 8;

  const toggleMenu = (name: FacetKey | "sort") => setMenu((m) => (m === name ? null : name));
  const toggleFilter = (key: FacetKey, value: string) =>
    setFilters((f) => ({ ...f, [key]: f[key].includes(value) ? f[key].filter((v) => v !== value) : [...f[key], value] }));

  return (
    <section aria-label="Products" className="px-4 pb-24 lg:px-10">
      <div ref={bar} className="grid grid-cols-2 items-center gap-x-6 border-y border-ink/30 px-3 max-lg:mb-12 lg:flex lg:gap-x-8 lg:px-4">
        <button type="button" aria-expanded={showFilters} aria-controls="filters" onClick={() => { setShowFilters((v) => !v); setMenu(null); }} className={`flex items-center justify-between gap-3 py-2 ${showFilters ? "text-muted" : ""}`}>
          Filter <Icon name="down" size={12} />
        </button>
        <div id="filters" hidden={!showFilters} className="order-last col-span-2 border-t border-line lg:order-none lg:border-0">
          <div className="flex flex-wrap items-center gap-x-6 lg:gap-x-10">
            {useful.map((facet) => (
              <Dropdown key={facet.key} title={facet.title} open={menu === facet.key} onToggle={() => toggleMenu(facet.key)} align={facet.key === "collection" ? "right" : "left"}>
                {Object.entries(facet.labels)
                  .filter(([value]) => products.some((p) => p[facet.key] === value))
                  .map(([value, label]) => (
                    <label key={value} className="flex cursor-pointer items-center gap-2.5 whitespace-nowrap py-1.5">
                      <input type="checkbox" checked={filters[facet.key].includes(value)} onChange={() => toggleFilter(facet.key, value)} className="size-4 accent-ink" />
                      {label}
                    </label>
                  ))}
              </Dropdown>
            ))}
            <button type="button" disabled={!active} onClick={() => setFilters(none)} className="border-b border-current text-muted enabled:text-ink">Clear All</button>
          </div>
        </div>
        <span aria-live="polite" className="font-light text-muted max-lg:hidden">( {visible.length} {visible.length === 1 ? "Product" : "Products"} )</span>
        <div className="lg:ml-auto">
          <Dropdown title="Sort By" open={menu === "sort"} onToggle={() => toggleMenu("sort")} align="right">
            {(Object.keys(sorts) as SortKey[]).map((key) => (
              <button key={key} type="button" aria-pressed={sort === key} onClick={() => { setSort(key); setMenu(null); }} className={`block w-full whitespace-nowrap py-1.5 text-left hover:underline ${sort === key ? "font-normal" : ""}`}>
                {sorts[key].label}
              </button>
            ))}
          </Dropdown>
        </div>
      </div>
      <p className="-mt-8 mb-3 font-light text-muted lg:hidden">( {visible.length} {visible.length === 1 ? "Product" : "Products"} )</p>

      {visible.length === 0 ? (
        <p className="py-24 text-center font-light">No pieces match these filters.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-2 lg:mt-4 lg:grid-cols-3">
          {visible.map((p, i) => (
            <Fragment key={p.id}>
              {/* Large photo: after two rows on both layouts, two rows tall on desktop */}
              {i === 4 && showLook && (
                <li className="relative col-span-2 my-7 aspect-[7/8] lg:col-start-1 lg:row-span-2 lg:row-start-3 lg:my-0 lg:aspect-auto">
                  <Link href={look.href} className="block h-full">
                    <Image src={look.image} alt="" fill sizes="(min-width: 1024px) 66vw, 100vw" className="object-cover" />
                    <span className="absolute bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/95 px-5 py-2.5 text-sm uppercase lg:bottom-auto lg:left-auto lg:right-6 lg:top-6 lg:translate-x-0 lg:text-base">{look.label}</span>
                  </Link>
                </li>
              )}
              <li><ProductTile product={p} eager={i < 3} /></li>
            </Fragment>
          ))}
        </ul>
      )}
    </section>
  );
}
