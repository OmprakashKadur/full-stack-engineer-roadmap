"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { BankMeta, DrillQuestion, Level } from "@/lib/types";
import { QuestionsGate, WithAnswer } from "./useQuestions";
import { LEVELS } from "@/lib/types";
import { queueForReview, saveMock, useHydrated, useProgress, type MockRecord } from "@/lib/progress";
import { FORMATS, REVIEW_BELOW, levelsFor, pickQuestions, scoreQuestion, verdict, type Grade } from "@/lib/mock";
import { Markdown } from "./Markdown";
import { Chips } from "./QuestionBody";

type TrackOption = { id: string; title: string };

type Run = {
  questions: DrillQuestion[];
  followUps: (string | null)[];
  index: number;
  step: "answer" | "followup";
  startedAt: number;
  questionStartedAt: number;
  spentMs: number[];
  notes: string[];
  skipped: boolean[];
};

type Phase =
  | { name: "setup" }
  | { name: "run"; run: Run }
  | { name: "score"; run: Run; endedAt: number; grades: Grade[] }
  | { name: "report"; run: Run; record: MockRecord; grades: Grade[]; addedToDrill: boolean };

export function Mock({ banks, tracks }: { banks: BankMeta[]; tracks: TrackOption[] }) {
  return (
    <QuestionsGate what="mock">
      {(questions) => <MockSession banks={banks} questions={questions} tracks={tracks} />}
    </QuestionsGate>
  );
}

