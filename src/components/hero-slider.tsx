"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./icons";

export type HeroSlide = {
  /** Wide photo for computers, about 1950 x 760. */
  image: string;
  /** Closer crop for phones, about 1000 x 735. */
  phoneImage: string;
  title: string;
  text: string;
  action: string;
  href: string;
  /** Where the text sits on computers. Use "in-image" when the wide photo already contains it. Phones always show it. */
  textPosition: "left" | "right" | "in-image";
};

const textPositions = {
  left: "lg:bottom-14 lg:right-auto lg:w-[38%] lg:pl-12 lg:pr-0 lg:text-left",
  right: "lg:bottom-auto lg:left-auto lg:top-12 lg:w-[36%] lg:pl-0 lg:pr-12 lg:text-left",
  "in-image": "lg:sr-only",
};

const INTERVAL_MS = 5000;
const SWIPE_PX = 40;

/** Full-width banner that moves on by itself and loops. Also works with arrows, dots and swiping. */
export function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  const [move, setMove] = useState<{ current: number; previous: number | null; forward: boolean }>({ current: 0, previous: null, forward: true });
  const [stopped, setStopped] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const { current, previous, forward } = move;
  const playing = !stopped && !hovered && !focused;

  const step = (by: 1 | -1) =>
    setMove((m) => ({ current: (m.current + by + slides.length) % slides.length, previous: m.current, forward: by === 1 }));
  const goTo = (index: number) =>
    setMove((m) => (index === m.current ? m : { current: index, previous: m.current, forward: index > m.current }));

  useEffect(() => {
    if (!playing || slides.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      if (document.hidden) return;
      setMove((m) => ({ current: (m.current + 1) % slides.length, previous: m.current, forward: true }));
    }, INTERVAL_MS);
    return () => clearInterval(timer);
    // `current` restarts the countdown, so a slide chosen by hand gets its full time.
  }, [playing, current, slides.length]);

  const animation = (i: number) => {
    if (i === current) return previous === null ? "" : forward ? "animate-slide-in-right" : "animate-slide-in-left";
    if (i === previous) return forward ? "invisible animate-slide-out-left" : "invisible animate-slide-out-right";
    return "invisible";
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured collections"
      className="relative h-[50dvh] min-h-[380px] touch-pan-y overflow-hidden bg-ink lg:aspect-[2.56] lg:h-auto lg:max-h-[calc(100dvh-108px)] lg:min-h-0"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={(e) => setFocused(e.target.matches(":focus-visible"))}
      onBlur={() => setFocused(false)}
      onTouchStart={(e) => {
        touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }}
      onTouchEnd={(e) => {
        const start = touchStart.current;
        touchStart.current = null;
        if (!start) return;
        const x = e.changedTouches[0].clientX - start.x;
        const y = e.changedTouches[0].clientY - start.y;
        if (Math.abs(x) > SWIPE_PX && Math.abs(x) > Math.abs(y)) step(x < 0 ? 1 : -1);
      }}
    >
      {slides.map((slide, i) => (
        <div key={slide.image} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`} inert={i !== current} className={`absolute inset-0 ${animation(i)}`}>
          <Link href={slide.href} draggable={false} className="group block h-full text-white">
            {/* On phones the photo ends higher up, so the text below doesn't cover the piece. */}
            <span className="absolute inset-x-0 bottom-[32%] top-0 lg:hidden">
              <Image src={slide.phoneImage} alt="" fill loading={i === 0 ? "eager" : "lazy"} sizes="(min-width: 1024px) 1px, 100vw" draggable={false} className="object-cover object-[50%_35%]" />
            </span>
            <Image src={slide.image} alt="" fill loading={i === 0 ? "eager" : "lazy"} sizes="(min-width: 1024px) 100vw, 1px" draggable={false} className="object-cover max-lg:hidden" />
            <span className={`absolute inset-0 bg-gradient-to-t from-ink from-[32%] to-transparent to-55% ${slide.textPosition === "left" ? "lg:bg-gradient-to-tr lg:from-black/75 lg:from-0%" : "lg:hidden"}`} />
            <span className={`absolute inset-x-0 bottom-14 px-6 text-center ${textPositions[slide.textPosition]}`}>
              <span className="block text-[28px] uppercase leading-tight tracking-normal lg:text-[clamp(28px,3vw,44px)]">{slide.title}</span>
              <span className="mt-1 block font-light lg:text-lg">{slide.text}</span>
              <span className="mt-5 inline-block border border-white px-8 py-2.5 text-sm tracking-wider transition-colors duration-300 group-hover:bg-white group-hover:text-ink">{slide.action}</span>
            </span>
          </Link>
        </div>
      ))}

      {slides.length > 1 && (
        <>
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center text-white lg:bottom-5 lg:rounded-full lg:bg-black/45 lg:px-2">
            <button type="button" aria-label="Previous slide" onClick={() => step(-1)} className="hidden p-2 lg:block"><Icon name="left" size={18} /></button>
            {slides.map((slide, i) => (
              <button key={slide.image} type="button" aria-label={`Go to slide ${i + 1}: ${slide.title}`} aria-current={i === current} onClick={() => goTo(i)} className="px-1 py-2.5">
                <span className={`block h-2 rounded-full transition-[width,background-color] duration-300 ${i === current ? "w-7 bg-white" : "w-2 bg-white/50"}`} />
              </button>
            ))}
            <button type="button" aria-label={stopped ? "Play slideshow" : "Pause slideshow"} onClick={() => setStopped((s) => !s)} className="ml-1 p-2">
              <Icon name={stopped ? "play" : "pause"} size={16} />
            </button>
            <button type="button" aria-label="Next slide" onClick={() => step(1)} className="hidden p-2 lg:block"><Icon name="right" size={18} /></button>
          </div>
        </>
      )}
    </section>
  );
}
