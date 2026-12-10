import type { Metadata } from "next";
import Link from "next/link";
import { getProjects, getTracks } from "@/lib/content";
import { ProjectStatus } from "@/components/ProgressWidgets";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "14 portfolio projects for full stack, GenAI, DevOps and forward deployed roles, each with acceptance criteria and a step-by-step lab.",
  alternates: { canonical: "./" },
};

export default function ProjectsPage() {
  const projects = getProjects();
  const trackTitle = new Map(getTracks().map((t) => [t.id, t.title]));
  return (
    <div className="space-y-8">
      <header className="max-w-[65ch] space-y-3">
        <h1 className="font-display text-4xl font-bold tracking-tight">Projects</h1>
        <p className="text-ink-soft">
          Build these in order of level. Each one has objective acceptance criteria and the trade-offs you’ll be asked
          to defend in a project deep-dive round.
        </p>
      </header>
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
