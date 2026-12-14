import "server-only";
import fs from "node:fs";
import path from "node:path";
import { animationForQuestion } from "./animations";
import type { AreaMeta, Bank, BankMeta, DsaList, LadderStep, MapIndex, Project, Resource, Topic, Track, Week } from "./types";
import type { MapArea } from "@/components/SkillMap";

// Content is read with fs.readFileSync, which completes during prerender,
// so every page built from it lands in the static shell.
const ROOT = path.join(process.cwd(), "content");

function readJson<T>(rel: string): T {
  return JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8")) as T;
}

export function readMarkdown(rel: string): string {
  return fs.readFileSync(path.join(ROOT, rel), "utf8");
}

export function getBankMetas(): BankMeta[] {
  const { banks } = readJson<{ banks: BankMeta[] }>("questions/index.json");
  return [...banks].sort((a, b) => a.order - b.order);
}

export function getBank(id: string): Bank | undefined {
  const meta = getBankMetas().find((b) => b.id === id);
  if (!meta) return undefined;
  const file = readJson<Omit<Bank, keyof BankMeta>>(`questions/${id}.json`);
  const solved = new Set(getSolutionIds());
  const questions = file.questions.map((q) => {
    const animation = animationForQuestion(q.id);
    return { ...q, ...(solved.has(q.id) && { hasSolution: true }), ...(animation && { animation }) };
  });
  return { ...meta, ...file, questions };
}

