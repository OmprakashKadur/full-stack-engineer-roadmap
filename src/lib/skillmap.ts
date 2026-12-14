// Skill map logic shared by server and client components, so no fs here.
import type { Concept } from "./types";

export type RoleId = "all" | "full-stack" | "genai" | "devops" | "fde";

export const ROLES: { id: RoleId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "full-stack", label: "Full stack" },
  { id: "genai", label: "GenAI" },
  { id: "devops", label: "DevOps" },
  { id: "fde", label: "FDE" },
];

export type AreaStatus = "not-started" | "started" | "comfortable" | "mastered";

/** A ladder link doesn't count as a lesson. */
export function hasLesson(c: Concept): boolean {
  const { questions, animations, guides } = c.links ?? {};
  return Boolean(questions?.length || animations?.length || guides?.length);
}

/** A topic's own roles replace its area's. */
export function topicsForRole<T extends { roles?: string[] }>(areaRoles: string[], topics: T[], role: RoleId): T[] {
  return role === "all" ? topics : topics.filter((t) => (t.roles ?? areaRoles).includes(role));
}

/** Counts only the given ids, so ticks for removed concepts are ignored. */
export function tally(ids: string[], learned: Record<string, number>): { done: number; total: number } {
  return { done: ids.filter((id) => Object.hasOwn(learned, id)).length, total: ids.length };
}

export function areaStatus(done: number, total: number): AreaStatus {
  if (!done || !total) return "not-started";
  if (done / total >= 0.9) return "mastered";
  return done / total >= 0.5 ? "comfortable" : "started";
}
