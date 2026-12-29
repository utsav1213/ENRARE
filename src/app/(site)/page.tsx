import Image from "next/image";
import { Carousel } from "@/components/carousel";
import { HeroSlider, type HeroSlide } from "@/components/hero-slider";
import { ProductPhoto } from "@/components/product-photo";

const scene = (name: string) => `/placeholder/scenes/${name}.webp`;

const banner = (name: string) => ({ image: `/placeholder/banners/${name}.webp`, phoneImage: `/placeholder/banners/${name}-phone.webp` });

/** Homepage banner. Add, remove or reorder slides here. */
const heroSlides: HeroSlide[] = [
  { ...banner("forever"), title: "Forever starts here", text: "Diamond engagement rings to suit every style", textPosition: "in-image" },
  { ...banner("portrait"), title: "Fine jewellery", text: "Made to be worn every day", textPosition: "left" },
  { ...banner("custom"), title: "Custom jewellery", text: "A piece that’s uniquely yours", textPosition: "in-image" },
  { ...banner("bridal"), title: "Make your mark", text: "Engagement and bridal jewellery", textPosition: "in-image" },
  { ...banner("sketchbook"), title: "From sketch to gold", text: "See how each piece begins", textPosition: "left" },
  { ...banner("navy"), title: "Diamond rings", text: "White, yellow and rose gold", textPosition: "right" },
];
const photos = (name: string) => ({ images: [`/placeholder/iconic/${name}.webp`, `/placeholder/iconic/${name}-turned.webp`] });

const iconic = [
  { ...photos("marquise-ring"), name: "Marquise Solitaire Ring" },
  { ...photos("leaf-earrings"), name: "Leaf Hoop Earrings" },
  { ...photos("vintage-marquise-ring"), name: "Vintage Marquise Ring" },
  { ...photos("three-stone-ring"), name: "Three-Stone Twist Ring" },
  { ...photos("blue-stone-band"), name: "Blue Stone Band" },
  { ...photos("blue-stone-earrings"), name: "Blue Stone Earrings" },
];
const looks = [
  { image: "/placeholder/looks/portrait.webp", alt: "Woman wearing a gold and diamond necklace, ring and bracelets" },
  { image: "/placeholder/looks/telephone-booth.webp", alt: "Two diamond bands beside a red telephone booth at night" },
];
const bridal = [
  { image: scene("solitaire-white-night1400"), name: "Engagement Rings" },
  { image: scene("eternity-rose-night1400"), name: "Eternity Bands" },
];

export default function HomePage() {
  return (
    <>
      <h1 className="sr-only">ENRARE fine diamond jewellery</h1>

      <HeroSlider slides={heroSlides} />

      <section className="px-4 pb-20 pt-9 text-center lg:pb-24">
        <p className="uppercase">Gifts</p>
        <h2 className="mt-2 text-[28px] uppercase leading-tight tracking-normal lg:text-[40px]">Home of the festive season</h2>
      </section>

      <Carousel title="Iconic pieces" itemClass="w-full sm:w-[calc((100%-16px)/2)] lg:w-[calc((100%-48px)/4)]">
        {iconic.map((p) => (
          <div key={p.name} className="group">
            <ProductPhoto images={p.images} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" />
            <span className="mt-4 block px-0.5 lg:px-2.5">{p.name}</span>
          </div>
        ))}
      </Carousel>

      <section aria-label="Our jewellery" className="mt-20 grid gap-5 px-4 md:grid-cols-2 lg:mt-24 lg:px-5">
        {looks.map((look) => (
          <div key={look.image} className="relative aspect-[358/410] md:aspect-[3/4]">
            <Image src={look.image} alt={look.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          </div>
        ))}
      </section>

      <section className="mt-20 px-4 pb-24 lg:mt-24 lg:px-5">
        <h2 className="mb-9 text-[26px] leading-tight tracking-wide lg:text-[34px]">Solitaire &amp; Engagement</h2>
        <div className="grid gap-x-5 gap-y-12 md:grid-cols-2">
          {bridal.map((b) => (
            <div key={b.name} className="text-center">
              <Image src={b.image} alt="" width={1400} height={950} sizes="(min-width: 768px) 50vw, 100vw" className="aspect-square w-full object-cover md:aspect-[690/467]" />
              <p className="mt-4 text-lg tracking-wide">{b.name}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
