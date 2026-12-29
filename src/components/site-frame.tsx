import type { ReactNode } from "react";
import { Footer } from "./footer";
import { Header } from "./header";
import { WelcomeDialog } from "./welcome-dialog";

/** Header and footer of the public website. */
export function SiteFrame({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
      <WelcomeDialog />
    </>
  );
}
