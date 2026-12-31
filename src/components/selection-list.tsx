import Image from "next/image";
import { useRef } from "react";
import { carats, goldTotals, grams, purities, totals, type Design, type PurityOf } from "@/lib/designs";
import { Icon } from "./icons";

export function SelectionHeading({ title, count }: { title: string; count: number }) {
  return (
    <div className="flex items-baseline justify-between border-b border-ink pb-3">
      <h2 className="text-lg uppercase">{title}</h2>
      <span className="font-light text-muted">{count} {count === 1 ? "design" : "designs"}</span>
    </div>
  );
}

const as14K: PurityOf = () => "14K";

/** Chosen designs with a small photo and a remove button each, then the totals and a larger preview. */
export function SelectionList({ selected, onRemove, purityOf = as14K }: { selected: Design[]; onRemove: (id: string) => void; purityOf?: PurityOf }) {
  const sum = totals(selected);
  return (
    <>
      <ul className="min-h-0 flex-1 overflow-y-auto">
        {selected.map((d) => (
          <li key={d.id} className="flex items-start justify-between gap-3 border-b border-line py-3">
            <div className="relative size-16 shrink-0 bg-tile">
              {/* Same private photo as the card, so it is already loaded. */}
              {d.photo && <Image src={d.photo} alt="" fill unoptimized className="object-cover mix-blend-multiply" />}
            </div>
            <div className="min-w-0 flex-1">
              <p>{d.code}</p>
              <p className="text-sm font-light text-muted">{purityOf(d.id)} · {grams(d.gold[purityOf(d.id)])} · {carats(d.diamond)}</p>
            </div>
            <button type="button" aria-label={`Remove ${d.code}`} onClick={() => onRemove(d.id)} className="-mr-2 p-3"><Icon name="close" size={16} /></button>
          </li>
        ))}
      </ul>
      <dl className="space-y-1 py-4">
        {goldTotals(selected, purityOf).map((t) => <div key={t.purity} className="flex justify-between"><dt>Total gold ({t.purity})</dt><dd>{grams(t.weight)}</dd></div>)}
        <div className="flex justify-between"><dt>Total diamond</dt><dd>{carats(sum.diamond)}</dd></div>
      </dl>
      <SelectionPreview selected={selected} onRemove={onRemove} purityOf={purityOf} />
    </>
  );
}

/** A button that opens every chosen design with a large photo and all its weights. */
function SelectionPreview({ selected, onRemove, purityOf }: { selected: Design[]; onRemove: (id: string) => void; purityOf: PurityOf }) {
  const ref = useRef<HTMLDialogElement>(null);
  const sum = totals(selected);
  return (
    <>
      <button type="button" onClick={() => ref.current?.showModal()} className="mb-2 w-full border border-ink py-3 text-[15px] uppercase transition-colors hover:bg-ink hover:text-white">Preview</button>
      <dialog ref={ref} aria-label="Preview of your selection" className="m-auto h-dvh max-h-none w-full max-w-none bg-white md:h-auto md:max-h-[calc(100dvh-48px)] md:w-[calc(100%-48px)] md:max-w-5xl">
        <div className="flex h-full flex-col md:max-h-[calc(100dvh-48px)]">
          <div className="flex items-center justify-between gap-4 border-b border-line py-2 pl-4 pr-2 lg:pl-8 lg:pr-5">
            <h2 className="text-lg uppercase">Preview <span className="ml-2 text-base font-light normal-case text-muted">{selected.length} {selected.length === 1 ? "design" : "designs"}</span></h2>
            <button type="button" aria-label="Close preview" onClick={() => ref.current?.close()} className="p-3"><Icon name="close" /></button>
          </div>
          <ul className="grid min-h-0 flex-1 auto-rows-max grid-cols-2 gap-2 overflow-y-auto p-4 md:grid-cols-3 lg:px-8">
            {selected.map((d) => (
              <li key={d.id} className="flex flex-col bg-tile">
                <div className="relative aspect-square">
                  {d.photo ? <Image src={d.photo} alt={`Design ${d.code}`} fill unoptimized className="object-cover mix-blend-multiply" /> : <span className="grid h-full place-items-center text-sm font-light text-muted">No photo yet</span>}
                </div>
                <div className="flex flex-1 flex-col p-3 lg:p-4">
                  <h3 className="lg:text-lg">{d.code}</h3>
                  <dl className="mb-4 mt-3 space-y-1 border-t border-line pt-3 text-sm">
                    {purities.map((p) => <div key={p} className={`flex justify-between ${p === purityOf(d.id) ? "" : "font-light text-muted"}`}><dt>{p} gold</dt><dd>{grams(d.gold[p])}</dd></div>)}
                    <div className="flex justify-between"><dt>Diamond</dt><dd>{carats(d.diamond)}</dd></div>
                  </dl>
                  <button type="button" aria-label={`Remove ${d.code} from the selection`} onClick={() => onRemove(d.id)} className="mt-auto border border-ink bg-white py-2.5 text-sm uppercase transition-colors hover:bg-ink hover:text-white">Remove</button>
                </div>
              </li>
            ))}
          </ul>
          <p className="flex flex-wrap justify-between gap-x-6 border-t border-line px-4 py-4 lg:px-8">
            {goldTotals(selected, purityOf).map((t) => <span key={t.purity}>Total gold ({t.purity}): {grams(t.weight)}</span>)}
            <span>Total diamond: {carats(sum.diamond)}</span>
          </p>
        </div>
      </dialog>
    </>
  );
}
