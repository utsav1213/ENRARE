import Link from "next/link";
import { logoutAction } from "@/app/actions";

export function CustomerHeader({ customer, account = false }: { customer: { businessName: string; mobile: string }; account?: boolean }) {
  return (
    <header className="sticky top-0 z-30 flex h-[54px] items-center justify-between gap-3 bg-white px-4 shadow-[0_1px_3px_rgb(0_0_0/0.08)] lg:h-[78px] lg:px-10">
      <Link href="/catalogue" aria-label="ENRARE catalogue">
        <span className="block font-logo text-[23px] font-medium leading-none tracking-[0.12em] lg:text-[34px]">ENRARE</span>
        <span className="mt-1.5 hidden text-[10px] leading-none tracking-[0.42em] lg:block">PRIVATE CATALOGUE</span>
      </Link>
      <div className="flex min-w-0 items-center gap-5 max-sm:gap-3.5 max-sm:text-[15px] lg:gap-6">
        <p className="min-w-0 text-right text-sm leading-tight max-sm:hidden">
          <span className="block truncate">{customer.businessName}</span>
          <span className="font-light text-muted">{customer.mobile}</span>
        </p>
        <Link href="/" className="whitespace-nowrap py-2 underline underline-offset-4">Home</Link>
        <Link href="/catalogue/account" aria-current={account ? "page" : undefined} className="whitespace-nowrap py-2 underline underline-offset-4">My Account</Link>
        <form action={logoutAction}>
          <button type="submit" className="whitespace-nowrap py-2 underline underline-offset-4">Log out</button>
        </form>
      </div>
    </header>
  );
}
