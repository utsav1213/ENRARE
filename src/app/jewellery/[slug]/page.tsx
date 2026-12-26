import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { LandingPage } from "@/components/landing-page";
import { ListingGrid } from "@/components/listing-grid";
import { landings } from "@/lib/landings";
import { getListing, getParentLinks, getShortcuts, listings } from "@/lib/listings";
import { getProductsForListing } from "@/server/products";

export const generateStaticParams = () => listings.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/jewellery/[slug]">): Promise<Metadata> {
  const listing = getListing((await params).slug);
  return listing ? { title: listing.title, description: listing.description } : {};
}

export default async function ListingPage({ params }: PageProps<"/jewellery/[slug]">) {
  const listing = getListing((await params).slug);
  if (!listing) notFound();

  const landing = landings[listing.slug];
  if (landing) return <LandingPage title={listing.title} description={listing.description} landing={landing} />;

  const products = await getProductsForListing(listing);
  const look =
    listing.category === "necklaces"
      ? { image: "/placeholder/scenes/pearls.webp", label: "Shop jewellery", href: "/jewellery/fine-jewellery" }
      : { image: "/placeholder/scenes/blush-ring.webp", label: "Shop the look", href: "/jewellery/engagement-rings" };

  return (
    <>
      <section className="grid lg:grid-cols-3 lg:px-10">
        <div className="order-last self-end px-[22px] pt-3 lg:order-first lg:p-0 lg:pr-12">
          <Breadcrumb links={getParentLinks(listing.slug)} />
          <h1 className="mb-1.5 mt-2 text-2xl leading-tight tracking-normal lg:mb-6 lg:mt-5 lg:text-[36px]">{listing.title}</h1>
          <p className="leading-tight lg:max-w-[330px]">{listing.description}</p>
        </div>
        <div className="relative mx-[22px] aspect-[3/4] lg:col-span-2 lg:mx-0 lg:aspect-[2/1]">
          <Image src={listing.image} alt="" fill preload sizes="(min-width: 1024px) 66vw, 100vw" className="object-cover" />
        </div>
      </section>

      <ul className="scrollbar-none flex gap-2.5 overflow-x-auto px-[22px] py-10 lg:justify-center lg:gap-10 lg:py-12">
        {getShortcuts(listing).map((s) => (
          <li key={s.href} className="w-[150px] shrink-0 text-center lg:w-48">
            <Link href={s.href} className="block">
              <Image src={s.image} alt="" width={384} height={220} className="h-[86px] w-full border border-line object-cover lg:h-[110px]" />
              <span className="mt-3.5 block text-sm leading-tight lg:text-base">{s.label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <ListingGrid key={listing.slug} products={products} look={look} />
    </>
  );
}
