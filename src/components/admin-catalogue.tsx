"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { deleteCategoryAction, deleteDesignAction, saveCategoryAction, saveDesignAction, setDesignHiddenAction } from "@/app/admin-actions";
import { carats, grams, purities, totals, type AdminDesign, type Category } from "@/lib/designs";
import { ADMIN_SELECTION, useSelection } from "@/lib/selection-store";
import { shrinkPhoto } from "@/lib/shrink-photo";
import { Icon } from "./icons";
import { SelectionHeading, SelectionList } from "./selection-list";

type Open =
  | { kind: "category"; category: Category | null }
  | { kind: "design"; design: AdminDesign | null }
  | { kind: "delete-category"; category: Category }
  | { kind: "delete-design"; design: AdminDesign }
  | null;

const inputClass = "mt-1 w-full border border-ink/40 bg-white px-3 py-2.5 outline-none focus:border-ink";
const outlineButton = "border border-ink px-4 py-3 text-[15px] uppercase transition-colors hover:bg-ink hover:text-white disabled:opacity-60";

/** Runs a server change, showing its error message if it is refused. */
function useChange(onDone?: () => void) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const run = (work: () => Promise<string | null>) =>
    startTransition(async () => {
      setError(null);
      try {
        const problem = await work();
        if (problem) setError(problem);
        else onDone?.();
      } catch {
        setError("That did not work. Please check your connection and try again.");
      }
    });
  return { pending, error, setError, run };
}

export function AdminCatalogue({ categories, designs }: { categories: Category[]; designs: AdminDesign[] }) {
  const [folder, setFolder] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState<Open>(null);
  const close = () => setOpen(null);
  const { ids, toggle, save } = useSelection(ADMIN_SELECTION);
  const selected = ids.flatMap((id) => designs.find((d) => d.id === id) ?? []);
  const panelRef = useRef<HTMLDialogElement>(null);

  const current = categories.find((c) => c.id === folder) ?? null;
  const count = (id: string) => designs.filter((d) => d.category.id === id).length;
  const text = search.trim().toLowerCase();
  const visible = designs.filter(
    (d) => (!current || d.category.id === current.id) && (!text || d.code.toLowerCase().includes(text) || d.name.toLowerCase().includes(text)),
  );

  const pdfPanel = (
    <>
      <SelectionHeading title="PDF selection" count={selected.length} />
      {selected.length === 0 ? (
        <p className="py-8 font-light text-muted">Use “Add to PDF” on the designs you want in the PDF.</p>
      ) : (
        <>
          <SelectionList selected={selected} onRemove={toggle} />
          <Link href="/admin/pdf" className="btn-dark w-full">Generate PDF</Link>
          <button type="button" onClick={() => save([])} className="mt-1 self-center p-3 underline underline-offset-4">Remove all</button>
        </>
      )}
    </>
  );

  return (
    <div className="px-4 pb-28 pt-6 lg:grid lg:grid-cols-[1fr_300px] lg:gap-8 lg:px-10 lg:py-8">
      <div className="min-w-0">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-[24px] uppercase leading-tight lg:text-[28px]">Catalogue</h1>
          <div className="flex flex-wrap gap-3 max-sm:w-full max-sm:*:flex-1">
            <button type="button" onClick={() => setOpen({ kind: "category", category: null })} className={outlineButton}>New folder</button>
            <button type="button" disabled={categories.length === 0} onClick={() => setOpen({ kind: "design", design: null })} className="btn-dark disabled:opacity-60 max-sm:px-3">Upload design</button>
          </div>
        </div>

        <ul aria-label="Folders" className="mb-6 flex gap-2 overflow-x-auto pb-1 scrollbar-none lg:flex-wrap">
          {[{ id: null, name: "All", total: designs.length }, ...categories.map((c) => ({ ...c, total: count(c.id) }))].map((c) => (
            <li key={c.id ?? "all"}>
              <button type="button" aria-pressed={(current?.id ?? null) === c.id} onClick={() => setFolder(c.id)} className="whitespace-nowrap border border-line px-4 py-2 font-light aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white">
                {c.name} <span className="ml-1 text-sm opacity-70">{c.total}</span>
              </button>
            </li>
          ))}
        </ul>

        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
            <h2 className="text-lg uppercase">{current?.name ?? "All designs"}</h2>
            {current && (
              <>
                <button type="button" onClick={() => setOpen({ kind: "category", category: current })} className="underline underline-offset-4">Rename</button>
                <button type="button" onClick={() => setOpen({ kind: "delete-category", category: current })} className="underline underline-offset-4">Delete folder</button>
              </>
            )}
          </div>
          <label className="flex w-full items-center gap-2 border-b border-ink/40 focus-within:border-ink sm:w-60">
            <Icon name="search" size={18} />
            <span className="sr-only">Search by item code or name</span>
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search item code" maxLength={60} className="w-full py-2 outline-none" />
          </label>
        </div>

        {visible.length === 0 ? (
          <p className="bg-tile px-4 py-24 text-center font-light">{text ? "No designs match your search." : "No designs here yet."}</p>
        ) : (
          <ul aria-label="Designs" className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-4">
            {visible.map((d) => (
              <DesignCard key={d.id} design={d} selected={ids.includes(d.id)} onToggle={() => toggle(d.id)} onEdit={() => setOpen({ kind: "design", design: d })} onDelete={() => setOpen({ kind: "delete-design", design: d })} />
            ))}
          </ul>
        )}
      </div>

      <aside aria-label="PDF selection" className="hidden lg:sticky lg:top-[102px] lg:flex lg:max-h-[calc(100dvh-126px)] lg:flex-col lg:self-start">{pdfPanel}</aside>

      {/* Phones: a bar at the bottom opens the PDF selection */}
      <div className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-4 border-t border-line bg-white px-4 py-3 lg:hidden">
        <p className="text-sm leading-snug">
          {selected.length} in PDF
          <span className="block font-light text-muted">{grams(totals(selected)["14K"])} · {carats(totals(selected).diamond)}</span>
        </p>
        <button type="button" onClick={() => panelRef.current?.showModal()} className="btn-dark">View PDF list</button>
      </div>
      <dialog ref={panelRef} aria-label="PDF selection" className="m-0 h-dvh max-h-none w-full max-w-none bg-white lg:hidden">
        <div className="flex h-full flex-col px-4 pb-4">
          <button type="button" aria-label="Close PDF selection" onClick={() => panelRef.current?.close()} className="self-end py-4"><Icon name="close" /></button>
          {pdfPanel}
        </div>
      </dialog>

      {open?.kind === "category" && <CategoryDialog category={open.category} onClose={close} />}
      {open?.kind === "design" && <DesignDialog design={open.design} categories={categories} folder={current?.id} onClose={close} />}
      {open?.kind === "delete-category" && (
        <DeleteDialog
          title={`Delete ${open.category.name}?`}
          text={count(open.category.id) > 0 ? "This folder still has designs. Move or delete them first." : "This empty folder will be removed."}
          blocked={count(open.category.id) > 0}
          work={() => deleteCategoryAction(open.category.id)}
          onClose={close}
        />
      )}
      {open?.kind === "delete-design" && (
        <DeleteDialog
          title={`Delete ${open.design.code}?`}
          text="The design and its photo will be removed for good. To take it out of the catalogue for a while, use Hide instead."
          work={() => deleteDesignAction(open.design.id)}
          onClose={close}
        />
      )}
    </div>
  );
}

