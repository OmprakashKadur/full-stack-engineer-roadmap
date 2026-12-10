import type { Metadata } from "next";
import Link from "next/link";
import { questionStats } from "@/lib/content";

export const metadata: Metadata = { title: "Page not found" };

const PLACES = [
  { href: "/", label: "Home", body: "Tracks, question banks and today’s drill." },
  { href: "/plan", label: "24-week plan", body: "What to study, build and practise each week." },
  { href: "/questions", label: "Question banks", body: `${questionStats().questions} questions with the answers interviewers listen for.` },
  { href: "/problems", label: "DSA problem list", body: "150 problems grouped by pattern." },
  { href: "/guides/strategy", label: "Strategy guide", body: "Where to start for your situation." },
];

export default function NotFound() {
  return (
    <div className="max-w-[65ch] space-y-6">
      <h1 className="font-display text-4xl font-bold tracking-tight">This page doesn’t exist</h1>
      <p className="text-lg text-ink-soft">
        The link may be old, or a guide or bank may have been renamed. One of these is probably what you were after.
      </p>
      <ul className="space-y-3">
        {PLACES.map((p) => (
          <li key={p.href}>
            <Link href={p.href} className="font-semibold text-learn underline underline-offset-2">
              {p.label}
            </Link>
            <span className="text-ink-soft">: {p.body}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
