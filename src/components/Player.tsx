"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import type { Step } from "@/lib/animations/scene";
import { Scene } from "./Scene";

const SPEEDS = [
  { label: "Slow", value: 0.6 },
  { label: "Normal", value: 1 },
  { label: "Fast", value: 1.8 },
];

/** **bold**, *italic* and `code` in a sentence. */
export function Say({ children }: { children: string }) {
  return children.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*\s][^*]*\*)/).map((part, i) =>
    part.startsWith("**") ? (
      <strong key={i}>{part.slice(2, -2)}</strong>
    ) : part.startsWith("`") ? (
      <code key={i} className="rounded bg-rule-soft px-1 font-mono text-[0.88em]">
        {part.slice(1, -1)}
      </code>
    ) : part.startsWith("*") && part.length > 2 ? (
      <em key={i}>{part.slice(1, -1)}</em>
    ) : (
      part
    ),
  );
}

/** Long enough to read the sentence and look at the picture. */
const readingTime = (say: string) => 1200 + say.split(/\s+/).length * 240;

const button = "rounded-md border border-rule bg-sheet px-3 py-2 text-[0.95rem] font-semibold hover:bg-rule-soft disabled:opacity-40 disabled:hover:bg-sheet";

export function Player({ title, steps, height }: { title: string; steps: Step[]; height: number }) {
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const last = steps.length - 1;
  const step = steps[at];
  const running = playing && at < last;

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setAt((i) => Math.min(i + 1, last)), readingTime(steps[at].say) / speed);
    return () => clearTimeout(timer);
  }, [running, at, speed, last, steps]);

  const go = (to: number) => {
    setPlaying(false);
    setAt(Math.max(0, Math.min(last, to)));
  };
  const toggle = () => {
    if (running) return setPlaying(false);
    // Whoever presses Play has read the current step, so go on at once: waiting here looks as if nothing happened.
    setAt(at === last ? 0 : at + 1);
    setPlaying(true);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    // The slider and the speed menu use the arrow keys themselves.
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
    if (e.key === "ArrowRight") go(at + 1);
    else if (e.key === "ArrowLeft") go(at - 1);
    else return;
    e.preventDefault();
  };

  return (
    <section aria-label={`Animation: ${title}`} onKeyDown={onKeyDown} className="overflow-hidden rounded-xl border border-rule bg-sheet">
      <div className="mx-auto max-w-[38rem] px-2 pt-3 sm:px-4">
        <Scene shapes={step.shapes} height={height} />
      </div>
      <div className="space-y-3 border-t border-rule p-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={button} onClick={() => go(at - 1)} disabled={at === 0}>
            Back
          </button>
          <button type="button" onClick={toggle} className="min-w-[5.6rem] rounded-md sm:min-w-[6.5rem] bg-ink px-3 py-2 text-[0.95rem] font-semibold text-paper hover:opacity-90">
            {running ? "Pause" : at === last ? "Play again" : "Play"}
          </button>
          <button type="button" className={button} onClick={() => go(at + 1)} disabled={at === last}>
            Next
          </button>
          <label className="ml-auto flex items-center gap-2 text-sm text-ink-soft">
            <span className="sr-only sm:not-sr-only">Speed</span>
            <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="rounded-md border border-rule bg-paper px-2 py-1.5 text-ink">
              {SPEEDS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={0}
            max={last}
            value={at}
            onChange={(e) => go(Number(e.target.value))}
            aria-label="Step"
            aria-valuetext={`Step ${at + 1} of ${steps.length}`}
            className="h-6 min-w-0 flex-1 accent-[var(--learn)]"
          />
          <span className="shrink-0 text-sm tabular-nums text-ink-soft">
            Step {at + 1} of {steps.length}
          </span>
        </div>
        <p aria-live="polite" className="max-w-[62ch] text-[1.05rem] sm:min-h-[5.2em]">
          <Say>{step.say}</Say>
        </p>
      </div>
    </section>
  );
}
