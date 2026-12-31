import type { Metadata } from "next";
import Link from "next/link";
import { AdminHeader } from "@/components/admin-header";
import { CatalogueList } from "@/components/catalogue-list";
import { showMobile } from "@/lib/access";
import { getAllSaved } from "@/server/saved";

export const metadata: Metadata = { title: "Saved Catalogues", robots: { index: false, follow: false } };

export default async function AdminSavedPage({ searchParams }: PageProps<"/admin/saved">) {
  const { page: input } = await searchParams;
  const page = typeof input === "string" && /^[1-9]\d{0,5}$/.test(input) ? Number(input) : 1;
  const { saved, hasOlder } = await getAllSaved(page);
  return (
    <>
      <AdminHeader current="saved" />
      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 lg:px-10 lg:py-8">
        <h1 className="text-[24px] uppercase leading-tight lg:text-[28px]">Saved catalogues</h1>
        <p className="mb-6 mt-1 font-light text-muted">Customers saved these but have not submitted them.</p>
        {saved.length === 0 ? (
          <p className="bg-tile px-4 py-24 text-center font-light">{page > 1 ? "Nothing older." : "Nothing saved at the moment."}</p>
        ) : (
          <CatalogueList key={page} label="Saved catalogues" entries={saved.map((s) => ({ ...s, key: s.id, title: s.businessName, about: `${showMobile(s.mobile)} · ${s.date}` }))} />
        )}
        {(page > 1 || hasOlder) && (
          <nav aria-label="Pages" className="mt-6 flex justify-between">
            {page > 1 ? <Link href={`/admin/saved?page=${page - 1}`} className="py-2 underline underline-offset-4">Newer</Link> : <span />}
            {hasOlder && <Link href={`/admin/saved?page=${page + 1}`} className="py-2 underline underline-offset-4">Older</Link>}
          </nav>
        )}
      </main>
    </>
  );
}
