import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { Icon } from "@/components/icons";
import { ProductGallery } from "@/components/product-gallery";
import { ProductPurchase } from "@/components/product-purchase";
import { collectionLabels, metalLabels, productPrice, toSaved } from "@/lib/format";
import { getProductBySlug, getProducts } from "@/server/products";

export async function generateStaticParams() {
  return (await getProducts()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const product = await getProductBySlug((await params).slug);
  return product ? { title: product.name, description: product.description } : {};
}

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const product = await getProductBySlug((await params).slug);
  if (!product) notFound();
  const collection = collectionLabels[product.collection];

  const details = [
    { title: "Diamond details", body: `Metal: ${metalLabels[product.metal]}. Reference: ${product.id}. Full diamond specifications will be added here.` },
    { title: "Shipping & returns", body: "Delivery and returns information will be added here." },
    { title: "ENRARE craftsmanship", body: "The story of how each piece is made will be added here." },
    { title: "Contact us", body: "Our client services details will be added here." },
  ];

  return (
    <>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,922fr)_minmax(0,400fr)] lg:gap-10 lg:px-10 lg:pt-10">
        <ProductGallery item={toSaved(product)} images={product.images} />
        <div className="px-4 lg:sticky lg:top-[100px] lg:self-start lg:px-0">
          <Breadcrumb links={[{ label: "Home", href: "/" }, { label: "Fine Jewellery", href: "/jewellery/fine-jewellery" }, { label: collection, href: `/jewellery/${product.collection}` }]} />
          <p className="mt-5 text-xs uppercase">{collection}</p>
          <h1 className="mt-1 text-[26px] uppercase leading-tight tracking-normal">{product.name}</h1>
          <p className="mt-4 text-lg font-light leading-snug">{product.description}</p>
          <p className="mt-6 text-lg">{productPrice(product)}</p>
          <ProductPurchase item={toSaved(product)} sizes={product.sizes} />
          <div className="mt-8">
            {details.map((d) => (
              <details key={d.title} className="group border-b border-ink/30">
                <summary className="flex list-none items-center justify-between py-6 uppercase">
                  {d.title}
                  <span className="transition-transform group-open:rotate-180"><Icon name="down" size={14} /></span>
                </summary>
                <p className="pb-6 font-light">{d.body}</p>
              </details>
            ))}
          </div>
        </div>
      </div>

      <section className="mx-3 mb-20 mt-20 grid items-center gap-8 bg-tile p-6 md:grid-cols-[3fr_2fr] lg:mt-36 lg:p-10">
        <div className="max-w-2xl self-start">
          <h2 className="text-[28px] leading-tight tracking-wide lg:text-[38px]">Visit us in person</h2>
          <p className="mt-6 text-lg font-light">See each piece up close, try it on, and take your time. Our team will arrange a private appointment around you.</p>
          <Link href="/info/book-an-appointment" className="mt-8 inline-block border border-ink/60 px-8 py-2.5 tracking-wider">Book an appointment</Link>
        </div>
        <Image src="/placeholder/scenes/rings-on-flowers.webp" alt="Rings resting on white flowers" width={900} height={900} sizes="(min-width: 768px) 40vw, 100vw" className="aspect-square w-full object-cover" />
      </section>
    </>
  );
}
