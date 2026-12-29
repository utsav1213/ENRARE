import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { LoginFrame } from "@/components/login-frame";
import { findByLink } from "@/server/admin-customers";
import { getCustomer } from "@/server/auth";

export const metadata: Metadata = { title: "Private Catalogue", robots: { index: false, follow: false } };

/** The private link sent on WhatsApp. It fills in the number; the password is still needed. */
export default async function PrivateLinkPage({ params }: PageProps<"/p/[token]">) {
  const [customer, loggedIn] = await Promise.all([findByLink((await params).token), getCustomer()]);
  if (!customer) {
    return (
      <LoginFrame>
        <h1 className="text-[30px] leading-tight tracking-normal lg:text-[38px]">This link has ended</h1>
        <p className="mb-8 mt-2 font-light text-muted">Your access may have run out, or we may have sent you a newer link. Please check your latest WhatsApp message from us.</p>
        <Link href="/info/contact" className="btn-dark w-full">Contact us</Link>
      </LoginFrame>
    );
  }
  if (loggedIn?.id === customer.id) redirect("/catalogue");
  return (
    <LoginFrame>
      <LoginForm mobile={customer.mobile} welcome={`${customer.businessName} · ${customer.timeLeft === "Lifetime" ? "Lifetime access" : customer.timeLeft}`} />
    </LoginFrame>
  );
}