function MockSession({
  banks,
  questions,
  tracks,
}: {
  banks: BankMeta[];
  questions: DrillQuestion[];
  tracks: TrackOption[];
}) {
  const params = useSearchParams();
  const initialTrack = params.get("track");
  const [track, setTrack] = useState(
    tracks.some((t) => t.id === initialTrack) ? initialTrack! : tracks[0]?.id ?? "",
  );
  const [formatId, setFormatId] = useState("technical");
  const [level, setLevel] = useState<Level>("mid");
  const [phase, setPhase] = useState<Phase>({ name: "setup" });

  const format = FORMATS.find((f) => f.id === formatId)!;
  const trackBanks = useMemo(() => new Set(banks.filter((b) => b.tracks.includes(track)).map((b) => b.id)), [banks, track]);
  const pool = useMemo(() => {
    const allowed = new Set<string>(levelsFor(level));
    return questions.filter((q) => trackBanks.has(q.bank) && allowed.has(q.level) && q.type !== "build");
  }, [questions, trackBanks, level]);

  // Leaving mid-interview loses the session; ask the browser to confirm.
  const inProgress = phase.name === "run" || phase.name === "score";
  useEffect(() => {
    if (!inProgress) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [inProgress]);

  function start() {
    const picked = pickQuestions(pool, format.slots);
    const now = Date.now();
    setPhase({
      name: "run",
      run: {
        questions: picked,
        followUps: picked.map((q) =>
          q.followUps?.length ? q.followUps[Math.floor(Math.random() * q.followUps.length)].question : null,
        ),
        index: 0,
        step: "answer",
        startedAt: now,
        questionStartedAt: now,
        spentMs: picked.map(() => 0),
        notes: picked.map(() => ""),
        skipped: picked.map(() => false),
      },
    });
    window.scrollTo({ top: 0 });
  }

  if (phase.name === "run") {
    return (
      <Interview
        run={phase.run}
        minutes={format.minutes}
        bankTitle={(id) => banks.find((b) => b.id === id)?.title ?? id}
        onChange={(run) => setPhase({ name: "run", run })}
        onFinish={(run) =>
          setPhase({
            name: "score",
            run,
            endedAt: Date.now(),
            grades: run.questions.map((_, i) => ({ covered: [], flags: [], followUp: null, skipped: run.skipped[i] })),
          })
        }
        onQuit={() => setPhase({ name: "setup" })}
      />
    );
  }

  if (phase.name === "score") {
    return (
      <SelfScore
        run={phase.run}
        grades={phase.grades}
        budgetMs={(format.minutes * 60_000) / Math.max(1, phase.run.questions.length)}
        onChange={(grades) => setPhase({ ...phase, grades })}
        onDone={() => {
          const scores = phase.run.questions.map((q, i) => scoreQuestion(q, phase.grades[i]));
          const record: MockRecord = {
            at: Date.now(),
            track,
            format: format.id,
            level,
            score: Math.round(scores.reduce((a, b) => a + b, 0) / Math.max(1, scores.length)),
            seconds: Math.round((phase.endedAt - phase.run.startedAt) / 1000),
            questions: phase.run.questions.map((q, i) => ({ id: q.id, score: scores[i] })),
          };
          saveMock(record);
          setPhase({ name: "report", run: phase.run, record, grades: phase.grades, addedToDrill: false });
          window.scrollTo({ top: 0 });
        }}
      />
    );
  }

  if (phase.name === "report") {
    return (
      <Report
        phase={phase}
        formatTitle={format.title}
        formatMinutes={format.minutes}
        onAddToDrill={() => {
          queueForReview(phase.record.questions.filter((q) => q.score < REVIEW_BELOW).map((q) => q.id));
          setPhase({ ...phase, addedToDrill: true });
        }}
        onAgain={() => setPhase({ name: "setup" })}
      />
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <div className="space-y-6">
        <fieldset className="min-w-0">
          <legend className="mb-2 font-display text-lg font-semibold">Role</legend>
          <div className="flex flex-wrap gap-2">
            {tracks.map((t) => (
              <Choice key={t.id} name="track" checked={track === t.id} onChange={() => setTrack(t.id)}>
                {t.title}
              </Choice>
            ))}
          </div>
        </fieldset>
        <fieldset className="min-w-0">
          <legend className="mb-2 font-display text-lg font-semibold">Level you&apos;re interviewing for</legend>
          <div className="flex flex-wrap gap-2">
            {LEVELS.map((l) => (
              <Choice key={l} name="level" checked={level === l} onChange={() => setLevel(l)}>
                {l}
              </Choice>
            ))}
          </div>
          <p className="mt-2 text-sm text-ink-soft">
            Questions come from this level{level !== "junior" ? " and the one below, as in a real loop" : ""}.
          </p>
        </fieldset>
        <fieldset className="min-w-0">
          <legend className="mb-2 font-display text-lg font-semibold">Format</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            {FORMATS.map((f) => (
              <label
                key={f.id}
                className={`cursor-pointer rounded-lg border p-3 ${
                  formatId === f.id ? "border-ink bg-sheet ring-1 ring-ink" : "border-rule bg-sheet/60"
                }`}
              >
                <input
                  type="radio"
                  name="format"
                  className="sr-only"
                  checked={formatId === f.id}
                  onChange={() => setFormatId(f.id)}
                />
                <span className="block font-display font-semibold">
                  {f.title}, {f.minutes} min
                </span>
                <span className="mt-1 block text-sm text-ink-soft">{f.description}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <aside className="space-y-4 self-start rounded-xl border border-rule bg-sheet p-5">
        <p>
          <span className="font-display text-2xl font-bold">{pool.length}</span>{" "}
          <span className="text-ink-soft">questions fit this role and level.</span>
        </p>
        <button
          type="button"
          onClick={start}
          disabled={pool.length === 0}
          className="w-full rounded-md bg-ink px-4 py-2.5 font-semibold text-paper disabled:opacity-40"
        >
          Start the {format.minutes}-minute mock
        </button>
        <p className="text-sm text-ink-soft">
          Find a quiet spot and answer out loud, as you would on a call. The clock keeps running if you go over, like a
          real interviewer who lets you finish.
        </p>
        <History tracks={tracks} />
      </aside>
    </div>
  );
}

function Choice({
  name,
  checked,
  onChange,
  children,
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  children: React.ReactNode;
}) {
  return (
    <label
      className={`cursor-pointer rounded-md border px-2.5 py-1 text-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-learn ${
        checked ? "border-ink bg-ink text-paper" : "border-rule bg-sheet text-ink-soft"
      }`}
    >
      <input type="radio" name={name} className="sr-only" checked={checked} onChange={onChange} />
      {children}
    </label>
  );
}

function useClock(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}

function clock(ms: number): string {
  const total = Math.floor(Math.abs(ms) / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

function Interview({
  run,
  minutes,
  bankTitle,
  onChange,
  onFinish,
  onQuit,
}: {
  run: Run;
  minutes: number;
  bankTitle: (id: string) => string;
  onChange: (run: Run) => void;
  onFinish: (run: Run) => void;
  onQuit: () => void;
}) {
  const now = useClock();
  const q = run.questions[run.index];
  const remaining = minutes * 60_000 - (now - run.startedAt);
  const budget = (minutes * 60_000) / run.questions.length;
  const onThis = now - run.questionStartedAt;
  const last = run.index === run.questions.length - 1;

  function advance(skipped: boolean) {
    const t = Date.now();
    const next: Run = {
      ...run,
      spentMs: run.spentMs.map((ms, i) => (i === run.index ? ms + (t - run.questionStartedAt) : ms)),
      skipped: run.skipped.map((s, i) => (i === run.index ? skipped : s)),
      index: run.index + 1,
      step: "answer",
      questionStartedAt: t,
    };
    if (last) onFinish({ ...next, index: run.index });
    else onChange(next);
    window.scrollTo({ top: 0 });
  }

  const followUp = run.followUps[run.index];

  return (
    <div className="min-w-0 space-y-5">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink-soft">
        <span>
          Question {run.index + 1} of {run.questions.length}
        </span>
        <span
          role="timer"
          aria-live="off"
          className={`font-mono text-base font-semibold ${remaining < 0 ? "text-correct" : "text-ink"}`}
        >
          {remaining < 0 ? `${clock(remaining)} over` : `${clock(remaining)} left`}
        </span>
        <span className={onThis > budget ? "text-correct" : ""}>
          {clock(onThis)} on this question (aim for about {Math.round(budget / 60_000)} min)
        </span>
        <button type="button" onClick={onQuit} className="ml-auto underline">
          Quit without scoring
        </button>
      </div>
      {remaining < 0 ? (
        <p role="status" className="rounded-md border border-correct/50 bg-correct/10 px-4 py-2 text-correct">
          Time&apos;s up. Wrap up this answer, then go to scoring.
          <button type="button" onClick={() => advance(false)} className="ml-3 font-semibold underline">
            {last ? "Go to scoring" : "Finish this question"}
          </button>
        </p>
      ) : null}
      <article className="space-y-5 rounded-xl border border-rule bg-sheet p-5 sm:p-7">
        <p className="text-sm text-ink-soft">{bankTitle(q.bank)}</p>
        <h2 className="font-display text-2xl font-bold leading-tight sm:text-[1.75rem]">{q.question}</h2>
        <Chips q={{ ...q, reported: undefined }} />
        {run.step === "followup" && followUp ? (
          <div className="space-y-2 rounded-lg border-l-4 border-learn bg-learn/5 px-4 py-3">
            <p className="text-sm font-semibold text-learn">The interviewer follows up</p>
            <p className="font-display text-xl font-semibold">{followUp}</p>
          </div>
        ) : null}
        <label className="block space-y-1.5">
          <span className="text-sm text-ink-soft">
            Notes, if you want them. You&apos;ll see them next to the rubric when you score yourself.
          </span>
          <textarea
            value={run.notes[run.index]}
            onChange={(e) =>
              onChange({ ...run, notes: run.notes.map((n, i) => (i === run.index ? e.target.value : n)) })
            }
            rows={4}
            className="w-full rounded-md border border-rule bg-paper px-3 py-2 font-mono text-sm"
          />
        </label>
        <div className="flex flex-wrap gap-3 border-t border-rule-soft pt-5">
          {run.step === "answer" && followUp ? (
            <button
              type="button"
              autoFocus
              onClick={() => onChange({ ...run, step: "followup" })}
              className="rounded-md bg-ink px-4 py-2 font-semibold text-paper"
            >
              I&apos;ve answered
            </button>
          ) : (
            <button
              type="button"
              autoFocus
              onClick={() => advance(false)}
              className="rounded-md bg-ink px-4 py-2 font-semibold text-paper"
            >
              {last ? "Finish and score" : "Next question"}
            </button>
          )}
          <button type="button" onClick={() => advance(true)} className="rounded-md border border-rule px-4 py-2">
            Skip this question
          </button>
        </div>
      </article>
    </div>
  );
}

function SelfScore({
  run,
  grades,
  budgetMs,
  onChange,
  onDone,
}: {
  run: Run;
  grades: Grade[];
  budgetMs: number;
  onChange: (g: Grade[]) => void;
  onDone: () => void;
}) {
  const set = (i: number, g: Partial<Grade>) => onChange(grades.map((x, j) => (j === i ? { ...x, ...g } : x)));
  const toggle = (list: number[], k: number) => (list.includes(k) ? list.filter((x) => x !== k) : [...list, k]);

  return (
    <div className="space-y-6">
      <div className="max-w-[65ch] space-y-2">
        <h2 className="font-display text-2xl font-bold">Score yourself</h2>
        <p className="text-ink-soft">
          Be strict: tick a key point only if you actually said it. Each key point is worth one point, a handled
          follow-up one more, and each red flag costs one.
        </p>
      </div>
      <ol className="space-y-6">
        {run.questions.map((q, i) => {
          const g = grades[i];
          const followUp = run.followUps[i];
          return (
            <li key={q.id} className="space-y-4 rounded-xl border border-rule bg-sheet p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-xl font-bold leading-snug">
                  {i + 1}. {q.question}
                </h3>
                <span className={`text-sm ${run.spentMs[i] > budgetMs ? "text-correct" : "text-ink-soft"}`}>
                  {clock(run.spentMs[i])} spent
                </span>
              </div>
              {g.skipped ? (
                <p className="text-ink-soft">Skipped: scores 0. The answer is below so you can learn it.</p>
              ) : null}
              {run.notes[i].trim() ? (
                <div>
                  <p className="mb-1 text-sm text-ink-soft">Your notes</p>
                  <pre className="whitespace-pre-wrap rounded-md bg-paper px-3 py-2 font-mono text-sm">{run.notes[i]}</pre>
                </div>
              ) : null}
              <details className="rounded-md border border-rule-soft px-3 py-2">
                <summary className="cursor-pointer font-semibold">Model answer</summary>
                <div className="mt-3">
                  <WithAnswer q={q}>{(full) => <Markdown>{full.answer}</Markdown>}</WithAnswer>
                </div>
              </details>
              {!g.skipped ? (
                <div className="grid gap-5 md:grid-cols-2">
                  <fieldset className="min-w-0">
                    <legend className="mb-1.5 font-display font-semibold">Key points you covered</legend>
                    <ul className="space-y-1.5">
                      {q.keyPoints.map((k, ki) => (
                        <li key={k}>
                          <label className="flex cursor-pointer gap-2">
                            <input
                              type="checkbox"
                              className="mt-1.5 h-4 w-4 shrink-0 accent-[var(--ok)]"
                              checked={g.covered.includes(ki)}
                              onChange={() => set(i, { covered: toggle(g.covered, ki) })}
                            />
                            <span>{k}</span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  </fieldset>
                  <div className="min-w-0 space-y-5">
                    {q.redFlags?.length ? (
                      <fieldset className="min-w-0">
                        <legend className="mb-1.5 font-display font-semibold text-correct">Red flags you hit</legend>
                        <ul className="space-y-1.5">
                          {q.redFlags.map((f, fi) => (
                            <li key={f}>
                              <label className="flex cursor-pointer gap-2">
                                <input
                                  type="checkbox"
                                  className="mt-1.5 h-4 w-4 shrink-0 accent-[var(--correct)]"
                                  checked={g.flags.includes(fi)}
                                  onChange={() => set(i, { flags: toggle(g.flags, fi) })}
                                />
                                <span>{f}</span>
                              </label>
                            </li>
                          ))}
                        </ul>
                      </fieldset>
                    ) : null}
                    {followUp ? (
                      <fieldset className="min-w-0">
                        <legend className="mb-1.5 font-display font-semibold">Follow-up: {followUp}</legend>
                        <div className="flex flex-wrap gap-2">
                          {(
                            [
                              ["yes", "Handled it"],
                              ["partly", "Partly"],
                              ["no", "Couldn't answer"],
                            ] as const
                          ).map(([value, label]) => (
                            <Choice
                              key={value}
                              name={`fu-${i}`}
                              checked={g.followUp === value}
                              onChange={() => set(i, { followUp: value })}
                            >
                              {label}
                            </Choice>
                          ))}
                        </div>
                        <details className="mt-2 rounded-md border border-rule-soft px-3 py-2">
                          <summary className="cursor-pointer text-sm">A good answer to the follow-up</summary>
                          <div className="mt-2">
                            <WithAnswer q={q}>
                              {(full) => (
                                <Markdown>{full.followUps?.find((f) => f.question === followUp)?.answer ?? ""}</Markdown>
                              )}
                            </WithAnswer>
                          </div>
                        </details>
                      </fieldset>
                    ) : null}
                  </div>
                </div>
              ) : null}
              <p className="text-sm text-ink-soft">
                Score so far: <span className="font-semibold text-ink">{scoreQuestion(q, g)}</span> / 100
              </p>
            </li>
          );
        })}
      </ol>
      <button type="button" onClick={onDone} className="rounded-md bg-ink px-5 py-2.5 font-semibold text-paper">
        See my report
      </button>
    </div>
  );
}

function Report({
  phase,
  formatTitle,
  formatMinutes,
  onAddToDrill,
  onAgain,
}: {
  phase: Extract<Phase, { name: "report" }>;
  formatTitle: string;
  formatMinutes: number;
  onAddToDrill: () => void;
  onAgain: () => void;
}) {
  const { run, record, grades } = phase;
  const v = verdict(record.score);
  const weak = record.questions.filter((q) => q.score < REVIEW_BELOW);
  const byTopic = new Map<string, number[]>();
  run.questions.forEach((q, i) => byTopic.set(q.topic, [...(byTopic.get(q.topic) ?? []), record.questions[i].score]));
  const weakest = [...byTopic.entries()]
    .map(([topic, s]) => ({ topic, avg: s.reduce((a, b) => a + b, 0) / s.length }))
    .sort((a, b) => a.avg - b.avg)
    .slice(0, 2)
    .filter((t) => t.avg < REVIEW_BELOW);

  return (
    <div className="space-y-8">
      <section className="grid gap-6 rounded-xl border border-rule bg-sheet p-6 sm:grid-cols-[auto_1fr] sm:items-center">
        <div className="text-center">
          <p className="font-display text-6xl font-bold leading-none">
            <span className="marker">{record.score}</span>
          </p>
          <p className="mt-1 text-sm text-ink-soft">out of 100</p>
        </div>
        <div className="space-y-2">
          <h2 className="font-display text-2xl font-bold">{v.label}</h2>
          <p>{v.detail}</p>
          <p className="text-sm text-ink-soft">
            {formatTitle}, {record.level} level. You took {clock(record.seconds * 1000)} of the {formatMinutes} minutes.
            {weakest.length ? ` Weakest: ${weakest.map((t) => t.topic).join(" and ")}.` : ""}
          </p>
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="font-display text-xl font-bold">Question by question</h3>
        <ol className="space-y-3">
          {run.questions.map((q, i) => {
            const missed = grades[i].skipped ? [] : q.keyPoints.filter((_, k) => !grades[i].covered.includes(k));
            const s = record.questions[i].score;
            return (
              <li key={q.id} className="rounded-lg border border-rule bg-sheet p-4">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="font-semibold">
                    {i + 1}. {q.question}
                  </p>
                  <span className={`shrink-0 font-display text-lg font-bold ${s < REVIEW_BELOW ? "text-correct" : "text-ok"}`}>
                    {grades[i].skipped ? "skipped" : s}
                  </span>
                </div>
                <p className="mt-1 text-sm text-ink-soft">
                  {q.topic}, {clock(run.spentMs[i])} spent.{" "}
                  <Link href={`/questions/${q.bank}#${q.id}`} className="text-learn underline underline-offset-2">
                    open in the bank
                  </Link>
                </p>
                {missed.length ? (
                  <div className="mt-2 text-[0.95rem]">
                    <p className="text-sm text-ink-soft">Missed:</p>
                    <ul className="list-disc pl-5">
                      {missed.map((m) => (
                        <li key={m}>{m}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        {weak.length ? (
          phase.addedToDrill ? (
            <p role="status" className="text-ok">
              Added {weak.length} question{weak.length === 1 ? "" : "s"} to your drill. They&apos;re due now.
            </p>
          ) : (
            <button type="button" onClick={onAddToDrill} className="rounded-md bg-ink px-4 py-2 font-semibold text-paper">
              Add {weak.length} weak question{weak.length === 1 ? "" : "s"} to my drill
            </button>
          )
        ) : null}
        <button type="button" onClick={onAgain} className="rounded-md border border-rule px-4 py-2">
          Set up another mock
        </button>
        {phase.addedToDrill ? (
          <Link href="/drill" className="text-learn underline underline-offset-2">
            Go to the drill
          </Link>
        ) : null}
      </div>
    </div>
  );
}

function History({ tracks }: { tracks: TrackOption[] }) {
  const hydrated = useHydrated();
  const { mocks } = useProgress();
  if (!hydrated || mocks.length === 0) return null;
  return (
    <div className="space-y-2 border-t border-rule-soft pt-4 text-sm">
      <p className="font-semibold">Your recent mocks</p>
      <ul className="space-y-1">
        {mocks.slice(0, 5).map((m) => (
          <li key={m.at} className="flex justify-between gap-3">
            <span className="text-ink-soft">
              {new Date(m.at).toLocaleDateString(undefined, { day: "numeric", month: "short" })},{" "}
              {FORMATS.find((f) => f.id === m.format)?.title ?? m.format},{" "}
              {tracks.find((t) => t.id === m.track)?.title ?? m.track}
            </span>
            <span className="font-semibold">{m.score}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
