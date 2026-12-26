type Tile = { title: string; href: string; image: string; action: string };
export type Landing = {
  tiles: Tile[];
  feature: { title: string; href: string; image: string };
  more: { title: string; tiles: Tile[] };
};

const scene = (name: string) => `/placeholder/scenes/${name}.webp`;
const night = (name: string) => `/placeholder/products/${name}-night900.webp`;
const tile = (title: string, slug: string, image: string, action = "Shop Now"): Tile => ({ title, href: `/jewellery/${slug}`, image, action });

/** Sections that open on a page of large tiles instead of a product grid. */
export const landings: Record<string, Landing> = {
  "fine-jewellery": {
    tiles: [
      tile("Rings", "rings", night("eternity-yellow")),
      tile("Necklaces", "necklaces", scene("pearls")),
      tile("Earrings", "earrings", night("flowerstuds-white")),
      tile("Bracelets", "bracelets", night("bangle-yellow")),
      tile("Men’s", "mens", night("plain-white")),
      tile("Flora", "flora", scene("white-lily"), "Discover"),
    ],
    feature: { title: "Relic Collection", href: "/jewellery/relic", image: scene("band-yellow-night1800") },
    more: {
      title: "ENRARE Collections",
      tiles: [
        tile("Flora", "flora", night("flower-rose"), "Discover"),
        tile("Dew", "dew", night("tennis-white"), "Discover"),
        tile("Classics", "classics", scene("rings-on-flowers"), "Discover"),
      ],
    },
  },
  "engagement-bridal": {
    tiles: [
      tile("Engagement Rings", "engagement-rings", night("solitaire-white"), "Discover"),
      tile("Wedding Bands", "wedding-bands", scene("gold-bands"), "Discover"),
      tile("Men’s", "mens", night("plain-yellow"), "Discover"),
      tile("Couple Rings", "couple-rings", scene("rings-on-flowers"), "Discover"),
      tile("Eternity Bands", "eternity-bands", night("eternity-white"), "Discover"),
      tile("Rose Gold Rings", "rose-gold-rings", night("solitaire-rose"), "Discover"),
    ],
    feature: { title: "Wedding Day Jewellery", href: "/jewellery/classics", image: scene("blush-ring") },
    more: {
      title: "About ENRARE Diamonds",
      tiles: [
        { title: "The 4Cs", href: "/info/the-4cs", image: "/placeholder/products/studs-white.webp", action: "Discover" },
        { title: "Our World", href: "/info/world-of-enrare", image: scene("white-lily"), action: "Discover" },
        { title: "Book an Appointment", href: "/info/book-an-appointment", image: scene("pearls"), action: "Discover" },
      ],
    },
  },
};
