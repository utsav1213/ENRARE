"use client";

import { useRef, useState } from "react";
import type { Submission } from "@/lib/submissions";
import { showMobile } from "@/lib/access";
import { PdfTable, printSheet } from "./pdf-table";

/** The button is for the screen. The A4 page behind it only shows when printing. */
export function PrintSubmission({ submission }: { submission: Submission }) {
  const sheet = useRef<HTMLDivElement>(null);
  const [preparing, setPreparing] = useState(false);
  const print = async () => {
    setPreparing(true);
    await printSheet(sheet.current);
    setPreparing(false);
  };
  return (
    <>
      <button type="button" disabled={preparing} onClick={print} className="btn-dark disabled:opacity-60 max-sm:w-full print:hidden">{preparing ? "Preparing…" : "Print / Save PDF"}</button>
      <div ref={sheet} className="hidden px-[14mm] print:block">
        <PdfTable rows={submission.items} title={submission.businessName} details={[submission.reference, showMobile(submission.mobile), submission.date]} />
      </div>
    </>
  );
}
