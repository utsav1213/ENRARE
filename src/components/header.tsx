"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { mainNav, serviceNav } from "@/lib/navigation";
import { useShop } from "@/lib/shop-store";
import { Icon } from "./icons";
import { SearchDialog } from "./search-dialog";

export function Header() {
  const isHome = usePathname() === "/";
  const [notice, setNotice] = useState(true);
  const [open, setOpen] = useState<string | null>(null);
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
            <Link href="/info/account" aria-label="My account"><Icon name="user" /></Link>
            <Link href="/bag" aria-label={`Shopping bag, ${count} ${count === 1 ? "item" : "items"}`} className="relative">
              <Icon name="bag" />
              {count > 0 && (
                <span className="absolute -right-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-ink px-1 text-[10px] text-white">{count}</span>
              )}
            </Link>
          </div>
        </div>

        <nav
          aria-label="Main"
          className="hidden lg:block"
          onMouseLeave={() => setOpen(null)}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(null)}
          onKeyDown={(e) => e.key === "Escape" && setOpen(null)}
        >
          <ul className="flex h-[38px] justify-center gap-7 text-[13px] uppercase">
            {mainNav.map((item) => (
              <li key={item.label} onMouseEnter={() => setOpen(item.label)}>
                <Link
                  href={item.href}
                  onFocus={() => setOpen(item.label)}
                  onClick={() => setOpen(null)}
                  className={`block border-b py-1 ${open === item.label ? "border-ink" : "border-transparent"}`}
                >
                  {item.label}
                </Link>
                {item.columns && (
                  <div className={`absolute inset-x-0 top-full justify-between bg-white px-8 pb-4 pt-8 shadow-[0_8px_12px_rgb(0_0_0/0.06)] ${open === item.label ? "flex" : "hidden"}`}>
                    <div className="flex">
                      {item.columns.map((col) => (
                        <div key={col.title} className="w-[240px] xl:w-[280px]">
                          <p className="mb-5 text-xs font-light">{col.title}</p>
                          <ul className="space-y-[26px] pb-6">
                            {col.links.map((l) => (
                              <li key={l.label}>
                                <Link href={l.href} onClick={() => setOpen(null)} className="underline-offset-4 hover:underline">{l.label}</Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                    {item.feature && (
                      <Link href={item.feature.href} onClick={() => setOpen(null)} className="block w-64 shrink-0 text-center normal-case">
                        <Image src={item.feature.image} alt="" width={256} height={256} className="aspect-square object-cover" />
                        <span className="mx-4 mt-6 block border border-ink/50 py-2 tracking-wider">{item.feature.label}</span>
                      </Link>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </nav>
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
        <ul className="px-4 py-5 text-xl">
          {mainNav.map((item) => (
            <li key={item.label}>
              {item.columns ? (
                <details name="mobile-menu" className="group">
                  <summary className="flex list-none items-center justify-between py-2.5 uppercase">
                    {item.label}
                    <span className="transition-transform group-open:rotate-90"><Icon name="right" size={16} /></span>
                  </summary>
                  <div className="space-y-4 pb-4 pl-3 text-base">
                    <Link href={item.href} onClick={close} className="block">View all</Link>
                    {item.columns.map((col) => (
                      <div key={col.title}>
                        <p className="mb-1 text-sm uppercase text-muted">{col.title}</p>
                        {col.links.map((l) => (
                          <Link key={l.label} href={l.href} onClick={close} className="block py-1.5">{l.label}</Link>
                        ))}
                      </div>
                    ))}
                  </div>
                </details>
              ) : (
                <Link href={item.href} onClick={close} className="block py-2.5 uppercase">{item.label}</Link>
              )}
            </li>
          ))}
        </ul>
        <ul className="mt-auto border-t border-line px-4 py-8">
          {serviceNav.map((l) => (
            <li key={l.label}><Link href={l.href} onClick={close} className="block py-2.5">{l.label}</Link></li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
