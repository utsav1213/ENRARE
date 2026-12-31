export const purities = ["9K", "14K", "18K"] as const;
export type Purity = (typeof purities)[number];

export type Category = { id: string; name: string };
export type Design = {
  id: string;
  /** The design number, such as LR-209 */
  code: string;
  category: Category;
  /** Grams for each gold purity */
  gold: Record<Purity, number>;
  /** Carats */
  diamond: number;
  photo: string | null;
};

export type AdminDesign = Design & { hidden: boolean };

export const grams = (n: number) => `${n.toFixed(2)} g`;
export const carats = (n: number) => `${n.toFixed(2)} ct`;

export function totals(designs: Pick<Design, "gold" | "diamond">[]) {
  const sum = (pick: (d: Pick<Design, "gold" | "diamond">) => number) => designs.reduce((n, d) => n + pick(d), 0);
  return { "9K": sum((d) => d.gold["9K"]), "14K": sum((d) => d.gold["14K"]), "18K": sum((d) => d.gold["18K"]), diamond: sum((d) => d.diamond) };
}

export type PurityOf = (id: string) => Purity;

/** Different golds are never added together: one total for each purity that was chosen. */
export function goldTotals(designs: Pick<Design, "id" | "gold">[], purityOf: PurityOf): { purity: Purity; weight: number }[] {
  return purities.flatMap((purity) => {
    const chosen = designs.filter((d) => purityOf(d.id) === purity);
    return chosen.length === 0 ? [] : { purity, weight: chosen.reduce((n, d) => n + d.gold[purity], 0) };
  });
}
