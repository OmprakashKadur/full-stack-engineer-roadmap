import type { Metadata } from "next";
import { Suspense } from "react";
import { getAllBanks, getBankMetas } from "@/lib/content";
import { Drill } from "@/components/Drill";

export const metadata: Metadata = {
  title: "Drill",
  description:
    "Spaced-repetition drill across 556 interview questions. Rate each answer and the drill decides when it comes back.",
  alternates: { canonical: "./" },
};

export default function DrillPage() {
  const banks = getBankMetas();
  const questions = getAllBanks().flatMap((b) => b.questions.map((q) => ({ ...q, bank: b.id })));
  return (
    <div className="space-y-8">
      <header className="max-w-[65ch] space-y-3">
        <h1 className="font-display text-4xl font-bold tracking-tight">Drill</h1>
        <p className="text-ink-soft">
          A spaced-repetition session: read the question, answer it out loud, then check yourself against the rubric.
          Cards you know come back less often; cards you miss come back soon.
        </p>
      </header>
      <Suspense fallback={<p className="text-ink-soft">Loading the drill…</p>}>
        <Drill banks={banks} questions={questions} />
      </Suspense>
    </div>
  );
}
