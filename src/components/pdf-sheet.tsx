"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { AdminDesign } from "@/lib/designs";
import { ADMIN_SELECTION, useSelection } from "@/lib/selection-store";
import { PdfTable, printSheet } from "./pdf-table";

/** A page laid out for A4. The browser's print window saves it as a PDF. */
export function PdfSheet({ designs, date }: { designs: AdminDesign[]; date: string }) {
  const { ids } = useSelection(ADMIN_SELECTION);
  const selected = ids.flatMap((id) => designs.find((d) => d.id === id) ?? []);
  const sheet = useRef<HTMLDivElement>(null);
  const [preparing, setPreparing] = useState(false);

  const print = async () => {
    setPreparing(true);
    await printSheet(sheet.current);
    setPreparing(false);
  };

  return (
    <>
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 bg-white px-4 py-3 shadow-[0_1px_3px_rgb(0_0_0/0.08)] lg:px-10 print:hidden">
        <Link href="/admin" className="underline underline-offset-4">Back to catalogue</Link>
        <h1 className="uppercase max-sm:hidden">PDF preview</h1>
        <button type="button" disabled={selected.length === 0 || preparing} onClick={print} className="btn-dark disabled:opacity-60 max-sm:px-4">{preparing ? "Preparing…" : "Print / Save PDF"}</button>
      </div>

      {selected.length === 0 ? (
        <p className="px-4 py-24 text-center font-light print:hidden">Nothing selected yet. Use “Add to PDF” on the designs you want.</p>
      ) : (
        <div className="overflow-x-auto bg-tile py-6 print:overflow-visible print:bg-white print:py-0">
          <div ref={sheet} className="mx-auto w-[210mm] bg-white px-[14mm] print:w-auto">
            <PdfTable rows={selected.map((d) => ({ ...d, key: d.id, category: d.category.name }))} details={[date]} />
          </div>
        </div>
      )}
    </>
  );
}
