import { purities, type GoldTotal, type Purity } from "./designs";

/** One design as it was when the customer submitted it. `purity` is null on submissions from before customers could choose it. */
export type SubmittedItem = { key: string; code: string; category: string; purity: Purity | null; gold: Record<Purity, number>; diamond: number; photo: string | null };
export type SubmissionSummary = { number: number; reference: string; businessName: string; mobile: string; date: string; count: number; gold: GoldTotal[]; diamond: number };
export type Submission = Omit<SubmissionSummary, "count" | "gold" | "diamond"> & { items: SubmittedItem[] };

/** A design in a list of submitted or saved catalogues. */
export type ListedDesign = { key: string; code: string; purity: Purity; weight: number; diamond: number; photo: string | null };

/** Saved by a customer but not submitted. The `key` of each item is the design id. */
export type SavedCatalogue = { id: string; businessName: string; mobile: string; date: string; gold: GoldTotal[]; diamond: number; items: ListedDesign[]; unavailable: number };

/** For the customer's own history. */
export type PastSelection = {
  reference: string;
  date: string;
  gold: GoldTotal[];
  diamond: number;
  items: ListedDesign[];
};

export const submissionReference = (number: number) => `SUB-${number}`;

/** Only the chosen purity counts. Without a choice, all three do. */
export const isChosen = (item: Pick<SubmittedItem, "purity">, purity: Purity) => !item.purity || item.purity === purity;
/** Total for each purity, leaving out the ones nobody chose. */
export const submittedGold = (items: SubmittedItem[]): GoldTotal[] =>
  purities.flatMap((purity) => {
    const chosen = items.filter((item) => isChosen(item, purity));
    return chosen.length === 0 ? [] : { purity, weight: chosen.reduce((n, item) => n + item.gold[purity], 0) };
  });
