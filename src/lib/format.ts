import type { Collection, Metal, Product, SavedProduct } from "./types";

const gbp = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
});

export const formatPrice = (amount: number) => gbp.format(amount);

export const productPrice = (p: Pick<Product, "price" | "priceFrom">) =>
  `${p.priceFrom ? "From " : ""}${formatPrice(p.price)}`;

export const metalLabels: Record<Metal, string> = {
  white: "White Gold",
  yellow: "Yellow Gold",
  rose: "Rose Gold",
};

export const collectionLabels: Record<Collection, string> = {
  flora: "Flora",
  relic: "Relic",
  dew: "Dew",
  classics: "Classics",
};

export const toSaved = (p: Product): SavedProduct => ({
  slug: p.slug,
  name: p.name,
  price: p.price,
  priceFrom: p.priceFrom,
  image: p.images[0],
});
