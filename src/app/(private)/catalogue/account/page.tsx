import type { Metadata } from "next";
import Link from "next/link";
import { CustomerHeader } from "@/components/customer-header";
import { Icon } from "@/components/icons";
import { accessUntil, showMobile } from "@/lib/access";
import { requireCustomer } from "@/server/auth";
import { countSaved } from "@/server/saved";
import { countHistory } from "@/server/submissions";

export const metadata: Metadata = { title: "My Account", robots: { index: false, follow: false } };

export default async function AccountPage() {
  const customer = await requireCustomer();
  const [submitted, saved] = await Promise.all([countHistory(), countSaved()]);
  return (
    <>
      <CustomerHeader customer={customer} account />
      <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 lg:px-10 lg:py-8">
        <Link href="/catalogue" className="mb-4 inline-block py-2 underline underline-offset-4">Back to catalogue</Link>
        <h1 className="mb-6 text-[24px] uppercase leading-tight lg:text-[28px]">My Account</h1>
        <ul className="space-y-2">
          {[
            { href: "/catalogue/account/submitted", title: "Submitted catalogues", text: submitted === 0 ? "Nothing submitted yet" : `${submitted} submitted` },
            { href: "/catalogue/account/saved", title: "Saved catalogues", text: saved === 0 ? "Nothing saved" : `${saved} saved, not submitted` },
          ].map((option) => (
            <li key={option.href}>
              <Link href={option.href} className="flex items-center justify-between gap-4 bg-tile p-4 outline-1 -outline-offset-1 outline-transparent transition-colors hover:outline-ink lg:px-6 lg:py-5">
                <span>
                  <span className="block text-lg">{option.title}</span>
                  <span className="block font-light text-muted">{option.text}</span>
                </span>
                <Icon name="right" size={18} />
              </Link>
            </li>
          ))}
        </ul>
        <dl className="mt-8 border-t border-line">
          {[["Business name", customer.businessName], ["Login ID", customer.loginId], ["Mobile number", showMobile(customer.mobile)], ["Access", accessUntil(customer.expiresAt)]].map(([label, value]) => (
            <div key={label} className="flex justify-between gap-6 border-b border-line py-3"><dt className="shrink-0 font-light text-muted">{label}</dt><dd className="min-w-0 break-words text-right">{value}</dd></div>
          ))}
        </dl>
      </main>
    </>
  );
}
