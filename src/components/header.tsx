"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { serviceNav } from "@/lib/navigation";
import { useShop } from "@/lib/shop-store";
import { Icon } from "./icons";
import { SearchDialog } from "./search-dialog";

export function Header() {
  const isHome = usePathname() === "/";
  const [notice, setNotice] = useState(true);
  const searchRef = useRef<HTMLDialogElement>(null);
  const menuRef = useRef<HTMLDialogElement>(null);
  const { bag } = useShop();
  const count = bag.reduce((n, line) => n + line.quantity, 0);

  return (
    <>
      {isHome && notice && (
        <div className="relative bg-notice px-4 py-1 pr-12 text-sm font-light leading-snug lg:px-12 lg:text-center lg:text-base">
          A modern symbol of quiet strength. Discover the new{" "}
          <Link href="/jewellery/flora" className="underline underline-offset-2">Flora by ENRARE</Link> designs.
          <button type="button" aria-label="Dismiss announcement" onClick={() => setNotice(false)} className="absolute right-4 top-1/2 -translate-y-1/2 lg:right-4">
            <Icon name="close" size={20} />
          </button>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-white shadow-[0_1px_3px_rgb(0_0_0/0.08)]">
        <div className="relative flex h-[54px] items-center justify-between px-4 lg:h-[78px] lg:px-10">
          <div className="flex items-center gap-4">
            <button type="button" aria-label="Open menu" className="lg:hidden" onClick={() => menuRef.current?.showModal()}>
              <Icon name="menu" />
            </button>
            <button type="button" aria-label="Search" className="flex items-center gap-2.5" onClick={() => searchRef.current?.showModal()}>
              <Icon name="search" /> <span className="hidden lg:inline">Search</span>
            </button>
          </div>

          <Link href="/" aria-label="ENRARE home" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
            <span className="block pl-[0.12em] font-logo text-[25px] font-medium leading-none tracking-[0.12em] lg:text-[38px]">ENRARE</span>
            <span className="mt-1.5 hidden pl-[0.5em] text-[10px] leading-none tracking-[0.5em] lg:block">FINE JEWELLERY</span>
          </Link>

          <div className="flex items-center gap-4">
            <Link href="/info/stores" className="hidden items-center gap-1.5 lg:flex"><Icon name="pin" /> Stores</Link>
            <Link href="/info/contact" className="hidden items-center gap-1.5 lg:flex"><Icon name="bell" /> Contact Us</Link>
            <Link href="/wishlist" aria-label="Wishlist" className="hidden lg:block"><Icon name="heart" /></Link>
            <Link href="/login" className="flex items-center gap-1.5"><Icon name="user" /> <span className="max-lg:sr-only">Login</span></Link>
            <Link href="/bag" aria-label={`Shopping bag, ${count} ${count === 1 ? "item" : "items"}`} className="relative">
              <Icon name="bag" />
              {count > 0 && (
                <span className="absolute -right-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-ink px-1 text-[10px] text-white">{count}</span>
              )}
            </Link>
          </div>
        </div>
      </header>

      <SearchDialog ref={searchRef} />
      <MobileMenu ref={menuRef} />
    </>
  );
}

function MobileMenu({ ref }: { ref: React.RefObject<HTMLDialogElement | null> }) {
  const close = () => ref.current?.close();
  return (
    <dialog ref={ref} aria-label="Menu" className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-white">
      <div className="flex min-h-full flex-col">
        <div className="flex h-14 shrink-0 items-center px-4 shadow-[0_1px_3px_rgb(0_0_0/0.08)]">
          <button type="button" aria-label="Close menu" onClick={close}><Icon name="close" /></button>
        </div>
        <ul className="px-4 py-5 text-lg">
          {serviceNav.map((l) => (
            <li key={l.label}><Link href={l.href} onClick={close} className="block py-2.5">{l.label}</Link></li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
