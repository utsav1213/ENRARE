import type { Metadata } from "next";
import { Catalogue } from "@/components/catalogue";
import { CustomerHeader } from "@/components/customer-header";
import { requireCustomer } from "@/server/auth";
import { getCatalogue } from "@/server/designs";

export const metadata: Metadata = { title: "Private Catalogue", robots: { index: false, follow: false } };

export default async function CataloguePage() {
  const customer = await requireCustomer();
  const { categories, designs } = await getCatalogue();
  return (
    <>
      <CustomerHeader customer={customer} />
      <main id="main" className="flex-1">
        <Catalogue customerId={customer.id} categories={categories} designs={designs} />
      </main>
    </>
  );
}
