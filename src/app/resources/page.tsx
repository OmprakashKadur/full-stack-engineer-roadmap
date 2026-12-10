import type { Metadata } from "next";
import { getResources, getTracks } from "@/lib/content";

export const metadata: Metadata = {
  title: "Resources",
  description:
    "Reviewed courses, books, docs and practice sites for each topic, with what each one is good for.",
  alternates: { canonical: "./" },
};

export default function ResourcesPage() {
  const { resources, lastReviewed } = getResources();
  const tracks = getTracks();
  const general = resources.filter((r) => r.tracks.length === 0 || r.tracks.length === tracks.length);
  const groups = [
    ...tracks.map((t) => ({
      title: t.title,
      items: resources.filter((r) => r.tracks.includes(t.id) && !general.includes(r)),
    })),
    { title: "For every track", items: general },
  ].filter((g) => g.items.length);

  return (
    <div className="space-y-8">
      <header className="max-w-[65ch] space-y-3">
        <h1 className="font-display text-4xl font-bold tracking-tight">Resources</h1>
        <p className="text-ink-soft">
          A short list on purpose: official docs and long-lived references first. Last reviewed {lastReviewed}.
        </p>
      </header>
      {groups.map((g) => (
        <section key={g.title} className="space-y-3">
          <h2 className="font-display text-2xl font-semibold">{g.title}</h2>
          <ul className="grid gap-3 md:grid-cols-2">
            {g.items.map((r) => (
              <li key={r.id} className="rounded-xl border border-rule bg-sheet p-4">
                <a href={r.url} target="_blank" rel="noreferrer" className="font-semibold text-learn underline underline-offset-2">
                  {r.title}
                </a>
                <p className="mt-1 text-[0.95rem]">{r.why}</p>
                <p className="mt-1.5 text-sm text-ink-soft">
                  {r.type}, {r.cost}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