function DesignCard({ design, selected, onToggle, onEdit, onDelete }: { design: AdminDesign; selected: boolean; onToggle: () => void; onEdit: () => void; onDelete: () => void }) {
  const { pending, error, run } = useChange();
  return (
    <li className={`flex flex-col bg-tile outline-1 -outline-offset-1 ${selected ? "outline-ink" : "outline-transparent"}`}>
      <div className={`relative aspect-square ${design.hidden ? "opacity-40" : ""}`}>
        {design.photo ? (
          <Image src={design.photo} alt={design.name} fill unoptimized className="object-cover mix-blend-multiply" />
        ) : (
          <span className="grid h-full place-items-center text-sm font-light text-muted">No photo yet</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3">
        <p className="flex items-baseline justify-between gap-2">
          <span className="lg:text-lg">{design.code}</span>
          {design.hidden && <span className="bg-ink px-2 text-sm text-white">Hidden</span>}
        </p>
        <p className="font-light">{design.name}</p>
        <p className="text-sm font-light text-muted">{design.category.name}</p>
        <dl className="mb-3 mt-3 space-y-1 border-t border-line pt-3 text-sm font-light">
          {purities.map((p) => <div key={p} className="flex justify-between"><dt>{p} gold</dt><dd>{grams(design.gold[p])}</dd></div>)}
          <div className="flex justify-between"><dt>Diamond</dt><dd>{carats(design.diamond)}</dd></div>
        </dl>
        <button type="button" aria-pressed={selected} aria-label={`Add ${design.code} to PDF`} onClick={onToggle} className="mb-1 mt-auto border border-ink py-2.5 text-sm uppercase transition-colors hover:bg-ink hover:text-white aria-pressed:bg-ink aria-pressed:text-white">
          {selected ? "Remove" : "Add to PDF"}
        </button>
        <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 text-sm">
          <button type="button" aria-label={`Edit ${design.code}`} onClick={onEdit} className="py-2 underline underline-offset-4">Edit</button>
          <button type="button" disabled={pending} aria-label={`${design.hidden ? "Show" : "Hide"} ${design.code}`} onClick={() => run(() => setDesignHiddenAction(design.id, !design.hidden))} className="py-2 underline underline-offset-4 disabled:opacity-60">
            {design.hidden ? "Show" : "Hide"}
          </button>
          <button type="button" aria-label={`Delete ${design.code}`} onClick={onDelete} className="py-2 underline underline-offset-4">Delete</button>
        </div>
        {error && <p role="alert" className="mt-2 text-sm">{error}</p>}
      </div>
    </li>
  );
}

function Dialog({ title, busy, onClose, children }: { title: string; busy: boolean; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);
  return (
    <dialog ref={ref} aria-label={title} onClose={onClose} onCancel={(e) => busy && e.preventDefault()} className="m-auto max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-lg overflow-y-auto bg-white p-6 lg:p-8">
      <h2 className="mb-5 text-xl uppercase">{title}</h2>
      {children}
    </dialog>
  );
}

function Buttons({ pending, action, onClose, disabled = false }: { pending: boolean; action: string; onClose: () => void; disabled?: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-3 pt-2">
      <button type="button" disabled={pending} onClick={onClose} className={outlineButton}>Cancel</button>
      <button type="submit" disabled={pending || disabled} className="btn-dark px-4 disabled:opacity-60">{pending ? "Please wait…" : action}</button>
    </div>
  );
}

const Problem = ({ text }: { text: string | null }) => <p role="alert" className={text ? "bg-tile p-4" : "sr-only"}>{text}</p>;

function CategoryDialog({ category, onClose }: { category: Category | null; onClose: () => void }) {
  const { pending, error, run } = useChange(onClose);
  return (
    <Dialog title={category ? "Rename folder" : "New folder"} busy={pending} onClose={onClose}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          const name = String(new FormData(e.currentTarget).get("name") ?? "");
          run(() => saveCategoryAction(category?.id ?? null, name));
        }}
      >
        <label className="block">
          Folder name
          <input required name="name" maxLength={60} defaultValue={category?.name} placeholder="Bridal Necklace" className={inputClass} />
        </label>
        <Problem text={error} />
        <Buttons pending={pending} action="Save folder" onClose={onClose} />
      </form>
    </Dialog>
  );
}

