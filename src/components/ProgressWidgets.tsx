"use client";

import {
  cardStatus,
  isDue,
  setLadderStatus,
  setProjectStatus,
  toggleWeek,
  useHydrated,
  useNow,
  useProgress,
} from "@/lib/progress";

/** Known / total bar for a bank, drawn as a highlighter stroke. */
export function BankMeter({ ids }: { ids: string[] }) {
  const progress = useProgress();
  const hydrated = useHydrated();
  const known = ids.filter((id) => cardStatus(progress.cards[id]) === "known").length;
  const learning = ids.filter((id) => cardStatus(progress.cards[id]) === "learning").length;
  const pct = ids.length ? (known / ids.length) * 100 : 0;
  const lpct = ids.length ? (learning / ids.length) * 100 : 0;
  return (
    <div className="space-y-1">
      <div
        className="flex h-2 overflow-hidden rounded-full bg-rule-soft"
        role="img"
        aria-label={`${known} of ${ids.length} known`}
      >
        <div className="h-full bg-marker" style={{ width: hydrated ? `${pct}%` : 0 }} />
        <div className="h-full bg-learn/40" style={{ width: hydrated ? `${lpct}%` : 0 }} />
      </div>
      <p className="text-xs text-ink-soft">
        {hydrated ? `${known} known of ${ids.length}` : `${ids.length} questions`}
      </p>
    </div>
  );
}

/** Home-page summary: what's due today across every bank. */
export function TodaySummary({ ids }: { ids: string[] }) {
  const progress = useProgress();
  const hydrated = useHydrated();
  const now = useNow();
  if (!hydrated) return <p className="text-ink-soft">Loading your progress…</p>;
  const due = ids.filter((id) => isDue(progress.cards[id], now)).length;
  const known = ids.filter((id) => cardStatus(progress.cards[id]) === "known").length;
  const started = ids.filter((id) => progress.cards[id]).length;
  const weeksDone = Object.values(progress.weeks).filter(Boolean).length;
  if (started === 0) {
    return (
      <p className="text-lg">
        You haven’t drilled anything yet. Start with 10 cards today; the schedule takes care of the rest.
      </p>
    );
  }
  return (
    <p className="text-lg">
      {due > 0 ? `${due} cards are due for review. ` : "Nothing is due; a good day for new cards. "}
      You know <span className="marker">{known}</span> of {ids.length} questions and have finished {weeksDone} of 24
      weeks.
    </p>
  );
}

export function WeekCheck({ week }: { week: number }) {
  const progress = useProgress();
  const done = !!progress.weeks[week];
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm">
      <input type="checkbox" checked={done} onChange={() => toggleWeek(week)} className="h-4 w-4 accent-[var(--ok)]" />
      {done ? <span className="marker">Week done</span> : <span className="text-ink-soft">Mark week done</span>}
    </label>
  );
}

export function WeekDone({ week, children }: { week: number; children: React.ReactNode }) {
  const progress = useProgress();
  return <span className={progress.weeks[week] ? "marker" : undefined}>{children}</span>;
}

export function ProjectStatus({ id }: { id: string }) {
  const progress = useProgress();
  return <StatusSelect status={progress.projects[id]} onChange={(s) => setProjectStatus(id, s)} />;
}

export function LadderStatus({ id }: { id: string }) {
  const progress = useProgress();
  return <StatusSelect status={progress.ladder[id]} onChange={(s) => setLadderStatus(id, s)} />;
}

type Status = "doing" | "done";

function StatusSelect({ status = "", onChange }: { status?: Status | ""; onChange: (s: Status | null) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-ink-soft">Status</span>
      <select
        value={status}
        onChange={(e) => onChange((e.target.value || null) as Status | null)}
        className={`rounded-md border border-rule px-2 py-1 ${status === "done" ? "bg-marker text-marker-ink" : "bg-paper"}`}
      >
        <option value="">Not started</option>
        <option value="doing">Building</option>
        <option value="done">Done</option>
      </select>
    </label>
  );
}
