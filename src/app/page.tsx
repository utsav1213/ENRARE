import Image from "next/image";
import Link from "next/link";
import { Carousel } from "@/components/carousel";
import { HeroSlider, type HeroSlide } from "@/components/hero-slider";
import { Icon } from "@/components/icons";
import { ProductPhoto } from "@/components/product-photo";

const scene = (name: string) => `/placeholder/scenes/${name}.webp`;

const banner = (name: string) => ({ image: `/placeholder/banners/${name}.webp`, phoneImage: `/placeholder/banners/${name}-phone.webp` });

/** Homepage banner. Add, remove or reorder slides here. */
const heroSlides: HeroSlide[] = [
  { ...banner("forever"), title: "Forever starts here", text: "Diamond engagement rings to suit every style", action: "Shop engagement rings", href: "/jewellery/engagement-rings", textPosition: "in-image" },
  { ...banner("portrait"), title: "Fine jewellery", text: "Made to be worn every day", action: "Shop jewellery", href: "/jewellery/fine-jewellery", textPosition: "left" },
  { ...banner("custom"), title: "Custom jewellery", text: "A piece that’s uniquely yours", action: "Start your design", href: "/info/book-an-appointment", textPosition: "in-image" },
  { ...banner("bridal"), title: "Make your mark", text: "Engagement and bridal jewellery", action: "Discover engagement", href: "/jewellery/engagement-bridal", textPosition: "in-image" },
  { ...banner("sketchbook"), title: "From sketch to gold", text: "See how each piece begins", action: "Discover our world", href: "/info/world-of-enrare", textPosition: "left" },
  { ...banner("navy"), title: "Diamond rings", text: "White, yellow and rose gold", action: "Shop rings", href: "/jewellery/rings", textPosition: "right" },
];
const photos = (name: string) => ({ images: [`/placeholder/iconic/${name}.webp`, `/placeholder/iconic/${name}-turned.webp`] });

/** These pieces have no product page yet, so each one opens its category. */
const iconic = [
  { ...photos("marquise-ring"), name: "Marquise Solitaire Ring", href: "/jewellery/engagement-rings" },
  { ...photos("leaf-earrings"), name: "Leaf Hoop Earrings", href: "/jewellery/earrings" },
  { ...photos("vintage-marquise-ring"), name: "Vintage Marquise Ring", href: "/jewellery/engagement-rings" },
  { ...photos("three-stone-ring"), name: "Three-Stone Twist Ring", href: "/jewellery/engagement-rings" },
  { ...photos("blue-stone-band"), name: "Blue Stone Band", href: "/jewellery/rings" },
  { ...photos("blue-stone-earrings"), name: "Blue Stone Earrings", href: "/jewellery/earrings" },
];
const looks = [
  { image: "/placeholder/looks/portrait.webp", alt: "Woman wearing a gold and diamond necklace, ring and bracelets", label: "Shop the look", href: "/jewellery/fine-jewellery" },
  { image: "/placeholder/looks/telephone-booth.webp", alt: "Two diamond bands beside a red telephone booth at night", label: "Shop jewellery", href: "/jewellery/rings" },
];
const bridal = [
  { image: scene("solitaire-white-night1400"), name: "Engagement Rings", href: "/jewellery/engagement-rings" },
  { image: scene("eternity-rose-night1400"), name: "Eternity Bands", href: "/jewellery/eternity-bands" },
];

export default function HomePage() {
  return (
    <>
      <h1 className="sr-only">ENRARE fine diamond jewellery</h1>

      <HeroSlider slides={heroSlides} />

      <section className="px-4 pb-20 pt-9 text-center lg:pb-24">
        <p className="uppercase">Gifts</p>
        <h2 className="mt-2 text-[28px] uppercase leading-tight tracking-normal lg:text-[40px]">Home of the festive season</h2>
        <Link href="/jewellery/gifts" className="link-underline mt-6 text-lg">Discover our Selection</Link>
      </section>

      <Carousel title="Iconic pieces" itemClass="w-full sm:w-[calc((100%-16px)/2)] lg:w-[calc((100%-48px)/4)]">
        {iconic.map((p) => (
          <Link key={p.name} href={p.href} className="group block">
            <ProductPhoto images={p.images} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" />
            <span className="mt-4 block px-0.5 lg:px-2.5">{p.name}</span>
          </Link>
        ))}
      </Carousel>

      <section aria-label="Shop by look" className="mt-20 grid gap-5 px-4 md:grid-cols-2 lg:mt-24 lg:px-5">
        {looks.map((look) => (
          <Link key={look.label} href={look.href} className="relative block aspect-[358/410] md:aspect-[3/4]">
            <Image src={look.image} alt={look.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            <span className="absolute bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/95 px-5 py-2 text-sm uppercase md:bottom-auto md:left-auto md:right-3 md:top-6 md:translate-x-0 md:py-2.5 md:text-lg">{look.label}</span>
          </Link>
        ))}
      </section>

      <section className="mt-20 px-4 pb-24 lg:mt-24 lg:px-5">
        <h2 className="mb-9 text-[26px] leading-tight tracking-wide lg:text-[34px]">Solitaire &amp; Engagement</h2>
        <div className="grid gap-x-5 gap-y-12 md:grid-cols-2">
          {bridal.map((b) => (
            <Link key={b.name} href={b.href} className="block text-center">
              <Image src={b.image} alt="" width={1400} height={950} sizes="(min-width: 768px) 50vw, 100vw" className="aspect-square w-full object-cover md:aspect-[690/467]" />
              <span className="link-underline mt-4 text-lg">{b.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <Link href="/info/contact" className="fixed bottom-6 right-5 z-30 flex items-center gap-2 rounded-full bg-ink p-2.5 text-sm text-white lg:right-8 lg:px-5 lg:py-1.5">
        <Icon name="chat" size={18} /> <span className="max-lg:sr-only">Contact us</span>
      </Link>
    </>
  );
}
