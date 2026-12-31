import type { Metadata } from "next";
import Link from "next/link";
import { CatalogueList } from "@/components/catalogue-list";
import { CustomerHeader } from "@/components/customer-header";
import { SavedActions } from "@/components/saved-actions";
import { requireCustomer } from "@/server/auth";
import { getSaved } from "@/server/saved";

export const metadata: Metadata = { title: "Saved Catalogues", robots: { index: false, follow: false } };

export default async function SavedPage() {
  const customer = await requireCustomer();
  const saved = await getSaved();
  return (
    <>
      <CustomerHeader customer={customer} account />
      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 lg:px-10 lg:py-8">
        <Link href="/catalogue/account" className="mb-4 inline-block py-2 underline underline-offset-4">My Account</Link>
        <h1 className="text-[24px] uppercase leading-tight lg:text-[28px]">Saved catalogues</h1>
        <p className="mb-6 mt-1 font-light text-muted">Saved but not submitted. Press Continue to change or submit one. ENRARE can see what you save.</p>
        {saved.length === 0 ? (
          <p className="bg-tile px-4 py-24 text-center font-light">Nothing saved. Use “Save for later” in your selection.</p>
        ) : (
          <CatalogueList
            label="Saved catalogues"
            entries={saved.map((s) => ({ ...s, key: s.id, title: s.date, about: "Not submitted", actions: <SavedActions customerId={customer.id} savedId={s.id} chosen={s.items.map((d) => ({ id: d.key, purity: d.purity }))} /> }))}
          />
        )}
      </main>
    </>
  );
}
