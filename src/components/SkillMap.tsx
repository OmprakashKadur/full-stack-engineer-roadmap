"use client";

import Link from "next/link";
import type { LessonLink, LinkedConcept, LinkedTopic } from "@/lib/map-links";
import { cardStatus, toggleSkill, useHydrated, useProgress } from "@/lib/progress";
import { useRole } from "@/lib/role";
import { ROLES, areaStatus, tally, topicsForRole, type AreaStatus } from "@/lib/skillmap";
import type { AreaMeta, MapIndex } from "@/lib/types";

export const STATUS: Record<AreaStatus, string> = {
  "not-started": "Not started",
  started: "Started",
  comfortable: "Comfortable",
  mastered: "Mastered",
};
const LINK = "text-learn underline underline-offset-2";

export function RoleSwitch() {
  const [role, setRole] = useRole();
  return (
    <div role="group" aria-label="I'm preparing for" className="flex flex-wrap items-center gap-2 text-sm">
      <span className="text-ink-soft">I’m preparing for</span>
      {ROLES.map((r) => (
        <button
          key={r.id}
          type="button"
          onClick={() => setRole(r.id)}
          aria-pressed={r.id === role}
          className={`cursor-pointer rounded-md border px-3 py-1 ${
            r.id === role ? "border-ink bg-ink text-paper" : "border-rule bg-sheet text-ink-soft hover:text-ink"
          }`}
        >
          {r.label}
        </button>
      ))}
    </div>
  );
}

export type MapArea = Pick<AreaMeta, "id" | "title" | "group" | "roles"> & {
  topics: { roles?: string[]; ids: string[] }[];
};

