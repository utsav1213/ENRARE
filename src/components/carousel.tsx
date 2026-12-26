"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "./icons";

/** Swipeable row with arrows and dots. `itemClass` sets how many show at once. */
export function Carousel({ title, itemClass, children }: { title: string; itemClass: string; children: ReactNode }) {
  const track = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const [stops, setStops] = useState(1);
  const items = Children.toArray(children);

  const step = (el: HTMLUListElement) =>
    el.children.length > 1 ? (el.children[1] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft : el.clientWidth;

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => {
      setStops(Math.round((el.scrollWidth - el.clientWidth) / step(el)) + 1);
      setIndex(Math.round(el.scrollLeft / step(el)));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    el.addEventListener("scroll", measure, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", measure);
    };
  }, []);

  const go = (to: number) => {
    const el = track.current;
    if (el) el.scrollTo({ left: ((to + stops) % stops) * step(el), behavior: "smooth" });
  };

  return (
    <section aria-label={title}>
      <div className="mb-5 flex items-center justify-between px-4 lg:mb-6 lg:px-5">
        <h2 className="text-[26px] leading-tight tracking-wide lg:text-[34px]">{title}</h2>
        {stops > 1 && (
          <div className="flex gap-5 lg:gap-8">
            <button type="button" aria-label={`Previous: ${title}`} onClick={() => go(index - 1)}><Icon name="left" size={26} /></button>
            <button type="button" aria-label={`Next: ${title}`} onClick={() => go(index + 1)}><Icon name="right" size={26} /></button>
          </div>
        )}
      </div>
      <ul ref={track} className="scrollbar-none relative flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 lg:scroll-px-5 lg:px-5">
        {items.map((child, i) => <li key={i} className={`shrink-0 snap-start ${itemClass}`}>{child}</li>)}
      </ul>
      {stops > 1 && (
        <div className="mt-6 flex justify-center gap-2">
          {Array.from({ length: stops }, (_, i) => (
            <button key={i} type="button" aria-label={`${title}: go to slide ${i + 1}`} aria-current={i === index} onClick={() => go(i)} className="p-1">
              <span className={`block size-2 rounded-full ${i === index ? "bg-ink/75" : "bg-line"}`} />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
