import Link from "next/link";
import type { NavLink } from "@/lib/navigation";

export function Breadcrumb({ links }: { links: NavLink[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap font-light text-muted">
        {links.map((l, i) => (
          <li key={l.href}>
            {i > 0 && <span aria-hidden className="px-2">/</span>}
            <Link href={l.href} className="underline-offset-4 hover:underline">{l.label}</Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
