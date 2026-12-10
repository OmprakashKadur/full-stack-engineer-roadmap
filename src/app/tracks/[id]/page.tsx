import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CASE_STUDIES, getBankMetas, getProjects, getTracks, guideSlugForFile } from "@/lib/content";

export function generateStaticParams() {
  return getTracks().map((t) => ({ id: t.id }));
}

export async function generateMetadata({ params }: PageProps<"/tracks/[id]">): Promise<Metadata> {
  const { id } = await params;
  const t = getTracks().find((x) => x.id === id);
  if (!t) return { title: "Track" };
  return { title: `${t.title} roadmap`, description: t.summary, alternates: { canonical: `/tracks/${id}` } };
}

export default async function TrackPage({ params }: PageProps<"/tracks/[id]">) {
  const { id } = await params;
  const tracks = getTracks();
  const track = tracks.find((t) => t.id === id);
  if (!track) notFound();
  const banks = new Map(getBankMetas().map((b) => [b.id, b]));
  const projects = new Map(getProjects().map((p) => [p.id, p]));
  const guide = guideSlugForFile(track.guide);
  const caseStudies = (track.caseStudies ?? [])
    .map((cid) => CASE_STUDIES.find((c) => c.id === cid))
    .filter((c) => c !== undefined);

  return (
    <div className="space-y-10">
      <nav aria-label="Tracks" className="flex flex-wrap gap-2">
        {tracks.map((t) => (
          <Link
            key={t.id}
            href={`/tracks/${t.id}`}
            aria-current={t.id === id ? "page" : undefined}
            className={`rounded-md border px-3 py-1 text-sm ${
              t.id === id ? "border-ink bg-ink text-paper" : "border-rule bg-sheet text-ink-soft hover:text-ink"
            }`}
          >
            {t.title}
          </Link>
        ))}
      </nav>
      <header className="max-w-[65ch] space-y-3">
        <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">{track.title}</h1>
        <p className="text-lg text-ink-soft">{track.summary}</p>
        <div className="flex flex-wrap gap-x-5 gap-y-1">
          {guide ? (
            <Link href={`/guides/${guide}`} className="text-learn underline underline-offset-2">
              Read the full roadmap guide
            </Link>
          ) : null}
          <Link href={`/mock?track=${track.id}`} className="text-learn underline underline-offset-2">
            Run a mock interview for this role
          </Link>
        </div>
      </header>

      <ol className="relative space-y-8 border-l-2 border-rule pl-6 sm:pl-8">
        {track.phases.map((p, i) => (
          <li key={p.id} className="relative">
            <span
              aria-hidden
              className="absolute -left-[2.15rem] top-0.5 flex h-7 w-7 items-center justify-center rounded-full border-2 border-rule bg-paper font-display text-sm font-bold sm:-left-[2.65rem]"
            >
              {i + 1}
            </span>
            <div className="space-y-3 rounded-xl border border-rule bg-sheet p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-2xl font-semibold">{p.title}</h2>
                <span className="text-sm text-ink-soft">Weeks {p.weeks}</span>
              </div>
              <ul className="flex flex-wrap gap-1.5 text-sm">
                {p.topics.map((t) => (
                  <li key={t} className="rounded bg-rule-soft px-2 py-0.5">
                    {t}
                  </li>
                ))}
              </ul>
              <p>
                <strong className="font-semibold">You’re done when: </strong>
                {p.milestone}
              </p>
              <div className="grid gap-3 text-[0.95rem] sm:grid-cols-2">
                <div>
                  <h3 className="mb-1 text-sm text-ink-soft">Build</h3>
                  <ul className="space-y-0.5">
                    {p.projects.map((pid) => (
                      <li key={pid}>
                        <Link href={`/guides/lab-${pid}`} className="underline underline-offset-2">
                          {projects.get(pid)?.title ?? pid}
                        </Link>{" "}
                        <span className="text-sm text-ink-soft">
                          (<Link href={`/projects#${pid}`} className="underline underline-offset-2">spec</Link>)
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="mb-1 text-sm text-ink-soft">Practise</h3>
                  <ul className="space-y-0.5">
                    {p.questionBanks.map((bid) => (
                      <li key={bid}>
                        <Link href={`/questions/${bid}`} className="underline underline-offset-2">
                          {banks.get(bid)?.title ?? bid}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ol>

      {caseStudies.length ? (
        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold">System design case studies for this role</h2>
          <p className="max-w-[65ch] text-ink-soft">
            Practise each one out loud in 45 minutes before reading the write-up, then compare.
          </p>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {caseStudies.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/guides/case-${c.id}`}
                  className="block rounded-lg border border-rule bg-sheet px-4 py-3 font-semibold hover:border-ink"
                >
                  {c.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
