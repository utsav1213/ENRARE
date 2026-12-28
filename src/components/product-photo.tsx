import Image from "next/image";

/**
 * Square product photo that fades to a second photo when the surrounding `group` is hovered.
 * With only one photo, it fades to a close-up of that photo instead. The frame clips it, so it never covers the text.
 */
export function ProductPhoto({ images, sizes, eager = false }: { images: string[]; sizes: string; eager?: boolean }) {
  const closeUp = images.length === 1;
  return (
    <span className="relative block aspect-square overflow-hidden bg-tile">
      <Image src={images[0]} alt="" fill sizes={sizes} loading={eager ? "eager" : "lazy"} className="object-cover" />
      <Image src={images[1] ?? images[0]} alt="" fill sizes={closeUp ? "(min-width: 1024px) 40vw, 100vw" : sizes} className={`tile-reveal object-cover [@media(hover:none)]:hidden ${closeUp ? "scale-[1.45]" : ""}`} />
    </span>
  );
}
