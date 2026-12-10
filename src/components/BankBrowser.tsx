"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Question } from "@/lib/types";
import { LEVELS } from "@/lib/types";
import { cardStatus, resetCard, useHydrated, useProgress, type CardStatus } from "@/lib/progress";
import { Chips, QuestionBody, RateButtons } from "./QuestionBody";

type StatusFilter = "all" | CardStatus;

export function BankBrowser({ bankId, questions, topics }: { bankId: string; questions: Question[]; topics: string[] }) {
  const progress = useProgress();
  const hydrated = useHydrated();
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState<string>("all");
  const [topic, setTopic] = useState<string>("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [reportedOnly, setReportedOnly] = useState(false);
  const [open, setOpen] = useState<Set<string>>(new Set());
  const q = useDeferredValue(query.trim().toLowerCase());

  // Opening /questions/<bank>#<id> (e.g. from site search) expands that question and scrolls to it.
  useEffect(() => {
    const show = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id || !questions.some((x) => x.id === id)) return;
      setOpen((s) => new Set(s).add(id));
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start" }));
    };
    show();
    window.addEventListener("hashchange", show);
    return () => window.removeEventListener("hashchange", show);
  }, [questions]);

  const visible = useMemo(
    () =>
      questions.filter((x) => {
        if (level !== "all" && x.level !== level) return false;
        if (topic !== "all" && x.topic !== topic) return false;
        if (reportedOnly && !x.reported?.length) return false;
        if (status !== "all" && cardStatus(progress.cards[x.id]) !== status) return false;
        if (q && !`${x.question} ${x.answer} ${x.topic}`.toLowerCase().includes(q)) return false;
        return true;
      }),
    [questions, level, topic, status, q, progress, reportedOnly],
  );

  const counts = useMemo(() => {
    const c = { new: 0, learning: 0, known: 0 };
    for (const x of questions) c[cardStatus(progress.cards[x.id])]++;
    return c;
  }, [questions, progress]);

  const toggle = (id: string) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const usedTopics = topics.filter((t) => questions.some((x) => x.topic === t));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3 rounded-lg border border-rule bg-sheet p-3">
        <label className="flex min-w-[14rem] flex-1 flex-col text-sm">
          <span className="mb-1 text-ink-soft">Search</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. idempotency, event loop"
            className="rounded-md border border-rule bg-paper px-2.5 py-1.5"
          />
        </label>
        <Select label="Level" value={level} onChange={setLevel} options={["all", ...LEVELS]} />
        <Select label="Topic" value={topic} onChange={setTopic} options={["all", ...usedTopics]} />
        <Select
          label="Status"
          value={status}
          onChange={(v) => setStatus(v as StatusFilter)}
          options={["all", "new", "learning", "known"]}
        />
        {questions.some((x) => x.reported?.length) ? (
          <label className="flex items-center gap-2 self-center pt-5 text-sm">
            <input
              type="checkbox"
              checked={reportedOnly}
              onChange={(e) => setReportedOnly(e.target.checked)}
              className="h-4 w-4"
            />
            Asked in real interviews
          </label>
        ) : null}
        <Link
          href={`/drill?bank=${bankId}`}
          className="ml-auto rounded-md bg-ink px-3.5 py-2 text-sm font-semibold text-paper hover:opacity-90"
        >
          Drill this bank
        </Link>
      </div>

      <p className="text-sm text-ink-soft" aria-live="polite">
        Showing {visible.length} of {questions.length}.
        {hydrated ? (
          <>
            {" "}
            You know <span className="marker">{counts.known}</span>, are learning {counts.learning}, and haven’t
            started {counts.new}.
          </>
        ) : null}
      </p>

      <ol className="space-y-3">
        {visible.map((x) => {
          const st = cardStatus(progress.cards[x.id]);
          const isOpen = open.has(x.id);
          return (
            <li key={x.id} id={x.id} className="scroll-mt-24 rounded-lg border border-rule bg-sheet">
              <button
                type="button"
                onClick={() => toggle(x.id)}
                aria-expanded={isOpen}
                className="flex w-full items-start gap-3 p-4 text-left"
              >
                <span
                  aria-label={st}
                  title={st}
                  className={`mt-2 h-2.5 w-2.5 shrink-0 rounded-full ${
                    st === "known" ? "bg-marker ring-2 ring-marker-ink/20" : st === "learning" ? "bg-learn" : "border border-rule"
                  }`}
                />
                <span className="flex-1 space-y-1.5">
                  <span className="block font-display text-[1.1rem] font-semibold leading-snug">
                    {st === "known" ? <span className="marker">{x.question}</span> : x.question}
                  </span>
                  <Chips q={x} />
                </span>
                <span aria-hidden className={`mt-1 text-ink-soft transition-transform ${isOpen ? "rotate-90" : ""}`}>
                  ›
                </span>
              </button>
              {isOpen ? (
                <div className="space-y-5 border-t border-rule-soft px-4 pb-5 pt-4 sm:pl-[2.6rem]">
                  <QuestionBody q={x} />
                  <div className="flex flex-wrap items-center gap-3 border-t border-rule-soft pt-4">
                    <span className="text-sm text-ink-soft">Answer it out loud first, then rate yourself:</span>
                    <RateButtons id={x.id} />
                    {st !== "new" ? (
                      <button type="button" onClick={() => resetCard(x.id)} className="text-sm text-ink-soft underline">
                        Reset
                      </button>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
      {visible.length === 0 ? (
        <p className="rounded-lg border border-dashed border-rule p-6 text-center text-ink-soft">
          No questions match these filters. Clear the search or set a filter back to “all”.
        </p>
      ) : null}
    </div>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <label className="flex flex-col text-sm">
      <span className="mb-1 text-ink-soft">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-md border border-rule bg-paper px-2 py-1.5"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o === "all" ? "All" : o}
          </option>
        ))}
      </select>
    </label>
  );
}
