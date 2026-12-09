import type { Metadata } from "next";
import { getWeeklyPlan } from "@/lib/content";
import { WeekCheck, WeekDone } from "@/components/ProgressWidgets";

export const metadata: Metadata = { title: "24-week plan" };

export default function PlanPage() {
  const plan = getWeeklyPlan();
  const notes = Array.isArray(plan.notes) ? plan.notes : [plan.notes];
  return (
    <div className="space-y-8">
      <header className="max-w-[65ch] space-y-3">
        <h1 className="font-display text-4xl font-bold tracking-tight">24-week plan</h1>
        <p className="text-ink-soft">
          About {plan.hoursPerWeek} hours a week. Tick a week off when its deliverable works, not when
          you’ve read about it.
        </p>
        {notes.length ? (
          <ul className="list-disc space-y-1 pl-5 text-[0.95rem] text-ink-soft">
            {notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        ) : null}
      </header>
      <ol className="space-y-3">
        {plan.weeks.map((w) => (
          <li key={w.week} className="grid gap-3 rounded-xl border border-rule bg-sheet p-5 md:grid-cols-[7rem_1fr]">
            <div className="space-y-2">
              <p className="font-display text-2xl font-bold">
                <WeekDone week={w.week}>Week {w.week}</WeekDone>
              </p>
              <WeekCheck week={w.week} />
            </div>
            <div className="space-y-2">
              <h2 className="font-display text-xl font-semibold">{w.theme}</h2>
              <ul className="list-disc space-y-0.5 pl-5">
                {w.tasks.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <dl className="grid gap-x-6 gap-y-1 text-[0.95rem] sm:grid-cols-[auto_1fr]">
                <dt className="text-ink-soft">Deliverable</dt>
                <dd className="font-semibold">{w.deliverable}</dd>
                {w.dsaPattern ? (
                  <>
                    <dt className="text-ink-soft">DSA pattern</dt>
                    <dd>{w.dsaPattern}</dd>
                  </>
                ) : null}
                {w.design ? (
                  <>
                    <dt className="text-ink-soft">Design practice</dt>
                    <dd>{w.design}</dd>
                  </>
                ) : null}
                {w.optional?.length ? (
                  <>
                    <dt className="text-ink-soft">If you have time</dt>
                    <dd>{w.optional.join("; ")}</dd>
                  </>
                ) : null}
              </dl>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
