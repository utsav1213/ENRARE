import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { AdminHeader } from "@/components/admin-header";
import { PrintSubmission } from "@/components/print-submission";
import { showMobile } from "@/lib/access";
import { carats, grams, purities, totals } from "@/lib/designs";
import { submittedGold } from "@/lib/submissions";
import { getSubmission } from "@/server/submissions";

const load = cache(getSubmission);
type Props = PageProps<"/admin/submissions/[number]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const submission = await load((await params).number);
  // Browsers suggest the title as the PDF's file name.
  return { title: { absolute: submission ? `ENRARE ${submission.reference} ${submission.businessName}` : "ENRARE" }, robots: { index: false, follow: false } };
}

export default async function SubmissionPage({ params }: Props) {
  const submission = await load((await params).number);
  if (!submission) notFound();
  const boxes = [...submittedGold(submission.items).map((g) => [`${g.purity} gold`, grams(g.weight)]), ["diamond", carats(totals(submission.items).diamond)]];

  return (
    <>
      <div className="contents print:hidden"><AdminHeader current="submissions" /></div>
      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 lg:px-10 lg:py-8 print:m-0 print:max-w-none print:p-0">
        <Link href="/admin/submissions" className="mb-4 inline-block py-2 underline underline-offset-4 print:hidden">All submissions</Link>
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4 print:m-0 print:block">
          <div className="min-w-0 print:hidden">
            <h1 className="break-words text-[24px] leading-tight lg:text-[28px]">{submission.businessName}</h1>
            <p className="mt-1 font-light text-muted">{submission.reference} · {showMobile(submission.mobile)}</p>
            <p className="font-light text-muted">{submission.date}</p>
          </div>
          <PrintSubmission submission={submission} />
        </div>
        <div className="print:hidden">
          <dl className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {boxes.map(([label, value]) => (
              <div key={label} className="bg-tile p-4"><dt className="text-sm font-light text-muted">Total {label}</dt><dd className="mt-1 text-lg font-bold">{value}</dd></div>
            ))}
          </dl>
          <h2 className="border-b border-ink pb-3 text-lg uppercase">{submission.items.length} {submission.items.length === 1 ? "design" : "designs"}</h2>
          <ul aria-label="Designs">
            {submission.items.map((item) => (
              <li key={item.key} className="flex gap-4 border-b border-line py-3">
                <div className="relative size-24 shrink-0 bg-tile">
                  {item.photo && <Image src={`${item.photo}&small=1`} alt="" fill unoptimized className="object-cover mix-blend-multiply" />}
                </div>
                <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-6 gap-y-2">
                  <div className="min-w-0">
                    <p>{item.code}</p>
                    <p className="text-sm font-light text-muted">{item.category}</p>
                    {!item.purity && <p className="text-sm font-light text-muted">Gold type not recorded</p>}
                  </div>
                  {/* The gold the customer chose stands out. The other two are only for reference. */}
                  <dl className="flex flex-wrap gap-1 text-sm sm:text-base">
                    {purities.map((p) => {
                      const chosen = item.purity === p;
                      return (
                        <div key={p} className={`whitespace-nowrap px-2 py-1.5 sm:px-3 ${chosen ? "bg-ink font-bold text-white" : item.purity ? "font-light text-muted/70" : ""}`}>
                          <dt>{p}{chosen && <span className="sr-only"> (chosen)</span>}</dt>
                          <dd>{grams(item.gold[p])}</dd>
                        </div>
                      );
                    })}
                    <div className="whitespace-nowrap px-2 py-1.5 font-bold sm:px-3"><dt>Diamond</dt><dd>{carats(item.diamond)}</dd></div>
                  </dl>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </main>
    </>
  );
}
