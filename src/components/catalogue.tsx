"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useRef, useState, useTransition } from "react";
import { saveCatalogueAction, submitSelectionAction } from "@/app/actions";
import { carats, goldTotals, grams, purities, totals, type Category, type Design, type Purity, type PurityOf } from "@/lib/designs";
import { purityKey, savedKey, useSelection } from "@/lib/selection-store";
import { outlineButton, Problem, useChange } from "./admin-ui";
import { Icon } from "./icons";
import { PhotoViewer } from "./photo-viewer";
import { SelectionHeading, SelectionList } from "./selection-list";

/** What just happened to the selection */
type Done = { kind: "sent"; reference: string } | { kind: "saved" } | null;
/** Smallest and largest weight wanted. null means no limit on that side. */
type Range = { from: number | null; to: number | null };
const anyWeight: Range = { from: null, to: null };
const inRange = (n: number, { from, to }: Range) => (from === null || n >= from) && (to === null || n <= to);
type Filters = { category: string | null; purity: Purity; gold: Range; diamond: Range; search: string };
const noFilters: Filters = { category: null, purity: "14K", gold: anyWeight, diamond: anyWeight, search: "" };

export function Catalogue({ customerId, categories, designs }: { customerId: string; categories: Category[]; designs: Design[] }) {
  const [filters, setFilters] = useState(noFilters);
  const { ids, toggle: toggleId, save } = useSelection(customerId);
  const editing = useSelection(savedKey(customerId));
  const savedId = editing.ids[0] ?? null;
  const added = useSelection(purityKey(customerId));
  const purityOf: PurityOf = (id) => purities.find((p) => added.ids.includes(`${id}:${p}`)) ?? "14K";
  const [done, setDone] = useState<Done>(null);
  const [viewing, setViewing] = useState<string | null>(null);
  const panelRef = useRef<HTMLDialogElement>(null);
  const confirmRef = useRef<HTMLDialogElement>(null);

  const change = (next: Partial<Filters>) => setFilters((f) => ({ ...f, ...next }));
  // Designs that were withdrawn since the last visit drop out here.
  const selected = ids.flatMap((id) => designs.find((d) => d.id === id) ?? []);
  const search = filters.search.trim().toLowerCase();
  const visible = designs.filter(
    (d) =>
      (!filters.category || d.category.id === filters.category) &&
      inRange(d.gold[filters.purity], filters.gold) &&
      inRange(d.diamond, filters.diamond) &&
      (!search || d.code.toLowerCase().includes(search)),
  );
  const heading = categories.find((c) => c.id === filters.category)?.name ?? "All Designs";

  const toggle = (id: string) => {
    setDone(null);
    // An emptied selection starts afresh, so it must not overwrite the saved catalogue.
    if (ids.length === 1 && ids[0] === id) editing.save([]);
    const others = added.ids.filter((entry) => !entry.startsWith(`${id}:`));
    added.save(ids.includes(id) ? others : [...others, `${id}:${filters.purity}`]);
    toggleId(id);
  };
  const finish = (result: Done) => {
    save([]);
    editing.save([]);
    added.save([]);
    setDone(result);
  };
  const askToSubmit = () => {
    panelRef.current?.close();
    confirmRef.current?.showModal();
  };
  const filterPanel = <FilterPanel categories={categories} designs={designs} filters={filters} change={change} reset={() => setFilters(noFilters)} />;
  const selectionPanel = <SelectionPanel selected={selected} savedId={savedId} purityOf={purityOf} toggle={toggle} onSubmit={askToSubmit} onSaved={() => finish({ kind: "saved" })} done={done} />;

  return (
    <div className="lg:grid lg:grid-cols-[1fr_280px] lg:gap-x-8 lg:px-10 lg:pb-8 xl:grid-cols-[230px_1fr_300px] xl:pt-8">
      <aside aria-label="Filters" className="hidden xl:sticky xl:top-[102px] xl:block xl:max-h-[calc(100dvh-126px)] xl:self-start xl:overflow-y-auto xl:pr-1">{filterPanel}</aside>
      <details className="group border-b border-line px-4 lg:col-span-2 lg:mb-6 lg:px-0 xl:hidden">
        <summary className="flex list-none items-center justify-between py-3">
          Categories &amp; Filters
          <span className="transition-transform group-open:rotate-180"><Icon name="down" size={14} /></span>
        </summary>
        <div className="pb-6">{filterPanel}</div>
      </details>

      <section aria-labelledby="designs-title" className="px-4 pb-28 pt-6 lg:px-0 lg:pb-16 lg:pt-0">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 id="designs-title" className="text-[24px] uppercase leading-tight lg:text-[28px]">{heading}</h1>
            <p aria-live="polite" className="font-light text-muted">Showing {visible.length} of {designs.length} designs</p>
          </div>
          <label className="flex w-full items-center gap-2 border-b border-ink/40 focus-within:border-ink sm:w-60">
            <Icon name="search" size={18} />
            <span className="sr-only">Search by design number</span>
            <input type="search" value={filters.search} onChange={(e) => change({ search: e.target.value })} placeholder="Search design number" maxLength={60} className="w-full py-2 outline-none" />
          </label>
        </div>
        {visible.length === 0 ? (
          <p className="bg-tile px-4 py-24 text-center font-light">{designs.length === 0 ? "New designs are coming soon." : "No designs match these filters."}</p>
        ) : (
          <ul className="grid grid-cols-2 gap-2 md:grid-cols-3">
            {visible.map((d, i) => <DesignCard key={d.id} design={d} onView={() => setViewing(d.id)} purity={filters.purity} selected={ids.includes(d.id)} onToggle={() => toggle(d.id)} eager={i < 3} />)}
          </ul>
        )}
      </section>

      <aside aria-label="Your selection" className="hidden lg:sticky lg:top-[102px] lg:flex lg:max-h-[calc(100dvh-126px)] lg:flex-col lg:self-start">{selectionPanel}</aside>

      {/* Phones: a bar at the bottom opens the selection */}
      <div className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-4 border-t border-line bg-white px-4 py-3 lg:hidden">
        <p className="text-sm leading-snug">
          {selected.length} selected
          <span className="block font-light text-muted">{[...goldTotals(selected, purityOf).map((t) => `${t.purity} ${grams(t.weight)}`), carats(totals(selected).diamond)].join(" · ")}</span>
        </p>
        <button type="button" onClick={() => panelRef.current?.showModal()} className="btn-dark">View selection</button>
      </div>
      <dialog ref={panelRef} aria-label="Your selection" className="m-0 h-dvh max-h-none w-full max-w-none bg-white lg:hidden">
        <div className="flex h-full flex-col px-4 pb-4">
          <button type="button" aria-label="Close selection" onClick={() => panelRef.current?.close()} className="self-end py-4"><Icon name="close" /></button>
          {selectionPanel}
        </div>
      </dialog>

      {viewing && <PhotoViewer designs={visible} startId={viewing} selectedIds={ids} onToggle={toggle} onClose={() => setViewing(null)} />}
      <ConfirmDialog
        ref={confirmRef}
        selected={selected}
        savedId={savedId}
        purityOf={purityOf}
        onSubmitted={(reference) => {
          finish({ kind: "sent", reference });
          if (window.matchMedia("(max-width: 1023px)").matches) panelRef.current?.showModal();
        }}
      />
    </div>
  );
}

