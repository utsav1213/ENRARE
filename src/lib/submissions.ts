import type { Purity } from "./designs";

/** One design as it was when the customer submitted it. */
export type SubmittedItem = { key: string; code: string; category: string; gold: Record<Purity, number>; diamond: number; photo: string | null };
export type SubmissionSummary = { number: number; reference: string; businessName: string; mobile: string; date: string; count: number; gold14: number; diamond: number };
export type Submission = Omit<SubmissionSummary, "count" | "gold14" | "diamond"> & { items: SubmittedItem[] };

/** A design in a list of submitted or saved catalogues. */
export type ListedDesign = { key: string; code: string; gold14: number; diamond: number; photo: string | null };

/** Saved by a customer but not submitted. The `key` of each item is the design id. */
export type SavedCatalogue = { id: string; businessName: string; mobile: string; date: string; gold14: number; diamond: number; items: ListedDesign[]; unavailable: number };

/** For the customer's own history. */
export type PastSelection = {
  reference: string;
  date: string;
  gold14: number;
  diamond: number;
  items: ListedDesign[];
};

export const submissionReference = (number: number) => `SUB-${number}`;
