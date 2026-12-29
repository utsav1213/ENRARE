"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Icon } from "./icons";

export function Header() {
  const isHome = usePathname() === "/";
  const [notice, setNotice] = useState(true);

  return (
    <>
      {isHome && notice && (
        <div className="relative bg-notice px-4 py-1 pr-12 text-sm font-light leading-snug lg:px-12 lg:text-center lg:text-base">
          Our latest designs are in the private catalogue.
          <button type="button" aria-label="Dismiss announcement" onClick={() => setNotice(false)} className="absolute right-4 top-1/2 -translate-y-1/2">
            <Icon name="close" size={20} />
          </button>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-white shadow-[0_1px_3px_rgb(0_0_0/0.08)]">
        <div className="relative flex h-[54px] items-center justify-end px-4 lg:h-[78px] lg:px-10">
          <Link href="/" aria-label="ENRARE home" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
            <span className="block pl-[0.12em] font-logo text-[25px] font-medium leading-none tracking-[0.12em] lg:text-[38px]">ENRARE</span>
            <span className="mt-1.5 hidden pl-[0.5em] text-[10px] leading-none tracking-[0.5em] lg:block">FINE JEWELLERY</span>
          </Link>
          <Link href="/login" className="flex items-center gap-1.5 py-2"><Icon name="user" /> Login</Link>
        </div>
      </header>
    </>
  );
}
