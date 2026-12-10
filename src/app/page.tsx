import Link from "next/link";
import { getAllBanks, getTracks } from "@/lib/content";
import { BankMeter, TodaySummary } from "@/components/ProgressWidgets";

export default function Home() {
  const banks = getAllBanks();
  const tracks = getTracks();
  const allIds = banks.flatMap((b) => b.questions.map((q) => q.id));

  return (
    <div className="space-y-14">
      <section className="grid items-end gap-8 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-5">
          <h1 className="font-display text-[2.6rem] font-bold leading-[1.05] tracking-tight sm:text-6xl">
            Practise the answer before the interviewer asks.
          </h1>
          <p className="max-w-[60ch] text-lg text-ink-soft">
            {allIds.length} interview questions across {banks.length} banks, with the rubric interviewers grade
            against, timed builds, real projects and a 24-week plan for full stack, GenAI/agentic, DevOps and forward deployed roles.
          </p>
        </div>
        <div className="space-y-4 rounded-xl border border-rule bg-sheet p-5">
          <h2 className="font-display text-xl font-semibold">Today</h2>
          <TodaySummary ids={allIds} />
          <div className="flex flex-wrap gap-2">
            <Link href="/drill" className="rounded-md bg-ink px-4 py-2 font-semibold text-paper hover:opacity-90">
              Start a drill
            </Link>
            <Link href="/plan" className="rounded-md border border-rule px-4 py-2 font-semibold hover:bg-rule-soft">
              Open this week’s plan
            </Link>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold">Pick your track</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {tracks.map((t) => (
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

      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-2xl font-bold">Question banks</h2>
          <Link href="/questions" className="text-learn underline underline-offset-2">
            See all banks
          </Link>
        </div>
        <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
          {banks.map((b) => (
            <li key={b.id}>
              <Link href={`/questions/${b.id}`} className="font-semibold hover:underline">
                {b.title}
              </Link>
              <div className="mt-1.5">
                <BankMeter ids={b.questions.map((q) => q.id)} />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
