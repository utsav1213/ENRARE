import { carats, grams, purities, totals } from "@/lib/designs";
import type { SubmittedItem } from "@/lib/submissions";

/** Opens the print window once every photo is ready. A photo still loading would be missing from the PDF. */
export async function printSheet(sheet: HTMLElement | null) {
  await Promise.all([...(sheet?.querySelectorAll("img") ?? [])].map((img) => img.decode().catch(() => {})));
  window.print();
}

/** The A4 list used for every PDF. */
export function PdfTable({ rows, title, details }: { rows: SubmittedItem[]; title?: string; details: string[] }) {
  const sum = totals(rows);
  return (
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
            {title && <span className="mt-6 block text-[16px]">{title}</span>}
                <span className={`block font-light text-muted ${title ? "mt-1" : "mt-5"}`}>{[...details, `${rows.length} ${rows.length === 1 ? "design" : "designs"}`].join(" · ")}</span>
          </td>
        </tr>
        {rows.map((d) => (
          <tr key={d.key} className="break-inside-avoid border-b border-line">
            <td className="py-2 pr-4">
              <div className="size-[26mm] bg-tile">
                {/* Private photo, already resized by our server */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {d.photo && <img src={`${d.photo}&small=1`} alt="" className="size-full object-cover" />}
              </div>
            </td>
            <td className="py-2 pr-3"><span className="block text-[15px]">{d.code}</span><span className="font-light">{d.name}</span></td>
            <td className="py-2 pr-3 font-light">{d.category}</td>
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
  );
}
