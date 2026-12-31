import type { Metadata } from "next";
import Link from "next/link";
import { CatalogueList } from "@/components/catalogue-list";
import { CustomerHeader } from "@/components/customer-header";
import { requireCustomer } from "@/server/auth";
import { countHistory, getHistory } from "@/server/submissions";

export const metadata: Metadata = { title: "Submitted Catalogues", robots: { index: false, follow: false } };

export default async function SubmittedPage({ searchParams }: PageProps<"/catalogue/account/submitted">) {
  const customer = await requireCustomer();
  const { page: input } = await searchParams;
  const page = typeof input === "string" && /^[1-9]\d{0,5}$/.test(input) ? Number(input) : 1;
  const [{ history, hasOlder }, total] = await Promise.all([getHistory(page), countHistory()]);
  return (
    <>
      <CustomerHeader customer={customer} account />
      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 lg:px-10 lg:py-8">
        <Link href="/catalogue/account" className="mb-4 inline-block py-2 underline underline-offset-4">My Account</Link>
        <h1 className="text-[24px] uppercase leading-tight lg:text-[28px]">Submitted catalogues</h1>
        <p className="mb-6 mt-1 font-light text-muted">{total === 0 ? "The selections you send us appear here." : `You have submitted ${total} so far.`}</p>
        {history.length === 0 ? (
          <p className="bg-tile px-4 py-24 text-center font-light">{page > 1 ? "Nothing older." : "Nothing submitted yet."}</p>
        ) : (
          <CatalogueList key={page} label="Past selections" entries={history.map((h) => ({ ...h, key: h.reference, title: h.date, about: h.reference }))} />
        )}
        {(page > 1 || hasOlder) && (
          <nav aria-label="Pages" className="mt-6 flex justify-between">
            {page > 1 ? <Link href={`/catalogue/account/submitted?page=${page - 1}`} className="py-2 underline underline-offset-4">Newer</Link> : <span />}
            {hasOlder && <Link href={`/catalogue/account/submitted?page=${page + 1}`} className="py-2 underline underline-offset-4">Older</Link>}
          </nav>
        )}
      </main>
    </>
  );
}
