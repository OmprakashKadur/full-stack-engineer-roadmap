"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/drill", label: "Drill" },
  { href: "/mock", label: "Mock interview" },
  { href: "/questions", label: "Questions" },
  { href: "/plan", label: "24-week plan" },
  { href: "/tracks/full-stack", label: "Tracks", match: "/tracks" },
  { href: "/projects", label: "Projects" },
  { href: "/guides/strategy", label: "Guides", match: "/guides" },
  { href: "/resources", label: "Resources" },
];

export function SiteNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="flex flex-wrap items-center gap-x-1 gap-y-1">
      {LINKS.map((l) => {
        const active = pathname.startsWith(l.match ?? l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-md px-2.5 py-1 text-[0.95rem] ${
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
