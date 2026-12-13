import type { Metadata } from "next";
import Link from "next/link";
import { ANIMATION_GROUPS, ANIMATIONS } from "@/lib/animations";
import { Scene } from "@/components/Scene";

export const metadata: Metadata = {
  title: "Animations: interview topics step by step",
  description: `${ANIMATIONS.length} animations that explain interview topics one step at a time in plain words, from binary search and the event loop to Raft and attention.`,
  alternates: { canonical: "./" },
};

const ABOUT: Record<(typeof ANIMATION_GROUPS)[number], string> = {
  "Core basics": "What everything else is built on. Begin here if you're new, or if you can do it but find it hard to explain.",
  Systems: "What happens when many requests, servers and failures come together.",
  AI: "What goes on inside a model, and around it.",
};

export default function AnimationsIndex() {
  return (
    <div className="space-y-12">
      <header className="max-w-[65ch] space-y-3">
        <h1 className="font-display text-4xl font-bold tracking-tight">See how it works</h1>
        <p className="text-ink-soft">
          Each animation shows one idea, one step at a time, with a sentence in plain words for every step. Go at your own
          speed. At the end, you get an answer you can say out loud in an interview.
        </p>
      </header>
      {ANIMATION_GROUPS.map((group) => {
        const list = ANIMATIONS.filter((a) => a.group === group);
        if (!list.length) return null;
        return (
          <section key={group} className="space-y-4">
            <div className="max-w-[65ch] space-y-1">
              <h2 className="font-display text-2xl font-bold">{group}</h2>
              <p className="text-ink-soft">{ABOUT[group]}</p>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((a) => (
                <li key={a.id}>
                  <Link
                    href={`/animations/${a.id}`}
                    className="group flex h-full flex-col overflow-hidden rounded-xl border border-rule bg-sheet hover:border-ink"
                  >
                    <div className="flex h-44 items-center justify-center overflow-hidden border-b border-rule-soft bg-paper p-3">
                      <div className="max-h-full" style={{ width: `min(100%, ${(152 * 360) / a.height}px)` }}>
                        <Scene shapes={a.steps[Math.floor(a.steps.length * 0.6)].shapes} height={a.height} />
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-display text-lg font-semibold group-hover:underline">{a.title}</h3>
                      <p className="mt-1 text-[0.95rem] text-ink-soft">{a.idea}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
