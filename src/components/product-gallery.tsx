"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { SavedProduct } from "@/lib/types";
import { Icon } from "./icons";
import { WishlistButton } from "./wishlist-button";

export function ProductGallery({ item, images }: { item: SavedProduct; images: string[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [zoomed, setZoomed] = useState(images[0]);
  // Until there is real photography, the first image doubles as a close-up to fill the grid.
  const tiles = images.slice(1).map((src) => ({ src, close: false }));
  if (tiles.length > 1) tiles.push({ src: images[0], close: true });

  const zoom = (src: string) => {
    setZoomed(src);
    dialog.current?.showModal();
  };

  return (
    <div>
      <div className="relative bg-tile">
        <Image src={images[0]} alt={item.name} width={900} height={900} preload sizes="(min-width: 1024px) 64vw, 100vw" className="aspect-square w-full object-contain lg:aspect-[922/760]" />
        <div className="absolute right-4 top-4 flex gap-5 lg:right-8 lg:top-8">
          <button type="button" aria-label="Enlarge image" onClick={() => zoom(images[0])}><Icon name="expand" /></button>
          <WishlistButton item={item} />
        </div>
      </div>
      <ul className="mt-1 grid grid-cols-2 gap-0.5 lg:mt-5">
        {tiles.map((t) => (
          <li key={t.src + t.close} className={tiles.length === 1 ? "col-span-2" : ""}>
            <button type="button" aria-label={t.close ? "Enlarge close-up" : "Enlarge image"} onClick={() => zoom(t.src)} className="relative block w-full overflow-hidden bg-tile">
              <Image src={t.src} alt="" width={900} height={900} sizes="(min-width: 1024px) 32vw, 50vw" className={`aspect-square w-full object-cover ${t.close ? "scale-[1.8]" : ""}`} />
            </button>
          </li>
        ))}
      </ul>
      <dialog ref={dialog} aria-label={item.name} className="m-auto max-h-dvh w-[min(96vw,92dvh)] max-w-none bg-tile">
        <button type="button" aria-label="Close" onClick={() => dialog.current?.close()} className="absolute right-4 top-4 z-10 rounded-full bg-white p-2"><Icon name="close" /></button>
        <Image src={zoomed} alt={item.name} width={900} height={900} sizes="96vw" className="aspect-square w-full object-contain" />
      </dialog>
    </div>
  );
}
