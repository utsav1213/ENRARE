import Image from "next/image";
import type { ReactNode } from "react";
import { carats, grams, weightLine, type GoldTotal } from "@/lib/designs";
import type { ListedDesign } from "@/lib/submissions";
import { Icon } from "./icons";

export type CatalogueEntry = { key: string; title: string; about: string; gold: GoldTotal[]; diamond: number; items: ListedDesign[]; unavailable?: number; actions?: ReactNode };

/** Submitted or saved catalogues. Each one opens to show its designs. */
export function CatalogueList({ label, entries }: { label: string; entries: CatalogueEntry[] }) {
  return (
    <ul aria-label={label} className="space-y-2">
      {entries.map((entry, i) => (
        <li key={entry.key}>
          <details open={i === 0} className="group bg-tile">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 lg:px-6">
              <span className="min-w-0">
                <span className="block break-words text-lg">{entry.title}</span>
                <span className="block font-light text-muted">{entry.about} · {entry.items.length} {entry.items.length === 1 ? "design" : "designs"}</span>
                <span className="block font-light text-muted">{weightLine(entry.gold, entry.diamond)}</span>
              </span>
              <span className="transition-transform group-open:rotate-180"><Icon name="down" size={16} /></span>
            </summary>
            <div className="mx-4 border-t border-line pb-2 lg:mx-6">
              <ul aria-label={`Designs in ${entry.title}`}>
                {entry.items.map((item) => (
                  <li key={item.key} className="flex items-center gap-3 border-b border-line py-3 last:border-0">
                    <div className="relative size-16 shrink-0 bg-white">
                      {item.photo && <Image src={`${item.photo}&small=1`} alt="" fill unoptimized className="object-cover mix-blend-multiply" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p>{item.code}</p>
                      <p className="text-sm"><span className="font-bold">{item.purity} {grams(item.weight)}</span> · {carats(item.diamond)}</p>
                    </div>
                  </li>
                ))}
              </ul>
              {!!entry.unavailable && <p className="py-3 text-sm font-light text-muted">{entry.unavailable} {entry.unavailable === 1 ? "design is" : "designs are"} no longer available.</p>}
              {entry.actions}
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}
