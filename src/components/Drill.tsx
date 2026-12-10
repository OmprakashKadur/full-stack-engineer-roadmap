"use client";

import { useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { BankMeta, DrillQuestion } from "@/lib/types";
import { QuestionsGate, WithAnswer } from "./useQuestions";
import { LEVELS } from "@/lib/types";
import {
  cardStatus,
  exportProgress,
  importProgress,
  isDue,
  useNow,
  useProgress,
  type Rating,
} from "@/lib/progress";
import { Chips, QuestionBody, RateButtons } from "./QuestionBody";

const SIZES = [10, 20, 40];

type Session = { queue: string[]; index: number; revealed: boolean; results: Record<Rating, number> };

export function Drill({ banks }: { banks: BankMeta[] }) {
  return <QuestionsGate what="drill">{(questions) => <DrillSession banks={banks} questions={questions} />}</QuestionsGate>;
}

function DrillSession({ banks, questions }: { banks: BankMeta[]; questions: DrillQuestion[] }) {
  const params = useSearchParams();
  const initialBank = params.get("bank");
  const progress = useProgress();
  const now = useNow();

  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(initialBank && banks.some((b) => b.id === initialBank) ? [initialBank] : banks.map((b) => b.id)),
  );
  const [levels, setLevels] = useState<Set<string>>(() => new Set(LEVELS));
  const [size, setSize] = useState(20);
  const [reportedOnly, setReportedOnly] = useState(false);
  const [session, setSession] = useState<Session | null>(null);

  const byId = useMemo(() => new Map(questions.map((q) => [q.id, q])), [questions]);
  const pool = useMemo(
    () =>
      questions.filter(
        (q) => selected.has(q.bank) && levels.has(q.level) && (!reportedOnly || !!q.reported?.length),
      ),
    [questions, selected, levels, reportedOnly],
  );
  const stats = useMemo(() => {
    let due = 0,
      fresh = 0,
      known = 0;
    for (const q of pool) {
      const c = progress.cards[q.id];
      if (!c) fresh++;
      else if (isDue(c, now)) due++;
      if (cardStatus(c) === "known") known++;
    }
    return { due, fresh, known };
  }, [pool, progress, now]);

  function start() {
    const due = pool
      .filter((q) => isDue(progress.cards[q.id], now))
      .sort((a, b) => progress.cards[a.id].due - progress.cards[b.id].due);
    const fresh = pool.filter((q) => !progress.cards[q.id]);
    // Interleave banks for new cards so a session isn't all one topic.
    const shuffled = [...fresh].sort(() => Math.random() - 0.5);
    const queue = [...due, ...shuffled].slice(0, size).map((q) => q.id);
    setSession({ queue, index: 0, revealed: false, results: { again: 0, good: 0, easy: 0 } });
  }

  if (session) {
    const done = session.index >= session.queue.length;
    if (done || session.queue.length === 0) {
      return (
        <div className="max-w-2xl space-y-4 rounded-xl border border-rule bg-sheet p-6">
          <h2 className="font-display text-2xl font-bold">
            {session.queue.length === 0 ? "Nothing to review right now" : "Session done"}
          </h2>
          {session.queue.length === 0 ? (
            <p>Every card in these banks is scheduled for later. Add more banks or levels, or come back tomorrow.</p>
          ) : (
            <p>
              You answered {session.index} cards: <span className="marker">{session.results.easy} cold</span>,{" "}
              {session.results.good} mostly, {session.results.again} to revisit.
            </p>
          )}
          <button
            type="button"
            onClick={() => setSession(null)}
            className="rounded-md bg-ink px-4 py-2 font-semibold text-paper"
          >
            Back to drill setup
          </button>
        </div>
      );
    }
    const q = byId.get(session.queue[session.index])!;
    const bankTitle = banks.find((b) => b.id === q.bank)?.title;
    return (
      <div className="space-y-5">
        <div className="flex items-center gap-3 text-sm text-ink-soft">
          <span>
            Card {session.index + 1} of {session.queue.length}
          </span>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-rule-soft" aria-hidden>
            <div
              className="h-full bg-ink transition-[width]"
              style={{ width: `${(session.index / session.queue.length) * 100}%` }}
            />
          </div>
          <button type="button" onClick={() => setSession(null)} className="underline">
            End session
          </button>
        </div>
        <article className="space-y-5 rounded-xl border border-rule bg-sheet p-5 sm:p-7">
          <p className="text-sm text-ink-soft">{bankTitle}</p>
          <h2 className="font-display text-2xl font-bold leading-tight sm:text-[1.75rem]">{q.question}</h2>
          <Chips q={q} />
          {!session.revealed ? (
            <div className="space-y-3 border-t border-rule-soft pt-5">
              <p className="text-ink-soft">
                Say your answer out loud{q.timeLimitMin ? `, or build it with a ${q.timeLimitMin}-minute timer` : ""}.
                Then check it.
              </p>
              <button
                type="button"
                autoFocus
                onClick={() => setSession({ ...session, revealed: true })}
                className="rounded-md bg-ink px-4 py-2 font-semibold text-paper"
              >
                Show the answer
              </button>
            </div>
          ) : (
            <div className="space-y-6 border-t border-rule-soft pt-5">
              <WithAnswer q={q}>{(full) => <QuestionBody q={full} />}</WithAnswer>
              <div className="sticky bottom-0 -mx-5 flex flex-wrap items-center gap-3 border-t border-rule bg-sheet/95 px-5 py-3 backdrop-blur sm:-mx-7 sm:px-7">
                <span className="text-sm text-ink-soft">How did you do?</span>
                <RateButtons
                  id={q.id}
                  onRated={(r) => {
                    const queue = r === "again" ? [...session.queue, q.id] : session.queue;
                    setSession({
                      queue,
                      index: session.index + 1,
                      revealed: false,
                      results: { ...session.results, [r]: session.results[r] + 1 },
                    });
                    window.scrollTo({ top: 0 });
                  }}
                />
              </div>
            </div>
          )}
        </article>
      </div>
    );
  }

  const toggleIn = (set: Set<string>, value: string) => {
    const n = new Set(set);
    if (n.has(value)) n.delete(value);
    else n.add(value);
    return n;
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <div className="space-y-6">
        <fieldset className="space-y-2">
          <legend className="mb-2 font-display text-lg font-semibold">Banks</legend>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelected(new Set(selected.size === banks.length ? [] : banks.map((b) => b.id)))}
              className="rounded-md border border-rule px-2.5 py-1 text-sm text-ink-soft underline-offset-2 hover:underline"
            >
              {selected.size === banks.length ? "Clear all" : "Select all"}
            </button>
            {banks.map((b) => (
              <label
                key={b.id}
                className={`cursor-pointer rounded-md border px-2.5 py-1 text-sm ${
                  selected.has(b.id) ? "border-ink bg-ink text-paper" : "border-rule bg-sheet text-ink-soft"
                }`}
              >
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={selected.has(b.id)}
                  onChange={() => setSelected(toggleIn(selected, b.id))}
                />
                {b.title}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 font-display text-lg font-semibold">Levels</legend>
          <div className="flex flex-wrap gap-2">
            {LEVELS.map((l) => (
              <label
                key={l}
                className={`cursor-pointer rounded-md border px-2.5 py-1 text-sm ${
                  levels.has(l) ? "border-ink bg-ink text-paper" : "border-rule bg-sheet text-ink-soft"
                }`}
              >
                <input type="checkbox" className="sr-only" checked={levels.has(l)} onChange={() => setLevels(toggleIn(levels, l))} />
                {l}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={reportedOnly}
            onChange={(e) => setReportedOnly(e.target.checked)}
            className="h-4 w-4"
          />
          Only questions reported in real interviews ({questions.filter((q) => q.reported?.length).length} so far)
        </label>
        <fieldset>
          <legend className="mb-2 font-display text-lg font-semibold">Cards per session</legend>
          <div className="flex gap-2">
            {SIZES.map((s) => (
              <label
                key={s}
                className={`cursor-pointer rounded-md border px-3 py-1 text-sm ${
                  size === s ? "border-ink bg-ink text-paper" : "border-rule bg-sheet text-ink-soft"
                }`}
              >
                <input type="radio" name="size" className="sr-only" checked={size === s} onChange={() => setSize(s)} />
                {s}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <aside className="space-y-4 self-start rounded-xl border border-rule bg-sheet p-5">
        <dl className="grid grid-cols-3 gap-2 text-center">
          <Stat label="due now" value={stats.due} />
          <Stat label="not started" value={stats.fresh} />
          <Stat label="known" value={stats.known} highlight />
        </dl>
        <button
          type="button"
          onClick={start}
          disabled={pool.length === 0}
          className="w-full rounded-md bg-ink px-4 py-2.5 font-semibold text-paper disabled:opacity-40"
        >
          Start session
        </button>
        <p className="text-sm text-ink-soft">
          Due cards come first, then new ones. Cards you miss come back at the end of the session.
        </p>
        <ProgressTransfer />
      </aside>
    </div>
  );
}

function Stat({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div>
      <dt className="text-xs text-ink-soft">{label}</dt>
      <dd className="font-display text-2xl font-bold">{highlight ? <span className="marker">{value}</span> : value}</dd>
    </div>
  );
}

function ProgressTransfer() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<string | null>(null);
  return (
    <div className="space-y-2 border-t border-rule-soft pt-4 text-sm">
      <p className="text-ink-soft">Move your progress to another browser:</p>
      <div className="flex gap-2">
        <button
          type="button"
          className="rounded-md border border-rule px-2.5 py-1"
          onClick={() => {
            const blob = new Blob([exportProgress()], { type: "application/json" });
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = "prep-progress.json";
            a.click();
            URL.revokeObjectURL(a.href);
          }}
        >
          Export
        </button>
        <button type="button" className="rounded-md border border-rule px-2.5 py-1" onClick={() => fileRef.current?.click()}>
          Import
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            try {
              importProgress(await file.text());
              setMessage("Progress imported.");
            } catch (err) {
              setMessage(err instanceof Error ? err.message : "That file couldn't be read as JSON.");
            }
            e.target.value = "";
          }}
        />
      </div>
      {message ? <p role="status">{message}</p> : null}
    </div>
  );
}
