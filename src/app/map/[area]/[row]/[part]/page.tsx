import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/Breadcrumb";
import { Dot, MarkDone } from "@/components/Done";
import { Markdown } from "@/components/Markdown";
import { getArea } from "@/lib/content";
import { getAreaLessons, getLessonRows, getRowLesson, partHref, type RowLesson } from "@/lib/lessons";
import { resolveLinks } from "@/lib/map-links";
import { summarise } from "@/lib/site";

// Every page is prerendered from generateStaticParams, so there is no loading state to prefetch.
export const instant = false;

type Props = PageProps<"/map/[area]/[row]/[part]">;

export function generateStaticParams() {
  return getLessonRows().flatMap((r) => r.parts.map((p) => ({ area: r.area, row: r.row, part: p.slug })));
}

async function find(params: Props["params"]) {
  const { area, row, part } = await params;
  const lesson = getRowLesson(area, row);
  const current = lesson?.parts.find((p) => p.slug === part);
  if (!lesson || !current) notFound();
  return { lesson, current };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lesson, current } = await find(params);
  return {
    title: `${current.title}: ${lesson.topic.title}`,
    description: current.body ? summarise(current.body) : `${current.title}: notes coming soon.`,
    ...(!current.body && { robots: { index: false } }),
    alternates: { canonical: partHref(lesson.area, lesson.row, current.slug) },
  };
}

const LINK = "text-learn underline underline-offset-2";

export default async function LessonPage({ params }: Props) {
  const { lesson, current } = await find(params);
  const { area, row, topic, concept, parts } = lesson;
  // The menu, and previous and next, run through every lesson page of the area.
  const rows = getAreaLessons(area);
  const pages = rows.flatMap((r) => r.parts.map((p) => ({ title: p.title, href: partHref(r.area, r.row, p.slug) })));
  const at = pages.findIndex((p) => p.href === partHref(area, row, current.slug));
  const previous = pages[at - 1];
  const next = pages[at + 1];
  const onSite = resolveLinks(concept).lesson;

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: "Skill map", href: "/map" },
          { label: getArea(area)!.title, href: `/map/${area}` },
          { label: topic.title, href: `/map/${area}#${concept.id}` },
          { label: current.title },
        ]}
      />
      <div className="grid gap-6 lg:grid-cols-[14rem_1fr] lg:gap-10">
        {/* On a phone the whole menu sits below the text, so this short list stays on top. */}
        <nav aria-label={concept.title} className="min-w-0 space-y-2 lg:hidden">
          <h2 className="font-display font-semibold">{concept.title}</h2>
          <ul className="flex flex-wrap gap-1">
            {parts.map((p) => (
              <li key={p.slug}>
                <PartLink concept={concept.id} part={p.slug} href={partHref(area, row, p.slug)} title={p.title} current={p.slug === current.slug} />
              </li>
            ))}
          </ul>
        </nav>
        <nav
          aria-label="Chapters"
          className="order-last min-w-0 space-y-1 lg:order-none lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:self-start lg:overflow-y-auto lg:p-1"
        >
          <Chapters rows={rows} row={row} part={current.slug} />
        </nav>
        <article className="min-w-0 space-y-6 rounded-xl border border-rule bg-sheet p-5 sm:p-8">
          <div className="space-y-2">
            <h1 className="font-display text-3xl font-bold tracking-tight">{current.title}</h1>
            <MarkDone concept={concept.id} part={current.slug} parts={parts.map((p) => p.slug)} />
            <p className="text-sm text-ink-soft">
              {current.body ? "Short note. The full lesson is still being written." : "Coming soon."}
            </p>
          </div>
          {current.body ? (
            <>
              <Markdown>{current.body}</Markdown>
              <section className="space-y-2">
                <h2 className="font-display text-xl font-semibold">Reference question</h2>
                <Markdown>{current.question}</Markdown>
                <details key={current.slug}>
                  <summary className="cursor-pointer text-learn">Show answer</summary>
                  <Markdown className="mt-2">{current.answer}</Markdown>
                </details>
              </section>
            </>
          ) : null}
          {onSite.length || topic.resource ? (
            <section className="space-y-2">
              <h2 className="font-display text-xl font-semibold">Read more</h2>
              <ul className="list-disc space-y-1 pl-5">
                {onSite.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} prefetch={false} className={`${LINK} break-words`}>
                      {l.label}
                    </Link>
                  </li>
                ))}
                {topic.resource ? (
                  <li>
                    <a href={topic.resource.url} target="_blank" rel="noreferrer" className={LINK}>
                      {topic.resource.title} ↗
                    </a>
                  </li>
                ) : null}
              </ul>
            </section>
          ) : null}
          <nav aria-label="Previous and next" className="flex flex-wrap justify-between gap-3 border-t border-rule-soft pt-4">
            {previous ? (
              <Link href={previous.href} className={LINK}>
                ← {previous.title}
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link href={next.href} className={LINK}>
                {next.title} →
              </Link>
            ) : null}
          </nav>
        </article>
      </div>
    </div>
  );
}

