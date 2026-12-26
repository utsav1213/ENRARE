import Image from "next/image";
import Link from "next/link";
import type { Landing } from "@/lib/landings";
import { Breadcrumb } from "./breadcrumb";

function Tiles({ tiles }: { tiles: Landing["tiles"] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-9 lg:grid-cols-3 lg:gap-x-[22px] lg:gap-y-12">
      {tiles.map((t) => (
        <li key={t.title} className="max-lg:last:odd:col-span-2">
          <Link href={t.href} className="group block text-center">
            <Image src={t.image} alt="" width={900} height={900} sizes="(min-width: 1024px) 33vw, 50vw" className="aspect-square w-full bg-tile object-cover" />
            <span className="mt-5 block text-lg leading-snug lg:mt-6 lg:text-xl">{t.title}</span>
            <span className="mt-4 inline-block border border-ink px-7 py-3 text-[13px] tracking-wider transition-colors duration-300 group-hover:bg-ink group-hover:text-white lg:px-8">{t.action}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function LandingPage({ title, description, landing }: { title: string; description: string; landing: Landing }) {
  const { feature, more } = landing;
  return (
    <div className="px-3 pb-20">
      <div className="flex flex-col items-center pb-10 pt-7 text-center lg:pb-12">
        <div className="text-sm"><Breadcrumb links={[{ label: "Home", href: "/" }]} /></div>
        <h1 className="mt-8 text-2xl uppercase leading-tight tracking-normal">{title}</h1>
        <p className="mt-2 max-w-[950px] px-4 font-light lg:text-lg">{description}</p>
      </div>
      <Tiles tiles={landing.tiles} />
      <section className="mt-20 text-center lg:mt-32">
        <h2 className="text-[26px] leading-tight tracking-normal lg:text-[34px]">{feature.title}</h2>
        <Link href={feature.href} aria-label={`Discover ${feature.title}`} className="mt-5 inline-block border border-ink/50 px-10 py-1.5 text-[13px] tracking-wider transition-colors duration-300 hover:bg-ink hover:text-white">Discover</Link>
        <Image src={feature.image} alt="" width={1800} height={900} sizes="100vw" className="mt-6 aspect-[2/1] w-full object-cover" />
      </section>
      <section className="mt-14 lg:mt-20">
        <h2 className="mb-6 text-center text-lg uppercase tracking-normal lg:text-[21px]">{more.title}</h2>
        <Tiles tiles={more.tiles} />
      </section>
    </div>
  );
}