export function MapOverview({ groups, areas }: { groups: MapIndex["groups"]; areas: MapArea[] }) {
  const [role] = useRole();
  const progress = useProgress();
  const hydrated = useHydrated();
  const shown = areas.flatMap((a) => {
    const ids = topicsForRole(a.roles, a.topics, role).flatMap((t) => t.ids);
    return ids.length ? [{ ...a, ids }] : [];
  });
  const total = tally(
    shown.flatMap((a) => a.ids),
    progress.skills,
  );

  return (
    <div className="space-y-8">
      <RoleSwitch />
      <p className="text-lg">
        {hydrated ? (
          <>
            <span className="marker">{total.done}</span> of {total.total} learned
          </>
        ) : (
          "Loading your progress…"
        )}
      </p>
      {groups.map((g) => {
        const inGroup = shown.filter((a) => a.group === g.id);
        if (!inGroup.length) return null;
        return (
          <section key={g.id} className="space-y-3">
            <h2 className="font-display text-2xl font-bold">{g.title}</h2>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {inGroup.map((a) => {
                const { done, total } = tally(a.ids, progress.skills);
                return (
                  <li key={a.id}>
                    <Link
                      href={`/map/${a.id}`}
                      className="block h-full space-y-2 rounded-xl border border-rule bg-sheet p-4 hover:border-ink"
                    >
                      <h3 className="font-display text-lg font-semibold">{a.title}</h3>
                      <div aria-hidden className="h-2 overflow-hidden rounded-full bg-rule-soft">
                        <div className="h-full bg-marker" style={{ width: hydrated ? `${(done / total) * 100}%` : 0 }} />
                      </div>
                      <p className="text-xs text-ink-soft">
                        {hydrated
                          ? `${done} of ${total} learned · ${STATUS[areaStatus(done, total)]}`
                          : `${total} concepts`}
                      </p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/** Text with `backticks` drawn as code. */
function Ticked({ children }: { children: string }) {
  return children.split("`").map((part, i) =>
    i % 2 ? (
      <code key={i} className="rounded bg-rule-soft px-1 font-mono text-[0.86em]">
        {part}
      </code>
    ) : (
      part
    ),
  );
}

export function AreaChecklist({ topics }: { topics: LinkedTopic[] }) {
  const progress = useProgress();
  const hydrated = useHydrated();
  const concepts = topics.flatMap((t) => t.concepts);
  const { done, total } = tally(
    concepts.map((c) => c.id),
    progress.skills,
  );
  const withLesson = concepts.filter((c) => c.lesson.length).length;

  return (
    <div className="space-y-6">
      <p className="text-ink-soft">
        {hydrated ? `${done} of ${total} learned · ${withLesson} with a lesson here` : `${total} concepts`}
      </p>
      {topics.map((t) => (
        <TopicSection key={t.id} topic={t} />
      ))}
    </div>
  );
}

/** One topic: its progress, the outside source for its gaps, and a card per concept. */
function TopicSection({ topic }: { topic: LinkedTopic }) {
  const progress = useProgress();
  const hydrated = useHydrated();
  const { title, resource, concepts } = topic;
  const { done, total } = tally(
    concepts.map((c) => c.id),
    progress.skills,
  );
  const gap = concepts.some((c) => c.lesson.length === 0);

  return (
    <section className="space-y-3">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <p className="text-sm text-ink-soft">
            {hydrated ? `${done} of ${total} learned` : `${total} concepts`}
            {gap && resource ? (
              <>
                {" · "}
                <a href={resource.url} target="_blank" rel="noreferrer" className={LINK}>
                  {resource.title} ↗
                </a>
              </>
            ) : null}
          </p>
        </div>
        <div aria-hidden className="h-1 overflow-hidden rounded-full bg-rule-soft">
          <div className="h-full bg-marker" style={{ width: hydrated && total ? `${(done / total) * 100}%` : 0 }} />
        </div>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {concepts.map((c) => (
          <ConceptCard key={c.id} concept={c} />
        ))}
      </ul>
    </section>
  );
}

function ConceptCard({ concept }: { concept: LinkedConcept }) {
  const progress = useProgress();
  const { id, title, href, parts, notes, lesson, build } = concept;
  // How far through the row: all of it when ticked, else the share of sub-topics done.
  // Only current slugs count: a renamed heading leaves its old tick behind.
  const partsDone = parts?.filter((slug) => Object.hasOwn(progress.skills, `${id}#${slug}`)).length ?? 0;
  const fraction = Object.hasOwn(progress.skills, id) ? 1 : parts ? partsDone / parts.length : 0;
  const questions = lesson.filter((l) => l.kind === "question");
  const grouped = questions.length > 1;
  const single = grouped ? lesson.filter((l) => l.kind !== "question") : lesson;

  return (
    <li
      id={id}
      className={`relative flex min-w-0 scroll-mt-24 flex-col gap-2 rounded-xl border border-rule bg-sheet p-4 ${
        href ? "hover:border-ink" : ""
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <Tick id={id} label={title.replaceAll("`", "")} />
        {notes ? (
          <span className="text-xs text-learn">Short notes</span>
        ) : lesson.length === 0 ? (
          <span className="text-xs text-ink-soft">{href ? "Coming soon" : "No lesson yet"}</span>
        ) : null}
      </div>
      <h3 className="font-semibold break-words">
        {href ? (
          // The link is stretched over the card; the tick and links below sit above it.
          <Link href={href} prefetch={false} className="after:absolute after:inset-0 after:rounded-xl">
            <Ticked>{title}</Ticked>
          </Link>
        ) : (
          <Ticked>{title}</Ticked>
        )}
      </h3>
      {parts ? <p className="text-sm text-ink-soft">{parts.length} {parts.length === 1 ? "sub-topic" : "sub-topics"} →</p> : null}
      {lesson.length || build.length ? (
        <div className="relative z-10 flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1 text-sm">
          {single.map((l) => (
            <Lesson key={l.href} link={l} named={single.filter((x) => x.kind === l.kind).length > 1} />
          ))}
          {grouped ? <Questions links={questions} /> : null}
          {build.map((b) => (
            <Link key={b.href} href={b.href} prefetch={false} className={LINK}>
              Build: {b.label}
            </Link>
          ))}
        </div>
      ) : null}
      <div aria-hidden className="mt-auto h-1 overflow-hidden rounded-full bg-rule-soft">
        <div className="h-full bg-marker" style={{ width: `${fraction * 100}%` }} />
      </div>
    </li>
  );
}

function Tick({ id, label }: { id: string; label: string }) {
  const progress = useProgress();
  // A click before the page is live would be lost.
  const hydrated = useHydrated();
  return (
    // The padding gives a bigger target than the box itself.
    <label className="relative z-10 -m-2 flex cursor-pointer p-2">
      <input
        type="checkbox"
        aria-label={label}
        disabled={!hydrated}
        checked={Object.hasOwn(progress.skills, id)}
        onChange={() => toggleSkill(id)}
        className="h-4 w-4 shrink-0 accent-[var(--ok)]"
      />
    </label>
  );
}

const KIND: Record<LessonLink["kind"], string> = { question: "Question", animation: "Animation", guide: "Guide" };

/** Shown as its kind; the title is added when a row has two of the same kind. */
function Lesson({ link, named }: { link: LessonLink; named: boolean }) {
  return (
    <Link href={link.href} prefetch={false} title={link.label} aria-label={`${KIND[link.kind]}: ${link.label}`} className={LINK}>
      {named ? `${KIND[link.kind]}: ${link.label}` : KIND[link.kind]}
    </Link>
  );
}

function Questions({ links }: { links: LessonLink[] }) {
  const progress = useProgress();
  const hydrated = useHydrated();
  // A question link ends in #<question id>, which is also the flashcard id.
  const known = links.filter((l) => cardStatus(progress.cards[l.href.split("#")[1]]) === "known").length;
  return (
    <details className="min-w-0">
      <summary className="cursor-pointer text-learn">
        {links.length} questions{hydrated ? ` · known ${known}/${links.length}` : ""}
      </summary>
      <ul className="mt-1.5 max-w-[60ch] list-disc space-y-1 pl-5">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} prefetch={false} className={LINK}>
              <Ticked>{l.label}</Ticked>
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
