import type { Metadata } from "next";
import Link from "next/link";
import { AdminHeader } from "@/components/admin-header";
import { showMobile } from "@/lib/access";
import { carats, grams } from "@/lib/designs";
import { getSubmissions } from "@/server/submissions";

export const metadata: Metadata = { title: "Submissions", robots: { index: false, follow: false } };

export default async function SubmissionsPage({ searchParams }: PageProps<"/admin/submissions">) {
  const { page: input } = await searchParams;
  const page = typeof input === "string" && /^[1-9]\d{0,5}$/.test(input) ? Number(input) : 1;
  const { submissions, hasOlder } = await getSubmissions(page);
  return (
    <>
      <AdminHeader current="submissions" />
      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 lg:px-10 lg:py-8">
        <h1 className="mb-6 text-[24px] uppercase leading-tight lg:text-[28px]">Submissions</h1>
        {submissions.length === 0 ? (
          <p className="bg-tile px-4 py-24 text-center font-light">{page > 1 ? "No more submissions." : "No submissions yet. When a customer submits a selection, it appears here."}</p>
        ) : (
          <ul aria-label="Submissions" className="space-y-2">
            {submissions.map((s) => (
              <li key={s.number}>
                <Link href={`/admin/submissions/${s.number}`} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 bg-tile p-4 outline-1 -outline-offset-1 outline-transparent transition-colors hover:outline-ink lg:px-6">
                  <span className="min-w-0">
                    <span className="block break-words text-lg">{s.businessName}</span>
                    <span className="block font-light text-muted">{s.reference} · {showMobile(s.mobile)}</span>
                    <span className="block font-light text-muted">{s.date}</span>
                  </span>
                  <span className="sm:text-right">
                    <span className="block">{s.count} {s.count === 1 ? "design" : "designs"}</span>
                    <span className="block font-light text-muted">{grams(s.gold14)} (14K) · {carats(s.diamond)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {(page > 1 || hasOlder) && (
          <nav aria-label="Pages" className="mt-6 flex justify-between">
            {page > 1 ? <Link href={`/admin/submissions?page=${page - 1}`} className="py-2 underline underline-offset-4">Newer</Link> : <span />}
            {hasOlder && <Link href={`/admin/submissions?page=${page + 1}`} className="py-2 underline underline-offset-4">Older</Link>}
          </nav>
        )}
      </main>
    </>
  );
}
