"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { carats, grams, purities, type Design } from "@/lib/designs";
import { Icon } from "./icons";

const arrow = "absolute top-1/2 grid size-12 -translate-y-1/2 place-items-center bg-white/90 transition-colors hover:bg-ink hover:text-white";

/** One large photo at a time, with the details and the add button beside it (below it on phones). Buttons, arrow keys and swiping go to the next or previous design in the list. */
export function PhotoViewer({ designs, startId, selectedIds, addLabel = "Add", onToggle, onClose }: { designs: Design[]; startId: string; selectedIds: string[]; addLabel?: string; onToggle: (id: string) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | null>(null);
  const [slides] = useState(() => designs.filter((d) => d.photo));
  const [index, setIndex] = useState(() => Math.max(0, slides.findIndex((d) => d.id === startId)));
  const design = slides[index];
  const several = slides.length > 1;
  const move = (step: number) => setIndex((i) => (i + step + slides.length) % slides.length);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  // Fetch the photos on both sides early, so the next one appears at once.
  useEffect(() => {
    for (const step of [1, -1]) {
      const photo = slides[(index + step + slides.length) % slides.length]?.photo;
      if (photo) new window.Image().src = photo;
    }
  }, [index, slides]);

  if (!design?.photo) return null;
  const selected = selectedIds.includes(design.id);
  return (
    <dialog
      ref={ref}
      aria-label="Large photo"
      onClose={onClose}
      onKeyDown={(e) => {
        if (several && e.key === "ArrowRight") move(1);
        if (several && e.key === "ArrowLeft") move(-1);
      }}
      className="m-0 h-dvh max-h-none w-full max-w-none bg-white"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between py-1 pl-4 pr-2 lg:pl-10 lg:pr-8">
          <p className="font-light text-muted">{index + 1} / {slides.length}</p>
          <button type="button" aria-label="Close large photo" onClick={() => ref.current?.close()} className="p-3"><Icon name="close" /></button>
        </div>
        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          <div
            className="relative min-h-0 touch-pinch-zoom bg-tile max-md:aspect-square md:flex-1"
            onTouchStart={(e) => { touchX.current = e.touches.length === 1 ? e.touches[0].clientX : null; }}
            onTouchEnd={(e) => {
              const moved = touchX.current === null ? 0 : e.changedTouches[0].clientX - touchX.current;
              touchX.current = null;
              if (several && Math.abs(moved) > 50) move(moved < 0 ? 1 : -1);
            }}
          >
            <Image key={design.id} src={design.photo} alt={`Design ${design.code}`} fill unoptimized loading="eager" draggable={false} className="object-contain mix-blend-multiply" />
            {several && (
              <>
                <button type="button" aria-label="Previous design" onClick={() => move(-1)} className={`${arrow} left-2 lg:left-10`}><Icon name="left" /></button>
                <button type="button" aria-label="Next design" onClick={() => move(1)} className={`${arrow} right-2 lg:right-10`}><Icon name="right" /></button>
              </>
            )}
          </div>
          <div className="shrink-0 px-4 py-5 md:flex md:w-[260px] md:flex-col md:justify-center md:overflow-y-auto md:px-6 lg:w-[340px] lg:px-10">
            <div className="flex items-center justify-between gap-4 md:contents">
              <div aria-live="polite">
                <p className="font-light text-muted">{design.category.name}</p>
                <h2 className="text-xl lg:text-2xl">{design.code}</h2>
              </div>
              <button type="button" aria-pressed={selected} aria-label={`Select ${design.code}`} onClick={() => onToggle(design.id)} className="min-w-32 border border-ink bg-ink px-4 py-3 text-[15px] uppercase text-white transition-colors aria-pressed:bg-white aria-pressed:text-ink md:order-last md:mt-6 md:w-full">
                {selected ? "Remove" : addLabel}
              </button>
            </div>
            <dl className="mt-4 space-y-2 border-t border-line pt-4">
              {[...purities.map((p) => [`${p} gold`, grams(design.gold[p])]), ["Diamond", carats(design.diamond)]].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4"><dt className="font-light text-muted">{label}</dt><dd>{value}</dd></div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </dialog>
  );
}
