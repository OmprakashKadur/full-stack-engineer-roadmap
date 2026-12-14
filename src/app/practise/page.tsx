import type { Metadata } from "next";
import Link from "next/link";
import { ANIMATIONS } from "@/lib/animations";
import { getAllBanks } from "@/lib/content";
import { BankMeter } from "@/components/ProgressWidgets";

export const metadata: Metadata = {
  title: "Practise",
  description:
    "Spaced repetition drills, timed mock interviews, step-by-step animations, a DSA problem list and interview question banks.",
  alternates: { canonical: "./" },
};

const PRACTICE = [
  { href: "/drill", title: "Drill", body: "Spaced repetition across every bank. Ten minutes a day keeps answers fresh." },
  { href: "/mock", title: "Mock interview", body: "A timed round with follow-ups, then a scored report and your weakest topics." },
  { href: "/animations", title: "See how it works", body: `${ANIMATIONS.length} ideas as step-by-step animations, from the event loop to Raft, each with a version you can say in an interview.` },
  { href: "/problems", title: "DSA problem list", body: "150 LeetCode problems grouped by pattern, with hints and solved tracking." },
];

export default function PractisePage() {
  const banks = getAllBanks();
  return (
    <div className="space-y-14">
      <header className="max-w-[65ch] space-y-3">
        <h1 className="font-display text-4xl font-bold tracking-tight">Practise</h1>
        <p className="text-ink-soft">Say the answer out loud, time yourself, then check it against the rubric.</p>
      </header>

      <section className="space-y-4">
        <h2 className="sr-only">Ways to practise</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PRACTICE.map((p) => (
            <li key={p.href}>
              <Link
                href={p.href}
                className="group block h-full rounded-xl border border-rule bg-sheet p-5 hover:border-ink"
              >
                <h3 className="font-display text-lg font-semibold group-hover:underline">{p.title}</h3>
                <p className="mt-1.5 text-[0.95rem] text-ink-soft">{p.body}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-2xl font-bold">Question banks</h2>
          <Link href="/questions" className="text-learn underline underline-offset-2">
            See all banks
          </Link>
        </div>
        <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
          {banks.map((b) => (
            <li key={b.id}>
              <Link href={`/questions/${b.id}`} className="font-semibold hover:underline">
                {b.title}
              </Link>
              <div className="mt-1.5">
                <BankMeter ids={b.questions.map((q) => q.id)} />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
