import Link from "next/link";
import { adminLogoutAction } from "@/app/admin-actions";

const pages = [
  { key: "catalogue", label: "Catalogue", href: "/admin" },
  { key: "customers", label: "Customers", href: "/admin/customers" },
  { key: "submissions", label: "Submissions", href: "/admin/submissions" },
  { key: "saved", label: "Saved", href: "/admin/saved" },
] as const;

export function AdminHeader({ current }: { current: (typeof pages)[number]["key"] }) {
  return (
    <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-x-8 bg-white px-4 shadow-[0_1px_3px_rgb(0_0_0/0.08)] sm:h-[54px] lg:h-[78px] lg:px-10">
      <p className="max-sm:py-2.5">
        <span className="block font-logo text-[23px] font-medium leading-none tracking-[0.12em] lg:text-[34px]">ENRARE</span>
        <span className="mt-1.5 block text-[10px] leading-none tracking-[0.5em]">ADMIN</span>
      </p>
      <nav aria-label="Admin" className="flex gap-6 max-sm:justify-between max-sm:gap-3 max-sm:order-last max-sm:w-full sm:mr-auto">
        {pages.map((p) => (
          <Link key={p.key} href={p.href} aria-current={p.key === current ? "page" : undefined} className="border-b border-transparent py-2 aria-[current=page]:border-ink">{p.label}</Link>
        ))}
      </nav>
      <div className="flex items-center gap-5 whitespace-nowrap">
        <Link href="/" className="py-2 underline underline-offset-4">Home</Link>
        <form action={adminLogoutAction}>
          <button type="submit" className="py-2 underline underline-offset-4">Log out</button>
        </form>
      </div>
    </header>
  );
}
