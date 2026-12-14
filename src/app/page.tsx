import Link from "next/link";
import { getAllBanks, getLadder, getMapAreas, getMapIndex } from "@/lib/content";
import { HomeMap } from "@/components/HomeMap";
import { TodaySummary } from "@/components/ProgressWidgets";
import { RoleSwitch } from "@/components/SkillMap";

export default function Home() {
  const banks = getAllBanks();
  const allIds = banks.flatMap((b) => b.questions.map((q) => q.id));

  return (
    <div className="space-y-14">
      <div className="space-y-6">
        <section className="space-y-5">
          <h1 className="font-display text-[2.6rem] font-bold leading-[1.05] tracking-tight sm:text-6xl">
            Practise the answer before the interviewer asks.
          </h1>
          <p className="max-w-[60ch] text-lg text-ink-soft">
            {allIds.length} interview questions across {banks.length} banks, with the rubric interviewers grade
            against, timed builds, real projects and a 24-week plan for full stack, GenAI/agentic, DevOps and forward deployed roles.
          </p>
        </section>
        <RoleSwitch />
        <section className="space-y-4 rounded-xl border border-rule bg-sheet p-5">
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
        </section>
      </div>

      <HomeMap
        groups={getMapIndex().groups}
        areas={getMapAreas()}
        steps={getLadder().map(({ id, title }) => ({ id, title }))}
      />
    </div>
  );
}
