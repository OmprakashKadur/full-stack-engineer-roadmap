import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBank, getBankMetas, getTracks } from "@/lib/content";
import { BankBrowser } from "@/components/BankBrowser";
import { Markdown } from "@/components/Markdown";

export function generateStaticParams() {
  return getBankMetas().map((b) => ({ bank: b.id }));
}

export async function generateMetadata({ params }: PageProps<"/questions/[bank]">): Promise<Metadata> {
  const { bank } = await params;
  const b = getBank(bank);
  if (!b) return { title: "Questions" };
  return {
    title: `${b.title} interview questions`,
    description: `${b.questions.length} ${b.title} interview questions. ${b.description}`.slice(0, 200),
    alternates: { canonical: `/questions/${bank}` },
  };
}

export default async function BankPage({ params }: PageProps<"/questions/[bank]">) {
  const { bank: id } = await params;
  const bank = getBank(id);
  if (!bank) notFound();
  const tracks = getTracks().filter((t) => bank.tracks.includes(t.id));

  return (
    <div className="space-y-6">
      <nav className="text-sm text-ink-soft">
        <Link href="/questions" className="underline underline-offset-2">
          Question banks
        </Link>
      </nav>
      <header className="max-w-[70ch] space-y-3">
        <h1 className="font-display text-4xl font-bold tracking-tight">{bank.title}</h1>
        <p className="text-ink-soft">{bank.description}</p>
        {bank.notes ? <Markdown className="text-[0.95rem]">{bank.notes}</Markdown> : null}
        <p className="text-sm text-ink-soft">
          Used in{" "}
          {tracks.map((t, i) => (
            <span key={t.id}>
              {i > 0 ? (i === tracks.length - 1 ? " and " : ", ") : ""}
              <Link href={`/tracks/${t.id}`} className="underline underline-offset-2">
                {t.title}
              </Link>
            </span>
          ))}
          . Last reviewed {bank.lastReviewed}.
        </p>
      </header>
      <BankBrowser bankId={bank.id} questions={bank.questions} topics={bank.topics} />
    </div>
  );
}
