import { collectionLabels, metalLabels } from "./format";
import type { NavLink } from "./navigation";
import type { Category, Collection, Metal, Product } from "./types";

export type Listing = {
  slug: string;
  title: string;
  description: string;
  image: string;
  match: (p: Product) => boolean;
  /** Set on listings that belong to one category, e.g. Rings or Flora Rings. */
  category?: Category;
};

const scene = (name: string) => `/placeholder/scenes/${name}.webp`;
const night = {
  band: scene("band-yellow-night1800"),
  solitaire: scene("solitaire-white-night1400"),
  eternity: scene("eternity-rose-night1400"),
};

const mainListings: Listing[] = [
  { slug: "fine-jewellery", title: "Fine Jewellery", description: "Diamond rings, earrings, necklaces and bracelets, made to be worn every day and kept for a lifetime.", image: night.band, match: () => true },
  { slug: "high-jewellery", title: "High Jewellery", description: "Our most exceptional creations, each one a study in light, proportion and patience.", image: scene("water-lily"), match: (p) => p.price >= 12000 },
  { slug: "gifts", title: "Gifts", description: "Diamond pieces chosen for giving, from a first pair of studs to a ring they will never take off.", image: scene("blush-ring"), match: (p) => p.price <= 6000 },
  { slug: "rings", title: "Rings", description: "Diamonds mark life’s most memorable moments. Discover rings in white, yellow and rose gold.", image: night.band, match: (p) => p.category === "rings", category: "rings" },
  { slug: "earrings", title: "Earrings", description: "Studs and hoops that bring light to the face, from everyday classics to sculptural blooms.", image: scene("water-lily"), match: (p) => p.category === "earrings", category: "earrings" },
  { slug: "necklaces", title: "Necklaces", description: "Fine pendants and flowing lines of diamonds, designed to sit beautifully against the skin.", image: scene("pearls"), match: (p) => p.category === "necklaces", category: "necklaces" },
  { slug: "bracelets", title: "Bracelets", description: "Supple diamond lines and polished bangles, to wear alone or layered.", image: scene("gold-bands"), match: (p) => p.category === "bracelets", category: "bracelets" },
  { slug: "mens", title: "Men’s", description: "Clean lines and quiet detail. Bands and bangles with a considered use of diamonds.", image: scene("red-ring"), match: (p) => p.tags.includes("mens") },
  { slug: "flora", title: "Flora", description: "Open petals traced in pavé diamonds. A modern symbol of quiet strength.", image: scene("water-lily"), match: (p) => p.collection === "flora" },
  { slug: "relic", title: "Relic", description: "Sculpted gold and bezel-set stones, inspired by the talismans of the past.", image: night.band, match: (p) => p.collection === "relic" },
  { slug: "dew", title: "Dew", description: "Diamonds that fall and flow like morning dew.", image: scene("pearls"), match: (p) => p.collection === "dew" },
  { slug: "classics", title: "Classics", description: "Solitaires, studs, hoops and eternity bands. The foundations of every jewellery box.", image: scene("rings-on-flowers"), match: (p) => p.collection === "classics" },
  { slug: "white-gold", title: "White Gold Jewellery", description: "A cool, luminous setting that lets the diamond speak first.", image: night.solitaire, match: (p) => p.metal === "white" },
  { slug: "yellow-gold", title: "Yellow Gold Jewellery", description: "Warm, rich and enduring. Diamonds set in yellow gold.", image: night.band, match: (p) => p.metal === "yellow" },
  { slug: "rose-gold", title: "Rose Gold Jewellery", description: "A soft blush of colour that flatters every skin tone.", image: night.eternity, match: (p) => p.metal === "rose" },
  { slug: "engagement-bridal", title: "Engagement & Bridal", description: "Rings for the question, the vow and every year that follows.", image: night.solitaire, match: (p) => ["engagement", "wedding", "eternity", "couple"].some((t) => p.tags.includes(t)) },
  { slug: "engagement-rings", title: "Engagement Rings", description: "A single brilliant diamond, held to the light.", image: night.solitaire, match: (p) => p.tags.includes("engagement") },
  { slug: "wedding-bands", title: "Wedding Bands", description: "Polished and diamond-set bands, made to be worn for a lifetime.", image: scene("gold-bands"), match: (p) => p.tags.includes("wedding") },
  { slug: "eternity-bands", title: "Eternity Bands", description: "An unbroken circle of diamonds.", image: night.eternity, match: (p) => p.tags.includes("eternity") },
  { slug: "couple-rings", title: "Couple Rings", description: "Bands that belong together.", image: scene("gold-bands"), match: (p) => p.tags.includes("couple") },
];

