import { ANIMATIONS } from "@/lib/animations";
import { GUIDES, getAllAreas, getAllBanks, getDsaList, getLadder, getProjects, getTracks, readMarkdown } from "@/lib/content";
import { summarise } from "@/lib/site";

/** One searchable thing on the site. Kept small: the whole index is fetched when search first opens. */
export type SearchEntry = {
  /** title */
  t: string;
  /** kind, shown as a label */
  k: string;
  /** link */
  h: string;
  /** extra text that matches but isn't shown */
  x: string;
};

const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n) : s);

export function buildSearchIndex(): SearchEntry[] {
  const out: SearchEntry[] = [
    { t: "Drill", k: "Page", h: "/drill", x: "spaced repetition review flashcards due today" },
    { t: "Mock interview", k: "Page", h: "/mock", x: "timed mock round report weakest topics" },
    { t: "Animations", k: "Page", h: "/animations", x: "visual step by step explained simply basics how it works" },
    { t: "24-week plan", k: "Page", h: "/plan", x: "weekly schedule study plan roadmap weeks" },
    { t: "DSA problem list", k: "Page", h: "/problems", x: "leetcode 150 patterns algorithms" },
    { t: "Build", k: "Page", h: "/projects", x: "portfolio build labs ladder projects" },
    { t: "Skill map", k: "Page", h: "/map", x: "checklist concepts topics progress what to learn" },
    { t: "Practise", k: "Page", h: "/practise", x: "practice drill mock questions dsa" },
    { t: "Resources", k: "Page", h: "/resources", x: "courses books docs links" },
    { t: "Question banks", k: "Page", h: "/questions", x: "all banks interview questions" },
  ];
  for (const t of getTracks())
    out.push({ t: `${t.title} roadmap`, k: "Track", h: `/tracks/${t.id}`, x: clip(t.summary, 200) });
  for (const g of GUIDES) {
    const md = readMarkdown(g.file);
    const heads = [...md.matchAll(/^#{2,3} (.+)$/gm)].map((m) => m[1]).join(" ");
    out.push({ t: g.title, k: g.group === "Roadmap" ? "Guide" : g.group.replace(/s$/, ""), h: `/guides/${g.slug}`, x: clip(`${summarise(md)} ${heads}`, 600) });
  }
  for (const a of ANIMATIONS) out.push({ t: a.title, k: "Animation", h: `/animations/${a.id}`, x: clip(`${a.id.replaceAll("-", " ")} ${a.idea}`, 300) });
  for (const p of getProjects())
    out.push({ t: p.title, k: "Project", h: `/projects#${p.id}`, x: clip(`${p.brief} ${p.stack.join(" ")}`, 300) });
  const dsa = getDsaList();
  const pattern = new Map(dsa.patterns.map((p) => [p.id, p.title]));
  for (const p of dsa.patterns) out.push({ t: p.title, k: "DSA pattern", h: `/problems#${p.id}`, x: clip(p.when, 200) });
  for (const p of dsa.problems)
    out.push({ t: `${p.number}. ${p.title}`, k: `Problem · ${p.difficulty}`, h: `/problems#${p.pattern}`, x: `${pattern.get(p.pattern) ?? ""} ${p.slug}` });
  for (const b of getAllBanks())
    for (const q of b.questions) {
      out.push({ t: q.question, k: `${b.title} · ${q.level}`, h: `/questions/${b.id}#${q.id}`, x: clip(`${q.id} ${q.topic} ${q.keyPoints.join(" ")}`, 300) });
      if (q.hasSolution) out.push({ t: q.question, k: "Solution code", h: `/solutions/${q.id}`, x: `${q.id} ${q.topic} full code tests` });
    }
  for (const area of getAllAreas()) {
    // The "build" section has no area page: its concepts are listed on /projects.
    const page = area.section === "build" ? "/projects" : `/map/${area.id}`;
    for (const topic of area.topics)
      for (const c of topic.concepts) out.push({ t: c.title, k: `Skill · ${area.title}`, h: `${page}#${c.id}`, x: topic.title });
  }
  for (const s of getLadder()) out.push({ t: s.title, k: "Build step", h: `/projects#${s.id}`, x: clip(s.build, 150) });
  return out;
}
