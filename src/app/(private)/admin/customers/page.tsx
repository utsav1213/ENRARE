import type { Metadata } from "next";
import { AdminCustomers } from "@/components/admin-customers";
import { AdminHeader } from "@/components/admin-header";
import { getCustomers } from "@/server/admin-customers";

export const metadata: Metadata = { title: "Customers", robots: { index: false, follow: false } };

export default async function CustomersPage() {
  const customers = await getCustomers();
  return (
    <>
      <AdminHeader current="customers" />
      <main id="main" className="flex-1">
        <AdminCustomers customers={customers} />
      </main>
    </>
  );
}
