import type { Metadata } from "next";
import { PdfSheet } from "@/components/pdf-sheet";
import { getAdminCatalogue } from "@/server/designs";

const today = (options: Intl.DateTimeFormatOptions, locale = "en-GB") => new Intl.DateTimeFormat(locale, { timeZone: "Asia/Kolkata", ...options }).format(new Date());

export function generateMetadata(): Metadata {
  // Browsers suggest the title as the PDF's file name.
  return { title: { absolute: `ENRARE designs ${today({}, "en-CA")}` }, robots: { index: false, follow: false } };
}

export default async function PdfPage() {
  const { designs } = await getAdminCatalogue();
  return (
    <main id="main" className="flex-1">
      <PdfSheet designs={designs} date={today({ dateStyle: "long" })} />
    </main>
  );
}
