import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { Bank, BankMeta, Project, Resource, Track, Week } from "./types";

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
  return { ...meta, ...file };
}

export function getAllBanks(): Bank[] {
  return getBankMetas().map((m) => getBank(m.id)!);
}

export function getTracks(): Track[] {
  return readJson<{ tracks: Track[] }>("roadmap/tracks.json").tracks;
}

export function getProjects(): Project[] {
  return readJson<{ projects: Project[] }>("projects/projects.json").projects;
}

export function getResources(): { lastReviewed: string; resources: Resource[] } {
  return readJson("resources/resources.json");
}

export function getWeeklyPlan(): { plan: string; hoursPerWeek: string | number; notes: string[] | string; weeks: Week[] } {
  return readJson("roadmap/weekly-plan.json");
}

/** Markdown guides exposed at /guides/[slug]. */
export const GUIDES: { slug: string; file: string; title: string; group: "Roadmap" | "Interview" }[] = [
  { slug: "strategy", file: "roadmap/strategy.md", title: "Strategy", group: "Roadmap" },
  { slug: "full-stack", file: "roadmap/full-stack.md", title: "Full stack roadmap", group: "Roadmap" },
  { slug: "gen-ai-agentic", file: "roadmap/gen-ai-agentic.md", title: "GenAI & agentic roadmap", group: "Roadmap" },
  { slug: "devops", file: "roadmap/devops.md", title: "DevOps roadmap", group: "Roadmap" },
  { slug: "fde", file: "roadmap/fde.md", title: "Forward deployed engineer roadmap", group: "Roadmap" },
  { slug: "process", file: "interview/process.md", title: "Interview rounds", group: "Interview" },
  { slug: "behavioral", file: "interview/behavioral.md", title: "Behavioural answers", group: "Interview" },
  { slug: "resume", file: "interview/resume.md", title: "Resume", group: "Interview" },
  { slug: "company-targeting", file: "interview/company-targeting.md", title: "Company targeting", group: "Interview" },
  { slug: "negotiation", file: "interview/negotiation.md", title: "Negotiation", group: "Interview" },
];

export function guideSlugForFile(file: string): string | undefined {
  return GUIDES.find((g) => g.file === file)?.slug;
}