const categoryLabels: Record<Category, string> = { rings: "Rings", earrings: "Earrings", necklaces: "Necklaces", bracelets: "Bracelets" };
const categories = Object.keys(categoryLabels) as Category[];
const metals = Object.keys(metalLabels) as Metal[];

/** Which design represents each collection within a category, for thumbnails. */
const designs: Record<Category, Partial<Record<Collection, string>>> = {
  rings: { relic: "band", flora: "flower", classics: "solitaire" },
  earrings: { flora: "flowerstuds", classics: "hoops" },
  necklaces: { flora: "pendant-close", dew: "drop-close" },
  bracelets: { relic: "bangle", dew: "tennis" },
};
const thumb = (design: string, metal: Metal) => `/placeholder/products/${design}-${metal}.webp`;
const collectionsIn = (category: Category) => Object.entries(designs[category]) as [Collection, string][];
const mainImage = (slug: string) => mainListings.find((l) => l.slug === slug)!.image;

/** Narrower pages such as "Flora Necklaces" and "White Gold Rings". */
const subListings: Listing[] = categories.flatMap((category) => {
  const label = categoryLabels[category];
  return [
    ...metals.map((metal) => ({
      slug: `${metal}-gold-${category}`,
      title: `${metalLabels[metal]} ${label}`,
      description: `Diamond ${category} set in ${metalLabels[metal].toLowerCase()}.`,
      image: mainImage(`${metal}-gold`),
      match: (p: Product) => p.category === category && p.metal === metal,
      category,
    })),
    ...collectionsIn(category).map(([collection]) => ({
      slug: `${collection}-${category}`,
      title: `${collectionLabels[collection]} ${label}`,
      description: `Diamond ${category} from the ${collectionLabels[collection]} collection.`,
      image: mainImage(collection),
      match: (p: Product) => p.category === category && p.collection === collection,
      category,
    })),
  ];
});

export const listings: Listing[] = [...mainListings, ...subListings];

export const getListing = (slug: string) => listings.find((l) => l.slug === slug);

export type Shortcut = NavLink & { image: string };

/** The row of small tiles under the page title; it changes with the page, never linking to itself. */
export function getShortcuts({ slug, category }: Listing): Shortcut[] {
  const link = (to: string, image: string, label = getListing(to)!.title): Shortcut => ({ label, href: `/jewellery/${to}`, image });
  const metalLinks = (c: Category, design: string) => metals.map((m) => link(`${m}-gold-${c}`, thumb(design, m)));

  let links: Shortcut[];
  if (category === "rings") {
    links = [
      link("white-gold-rings", thumb("band", "white")),
      link("yellow-gold-rings", thumb("eternity", "yellow")),
      link("rose-gold-rings", thumb("flower", "rose")),
      link("mens", thumb("plain", "yellow"), "Men’s Rings"),
      link("wedding-bands", thumb("plain", "white")),
    ];
  } else if (category) {
    const collections = collectionsIn(category);
    links = [...collections.map(([c, design]) => link(`${c}-${category}`, thumb(design, "white"))), ...metalLinks(category, collections[0][1])];
  } else if (slug in collectionLabels) {
    links = categories.flatMap((c) => {
      const design = designs[c][slug as Collection];
      return design ? [link(`${slug}-${c}`, thumb(design, "white"))] : [];
    });
  } else {
    const metal = metals.find((m) => slug === `${m}-gold`);
    links = categories.map((c) => link(metal ? `${metal}-gold-${c}` : c, thumb(collectionsIn(c)[0][1], metal ?? "white")));
  }
  return links.filter((l) => l.href !== `/jewellery/${slug}`);
}

const bridal = ["engagement-rings", "wedding-bands", "eternity-bands", "couple-rings"];

export function getParentLinks(slug: string): NavLink[] {
  const home = { label: "Home", href: "/" };
  if (slug === "gifts" || slug === "high-jewellery") return [home];
  return [home, bridal.includes(slug) ? { label: "Engagement & Bridal", href: "/jewellery/engagement-bridal" } : { label: "Fine Jewellery", href: "/jewellery/fine-jewellery" }];
}
