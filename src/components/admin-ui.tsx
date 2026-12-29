"use client";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";

export const inputClass = "mt-1 w-full border border-ink/40 bg-white px-3 py-2.5 outline-none focus:border-ink";
export const outlineButton = "border border-ink px-4 py-3 text-[15px] uppercase transition-colors hover:bg-ink hover:text-white disabled:opacity-60";

/** Runs a server change, showing its error message if it is refused. */
export function useChange(onDone?: () => void) {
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

export function Dialog({ title, busy, onClose, children }: { title: string; busy: boolean; onClose: () => void; children: ReactNode }) {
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

export function Buttons({ pending, action, onClose, disabled = false }: { pending: boolean; action: string; onClose: () => void; disabled?: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-3 pt-2">
      <button type="button" disabled={pending} onClick={onClose} className={outlineButton}>Cancel</button>
      <button type="submit" disabled={pending || disabled} className="btn-dark px-4 disabled:opacity-60">{pending ? "Please wait…" : action}</button>
    </div>
  );
}

export const Problem = ({ text }: { text: string | null }) => <p role="alert" className={text ? "bg-tile p-4" : "sr-only"}>{text}</p>;

export function DeleteDialog({ title, text, blocked = false, work, onClose }: { title: string; text: string; blocked?: boolean; work: () => Promise<string | null>; onClose: () => void }) {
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
