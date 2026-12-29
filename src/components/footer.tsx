import { Icon, type IconName } from "./icons";
import { NewsletterForm } from "./newsletter-form";

const socials: { icon: IconName; label: string }[] = [
  { icon: "facebook", label: "Facebook" },
  { icon: "pinterest", label: "Pinterest" },
  { icon: "tiktok", label: "TikTok" },
  { icon: "instagram", label: "Instagram" },
];

export function Footer() {
  return (
    <footer className="border-t border-line px-5 pb-12 pt-10 text-center lg:px-10">
      <div className="mx-auto max-w-sm">
        <h2 className="mb-6 text-lg">Connect</h2>
        <NewsletterForm />
      </div>
      {/* Add links once the client provides their social accounts. */}
      <ul className="mt-6 flex justify-center gap-8">
        {socials.map((s) => <li key={s.icon}><span role="img" aria-label={s.label}><Icon name={s.icon} size={24} /></span></li>)}
      </ul>
      <p className="mt-8 text-sm">© 2026 ENRARE</p>
    </footer>
  );
}
