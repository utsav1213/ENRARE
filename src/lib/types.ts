export type Category = "rings" | "earrings" | "necklaces" | "bracelets";
export type Collection = "flora" | "relic" | "dew" | "classics";
export type Metal = "white" | "yellow" | "rose";

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: Category;
  collection: Collection;
  metal: Metal;
  /** Whole pounds. */
  price: number;
  priceFrom: boolean;
  isNew: boolean;
  tags: string[];
  description: string;
  images: string[];
  /** Empty when the piece is one-size. */
  sizes: string[];
};

/** What the bag and wishlist need to show a piece without another request. */
export type SavedProduct = Pick<Product, "slug" | "name" | "price" | "priceFrom"> & { image: string };
