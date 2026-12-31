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
/** A design chosen in one gold purity */
export type ChosenDesign = { id: string; purity: Purity };
export type GoldTotal = { purity: Purity; weight: number };

/** Different golds are never added together: one total for each purity that was chosen. */
export function addGold(chosen: GoldTotal[]): GoldTotal[] {
  return purities.flatMap((purity) => {
    const same = chosen.filter((c) => c.purity === purity);
    return same.length === 0 ? [] : { purity, weight: same.reduce((n, c) => n + c.weight, 0) };
  });
}

export const goldTotals = (designs: Pick<Design, "id" | "gold">[], purityOf: PurityOf) => addGold(designs.map((d) => ({ purity: purityOf(d.id), weight: d.gold[purityOf(d.id)] })));

/** For one line of text: "9K 24.50 g · 18K 11.55 g · 7.25 ct" */
export const weightLine = (gold: GoldTotal[], diamond: number) => [...gold.map((g) => `${g.purity} ${grams(g.weight)}`), carats(diamond)].join(" · ");
