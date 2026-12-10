import type { Metadata } from "next";
import Link from "next/link";
import { getAllBanks, questionStats } from "@/lib/content";
import { LEVELS } from "@/lib/types";
import { BankMeter } from "@/components/ProgressWidgets";

export const metadata: Metadata = {
  title: "Question banks",
  description:
    `${questionStats().questions} interview questions in ${questionStats().banks} banks, each with the key points interviewers listen for, red flags and follow-ups.`,
  alternates: { canonical: "./" },
};

export default function QuestionsIndex() {
  const banks = getAllBanks();
  return (
    <div className="space-y-8">
      <header className="max-w-[65ch] space-y-3">
        <h1 className="font-display text-4xl font-bold tracking-tight">Question banks</h1>
        <p className="text-ink-soft">
          Each answer is what you would say out loud, followed by the points the interviewer is listening for, the
          follow-ups they’ll push on and the answers that lose the round.
        </p>
        <p>
          Practising coding problems? Work through the{" "}
          <Link href="/problems" className="text-learn underline underline-offset-2">
            150-problem DSA list
          </Link>
          , grouped by pattern.
        </p>
      </header>
      <ul className="grid gap-4 md:grid-cols-2">
        {banks.map((b) => {
          const byLevel = LEVELS.map((l) => [l, b.questions.filter((q) => q.level === l).length] as const);
          return (
            <li key={b.id} className="rounded-xl border border-rule bg-sheet p-5">
              <Link href={`/questions/${b.id}`} className="font-display text-xl font-semibold hover:underline">
                {b.title}
              </Link>
              <p className="mt-1.5 text-[0.95rem] text-ink-soft">{b.description}</p>
              <p className="mt-3 text-sm text-ink-soft">
                {byLevel
                  .filter(([, n]) => n > 0)
                  .map(([l, n]) => `${n} ${l}`)
                  .join(", ")}
              </p>
              <div className="mt-3">
                <BankMeter ids={b.questions.map((q) => q.id)} />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
