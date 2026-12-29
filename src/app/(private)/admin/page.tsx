import type { Metadata } from "next";
import { AdminCatalogue } from "@/components/admin-catalogue";
import { AdminHeader } from "@/components/admin-header";
import { getAdminCatalogue } from "@/server/designs";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminPage() {
  const { categories, designs } = await getAdminCatalogue();
  return (
    <>
      <AdminHeader current="catalogue" />
      <main id="main" className="flex-1">
        <AdminCatalogue categories={categories} designs={designs} />
      </main>
    </>
  );
}
