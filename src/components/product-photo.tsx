import Image from "next/image";

/** Square product photo that fades to the second photo when the surrounding `group` is hovered. */
export function ProductPhoto({ images, sizes, eager = false }: { images: string[]; sizes: string; eager?: boolean }) {
  return (
    <span className="relative block aspect-square overflow-hidden bg-tile">
      <Image src={images[0]} alt="" fill sizes={sizes} loading={eager ? "eager" : "lazy"} className="object-cover" />
      {images[1] && <Image src={images[1]} alt="" fill sizes={sizes} className="tile-reveal object-cover [@media(hover:none)]:hidden" />}
    </span>
  );
}
