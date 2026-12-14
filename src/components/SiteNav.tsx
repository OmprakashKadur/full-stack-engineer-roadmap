"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV, activeSection } from "@/lib/nav";

export function SiteNav() {
  const section = activeSection(usePathname());
  return (
    <nav aria-label="Main" className="-mx-1 flex items-center gap-1 overflow-x-auto px-1 pb-1 lg:flex-wrap lg:overflow-visible lg:pb-0">
      {NAV.map((l) => {
        const active = l.label === section;
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={`shrink-0 rounded-md px-2.5 py-1 text-[0.95rem] ${
              active ? "bg-ink text-paper" : "text-ink-soft hover:text-ink hover:bg-rule-soft"
            }`}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
