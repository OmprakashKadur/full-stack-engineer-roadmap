import type { Metadata } from "next";
import Link from "next/link";
import { Atkinson_Hyperlegible, Bricolage_Grotesque, JetBrains_Mono } from "next/font/google";
import { SiteNav } from "@/components/SiteNav";
import "./globals.css";

const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });
const atkinson = Atkinson_Hyperlegible({ variable: "--font-atkinson", subsets: ["latin"], weight: ["400", "700"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Interview Prep Notebook", template: "%s · Interview Prep Notebook" },
  description:
    "Roadmaps, question banks, timed builds and projects for full stack, GenAI/agentic, DevOps and forward deployed engineering interviews.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bricolage.variable} ${atkinson.variable} ${jetbrains.variable} antialiased`}>
      <body className="ruled min-h-dvh">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:m-2 focus:bg-sheet focus:p-2">
          Skip to content
        </a>
        <header className="border-b border-rule bg-paper/95 backdrop-blur sm:sticky top-0 z-20">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
            <Link href="/" className="font-display text-xl font-bold tracking-tight">
              Prep notebook
            </Link>
            <SiteNav />
          </div>
        </header>
        <main id="main" className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
          {children}
        </main>
        <footer className="mx-auto max-w-6xl px-4 pb-10 text-sm text-ink-soft">
          Progress is saved in this browser only. Export it from the Drill page to move devices.
        </footer>
      </body>
    </html>
  );
}
