import type { Metadata } from "next";
import Link from "next/link";
import { CASE_STUDIES, getDsaList, getProjects, getTracks, getWeeklyPlan } from "@/lib/content";
import { WeekCheck, WeekDone } from "@/components/ProgressWidgets";

export const metadata: Metadata = {
  title: "24-week plan",
  description:
    "A 24-week, 18-hours-a-week plan with weekly deliverables, labs, DSA patterns, case studies and mock interviews.",
  alternates: { canonical: "./" },
};

export default function PlanPage() {
  const plan = getWeeklyPlan();
  const notes = Array.isArray(plan.notes) ? plan.notes : [plan.notes];
  const projectTitle = new Map(getProjects().map((p) => [p.id, p.title]));
  const patternTitle = new Map(getDsaList().patterns.map((p) => [p.id, p.title]));
  const caseTitle = new Map(CASE_STUDIES.map((c) => [c.id, c.title]));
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
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold">Pick your track</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {getTracks().map((t) => (
            <Link
              key={t.id}
              href={`/tracks/${t.id}`}
              className="group block rounded-xl border border-rule bg-sheet p-5 hover:border-ink"
            >
              <h3 className="font-display text-xl font-semibold group-hover:underline">{t.title}</h3>
              <p className="mt-2 text-[0.95rem] text-ink-soft">{t.summary}</p>
              <p className="mt-3 text-sm">
                {t.phases.length} phases, from {t.phases[0].title.toLowerCase()} to{" "}
                {t.phases[t.phases.length - 1].title.toLowerCase()}
              </p>
            </Link>
          ))}
        </div>
      </section>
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
                {w.labs?.length ? (
                  <>
                    <dt className="text-ink-soft">Lab</dt>
                    <dd>
                      <LinkList
                        items={w.labs.map((id) => ({ href: `/guides/lab-${id}`, label: projectTitle.get(id) ?? id }))}
                      />
                    </dd>
                  </>
                ) : null}
                {w.dsaPattern ? (
                  <>
                    <dt className="text-ink-soft">DSA pattern</dt>
                    <dd>
                      {w.problemPatterns?.length ? (
                        <LinkList
                          items={w.problemPatterns.map((id) => ({
                            href: `/problems#${id}`,
                            label: patternTitle.get(id) ?? id,
                          }))}
                        />
                      ) : (
                        w.dsaPattern
                      )}
                    </dd>
                  </>
                ) : null}
                {w.design ? (
                  <>
                    <dt className="text-ink-soft">Design practice</dt>
                    <dd>
                      {w.design}
                      {w.caseStudy ? (
                        <>
                          {" "}
                          (
                          <Link href={`/guides/case-${w.caseStudy}`} className="text-learn underline underline-offset-2">
                            case study: {caseTitle.get(w.caseStudy)}
                          </Link>
                          )
                        </>
                      ) : (
                        <>
                          {" "}
                          (
                          <Link href="/questions/system-design" className="text-learn underline underline-offset-2">
                            design questions
                          </Link>
                          )
                        </>
                      )}
                    </dd>
                  </>
                ) : null}
                {w.mock ? (
                  <>
                    <dt className="text-ink-soft">Mock</dt>
                    <dd>
                      <Link href="/mock" className="text-learn underline underline-offset-2">
                        Run a mock interview
                      </Link>{" "}
                      and fix your weakest topic
                    </dd>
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

function LinkList({ items }: { items: { href: string; label: string }[] }) {
  return (
    <>
      {items.map((it, i) => (
        <span key={it.href}>
          {i > 0 ? ", " : ""}
          <Link href={it.href} className="text-learn underline underline-offset-2">
            {it.label}
          </Link>
        </span>
      ))}
    </>
  );
}
