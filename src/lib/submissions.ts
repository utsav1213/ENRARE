import type { Purity } from "./designs";

/** One design as it was when the customer submitted it. */
export type SubmittedItem = { key: string; code: string; name: string; category: string; gold: Record<Purity, number>; diamond: number; photo: string | null };
export type SubmissionSummary = { number: number; reference: string; businessName: string; mobile: string; date: string; count: number; gold14: number; diamond: number };
export type Submission = Omit<SubmissionSummary, "count" | "gold14" | "diamond"> & { items: SubmittedItem[] };

export const submissionReference = (number: number) => `SUB-${number}`;
