import Link from "next/link";
import { footerNav, legalNav } from "@/lib/navigation";
import { Icon, type IconName } from "./icons";
import { NewsletterForm } from "./newsletter-form";

const payments = ["Apple Pay", "Klarna", "PayPal", "Amex", "Mastercard", "Visa"];
const socials: { icon: IconName; label: string }[] = [
  { icon: "facebook", label: "Facebook" },
  { icon: "pinterest", label: "Pinterest" },
  { icon: "tiktok", label: "TikTok" },
  { icon: "instagram", label: "Instagram" },
];

function Connect() {
  return (
    <>
      <NewsletterForm />
      <p className="mt-3 text-xs font-light leading-relaxed text-muted">
        Learn more about how we process your personal data in our{" "}
        <Link href="/info/privacy" className="underline">privacy policy</Link>.
      </p>
    </>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-line px-5 pb-16 pt-6 lg:px-10 lg:pt-9">
      {/* Desktop columns */}
      <div className="hidden grid-cols-4 gap-6 pb-14 lg:grid">
        {footerNav.map((group) => (
          <div key={group.title}>
            <h2 className="mb-4 text-lg">{group.title}</h2>
            <ul className="space-y-[15px] font-light">
              {group.links.map((l) => (
                <li key={l.label}><Link href={l.href} className="underline-offset-4 hover:underline">{l.label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <h2 className="mb-9 text-lg">Connect</h2>
          <Connect />
        </div>
      </div>

      {/* Mobile accordions */}
      <div className="border-b border-line pb-6 lg:hidden">
        {[...footerNav.map((g) => ({ title: g.title, links: g.links })), { title: "Connect", links: null }].map((group) => (
          <details key={group.title} className="group">
            <summary className="flex list-none items-center justify-between py-1.5 pr-1.5">
              {group.title}
              <span className="transition-transform group-open:rotate-180"><Icon name="down" size={16} /></span>
            </summary>
            <div className="py-2 font-light">
              {group.links ? group.links.map((l) => <Link key={l.label} href={l.href} className="block py-1.5">{l.label}</Link>) : <Connect />}
            </div>
          </details>
        ))}
      </div>

      <div className="flex flex-col gap-3 border-line py-7 text-sm lg:flex-row lg:justify-center lg:gap-12 lg:border-t lg:pb-5">
        {legalNav.map((l) => <Link key={l.label} href={l.href} className="underline-offset-4 hover:underline">{l.label}</Link>)}
        <span>© 2026 ENRARE</span>
      </div>
      <div className="flex flex-col items-center gap-4 border-y border-line py-4 text-sm lg:flex-row lg:justify-center lg:gap-20">
        <p><span className="font-light text-muted">Location:</span> United Kingdom</p>
        <p><span className="font-light text-muted">Language:</span> English</p>
      </div>
      <div className="flex flex-col items-center justify-between gap-7 pt-9 lg:flex-row">
        <ul aria-label="Payment methods" className="flex flex-wrap justify-center gap-3">
          {payments.map((p) => <li key={p} className="grid h-[26px] place-items-center rounded border border-line px-2 text-[11px] font-medium">{p}</li>)}
        </ul>
        {/* Add links once the client provides their social accounts. */}
        <ul className="flex gap-8">
          {socials.map((s) => <li key={s.icon}><span role="img" aria-label={s.label}><Icon name={s.icon} size={24} /></span></li>)}
        </ul>
      </div>
    </footer>
  );
}
