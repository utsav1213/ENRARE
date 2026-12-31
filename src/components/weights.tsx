import { useId } from "react";
import { carats, grams, purities, type Design, type Purity } from "@/lib/designs";

/** 9K, 14K, 18K and Diamond in one line, each with its weight below. `purity` stands out. */
export function Weights({ design, purity, className = "" }: { design: Pick<Design, "gold" | "diamond">; purity?: Purity; className?: string }) {
  return (
    <div className={`@container ${className}`}>
      <dl className="flex flex-wrap justify-between gap-y-1.5 text-[10px] leading-snug tracking-tight @min-[165px]:gap-x-1 @min-[165px]:text-[11px] @min-[165px]:tracking-normal @min-[180px]:text-[13px] @min-[260px]:text-[15px]">
        {purities.map((p) => (
          <div key={p} className={`whitespace-nowrap ${purity && p !== purity ? "font-light text-muted" : ""}`}><dt>{p}</dt><dd>{grams(design.gold[p])}</dd></div>
        ))}
        <div className="whitespace-nowrap"><dt>Diamond</dt><dd>{carats(design.diamond)}</dd></div>
      </dl>
    </div>
  );
}

/** Buttons to choose one gold purity. */
export function PurityChoice({ purity, onChange }: { purity: Purity; onChange: (purity: Purity) => void }) {
  // It can be on the page twice (phone and desktop), so each needs its own group.
  const group = useId();
  return (
    <fieldset>
      <legend className="mb-3 uppercase">Gold purity</legend>
      <div className="grid grid-cols-3">
        {purities.map((p) => (
          <label key={p} className="-ml-px cursor-pointer border border-ink/30 px-4 py-2 text-center first:ml-0 has-checked:bg-ink has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
            <input type="radio" name={group} value={p} checked={purity === p} onChange={() => onChange(p)} className="sr-only" />
            {p}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
