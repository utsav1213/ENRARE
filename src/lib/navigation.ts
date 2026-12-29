export type NavLink = { label: string; href: string };
const shop = (label: string, slug: string): NavLink => ({ label, href: `/jewellery/${slug}` });
const info = (label: string, slug: string): NavLink => ({ label, href: `/info/${slug}` });

export const serviceNav: NavLink[] = [
  { label: "Login", href: "/login" },
  info("Locate a Store", "stores"),
  info("Book an Appointment", "book-an-appointment"),
  { label: "Wishlist", href: "/wishlist" },
  info("Delivery & Returns", "delivery-and-returns"),
  info("Contact Us", "contact"),
];

export const footerNav: { title: string; links: NavLink[] }[] = [
  { title: "The Company", links: [info("World of ENRARE", "world-of-enrare"), info("Sustainability", "sustainability"), info("Accessibility Statement", "accessibility"), info("Careers", "careers")] },
  { title: "Explore", links: [shop("Fine Jewellery", "fine-jewellery"), shop("High Jewellery", "high-jewellery"), shop("Engagement & Bridal", "engagement-bridal"), info("The 4Cs", "the-4cs")] },
  { title: "Client Services", links: [info("Locate a Store", "stores"), info("Book an Appointment", "book-an-appointment"), info("Delivery and Returns", "delivery-and-returns"), info("Contact Us", "contact"), info("FAQs", "faqs")] },
];

export const legalNav: NavLink[] = [info("Terms & Conditions", "terms"), info("Privacy Policy", "privacy"), info("Cookie Policy", "cookies")];

/** Placeholder pages: their real copy comes from the client. */
export const infoPages: Record<string, string> = {
  ...Object.fromEntries(
    [...footerNav.flatMap((g) => g.links), ...legalNav, ...serviceNav]
      .filter((l) => l.href.startsWith("/info/"))
      .map((l) => [l.href.slice("/info/".length), l.label]),
  ),
};
