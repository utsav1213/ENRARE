import { carats, grams, purities, totals } from "@/lib/designs";
import type { SubmittedItem } from "@/lib/submissions";

/** Opens the print window once every photo is ready. A photo still loading would be missing from the PDF. */
export async function printSheet(sheet: HTMLElement | null) {
  await Promise.all([...(sheet?.querySelectorAll("img") ?? [])].map((img) => img.decode().catch(() => {})));
  window.print();
}

function PdfHeading({ count, title, details }: { count: number; title?: string; details: string[] }) {
  return (
    <div className="pt-[12mm] text-center text-[13px]">
      <span className="block pl-[0.12em] font-logo text-[34px] font-medium leading-none tracking-[0.12em]">ENRARE</span>
      <span className="mt-2 block pl-[0.5em] text-[9px] leading-none tracking-[0.5em]">FINE JEWELLERY</span>
      {title && <span className="mt-5 block text-[16px]">{title}</span>}
      <span className={`block font-light text-muted ${title ? "mt-1" : "mt-4"}`}>{[...details, `${count} ${count === 1 ? "design" : "designs"}`].join(" · ")}</span>
    </div>
  );
}

type Card = Pick<SubmittedItem, "code" | "category" | "gold" | "diamond" | "photo"> & { id: string };

/** The PDF of designs picked by the admin: large photos with the details below, two in a row and four on a page. */
export function PdfCards({ designs, details }: { designs: Card[]; details: string[] }) {
  const pairs = Array.from({ length: Math.ceil(designs.length / 2) }, (_, i) => designs.slice(i * 2, i * 2 + 2));
  return (
    <>
      <PdfHeading count={designs.length} details={details} />
      <table className="-mt-[6mm] w-full table-fixed border-collapse">
        {/* Browsers repeat the top and bottom rows on every page, which makes the page margins. */}
        <thead><tr><td className="h-[12mm]" /></tr></thead>
        <tfoot><tr><td className="h-[8mm]" /></tr></tfoot>
        <tbody>
          {pairs.map((pair) => (
            <tr key={pair[0].id} className="break-inside-avoid">
              <td className="pb-[5mm]">
                <div className="grid grid-cols-2 gap-[6mm]">
                  {pair.map((d) => (
                    <div key={d.id} className="border border-line">
                      <div className="aspect-square bg-tile">
                        {/* Private photo, already resized by our server */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {d.photo && <img src={`${d.photo}&print=1`} alt="" className="size-full object-cover" />}
                      </div>
                      <div className="px-[3mm] py-[2mm] text-[11px] leading-[1.35]">
                        <p className="font-light text-muted">{d.category}</p>
                        <p className="text-[15px] leading-tight">{d.code}</p>
                        <dl className="mt-[1.5mm] border-t border-line pt-[1.5mm]">
                          {[...purities.map((p) => [`${p} gold`, grams(d.gold[p])]), ["Diamond", carats(d.diamond)]].map(([label, value]) => (
                            <div key={label} className="flex justify-between"><dt className="font-light text-muted">{label}</dt><dd>{value}</dd></div>
                          ))}
                        </dl>
                      </div>
                    </div>
                  ))}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

/** The list used for the PDF of a customer's submission. */
export function PdfTable({ rows, title, details }: { rows: SubmittedItem[]; title: string; details: string[] }) {
  const sum = totals(rows);
  return (
    <>
      <PdfHeading count={rows.length} title={title} details={details} />
      <table className="-mt-[6mm] w-full border-collapse text-[13px]">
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
          {rows.map((d) => (
            <tr key={d.key} className="break-inside-avoid border-b border-line">
              <td className="py-2 pr-4">
                <div className="size-[26mm] bg-tile">
                  {/* Private photo, already resized by our server */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {d.photo && <img src={`${d.photo}&small=1`} alt="" className="size-full object-cover" />}
                </div>
              </td>
              <td className="py-2 pr-3"><span className="text-[15px]">{d.code}</span></td>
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
    </>
  );
}
