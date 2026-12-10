"use client";

import { useState } from "react";
import type { DsaPattern, DsaProblem } from "@/lib/types";
import { toggleSolved, useHydrated, useProgress } from "@/lib/progress";

const DIFFICULTIES = ["easy", "medium", "hard"] as const;
const DIFF_STYLE: Record<DsaProblem["difficulty"], string> = {
  easy: "border-ok/50 text-ok",
  medium: "border-learn/50 text-learn",
  hard: "border-correct/50 text-correct",
};

export function ProblemList({ patterns, problems }: { patterns: DsaPattern[]; problems: DsaProblem[] }) {
  const { solved } = useProgress();
  const hydrated = useHydrated();
  const [difficulty, setDifficulty] = useState<"all" | DsaProblem["difficulty"]>("all");
  const [hideSolved, setHideSolved] = useState(false);

  const visible = (p: DsaProblem) =>
    (difficulty === "all" || p.difficulty === difficulty) && !(hideSolved && hydrated && solved[p.slug]);
  const solvedCount = hydrated ? problems.filter((p) => solved[p.slug]).length : 0;

  return (
    <div className="grid gap-8 lg:grid-cols-[14rem_1fr]">
      <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
        <p>
          <span className="font-display text-3xl font-bold">
            <span className="marker">{solvedCount}</span>
          </span>{" "}
          <span className="text-ink-soft">of {problems.length} solved</span>
        </p>
        <fieldset>
          <legend className="mb-1.5 font-semibold">Difficulty</legend>
          <div className="flex flex-wrap gap-1.5">
            {(["all", ...DIFFICULTIES] as const).map((d) => (
              <label
                key={d}
                className={`cursor-pointer rounded-md border px-2.5 py-1 text-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-learn ${
                  difficulty === d ? "border-ink bg-ink text-paper" : "border-rule bg-sheet text-ink-soft"
                }`}
              >
                <input
                  type="radio"
                  name="difficulty"
                  className="sr-only"
                  checked={difficulty === d}
                  onChange={() => setDifficulty(d)}
                />
                {d}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="h-4 w-4" checked={hideSolved} onChange={(e) => setHideSolved(e.target.checked)} />
          Hide solved problems
        </label>
        <nav aria-label="Patterns" className="hidden lg:block">
          <ul className="space-y-0.5 text-sm">
            {patterns.map((pt) => {
              const all = problems.filter((p) => p.pattern === pt.id);
              const done = hydrated ? all.filter((p) => solved[p.slug]).length : 0;
              return (
                <li key={pt.id}>
                  <a href={`#${pt.id}`} className="flex justify-between gap-2 text-ink-soft hover:text-ink">
                    <span>{pt.title}</span>
                    <span>
                      {done}/{all.length}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      <div className="space-y-8">
        {patterns.map((pt) => {
          const items = problems.filter((p) => p.pattern === pt.id && visible(p));
          if (items.length === 0) return null;
          return (
            <section key={pt.id} id={pt.id} className="scroll-mt-24 space-y-3">
              <div>
                <h2 className="font-display text-2xl font-bold">{pt.title}</h2>
                <p className="text-ink-soft">{pt.when}</p>
              </div>
              <ul className="divide-y divide-rule-soft rounded-xl border border-rule bg-sheet">
                {items.map((p) => (
                  <li key={p.slug} className="flex gap-3 px-4 py-3">
                    <input
                      type="checkbox"
                      aria-label={`Mark ${p.title} as solved`}
                      className="mt-1.5 h-4 w-4 shrink-0 accent-[var(--ok)]"
                      checked={hydrated && !!solved[p.slug]}
                      onChange={() => toggleSolved(p.slug)}
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <a
                          href={`https://leetcode.com/problems/${p.slug}/`}
                          target="_blank"
                          rel="noreferrer"
                          className={`font-semibold underline-offset-2 hover:underline ${
                            hydrated && solved[p.slug] ? "text-ink-soft line-through" : ""
                          }`}
                        >
                          {p.number}. {p.title}
                        </a>
                        <span className={`rounded border px-1.5 py-px text-[0.8rem] ${DIFF_STYLE[p.difficulty]}`}>
                          {p.difficulty}
                        </span>
                      </div>
                      <details className="text-[0.95rem]">
                        <summary className="cursor-pointer text-sm text-ink-soft">Show the key idea</summary>
                        <p className="mt-1">{p.idea}</p>
                      </details>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
