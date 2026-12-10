import type { Metadata } from "next";
import { Suspense } from "react";
import { getAllBanks, getBankMetas, getTracks } from "@/lib/content";
import { Mock } from "@/components/Mock";

export const metadata: Metadata = {
  title: "Mock interview",
  description:
    "A timed mock interview with follow-up questions, self-scoring against the rubric and a report of your weakest topics.",
  alternates: { canonical: "./" },
};

export default function MockPage() {
  const banks = getBankMetas();
  const questions = getAllBanks().flatMap((b) => b.questions.map((q) => ({ ...q, bank: b.id })));
  const tracks = getTracks().map((t) => ({ id: t.id, title: t.title }));
  return (
    <div className="space-y-8">
      <header className="max-w-[65ch] space-y-3">
        <h1 className="font-display text-4xl font-bold tracking-tight">Mock interview</h1>
        <p className="text-ink-soft">
          A timed round with no answers on screen. Answer each question out loud, take the follow-up, then score
          yourself against what interviewers listen for. Weak questions go straight into your drill.
        </p>
      </header>
      <Suspense fallback={<p className="text-ink-soft">Loading the mock…</p>}>
        <Mock banks={banks} questions={questions} tracks={tracks} />
      </Suspense>
    </div>
  );
}
