"use client";

import Image from "next/image";
import { useId, useRef, useState, useTransition } from "react";
import { submitSelectionAction } from "@/app/actions";
import { carats, grams, purities, totals, type Category, type Design, type Purity } from "@/lib/designs";
import { useSelection } from "@/lib/selection-store";
import { Icon } from "./icons";

type Filters = { category: string | null; purity: Purity; maxGold: number | null; maxDiamond: number | null; search: string };
const noFilters: Filters = { category: null, purity: "14K", maxGold: null, maxDiamond: null, search: "" };

export function Catalogue({ customerId, categories, designs }: { customerId: string; categories: Category[]; designs: Design[] }) {
  const [filters, setFilters] = useState(noFilters);
  const { ids, toggle, save } = useSelection(customerId);
  const [reference, setReference] = useState<string | null>(null);
  const panelRef = useRef<HTMLDialogElement>(null);
  const confirmRef = useRef<HTMLDialogElement>(null);

  const change = (next: Partial<Filters>) => setFilters((f) => ({ ...f, ...next }));
  // Designs that were withdrawn since the last visit drop out here.
  const selected = ids.flatMap((id) => designs.find((d) => d.id === id) ?? []);
  const search = filters.search.trim().toLowerCase();
  const visible = designs.filter(
    (d) =>
      (!filters.category || d.category.id === filters.category) &&
      (filters.maxGold === null || d.gold[filters.purity] <= filters.maxGold) &&
      (filters.maxDiamond === null || d.diamond <= filters.maxDiamond) &&
      (!search || d.code.toLowerCase().includes(search) || d.name.toLowerCase().includes(search)),
  );
  const heading = categories.find((c) => c.id === filters.category)?.name ?? "All Designs";

  const askToSubmit = () => {
    panelRef.current?.close();
    confirmRef.current?.showModal();
  };
  const filterPanel = <FilterPanel categories={categories} designs={designs} filters={filters} change={change} reset={() => setFilters(noFilters)} />;
  const selectionPanel = <SelectionPanel selected={selected} toggle={toggle} onSubmit={askToSubmit} reference={reference} />;

  return (
    <div className="lg:grid lg:grid-cols-[230px_1fr_300px] lg:gap-8 lg:px-10 lg:py-8">
      <aside aria-label="Filters" className="hidden lg:sticky lg:top-[102px] lg:block lg:max-h-[calc(100dvh-126px)] lg:self-start lg:overflow-y-auto lg:pr-1">{filterPanel}</aside>
      <details className="group border-b border-line px-4 lg:hidden">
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
            <span className="sr-only">Search by item code or name</span>
            <input type="search" value={filters.search} onChange={(e) => change({ search: e.target.value })} placeholder="Search item code" maxLength={60} className="w-full py-2 outline-none" />
          </label>
        </div>
        {visible.length === 0 ? (
          <p className="bg-tile px-4 py-24 text-center font-light">{designs.length === 0 ? "New designs are coming soon." : "No designs match these filters."}</p>
        ) : (
          <ul className="grid grid-cols-2 gap-2 xl:grid-cols-3">
            {visible.map((d, i) => <DesignCard key={d.id} design={d} purity={filters.purity} selected={ids.includes(d.id)} onToggle={() => { setReference(null); toggle(d.id); }} eager={i < 3} />)}
          </ul>
        )}
      </section>

      <aside aria-label="Your selection" className="hidden lg:sticky lg:top-[102px] lg:flex lg:max-h-[calc(100dvh-126px)] lg:flex-col lg:self-start">{selectionPanel}</aside>

      {/* Phones: a bar at the bottom opens the selection */}
      <div className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-4 border-t border-line bg-white px-4 py-3 lg:hidden">
        <p className="text-sm leading-snug">
          {selected.length} selected
          <span className="block font-light text-muted">{grams(totals(selected)["14K"])} · {carats(totals(selected).diamond)}</span>
        </p>
        <button type="button" onClick={() => panelRef.current?.showModal()} className="btn-dark">View selection</button>
      </div>
      <dialog ref={panelRef} aria-label="Your selection" className="m-0 h-dvh max-h-none w-full max-w-none bg-white lg:hidden">
        <div className="flex h-full flex-col px-4 pb-4">
          <button type="button" aria-label="Close selection" onClick={() => panelRef.current?.close()} className="self-end py-4"><Icon name="close" /></button>
          {selectionPanel}
        </div>
      </dialog>

      <ConfirmDialog
        ref={confirmRef}
        selected={selected}
        onSubmitted={(ref) => {
          save([]);
          setReference(ref);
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
    <div className="space-y-8">
      <div>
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
              <input type="radio" name={purityGroup} value={p} checked={filters.purity === p} onChange={() => change({ purity: p, maxGold: null })} className="sr-only" />
              {p}
            </label>
          ))}
        </div>
      </fieldset>
      <Slider label={`Max gold weight (${filters.purity})`} limit={goldLimit} step={0.5} value={filters.maxGold} format={grams} onChange={(maxGold) => change({ maxGold })} />
      <Slider label="Max diamond" limit={diamondLimit} step={0.05} value={filters.maxDiamond} format={carats} onChange={(maxDiamond) => change({ maxDiamond })} />
      <button type="button" onClick={reset} className="link-underline">Reset all filters</button>
    </div>
  );
}

