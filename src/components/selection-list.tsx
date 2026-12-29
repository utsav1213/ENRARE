import { carats, grams, totals, type Design } from "@/lib/designs";
import { Icon } from "./icons";

export function SelectionHeading({ title, count }: { title: string; count: number }) {
  return (
    <div className="flex items-baseline justify-between border-b border-ink pb-3">
      <h2 className="text-lg uppercase">{title}</h2>
      <span className="font-light text-muted">{count} {count === 1 ? "design" : "designs"}</span>
    </div>
  );
}

/** Chosen designs with a remove button each, then the totals. */
export function SelectionList({ selected, onRemove }: { selected: Design[]; onRemove: (id: string) => void }) {
  const sum = totals(selected);
  return (
    <>
      <ul className="min-h-0 flex-1 overflow-y-auto">
        {selected.map((d) => (
          <li key={d.id} className="flex items-start justify-between gap-3 border-b border-line py-3">
            <div className="min-w-0">
              <p>{d.code}</p>
              <p className="truncate font-light">{d.name}</p>
              <p className="text-sm font-light text-muted">{grams(d.gold["14K"])} · {carats(d.diamond)}</p>
            </div>
            <button type="button" aria-label={`Remove ${d.code}`} onClick={() => onRemove(d.id)} className="-mr-2 p-3"><Icon name="close" size={16} /></button>
          </li>
        ))}
      </ul>
      <dl className="space-y-1 py-4">
        <div className="flex justify-between"><dt>Total gold (14K)</dt><dd>{grams(sum["14K"])}</dd></div>
        <div className="flex justify-between"><dt>Total diamond</dt><dd>{carats(sum.diamond)}</dd></div>
      </dl>
    </>
  );
}
