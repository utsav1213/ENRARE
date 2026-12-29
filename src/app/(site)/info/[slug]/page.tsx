import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { infoPages } from "@/lib/navigation";

const getTitle = (slug: string) => (Object.hasOwn(infoPages, slug) ? infoPages[slug] : null);

export const generateStaticParams = () => Object.keys(infoPages).map((slug) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/info/[slug]">): Promise<Metadata> {
  return { title: getTitle((await params).slug) ?? undefined };
}

export default async function InfoPage({ params }: PageProps<"/info/[slug]">) {
  const title = getTitle((await params).slug);
  if (!title) notFound();
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center lg:py-36">
      <h1 className="text-[30px] leading-tight tracking-normal lg:text-[38px]">{title}</h1>
      <p className="mb-10 mt-6 text-lg font-light">The content for this page is on its way.</p>
      <Link href="/jewellery/fine-jewellery" className="link-underline">Explore our jewellery</Link>
    </div>
  );
}
