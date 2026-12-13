"use client";

import Link from "next/link";
import { Markdown } from "./Markdown";
import type { Question } from "@/lib/types";
import { rateCard, type Rating } from "@/lib/progress";

export const LEVEL_STYLE: Record<string, string> = {
  junior: "border-rule text-ink-soft",
  mid: "border-learn/50 text-learn",
  senior: "border-ink/60 text-ink",
  staff: "border-correct/60 text-correct",
};

export function Chips({ q }: { q: Question }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-[0.8rem]">
      <span className={`rounded border px-1.5 py-px ${LEVEL_STYLE[q.level]}`}>{q.level}</span>
      <span className="rounded bg-rule-soft px-1.5 py-px text-ink-soft">{q.topic}</span>
      <span className="text-ink-soft">{q.type}</span>
      {q.timeLimitMin ? <span className="text-ink-soft">{q.timeLimitMin} min timer</span> : null}
      {q.reported?.length ? (
        <span className="rounded border border-correct/50 px-1.5 py-px text-correct">
          Asked at {[...new Set(q.reported.map((r) => r.company))].join(", ")}
        </span>
      ) : null}
      <span className="font-mono text-[0.75rem] text-ink-soft/80">{q.id}</span>
    </div>
  );
}

/** Answer, rubric and follow-ups for one question. */
export function QuestionBody({ q }: { q: Question }) {
  return (
    <div className="space-y-6">
      <Markdown>{q.answer}</Markdown>
      {q.animation ? (
        <p>
          <span className="text-ink-soft">See it step by step: </span>
          <Link href={`/animations/${q.animation.id}`} prefetch={false} className="font-semibold text-learn underline underline-offset-2">
            {q.animation.title}
          </Link>
        </p>
      ) : null}
      {q.hasSolution ? (
        <p>
          <Link href={`/solutions/${q.id}`} prefetch={false} className="font-semibold text-learn underline underline-offset-2">
            Full solution with tests
          </Link>{" "}
          <span className="text-ink-soft">(try it yourself first)</span>
        </p>
      ) : null}
      {q.codePython ? (
        <div>
          <h4 className="mb-2 font-display font-semibold">In Python</h4>
          <div className="prose-notes">
            <pre>
              <code>{q.codePython}</code>
            </pre>
          </div>
        </div>
      ) : null}
      <div className="grid gap-5 md:grid-cols-2">
        <section>
          <h4 className="mb-1.5 font-display font-semibold">What the interviewer listens for</h4>
          <ul className="space-y-1">
            {q.keyPoints.map((k) => (
              <li key={k} className="flex gap-2">
                <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ok" />
                <span>{k}</span>
              </li>
            ))}
          </ul>
        </section>
        {q.redFlags?.length ? (
          <section>
            <h4 className="mb-1.5 font-display font-semibold text-correct">Red flags</h4>
            <ul className="space-y-1">
              {q.redFlags.map((f) => (
                <li key={f} className="flex gap-2">
                  <span aria-hidden className="font-bold text-correct">✕</span>
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
      {q.followUps?.length ? (
        <section>
          <h4 className="mb-1.5 font-display font-semibold">Likely follow-ups</h4>
          <div className="space-y-2">
            {q.followUps.map((f) => (
              <details key={f.question} className="rounded-md border border-rule-soft px-3 py-2">
                <summary className="cursor-pointer">{f.question}</summary>
                <Markdown className="mt-2">{f.answer}</Markdown>
              </details>
            ))}
          </div>
        </section>
      ) : null}
      {q.reported?.length ? (
        <section>
          <h4 className="mb-1.5 font-display font-semibold">Reported in real interviews</h4>
          <ul className="space-y-1 text-[0.95rem]">
            {q.reported.map((r) => (
              <li key={r.source + r.company}>
                {r.company}
                {r.level ? `, ${r.level}` : ""}
                {r.round ? `, ${r.round}` : ""}
                {r.year ? ` (${r.year})` : ""}.{" "}
                <a href={r.source} target="_blank" rel="noreferrer" className="text-learn underline underline-offset-2">
                  Read the report
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {q.askedAt?.length ? (
        <p className="text-sm text-ink-soft">Common at: {q.askedAt.join(", ")}</p>
      ) : null}
    </div>
  );
}

const RATINGS: { rating: Rating; label: string; hint: string; className: string }[] = [
  { rating: "again", label: "Didn't know it", hint: "Shows again in 10 minutes", className: "border-correct/50 text-correct hover:bg-correct/10" },
  { rating: "good", label: "Mostly knew it", hint: "Moves to the next review interval", className: "border-learn/50 text-learn hover:bg-learn/10" },
  { rating: "easy", label: "Knew it cold", hint: "Skips an interval", className: "border-ok/50 text-ok hover:bg-ok/10" },
];

export function RateButtons({ id, onRated }: { id: string; onRated?: (r: Rating) => void }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="How well did you answer?">
      {RATINGS.map((r) => (
        <button
          key={r.rating}
          type="button"
          title={r.hint}
          onClick={() => {
            rateCard(id, r.rating);
            onRated?.(r.rating);
          }}
          className={`rounded-md border bg-sheet px-3 py-1.5 text-sm font-semibold ${r.className}`}
        >
          {r.label}
        </button>
      ))}
    </div>
  );
}
