import type { Metadata } from "next";
import { logoutAction } from "@/app/actions";
import { Catalogue } from "@/components/catalogue";
import { requireCustomer } from "@/server/auth";
import { getCatalogue } from "@/server/designs";

export const metadata: Metadata = { title: "Private Catalogue", robots: { index: false, follow: false } };

export default async function CataloguePage() {
  const customer = await requireCustomer();
  const { categories, designs } = await getCatalogue();
  return (
    <>
      <header className="sticky top-0 z-30 flex h-[54px] items-center justify-between gap-4 bg-white px-4 shadow-[0_1px_3px_rgb(0_0_0/0.08)] lg:h-[78px] lg:px-10">
        <p>
          <span className="block font-logo text-[23px] font-medium leading-none tracking-[0.12em] lg:text-[34px]">ENRARE</span>
          <span className="mt-1.5 hidden text-[10px] leading-none tracking-[0.42em] lg:block">PRIVATE CATALOGUE</span>
        </p>
        <div className="flex min-w-0 items-center gap-4 lg:gap-6">
          <p className="min-w-0 text-right text-sm leading-tight">
            <span className="block truncate">{customer.businessName}</span>
            <span className="font-light text-muted">{customer.mobile}</span>
          </p>
          <form action={logoutAction}>
            <button type="submit" className="whitespace-nowrap underline underline-offset-4">Log out</button>
          </form>
        </div>
      </header>
      <main id="main" className="flex-1">
        <Catalogue customerId={customer.id} categories={categories} designs={designs} />
      </main>
    </>
  );
}
