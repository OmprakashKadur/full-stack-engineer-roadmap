import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllBanks, getSolutionFiles, getSolutionIds } from "@/lib/content";
import { CopyButton } from "@/components/CopyButton";

export function generateStaticParams() {
  return getSolutionIds().map((id) => ({ id }));
}

function find(id: string) {
  if (!getSolutionIds().includes(id)) return null;
  for (const bank of getAllBanks()) {
    const question = bank.questions.find((q) => q.id === id);
    if (question) return { bank, question };
  }
  return null;
}

export async function generateMetadata({ params }: PageProps<"/solutions/[id]">): Promise<Metadata> {
  const { id } = await params;
  const found = find(id);
  if (!found) notFound();
  return {
    title: `Solution: ${found.question.question}`.slice(0, 70),
    description: `Tested TypeScript solution. ${found.question.question}`.slice(0, 200),
    alternates: { canonical: `/solutions/${id}` },
  };
}

export default async function SolutionPage({ params }: PageProps<"/solutions/[id]">) {
  const { id } = await params;
  const found = find(id);
  if (!found) notFound();
  const { bank, question } = found;
  const files = getSolutionFiles(id);

  return (
    <div className="space-y-6">
      <nav className="text-sm text-ink-soft">
        <Link href={`/questions/${bank.id}#${id}`} className="underline underline-offset-2">
          {bank.title}: question and approach
        </Link>
      </nav>
      <header className="max-w-[70ch] space-y-3">
        <h1 className="font-display text-3xl font-bold tracking-tight">{question.question}</h1>
        <p className="text-ink-soft">
          One good solution, with the tests that prove it works. Try it yourself first
          {question.timeLimitMin ? ` with a ${question.timeLimitMin}-minute timer` : ""}, then compare the structure and the edge
          cases rather than the exact code.
        </p>
      </header>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[0.95rem]">
        {files.map((f) => (
          <li key={f.name}>
            <a href={`#${f.name}`} className="font-mono text-learn underline underline-offset-2">
              {f.name}
            </a>
          </li>
        ))}
      </ul>
      {files.map((f) => (
        <section key={f.name} id={f.name} aria-label={f.name} className="scroll-mt-24">
          <div className="mb-2 flex items-center justify-between gap-3">
            <h2 className="font-mono text-base font-semibold">{f.name}</h2>
            <CopyButton text={f.code} label={f.name} />
          </div>
          <div className="prose-notes" style={{ maxWidth: "none" }}>
            <pre tabIndex={0}>
              <code>{f.code}</code>
            </pre>
          </div>
        </section>
      ))}
    </div>
  );
}
