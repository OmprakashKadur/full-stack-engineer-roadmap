import type { Metadata } from "next";
import Link from "next/link";
import { getDsaList } from "@/lib/content";
import { ProblemList } from "@/components/ProblemList";

export const metadata: Metadata = {
  title: "DSA problem list",
  description:
    "150 free LeetCode problems grouped into 20 patterns, with a hint for each and solved tracking.",
  alternates: { canonical: "./" },
};

export default function ProblemsPage() {
  const list = getDsaList();
  return (
    <div className="space-y-8">
      <header className="max-w-[65ch] space-y-3">
        <h1 className="font-display text-4xl font-bold tracking-tight">DSA problem list</h1>
        <p className="text-ink-soft">
          {list.problems.length} LeetCode problems grouped by pattern, easiest patterns first. Solve them on LeetCode,
          tick them off here, and open the idea only after you&apos;ve tried. For the patterns explained with code, see
          the <Link href="/questions/dsa" className="text-learn underline underline-offset-2">DSA question bank</Link>.
        </p>
        <p className="text-sm text-ink-soft">Checked against LeetCode on {list.lastReviewed}. All problems are free.</p>
      </header>
      <ProblemList patterns={list.patterns} problems={list.problems} />
    </div>
  );
}