function Slider({ label, limit, step, value, format, onChange }: { label: string; limit: number; step: number; value: number | null; format: (n: number) => string; onChange: (value: number | null) => void }) {
  const shown = value === null ? "All" : `Up to ${format(value)}`;
  return (
    <label className="block">
      <span className="block uppercase">{label}</span>
      <span className="mb-2 block text-sm font-light text-muted">{shown}</span>
      <input
        type="range"
        min={step}
        max={limit}
        step={step}
        value={value ?? limit}
        aria-valuetext={shown}
        onChange={(e) => onChange(Number(e.target.value) >= limit ? null : Number(e.target.value))}
        className="w-full accent-ink"
      />
    </label>
  );
}

function DesignCard({ design, purity, selected, onToggle, eager }: { design: Design; purity: Purity; selected: boolean; onToggle: () => void; eager: boolean }) {
  return (
    <li className={`flex flex-col bg-tile outline-1 -outline-offset-1 ${selected ? "outline-ink" : "outline-transparent"}`}>
      <div className="relative aspect-square">
        {design.photo ? (
          // Private photo: it needs the login cookie, so the public image resizer cannot fetch it.
          <Image src={design.photo} alt={design.name} fill unoptimized loading={eager ? "eager" : "lazy"} className="object-cover mix-blend-multiply" />
        ) : (
          <span className="grid h-full place-items-center text-sm font-light text-muted">Photo coming soon</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3 lg:p-4">
        <p className="text-sm font-light text-muted">{design.category.name}</p>
        <h2 className="mt-1 lg:text-lg">{design.code}</h2>
        <p className="font-light">{design.name}</p>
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

function SelectionPanel({ selected, toggle, onSubmit, reference }: { selected: Design[]; toggle: (id: string) => void; onSubmit: () => void; reference: string | null }) {
  const sum = totals(selected);
  return (
    <>
      <div className="flex items-baseline justify-between border-b border-ink pb-3">
        <h2 className="text-lg uppercase">Your selection</h2>
        <span className="font-light text-muted">{selected.length} {selected.length === 1 ? "design" : "designs"}</span>
      </div>
      {reference && selected.length === 0 && (
        <p role="status" className="mt-4 bg-tile p-4">Thank you. Your selection was sent.<span className="mt-1 block font-light text-muted">Reference: {reference}</span></p>
      )}
      {selected.length === 0 ? (
        !reference && <p className="py-8 font-light text-muted">Add designs to build your selection. It is saved on this device.</p>
      ) : (
        <>
          <ul className="min-h-0 flex-1 overflow-y-auto">
            {selected.map((d) => (
              <li key={d.id} className="flex items-start justify-between gap-3 border-b border-line py-3">
                <div className="min-w-0">
                  <p>{d.code}</p>
                  <p className="truncate font-light">{d.name}</p>
                  <p className="text-sm font-light text-muted">{grams(d.gold["14K"])} · {carats(d.diamond)}</p>
                </div>
                <button type="button" aria-label={`Remove ${d.code}`} onClick={() => toggle(d.id)} className="p-1"><Icon name="close" size={16} /></button>
              </li>
            ))}
          </ul>
          <dl className="space-y-1 py-4">
            <div className="flex justify-between"><dt>Total gold (14K)</dt><dd>{grams(sum["14K"])}</dd></div>
            <div className="flex justify-between"><dt>Total diamond</dt><dd>{carats(sum.diamond)}</dd></div>
          </dl>
          <button type="button" onClick={onSubmit} className="btn-dark w-full">Submit selection</button>
          <p className="mt-2 text-center text-sm font-light text-muted">Saved on this device</p>
        </>
      )}
    </>
  );
}

function ConfirmDialog({ ref, selected, onSubmitted }: { ref: React.RefObject<HTMLDialogElement | null>; selected: Design[]; onSubmitted: (reference: string) => void }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const sum = totals(selected);

  const submit = () =>
    startTransition(async () => {
      setError(null);
      try {
        const result = await submitSelectionAction(selected.map((d) => d.id));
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
      <dl className="my-6 grid grid-cols-3 gap-2 text-center">
        {[["Designs", selected.length], ["14K gold", grams(sum["14K"])], ["Diamond", carats(sum.diamond)]].map(([label, value]) => (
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
