export type NavLink = { label: string; href: string };
export type NavItem = NavLink & {
  columns?: { title: string; links: NavLink[] }[];
  feature?: { image: string; label: string; href: string };
};

const shop = (label: string, slug: string): NavLink => ({ label, href: `/jewellery/${slug}` });
const info = (label: string, slug: string): NavLink => ({ label, href: `/info/${slug}` });

export const mainNav: NavItem[] = [
  {
    ...shop("Gifts", "gifts"),
    columns: [{ title: "Discover", links: [shop("Shop All Gifts", "gifts"), shop("Classic Jewellery", "classics")] }],
    feature: { image: "/placeholder/scenes/blush-ring.webp", label: "Shop Gifts", href: "/jewellery/gifts" },
  },
  {
    ...shop("Fine Jewellery", "fine-jewellery"),
    columns: [
      { title: "Category", links: [shop("Rings", "rings"), shop("Earrings", "earrings"), shop("Necklaces", "necklaces"), shop("Bracelets", "bracelets"), shop("Men’s", "mens")] },
      { title: "Collection", links: [shop("Flora", "flora"), shop("Relic", "relic"), shop("Dew", "dew"), shop("Classics", "classics")] },
      { title: "Featured", links: [shop("White Gold Jewellery", "white-gold"), shop("Yellow Gold Jewellery", "yellow-gold"), shop("Rose Gold Jewellery", "rose-gold")] },
    ],
    feature: { image: "/placeholder/scenes/pearls.webp", label: "Shop Necklaces", href: "/jewellery/necklaces" },
  },
  {
    ...shop("High Jewellery", "high-jewellery"),
    columns: [
      { title: "High Jewellery", links: [shop("Discover Our Creations", "high-jewellery"), shop("Dew", "dew")] },
      { title: "Exceptional Diamonds", links: [info("Discover Our Expertise", "the-4cs")] },
    ],
    feature: { image: "/placeholder/scenes/water-lily.webp", label: "Discover Flora", href: "/jewellery/flora" },
  },
  {
    ...shop("Engagement & Bridal", "engagement-bridal"),
    columns: [
      { title: "Category", links: [shop("Engagement Rings", "engagement-rings"), shop("Wedding Bands", "wedding-bands"), shop("Eternity Bands", "eternity-bands"), shop("Couple Rings", "couple-rings")] },
      { title: "Discover", links: [info("The 4Cs", "the-4cs"), info("Book an Appointment", "book-an-appointment")] },
    ],
    feature: { image: "/placeholder/scenes/rings-on-flowers.webp", label: "Shop Wedding Bands", href: "/jewellery/wedding-bands" },
  },
  info("World of ENRARE", "world-of-enrare"),
];

export const serviceNav: NavLink[] = [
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
  account: "My Account",
  ...Object.fromEntries(
    [...footerNav.flatMap((g) => g.links), ...legalNav, ...serviceNav]
      .filter((l) => l.href.startsWith("/info/"))
      .map((l) => [l.href.slice("/info/".length), l.label]),
  ),
};
