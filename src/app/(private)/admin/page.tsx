import type { Metadata } from "next";
import { adminLogoutAction } from "@/app/admin-actions";
import { AdminCatalogue } from "@/components/admin-catalogue";
import { getAdminCatalogue } from "@/server/designs";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminPage() {
  const { categories, designs } = await getAdminCatalogue();
  return (
    <>
      <header className="sticky top-0 z-30 flex h-[54px] items-center justify-between bg-white px-4 shadow-[0_1px_3px_rgb(0_0_0/0.08)] lg:h-[78px] lg:px-10">
        <p>
          <span className="block font-logo text-[23px] font-medium leading-none tracking-[0.12em] lg:text-[34px]">ENRARE</span>
          <span className="mt-1.5 block text-[10px] leading-none tracking-[0.5em]">ADMIN</span>
        </p>
        <form action={adminLogoutAction}>
          <button type="submit" className="underline underline-offset-4">Log out</button>
        </form>
      </header>
      <main id="main" className="flex-1">
        <AdminCatalogue categories={categories} designs={designs} />
      </main>
    </>
  );
}