function DeleteDialog({ title, text, blocked = false, work, onClose }: { title: string; text: string; blocked?: boolean; work: () => Promise<string | null>; onClose: () => void }) {
  const { pending, error, run } = useChange(onClose);
  return (
    <Dialog title={title} busy={pending} onClose={onClose}>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); run(work); }}>
        <p className="font-light">{text}</p>
        <Problem text={error} />
        <Buttons pending={pending} disabled={blocked} action="Delete" onClose={onClose} />
      </form>
    </Dialog>
  );
}

function DesignDialog({ design, categories, folder, onClose }: { design: AdminDesign | null; categories: Category[]; folder?: string; onClose: () => void }) {
  const { pending, error, setError, run } = useChange(onClose);
  const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [preparing, setPreparing] = useState(false);

  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo.url); }, [photo]);

  const choosePhoto = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setPreparing(true);
    const blob = await shrinkPhoto(file);
    setPreparing(false);
    if (blob) setPhoto({ blob, url: URL.createObjectURL(blob) });
    else setError("This photo could not be opened. Please use a JPG, PNG or WebP picture.");
  };
  const preview = photo?.url ?? design?.photo;

  return (
    <Dialog title={design ? `Edit ${design.code}` : "Upload design"} busy={pending} onClose={onClose}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          if (design) form.set("id", design.id);
          if (photo) form.set("photo", photo.blob, "photo.jpg");
          run(() => saveDesignAction(form));
        }}
      >
        <div className="flex items-center gap-4">
          <div className="relative size-28 shrink-0 bg-tile">
            {preview && <Image src={preview} alt="Photo preview" fill unoptimized className="object-cover" />}
          </div>
          <label className="block min-w-0 flex-1">
            Photo
            {/* No name: only the smaller copy is sent. */}
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => choosePhoto(e.target.files?.[0])} className="mt-1 block w-full text-sm font-light file:mr-3 file:cursor-pointer file:border file:border-solid file:border-ink file:bg-white file:px-3 file:py-2" />
            <span className="mt-1 block text-sm font-light text-muted">{preparing ? "Preparing photo…" : "JPG, PNG or WebP"}</span>
          </label>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <label className="block">
            Item code
            <input required name="code" maxLength={20} autoCapitalize="characters" defaultValue={design?.code} placeholder="LR-209" className={`${inputClass} uppercase placeholder:normal-case`} />
          </label>
          <label className="block">
            Folder
            <select required name="category" defaultValue={design?.category.id ?? folder ?? ""} className={inputClass}>
              <option value="" disabled>Choose</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
        </div>
        <label className="block">
          Name
          <input required name="name" maxLength={100} defaultValue={design?.name} className={inputClass} />
        </label>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {([["w9", "9K (g)", design?.gold["9K"]], ["w14", "14K (g)", design?.gold["14K"]], ["w18", "18K (g)", design?.gold["18K"]], ["diamond", "Diamond (ct)", design?.diamond]] as const).map(([name, label, value]) => (
            <label key={name} className="block min-w-0">
              <span className="block whitespace-nowrap">{label}</span>
              <input required type="number" inputMode="decimal" name={name} min={name === "diamond" ? 0 : 0.01} max={name === "diamond" ? 9999 : 99999} step={0.01} defaultValue={value} className={inputClass} />
            </label>
          ))}
        </div>
        <Problem text={error} />
        <Buttons pending={pending} disabled={preparing} action="Save design" onClose={onClose} />
      </form>
    </Dialog>
  );
}
