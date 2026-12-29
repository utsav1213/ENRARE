import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin-login-form";
import { isAdmin } from "@/server/auth";

export const metadata: Metadata = { title: "Admin Login", robots: { index: false, follow: false } };

export default async function AdminLoginPage() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main id="main" className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-5 py-14">
      <p className="mb-10 text-center">
        <span className="block pl-[0.12em] font-logo text-[38px] font-medium leading-none tracking-[0.12em]">ENRARE</span>
        <span className="mt-2 block pl-[0.5em] text-[10px] leading-none tracking-[0.5em]">ADMIN</span>
      </p>
      <h1 className="sr-only">Admin login</h1>
      <AdminLoginForm />
      <p className="mt-6 border-t border-line pt-4 text-center">
        <Link href="/login" className="inline-block p-3 underline underline-offset-4">Customer login</Link>
      </p>
    </main>
  );
}