function FilterPanel({ categories, designs, filters, change, reset }: { categories: Category[]; designs: Design[]; filters: Filters; change: (next: Partial<Filters>) => void; reset: () => void }) {
  // The panel is on the page twice (phone and desktop), so each needs its own group.
  const purityGroup = useId();
  const folders = [
    { id: null, name: "All", count: designs.length },
    ...categories.map((c) => ({ ...c, count: designs.filter((d) => d.category.id === c.id).length })),
  ];
  const goldLimit = Math.max(1, Math.ceil(Math.max(0, ...designs.map((d) => d.gold[filters.purity]))));
  const diamondLimit = Math.max(1, Math.ceil(Math.max(0, ...designs.map((d) => d.diamond))));

  return (
    <div className="grid gap-8 md:max-xl:grid-cols-2 md:max-xl:gap-x-12">
      <div className="md:max-xl:row-span-4">
        <h2 className="mb-2 uppercase">Categories</h2>
        <ul>
          {folders.map((c) => (
            <li key={c.id ?? "all"}>
              <button type="button" aria-pressed={filters.category === c.id} onClick={() => change({ category: c.id })} className="flex w-full items-baseline justify-between gap-3 border-b border-line py-2 text-left font-light aria-pressed:border-ink aria-pressed:font-normal">
                {c.name} <span className="text-sm text-muted">{c.count}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <fieldset>
        <legend className="mb-3 uppercase">Gold purity</legend>
        <div className="grid grid-cols-3">
          {purities.map((p) => (
            <label key={p} className="-ml-px cursor-pointer border border-ink/30 py-2 text-center first:ml-0 has-checked:bg-ink has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
              <input type="radio" name={purityGroup} value={p} checked={filters.purity === p} onChange={() => change({ purity: p, gold: anyWeight })} className="sr-only" />
              {p}
            </label>
          ))}
        </div>
      </fieldset>
      <RangeSlider label={`Gold weight (${filters.purity})`} limit={goldLimit} step={0.5} range={filters.gold} format={grams} onChange={(gold) => change({ gold })} />
      <RangeSlider label="Diamond" limit={diamondLimit} step={0.05} range={filters.diamond} format={carats} onChange={(diamond) => change({ diamond })} />
      <button type="button" onClick={reset} className="link-underline justify-self-start pt-2">Reset all filters</button>
    </div>
  );
}

/** Two handles on one line. At either end, that side has no limit. */
function RangeSlider({ label, limit, step, range, format, onChange }: { label: string; limit: number; step: number; range: Range; format: (n: number) => string; onChange: (range: Range) => void }) {
  const from = range.from ?? 0;
  const to = range.to ?? limit;
  const round = (n: number) => Number(n.toFixed(2));
  const shown =
    range.from !== null && range.to !== null ? `${format(from)} to ${format(to)}` : range.from !== null ? `From ${format(from)}` : range.to !== null ? `Up to ${format(to)}` : "All";
  // Each handle stops one step before the other.
  const moveFrom = (n: number) => {
    const next = round(Math.min(n, to - step));
    onChange({ ...range, from: next <= 0 ? null : next });
  };
  const moveTo = (n: number) => {
    const next = round(Math.max(n, from + step));
    onChange({ ...range, to: next >= limit ? null : next });
  };
  // The middle of a 24px handle at this value.
  const at = (n: number) => `calc(12px + (100% - 24px) * ${n / limit})`;

  return (
    <div role="group" aria-label={label}>
      <p className="uppercase">{label}</p>
      <p aria-live="polite" className="mb-2 text-sm font-light text-muted">{shown}</p>
      <div className="relative h-8">
        <div className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-ink/20" />
        <div className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-ink" style={{ left: at(from), right: `calc(100% - ${at(to)})` }} />
        {/* Near the right end the two handles can meet: the one that can still move goes on top. */}
        <input type="range" aria-label={`${label}, from`} aria-valuetext={format(from)} min={0} max={limit} step={step} value={from} onChange={(e) => moveFrom(Number(e.target.value))} className={`range-handle ${from > limit / 2 ? "z-10" : ""}`} />
        <input type="range" aria-label={`${label}, to`} aria-valuetext={format(to)} min={0} max={limit} step={step} value={to} onChange={(e) => moveTo(Number(e.target.value))} className="range-handle" />
      </div>
    </div>
  );
}

function DesignCard({ design, purity, selected, onToggle, onView, eager }: { design: Design; onView: () => void; purity: Purity; selected: boolean; onToggle: () => void; eager: boolean }) {
  return (
    <li className={`flex flex-col bg-tile outline-1 -outline-offset-1 ${selected ? "outline-ink" : "outline-transparent"}`}>
      <div className="relative aspect-square">
        {design.photo ? (
          // Private photo: it needs the login cookie, so the public image resizer cannot fetch it.
          <button type="button" aria-label={`Large photo of ${design.code}`} onClick={onView} className="absolute inset-0 cursor-zoom-in">
            <Image src={design.photo} alt="" fill unoptimized loading={eager ? "eager" : "lazy"} className="object-cover mix-blend-multiply" />
          </button>
        ) : (
          <span className="grid h-full place-items-center text-sm font-light text-muted">Photo coming soon</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3 lg:p-4">
        <p className="text-sm font-light text-muted">{design.category.name}</p>
        <h2 className="mt-1 lg:text-lg">{design.code}</h2>
        <dl className="mb-4 mt-3 space-y-1 border-t border-line pt-3 text-sm">
          {purities.map((p) => (
            <div key={p} className={`flex justify-between ${p === purity ? "" : "font-light text-muted"}`}><dt>{p} gold</dt><dd>{grams(design.gold[p])}</dd></div>
          ))}
          <div className="flex justify-between"><dt>Diamond</dt><dd>{carats(design.diamond)}</dd></div>
        </dl>
        <button type="button" aria-pressed={selected} aria-label={`Select ${design.code}`} onClick={onToggle} className="mt-auto border border-ink py-2.5 text-sm uppercase transition-colors hover:bg-ink hover:text-white aria-pressed:bg-ink aria-pressed:text-white">
          {selected ? "Remove" : "Add"}
        </button>
      </div>
    </li>
  );
}

function SelectionPanel({ selected, savedId, purityOf, toggle, onSubmit, onSaved, done }: { selected: Design[]; savedId: string | null; purityOf: PurityOf; toggle: (id: string) => void; onSubmit: () => void; onSaved: () => void; done: Done }) {
  const { pending, error, run } = useChange(onSaved);
  return (
    <>
      <SelectionHeading title="Your selection" count={selected.length} />
      {selected.length === 0 ? (
        done?.kind === "sent" ? (
          <p role="status" className="mt-4 bg-tile p-4">Thank you. Your selection was sent.<span className="mt-1 block font-light text-muted">Reference: {done.reference}</span></p>
        ) : done?.kind === "saved" ? (
          <p role="status" className="mt-4 bg-tile p-4">Saved, not submitted.<Link href="/catalogue/account/saved" className="mt-1 block py-1 underline underline-offset-4">See saved catalogues</Link></p>
        ) : (
          <p className="py-8 font-light text-muted">Add designs to build your selection.</p>
        )
      ) : (
        <>
          <SelectionList selected={selected} onRemove={toggle} purityOf={purityOf} />
          <button type="button" disabled={pending} onClick={() => run(() => saveCatalogueAction(selected.map((d) => d.id), savedId))} className={`${outlineButton} mb-2 w-full`}>{pending ? "Saving…" : savedId ? "Save changes" : "Save for later"}</button>
          <button type="button" disabled={pending} onClick={onSubmit} className="btn-dark w-full disabled:opacity-60">Submit selection</button>
          <Problem text={error} />
        </>
      )}
    </>
  );
}

function ConfirmDialog({ ref, selected, savedId, purityOf, onSubmitted }: { ref: React.RefObject<HTMLDialogElement | null>; selected: Design[]; savedId: string | null; purityOf: PurityOf; onSubmitted: (reference: string) => void }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const sum = totals(selected);

  const submit = () =>
    startTransition(async () => {
      setError(null);
      try {
        const result = await submitSelectionAction(selected.map((d) => d.id), savedId);
        if ("error" in result) return setError(result.error);
        ref.current?.close();
        onSubmitted(result.reference);
      } catch {
        setError("We could not send your selection. It is still saved. Please try again.");
      }
    });

  return (
    <dialog ref={ref} aria-labelledby="confirm-title" onClose={() => setError(null)} onCancel={(e) => pending && e.preventDefault()} className="m-auto w-[calc(100%-32px)] max-w-md bg-white p-6 lg:p-8">
      <h2 id="confirm-title" className="text-xl uppercase">Submit your selection?</h2>
      <p className="mt-2 font-light text-muted">We will receive your list and contact you about it.</p>
      <dl className="my-6 grid grid-cols-2 gap-2 text-center">
        {[["Designs", selected.length], ...goldTotals(selected, purityOf).map((t) => [`${t.purity} gold`, grams(t.weight)]), ["Diamond", carats(sum.diamond)]].map(([label, value]) => (
          <div key={label} className="bg-tile px-1 py-3"><dt className="text-sm font-light text-muted">{label}</dt><dd className="mt-1">{value}</dd></div>
        ))}
      </dl>
      <p role="alert" className={error ? "mb-4 bg-tile p-4" : "sr-only"}>{error}</p>
      <div className="grid grid-cols-2 gap-3">
        <button type="button" disabled={pending} onClick={() => ref.current?.close()} className="border border-ink py-3 text-[15px] uppercase">Cancel</button>
        <button type="button" disabled={pending} onClick={submit} className="btn-dark px-4 disabled:opacity-60">{pending ? "Sending…" : "Confirm"}</button>
      </div>
    </dialog>
  );
}
