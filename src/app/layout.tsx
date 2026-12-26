import type { Metadata } from "next";
import { Bodoni_Moda, Jost } from "next/font/google";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { WelcomeDialog } from "@/components/welcome-dialog";
import "./globals.css";

const jost = Jost({ variable: "--font-jost", subsets: ["latin"] });
const bodoni = Bodoni_Moda({ variable: "--font-bodoni", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "ENRARE | Fine Diamond Jewellery", template: "%s | ENRARE" },
  description: "Diamond rings, earrings, necklaces and bracelets by ENRARE.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB" className={`${jost.variable} ${bodoni.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col font-sans">
        <a href="#main" className="sr-only z-50 bg-white p-4 focus:not-sr-only focus:absolute">
          Skip to main content
        </a>
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <WelcomeDialog />
      </body>
    </html>
  );
}