/** Question ids that have a full solution in content/solutions/<id>. */
export function getSolutionIds(): string[] {
  return fs
    .readdirSync(path.join(ROOT, "solutions"), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
}

/** A solution's files, main code first and tests last. */
export function getSolutionFiles(id: string): { name: string; code: string }[] {
  const dir = path.join(ROOT, "solutions", id);
  const rank = (f: string) => (f.includes(".test.") ? 2 : f.startsWith("solution.") ? 0 : 1);
  return fs
    .readdirSync(dir)
    .sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
    .map((name) => ({ name, code: fs.readFileSync(path.join(dir, name), "utf8") }));
}

export function getAllBanks(): Bank[] {
  return getBankMetas().map((m) => getBank(m.id)!);
}

/** Total questions and banks, for copy that quotes them. */
export function questionStats(): { questions: number; banks: number } {
  const banks = getAllBanks();
  return { questions: banks.reduce((n, b) => n + b.questions.length, 0), banks: banks.length };
}

export function getTracks(): Track[] {
  return readJson<{ tracks: Track[] }>("roadmap/tracks.json").tracks;
}

export function getProjects(): Project[] {
  return readJson<{ projects: Project[] }>("projects/projects.json").projects;
}

/** The 13 builds in content/projects/ladder.json, smallest first. */
export function getLadder(): LadderStep[] {
  return readJson<{ steps: LadderStep[] }>("projects/ladder.json").steps;
}

export function getResources(): { lastReviewed: string; resources: Resource[] } {
  return readJson("resources/resources.json");
}

export function getDsaList(): DsaList {
  return readJson("practice/dsa-problems.json");
}

export function getWeeklyPlan(): { plan: string; hoursPerWeek: string | number; notes: string[] | string; weeks: Week[] } {
  return readJson("roadmap/weekly-plan.json");
}

export function getMapIndex(): MapIndex {
  return readJson("map/index.json");
}

/** A skill map area with its topics. Only ids listed in the index are read. */
export function getArea(id: string): (AreaMeta & { topics: Topic[] }) | undefined {
  const meta = getMapIndex().areas.find((a) => a.id === id);
  if (!meta) return undefined;
  return { ...meta, topics: readJson<{ topics: Topic[] }>(`map/${id}.json`).topics };
}

/** Every area, including the "build" section, in index order. */
export function getAllAreas(): (AreaMeta & { topics: Topic[] })[] {
  return getMapIndex().areas.map((a) => getArea(a.id)!);
}

/** Areas with just their concept ids, for progress counts. The "build" section has no area page: it is shown on /projects. */
export function getMapAreas(): MapArea[] {
  return getAllAreas()
    .filter((a) => a.section !== "build")
    .map(({ id, title, group, roles, topics }) => ({
      id,
      title,
      group,
      roles,
      topics: topics.map((t) => ({ roles: t.roles, ids: t.concepts.map((c) => c.id) })),
    }));
}

export type GuideGroup = "Roadmap" | "Interview" | "Markets" | "Case studies" | "Labs";
export const GUIDE_GROUPS: GuideGroup[] = ["Roadmap", "Interview", "Markets", "Case studies", "Labs"];
export type Guide = { slug: string; file: string; title: string; group: GuideGroup };

/** System design case studies, in the order they're best read. */
export const CASE_STUDIES: { id: string; title: string }[] = [
  { id: "url-shortener", title: "URL shortener" },
  { id: "chat", title: "Chat and messaging" },
  { id: "news-feed", title: "News feed" },
  { id: "rag-platform", title: "RAG platform" },
  { id: "ci-system", title: "CI system" },
  { id: "multi-tenant-saas", title: "Multi-tenant SaaS" },
  { id: "payments", title: "Payments" },
  { id: "rate-limiter", title: "Rate limiter" },
  { id: "flash-sale", title: "Flash sale" },
  { id: "notifications", title: "Notifications" },
  { id: "ride-hailing", title: "Ride-hailing" },
  { id: "support-agent", title: "Customer support agent" },
];

/** Markdown guides exposed at /guides/[slug]. Labs follow projects.json, one per project. */
export const GUIDES: Guide[] = [
  { slug: "strategy", file: "roadmap/strategy.md", title: "Strategy", group: "Roadmap" },
  { slug: "full-stack", file: "roadmap/full-stack.md", title: "Full stack roadmap", group: "Roadmap" },
  { slug: "gen-ai-agentic", file: "roadmap/gen-ai-agentic.md", title: "GenAI & agentic roadmap", group: "Roadmap" },
  { slug: "devops", file: "roadmap/devops.md", title: "DevOps roadmap", group: "Roadmap" },
  { slug: "fde", file: "roadmap/fde.md", title: "Forward deployed engineer roadmap", group: "Roadmap" },
  { slug: "process", file: "interview/process.md", title: "Interview rounds", group: "Interview" },
  { slug: "online-assessment", file: "interview/online-assessment.md", title: "Online assessments", group: "Interview" },
  { slug: "ai-assisted-coding", file: "interview/ai-assisted-coding.md", title: "AI-assisted coding", group: "Interview" },
  { slug: "take-home", file: "interview/take-home.md", title: "Take-homes", group: "Interview" },
  { slug: "code-review", file: "interview/code-review.md", title: "Code review rounds", group: "Interview" },
  { slug: "behavioral", file: "interview/behavioral.md", title: "Behavioural answers", group: "Interview" },
  { slug: "resume", file: "interview/resume.md", title: "Resume", group: "Interview" },
  { slug: "company-targeting", file: "interview/company-targeting.md", title: "Company targeting", group: "Interview" },
  { slug: "negotiation", file: "interview/negotiation.md", title: "Negotiation", group: "Interview" },
  { slug: "market-india", file: "interview/markets/india.md", title: "India", group: "Markets" },
  { slug: "market-us-remote", file: "interview/markets/us-remote.md", title: "US and remote", group: "Markets" },
  { slug: "market-europe-uk", file: "interview/markets/europe-uk.md", title: "Europe and UK", group: "Markets" },
  ...CASE_STUDIES.map((c) => ({
    slug: `case-${c.id}`,
    file: `case-studies/${c.id}.md`,
    title: c.title,
    group: "Case studies" as const,
  })),
  ...getProjects().map((p) => ({
    slug: `lab-${p.id}`,
    file: `projects/labs/${p.id}.md`,
    title: p.title,
    group: "Labs" as const,
  })),
];

export function guideSlugForFile(file: string): string | undefined {
  return GUIDES.find((g) => g.file === file)?.slug;
}
