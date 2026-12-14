import type { SearchEntry } from "./search";

const MAX = 40;

export function rank(entries: SearchEntry[], query: string): SearchEntry[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const scored: { e: SearchEntry; s: number }[] = [];
  for (const e of entries) {
    const title = e.t.toLowerCase();
    const all = `${title} ${e.k.toLowerCase()} ${e.x.toLowerCase()}`;
    if (!words.every((w) => all.includes(w))) continue;
    let s = 0;
    for (const w of words) {
      if (title.startsWith(w)) s += 6;
      else if (new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(title)) s += 4;
      else if (title.includes(w)) s += 2;
    }
    if (e.k === "Page" || e.k === "Track") s += 3;
    if (e.k !== "Page" && !e.k.includes("·")) s += 1;
    // About 800 short concept titles would otherwise win every tie against pages, guides and questions.
    if (e.k.startsWith("Skill ·")) s -= 1;
    scored.push({ e, s: s - title.length / 400 });
  }
  return scored.sort((a, b) => b.s - a.s).slice(0, MAX).map((x) => x.e);
}
