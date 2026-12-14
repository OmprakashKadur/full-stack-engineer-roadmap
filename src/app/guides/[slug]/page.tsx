import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GUIDE_GROUPS, GUIDES, readMarkdown } from "@/lib/content";
import { Diagram } from "@/components/Diagram";
import { Markdown } from "@/components/Markdown";
import { summarise } from "@/lib/site";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const guide = GUIDES.find((g) => g.slug === slug);
  if (!guide) notFound();
  return {
    title: guide.title,
    description: summarise(readMarkdown(guide.file)),
    alternates: { canonical: `/guides/${slug}` },
  };
}

/** Content data files that have their own page on the site. */
const DATA_PAGES: Record<string, string> = {
  "weekly-plan.json": "/plan",
  "projects.json": "/projects",
  "resources.json": "/resources",
  "tracks.json": "/tracks/full-stack",
};

/** Rewrites relative links between content files to their pages on the site. */
function rewriteLinks(md: string): string {
  return md.replace(/\]\(([^)\s]+\.(?:md|json))(#[^)]*)?\)/g, (match, href: string, hash = "") => {
    if (/^[a-z]+:/i.test(href)) return match;
    const file = href.replace(/^(\.\.\/|\.\/)+/, "");
    const name = file.split("/").pop()!;
    if (DATA_PAGES[name]) return `](${DATA_PAGES[name]})`;
    const bank = file.match(/questions\/([a-z-]+)\.json$/);
    if (bank && name !== "index.json") return `](/questions/${bank[1]})`;
    const guide = GUIDES.find((g) => g.file.endsWith(file));
    return guide ? `](/guides/${guide.slug}${hash})` : match;
  });
}

export default async function GuidePage({ params }: PageProps<"/guides/[slug]">) {
  const { slug } = await params;
  const guide = GUIDES.find((g) => g.slug === slug);
  if (!guide) notFound();
  const md = rewriteLinks(readMarkdown(guide.file));

  return (
    <div className="grid gap-10 lg:grid-cols-[13rem_1fr]">
      <nav aria-label="Guides" className="space-y-5 lg:sticky lg:top-24 lg:self-start">
        <Link href="/resources" className="block px-2 font-display font-semibold hover:underline">
          Resources
        </Link>
        {GUIDE_GROUPS.map((group) => (
          <div key={group}>
            <h2 className="mb-1.5 font-display font-semibold">{group}</h2>
            <ul className="space-y-0.5">
              {GUIDES.filter((g) => g.group === group).map((g) => (
                <li key={g.slug}>
                  <Link
                    href={`/guides/${g.slug}`}
                    aria-current={g.slug === slug ? "page" : undefined}
                    className={`block rounded px-2 py-0.5 text-[0.95rem] ${
                      g.slug === slug ? "bg-ink text-paper" : "text-ink-soft hover:text-ink"
                    }`}
                  >
                    {g.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <article className="min-w-0 rounded-xl border border-rule bg-sheet p-5 sm:p-8">
        {/* Splitting on a group leaves text at even positions and diagram source at odd ones. */}
        {md.split(/^```mermaid\n([\s\S]*?)^```$/m).map((part, i) =>
          i % 2 ? (
            <Diagram key={i} source={part} />
          ) : (
            <Markdown key={i} className={i === 0 ? "[&>h1:first-child]:mt-0" : "[&>*:first-child]:mt-0"}>
              {part}
            </Markdown>
          ),
        )}
      </article>
    </div>
  );
}
