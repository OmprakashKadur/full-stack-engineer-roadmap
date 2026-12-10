"use client";

import { useEffect, useState } from "react";
import type { DrillQuestion } from "@/lib/types";

let pending: Promise<DrillQuestion[]> | null = null;

function load(): Promise<DrillQuestion[]> {
  pending ??= fetch("/questions.json")
    .then((r) => (r.ok ? (r.json() as Promise<DrillQuestion[]>) : Promise.reject(new Error(String(r.status)))))
    .catch((e) => {
      pending = null;
      throw e;
    });
  return pending;
}

/** All questions, loaded once per page session. */
export function useQuestions(): { questions: DrillQuestion[] | null; failed: boolean; retry: () => void } {
  const [questions, setQuestions] = useState<DrillQuestion[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    load().then(
      (q) => live && setQuestions(q),
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, [attempt]);
  return {
    questions,
    failed,
    retry: () => {
      setFailed(false);
      setAttempt((a) => a + 1);
    },
  };
}

export function QuestionsGate({
  what,
  children,
}: {
  what: string;
  children: (questions: DrillQuestion[]) => React.ReactNode;
}) {
  const { questions, failed, retry } = useQuestions();
  if (failed)
    return (
      <p role="alert" className="text-ink-soft">
        The questions couldn’t load. Check your connection, then{" "}
        <button type="button" onClick={retry} className="text-learn underline underline-offset-2">
          try again
        </button>
        .
      </p>
    );
  // Reserve roughly the height of the setup form so the footer doesn't jump when it appears.
  if (!questions) return <p className="min-h-[36rem] text-ink-soft">Loading the {what}…</p>;
  return children(questions);
}

type Answers = Record<string, { answer: string; codePython?: string }>;
const answers = new Map<string, Promise<Answers>>();

function loadAnswers(bank: string): Promise<Answers> {
  let p = answers.get(bank);
  if (!p) {
    p = fetch(`/answers/${bank}`)
      .then((r) => (r.ok ? (r.json() as Promise<Answers>) : Promise.reject(new Error(String(r.status)))))
      .catch((e) => {
        answers.delete(bank);
        throw e;
      });
    answers.set(bank, p);
  }
  return p;
}

/** Renders children with the question's full answer filled in, loading its bank's answers on first use. */
export function WithAnswer({ q, children }: { q: DrillQuestion; children: (full: DrillQuestion) => React.ReactNode }) {
  const [loaded, setLoaded] = useState<{ id: string; answer: string; codePython?: string } | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (q.answer) return;
    let live = true;
    loadAnswers(q.bank).then(
      (a) => live && setLoaded({ id: q.id, ...(a[q.id] ?? { answer: "" }) }),
      () => live && setFailed(q.id),
    );
    return () => {
      live = false;
    };
  }, [q.answer, q.bank, q.id, attempt]);
  if (q.answer) return children(q);
  if (loaded?.id === q.id) return children({ ...q, answer: loaded.answer, codePython: loaded.codePython });
  if (failed === q.id)
    return (
      <p role="alert" className="text-ink-soft">
        The answer couldn’t load.{" "}
        <button
          type="button"
          onClick={() => {
            setFailed(null);
            setAttempt((n) => n + 1);
          }}
          className="text-learn underline underline-offset-2"
        >
          Try again
        </button>
      </p>
    );
  return <p className="text-ink-soft">Loading the answer…</p>;
}
