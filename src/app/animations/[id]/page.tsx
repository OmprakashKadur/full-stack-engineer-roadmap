import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ANIMATIONS, getAnimation } from "@/lib/animations";
import { getAllBanks } from "@/lib/content";
import { Markdown } from "@/components/Markdown";
import { Player, Say } from "@/components/Player";

export function generateStaticParams() {
  return ANIMATIONS.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/animations/[id]">): Promise<Metadata> {
  const { id } = await params;
  const a = getAnimation(id);
  if (!a) notFound();
  return {
    title: `${a.title}, step by step`,
    description: a.idea,
    alternates: { canonical: `/animations/${id}` },
  };
}

export default async function AnimationPage({ params }: PageProps<"/animations/[id]">) {
  const { id } = await params;
  const a = getAnimation(id);
  if (!a) notFound();
  const questions = a.questions.flatMap((q) => {
    for (const bank of getAllBanks()) {
      const question = bank.questions.find((x) => x.id === q);
      if (question) return [{ id: q, bank: bank.id, text: question.question }];
    }
    return [];
  });
  const i = ANIMATIONS.indexOf(a);
  const next = ANIMATIONS[(i + 1) % ANIMATIONS.length];

  return (
    <article className="space-y-8">
      <nav className="text-sm text-ink-soft">
        <Link href="/animations" className="underline underline-offset-2">
          All animations
        </Link>
      </nav>
      <header className="max-w-[65ch] space-y-3">
        <h1 className="font-display text-4xl font-bold tracking-tight">{a.title}</h1>
        <p className="text-lg text-ink-soft">{a.idea}</p>
      </header>
      <div className="max-w-[46rem]">
        <Player title={a.title} steps={a.steps} height={a.height} />
        <details className="mt-3 rounded-md border border-rule-soft px-3 py-2">
          <summary className="cursor-pointer">Read all steps as text</summary>
          <ol className="mt-2 max-w-[68ch] list-decimal space-y-1.5 pl-6">
            {a.steps.map((s, n) => (
              <li key={n}>
                <Say>{s.say}</Say>
              </li>
            ))}
          </ol>
        </details>
      </div>
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold">Why it works like this</h2>
        <Markdown>{a.why}</Markdown>
      </section>
      <section className="max-w-[72ch] space-y-3">
        <h2 className="font-display text-2xl font-bold">Explain it in an interview</h2>
        <p className="text-ink-soft">Read it once, then say it in your own words without looking.</p>
        <div className="rounded-xl border border-rule bg-sheet p-5">
          <Markdown>{a.interview}</Markdown>
        </div>
      </section>
      <section className="max-w-[72ch] space-y-3">
        <h2 className="font-display text-2xl font-bold">Common mistakes</h2>
        <ul className="space-y-1.5">
          {a.mistakes.map((m) => (
            <li key={m} className="flex gap-2">
              <span aria-hidden className="font-bold text-correct">
                ✕
              </span>
              <span>
                <Say>{m}</Say>
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section className="max-w-[72ch] space-y-3">
        <h2 className="font-display text-2xl font-bold">Now try these questions</h2>
        <ul className="space-y-2">
          {questions.map((q) => (
            <li key={q.id}>
              <Link href={`/questions/${q.bank}#${q.id}`} prefetch={false} className="text-learn underline underline-offset-2">
                {q.text}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <p>
        Next animation:{" "}
        <Link href={`/animations/${next.id}`} className="font-semibold text-learn underline underline-offset-2">
          {next.title}
        </Link>
      </p>
    </article>
  );
}
