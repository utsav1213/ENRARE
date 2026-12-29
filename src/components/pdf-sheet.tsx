"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { carats, grams, purities, totals, type AdminDesign } from "@/lib/designs";
import { ADMIN_SELECTION, useSelection } from "@/lib/selection-store";

/** A page laid out for A4. The browser's print window saves it as a PDF. */
export function PdfSheet({ designs, date }: { designs: AdminDesign[]; date: string }) {
  const { ids } = useSelection(ADMIN_SELECTION);
  const selected = ids.flatMap((id) => designs.find((d) => d.id === id) ?? []);
  const sum = totals(selected);
  const sheet = useRef<HTMLDivElement>(null);
  const [preparing, setPreparing] = useState(false);

  const print = async () => {
    setPreparing(true);
    // A photo that is still loading would be missing from the PDF.
    await Promise.all([...(sheet.current?.querySelectorAll("img") ?? [])].map((img) => img.decode().catch(() => {})));
    setPreparing(false);
    window.print();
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
            <table className="w-full border-collapse text-[13px]">
              {/* Browsers repeat the top and bottom rows on every page, which also makes the page margins. */}
              <thead>
                <tr><td colSpan={7} className="h-[12mm]" /></tr>
                <tr className="border-b border-ink text-left align-bottom">
                  <th className="w-[30mm] pb-2 font-normal"><span className="sr-only">Photo</span></th>
                  <th className="pb-2 font-normal">Design</th>
                  <th className="pb-2 font-normal">Category</th>
                  {purities.map((p) => <th key={p} className="pb-2 text-right font-normal">{p}</th>)}
                  <th className="pb-2 text-right font-normal">Diamond</th>
                </tr>
              </thead>
              <tfoot><tr><td colSpan={7} className="h-[12mm]" /></tr></tfoot>
              <tbody>
                <tr>
                  <td colSpan={7} className="pb-5 pt-6 text-center">
                    <span className="block pl-[0.12em] font-logo text-[34px] font-medium leading-none tracking-[0.12em]">ENRARE</span>
                    <span className="mt-2 block pl-[0.5em] text-[9px] leading-none tracking-[0.5em]">FINE JEWELLERY</span>
                    <span className="mt-5 block font-light text-muted">{date} · {selected.length} {selected.length === 1 ? "design" : "designs"}</span>
                  </td>
                </tr>
                {selected.map((d) => (
                  <tr key={d.id} className="break-inside-avoid border-b border-line">
                    <td className="py-2 pr-4">
                      <div className="size-[26mm] bg-tile">
                        {/* Private photo, already resized by our server */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {d.photo && <img src={`${d.photo}&small=1`} alt="" className="size-full object-cover" />}
                      </div>
                    </td>
                    <td className="py-2 pr-3"><span className="block text-[15px]">{d.code}</span><span className="font-light">{d.name}</span></td>
                    <td className="py-2 pr-3 font-light">{d.category.name}</td>
                    {purities.map((p) => <td key={p} className="whitespace-nowrap py-2 pl-2 text-right">{grams(d.gold[p])}</td>)}
                    <td className="whitespace-nowrap py-2 pl-2 text-right">{carats(d.diamond)}</td>
                  </tr>
                ))}
                <tr className="break-inside-avoid">
                  <td className="py-4" />
                  <td colSpan={2} className="py-4 uppercase">Total</td>
                  {purities.map((p) => <td key={p} className="whitespace-nowrap py-4 pl-2 text-right">{grams(sum[p])}</td>)}
                  <td className="whitespace-nowrap py-4 pl-2 text-right">{carats(sum.diamond)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