function PartLink(props: { concept: string; part: string; href: string; title: string; current: boolean }) {
  const { concept, part, href, title, current } = props;
  return (
    <Link
      href={href}
      prefetch={false}
      aria-current={current ? "page" : undefined}
      className={`flex items-center gap-2 rounded px-2 py-0.5 ${current ? "bg-ink text-paper" : "text-ink-soft hover:text-ink"}`}
    >
      <Dot concepts={[concept]} part={part} />
      {title}
    </Link>
  );
}

/** Every chapter of the area: its rows, and the sub-topics of the row being read. */
function Chapters({ rows, row, part }: { rows: RowLesson[]; row: string; part: string }) {
  // Not Map.groupBy: it needs Node 21, and Next.js still allows Node 20.
  const chapters = new Map<RowLesson["topic"], RowLesson[]>();
  for (const r of rows) chapters.set(r.topic, [...(chapters.get(r.topic) ?? []), r]);
  // Three levels, each drawn differently: a boxed chapter, its numbered topics, then indented sub-topics.
  return [...chapters].map(([topic, inTopic], c) => (
    // Keyed on the page too, so the chapter being read opens after a move to it.
    <details key={`${topic.id} ${row}`} open={inTopic.some((r) => r.row === row)} className="group">
      <summary className="flex cursor-pointer list-none items-center gap-2.5 rounded-lg border border-rule bg-sheet px-3 py-2 hover:border-ink [&::-webkit-details-marker]:hidden">
        <Dot concepts={inTopic.map((r) => r.concept.id)} />
        <span className="min-w-0 flex-1">
          <span className="block text-[0.7rem] font-bold tracking-wider text-learn uppercase">Chapter {c + 1}</span>
          <span className="block font-display leading-snug font-bold break-words">{topic.title}</span>
        </span>
        <span aria-hidden className="text-ink-soft transition-transform group-open:rotate-90">
          ›
        </span>
      </summary>
      <ul className="mt-1 mb-3 divide-y divide-rule-soft text-[0.95rem]">
        {inTopic.map((r, i) => (
          <li key={r.row} className="py-1">
            <Link
              href={partHref(r.area, r.row, r.parts[0].slug)}
              prefetch={false}
              className={`flex items-baseline gap-2 rounded px-2 py-1 leading-snug break-words ${
                r.row === row ? "bg-rule-soft font-bold" : "hover:bg-rule-soft"
              }`}
            >
              <Dot concepts={[r.concept.id]} />
              <span className="shrink-0 font-mono text-xs text-ink-soft">
                {c + 1}.{i + 1}
              </span>
              <span className="min-w-0">{r.concept.title}</span>
            </Link>
            {r.row === row ? (
              <ul className="mt-1.5 ml-3.5 space-y-0.5 border-l-2 border-learn/50 pl-3 text-sm">
                {r.parts.map((p) => (
                  <li key={p.slug}>
                    <PartLink concept={r.concept.id} part={p.slug} href={partHref(r.area, r.row, p.slug)} title={p.title} current={p.slug === part} />
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ul>
    </details>
  ));
}
