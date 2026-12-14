import { readFileSync } from "node:fs";
import { expect, test, vi } from "vitest";
import sitemap from "../app/sitemap";
import { ANIMATIONS } from "./animations";
import { GUIDES, getAllBanks, getArea, getLadder } from "./content";
import { buildSearchIndex } from "./search";
import { hasLesson } from "./skillmap";

vi.mock("server-only", () => ({}));

type Concept = { id: string; title: string };
type Area = { id: string; topics: { id: string; title: string; concepts: Concept[] }[] };

const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
const index: { areas: { id: string }[] } = JSON.parse(read("content/map/index.json"));
const areas: Area[] = index.areas.map((a) => JSON.parse(read(`content/map/${a.id}.json`)));
const topics = areas.flatMap((a) => a.topics);
const concepts = topics.flatMap((t) => t.concepts);
const source = read("docs/sources/checklist.md");

test("map holds the whole checklist", () => {
  expect(index.areas).toHaveLength(33);
  expect(topics).toHaveLength(180);
  expect(concepts).toHaveLength(801);
  expect(new Set(concepts.map((c) => c.id)).size).toBe(801);
});

test("titles match the checklist verbatim", () => {
  const lines = [...source.matchAll(/^  - \[ \] (.+)$/gm)].map((m) => m[1].trim());
  expect(concepts.map((c) => c.title)).toEqual(lines);
});

test("ladder has the 13 build steps in order", () => {
  expect(getLadder().map((s) => s.id)).toEqual(Array.from({ length: 13 }, (_, i) => `step-${String(i + 1).padStart(2, "0")}`));
  expect(getLadder().every((s) => s.concepts.length > 0 && s.doneWhen)).toBe(true);
});

test("search finds concepts and build steps", () => {
  const entries = buildSearchIndex();
  const find = (h: string) => entries.find((e) => e.h === h);
  expect(find("/map/javascript#javascript.functions.closures")?.k).toBe("Skill · JavaScript (Core → Advanced)");
  expect(find("/projects#step-01")?.k).toBe("Build step");
  // Capstones have no area page, so their concepts live on /projects.
  const capstone = areas.find((a) => a.id === "capstones")!.topics[0].concepts[0];
  expect(find(`/projects#${capstone.id}`)?.t).toBe(capstone.title);
  expect(entries.some((e) => e.h.startsWith("/map/capstones"))).toBe(false);
  expect(find("/map")?.t).toBe("Skill map");
  expect(find("/practise")?.t).toBe("Practise");
  expect(find("/projects")?.t).toBe("Build");
});

test("sitemap and offline cache cover the skill map", () => {
  const paths = sitemap().map((u) => new URL(u.url).pathname);
  const pages = index.areas.filter((a) => a.id !== "capstones").map((a) => `/map/${a.id}`);
  expect(paths).toEqual(expect.arrayContaining(["/map", "/practise", ...pages]));
  expect(paths).not.toContain("/map/capstones");
  const core = read("public/sw.js").match(/^const CORE = (\[.*\]);$/m)![1];
  expect(JSON.parse(core)).toEqual(expect.arrayContaining(["/map", "/practise", "/projects"]));
});

// Areas whose concepts have been linked to teaching content. Grows one linking task at a time.
const LINKED = [
  "cs-fundamentals",
  "web",
  "tooling",
  "html",
  "css",
  "javascript",
  "typescript",
  "frontend-frameworks",
  "frontend-quality",
  "mobile",
  "backend",
  "apis",
  "auth",
  "sql",
  "nosql",
  "messaging",
  "testing",
  "security",
  "devops",
  "cloud",
  "observability",
  "system-design",
  "data-engineering",
  "ml-math",
  "ml",
  "deep-learning",
  "llm",
  "agents",
  "mlops",
  "fde",
  "product",
  "soft-skills",
  "capstones",
];

test("links in linked areas resolve, and gaps have a resource", () => {
  const ids = {
    questions: new Set(getAllBanks().flatMap((b) => b.questions.map((q) => q.id))),
    animations: new Set(ANIMATIONS.map((a) => a.id)),
    guides: new Set(GUIDES.map((g) => g.slug)),
    ladder: new Set(getLadder().map((s) => s.id)),
  };
  const unknown: string[] = [];
  const noResource: string[] = [];
  for (const area of LINKED) {
    for (const topic of getArea(area)!.topics) {
      for (const c of topic.concepts) {
        for (const [kind, list] of Object.entries(c.links ?? {})) {
          for (const id of list) if (!ids[kind as keyof typeof ids].has(id)) unknown.push(`${c.id}: ${kind} ${id}`);
        }
      }
      // Capstones are exempt: they link to ladder steps.
      if (area !== "capstones" && !topic.concepts.every(hasLesson) && !topic.resource?.url.startsWith("https://")) {
        noResource.push(topic.id);
      }
    }
  }
  expect(unknown).toEqual([]);
  expect(noResource).toEqual([]);
});
