import type { Metadata } from "next";
import Link from "next/link";
import { getArea, getLadder, getProjects, getTracks } from "@/lib/content";
import { resolveLinks } from "@/lib/map-links";
import { LadderStatus, ProjectStatus } from "@/components/ProgressWidgets";
import { AreaChecklist } from "@/components/SkillMap";

export const metadata: Metadata = {
  title: "Build",
  description:
    "A 13-step build ladder for full stack and forward deployed engineer roles, capstone projects, and 14 portfolio labs with acceptance criteria.",
  alternates: { canonical: "./" },
};

export default function ProjectsPage() {
  const projects = getProjects();
  const trackTitle = new Map(getTracks().map((t) => [t.id, t.title]));
  const labTitle = new Map(projects.map((p) => [p.id, p.title]));
  const capstones = getArea("capstones")!;
  const topics = capstones.topics.map(({ id, title, resource, concepts }) => ({
    id,
    title,
    resource,
    concepts: concepts.map((c) => ({ id: c.id, title: c.title, ...resolveLinks(c) })),
  }));
  return (
    <div className="space-y-8">
      <header className="max-w-[65ch] space-y-3">
        <h1 className="font-display text-4xl font-bold tracking-tight">Build</h1>
        <p className="text-ink-soft">
          Thirteen builds, smallest first, then the capstones that prove mastery, then shorter labs and warm-ups.
        </p>
      </header>
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold">Build ladder</h2>
        <p className="text-ink-soft">Fastest route to both roles: 1 → 2 → 5 → 6 → 7 → 8 → 9 → 13</p>
        <ol className="space-y-4">
          {getLadder().map((step, i) => (
            <li key={step.id} id={step.id} className="scroll-mt-24 rounded-xl border border-rule bg-sheet p-5">
              <details>
                <summary className="cursor-pointer list-none space-y-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <h3 className="font-display text-xl font-semibold">
                      {i + 1}. {step.title}
                    </h3>
                    <span className="text-sm text-ink-soft">{step.size}</span>
                  </div>
                  <p className="text-ink-soft">Build: {step.build}</p>
                  <p className="text-sm text-ink-soft">
                    Full stack: {step.fullStack} · FDE: {step.fde}
                  </p>
                </summary>
                <div className="mt-4 grid gap-3 border-t border-rule-soft pt-4">
                  <List title="Concepts" items={step.concepts} />
                  <p>
                    <span className="font-display font-semibold">Done when:</span> {step.doneWhen}
                  </p>
                </div>
              </details>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <LadderStatus id={step.id} />
                {step.labs.length ? (
                  <div className="flex min-w-0 flex-wrap gap-x-4 gap-y-1">
                    {step.labs.map((lab) => (
                      <Link key={lab} href={`/guides/lab-${lab}`} className="text-learn underline underline-offset-2">
                        Related lab: {labTitle.get(lab) ?? lab}
                      </Link>
                    ))}
                  </div>
                ) : (
                  <span className="text-ink-soft">Lab coming</span>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold">{capstones.title}</h2>
        <AreaChecklist topics={topics} />
      </section>
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold">Labs and warm-ups</h2>
        <p className="max-w-[65ch] text-ink-soft">
          Build these in order of level. Each one has objective acceptance criteria and the trade-offs you’ll be asked
          to defend in a project deep-dive round.
        </p>
        <ul className="space-y-4">
          {projects.map((p) => (
            <li key={p.id} id={p.id} className="scroll-mt-24 rounded-xl border border-rule bg-sheet p-5">
              <details>
                <summary className="cursor-pointer list-none space-y-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <h2 className="font-display text-xl font-semibold">{p.title}</h2>
                    <span className="text-sm text-ink-soft">
                      {p.level}, about {p.hours} hours
                    </span>
                  </div>
                  <p className="text-ink-soft">{p.brief}</p>
                  <p className="text-sm text-ink-soft">
                    {p.stack.join(", ")}. For {p.tracks.map((t) => trackTitle.get(t) ?? t).join(" and ")}.
                  </p>
                </summary>
                <div className="mt-4 grid gap-5 border-t border-rule-soft pt-4 md:grid-cols-2">
                  <List title="Requirements" items={p.requirements} />
                  <List title="Done when" items={p.acceptance} />
                  {p.stretch?.length ? <List title="Stretch goals" items={p.stretch} /> : null}
                  <List title="Talking points for the interview" items={p.interviewTalkingPoints} />
                </div>
              </details>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <ProjectStatus id={p.id} />
                <Link href={`/guides/lab-${p.id}`} className="text-learn underline underline-offset-2">
                  Step-by-step lab
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <section>
      <h3 className="mb-1.5 font-display font-semibold">{title}</h3>
      <ul className="list-disc space-y-1 pl-5">
        {items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </section>
  );
}
