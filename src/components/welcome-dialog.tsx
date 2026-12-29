"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Icon } from "./icons";

const KEY = "enrare-welcomed";

export function WelcomeDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  // Customers opening their private link go straight to the login form.
  const isHome = usePathname() === "/";

  useEffect(() => {
    if (!isHome) return;
    try {
      if (localStorage.getItem(KEY)) return;
    } catch {
      return;
    }
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, [isHome]);

  const remember = () => {
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      // Storage is blocked: the dialog will simply show again next time.
    }
  };

  return (
    <dialog ref={ref} onClose={remember} aria-labelledby="welcome-title" className="m-auto w-[calc(100%-18px)] max-w-[1138px] bg-white">
      <button type="button" aria-label="Close" onClick={() => ref.current?.close()} className="absolute right-5 top-4 z-10"><Icon name="close" /></button>
      <div className="grid items-center gap-6 px-5 pb-9 pt-10 text-center md:grid-cols-2 md:gap-16 md:p-[55px_100px_55px_65px]">
        <div className="contents md:block">
          <h2 id="welcome-title" className="text-lg uppercase md:border-b md:border-line md:pb-8 md:text-[26px]">Welcome to ENRARE</h2>
          <p className="md:mt-8 md:text-xl md:leading-snug">Discover diamond jewellery made to be worn every day and kept for a lifetime.</p>
          <p className="order-1 font-light text-muted md:mt-6">This is a preview of our new website. Pieces, prices and photographs are placeholders.</p>
          <button type="button" onClick={() => ref.current?.close()} className="btn-dark order-2 mx-auto w-[250px] md:mt-12">Continue</button>
        </div>
        <Image src="/placeholder/scenes/white-lily.webp" alt="" width={432} height={420} className="aspect-square w-full object-cover max-md:max-h-[36dvh]" />
      </div>
    </dialog>
  );
}
