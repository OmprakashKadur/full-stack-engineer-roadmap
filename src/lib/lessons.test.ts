import { readdirSync } from "node:fs";
import { expect, test, vi } from "vitest";
import sitemap from "../app/sitemap";
import { getArea, getMapIndex } from "./content";
import { getLessonRows, getRowLesson, parseParts } from "./lessons";

vi.mock("server-only", () => ({}));

test("each heading becomes a part with its note, question and answer", () => {
  const parts = parseParts("## Control flow\n\nWhich line runs next.\n\n```ts\nif (a) b();\n```\n\nQ: What is it?\nA: The order.\n");
  expect(parts).toEqual([
    {
      slug: "control-flow",
      title: "Control flow",
      body: "Which line runs next.\n\n```ts\nif (a) b();\n```",
      question: "What is it?",
      answer: "The order.",
    },
  ]);
});

test("Programming Basics has a page for every sub-topic", () => {
  const rows = getLessonRows().filter((r) => r.concept.id.startsWith("cs-fundamentals.programming-basics."));
  expect(rows.map((r) => r.parts.map((p) => p.title))).toEqual([
    ["Variables", "Types", "Operators", "Control flow", "Error handling and exceptions"],
    ["Functions", "Scope", "Recursion", "Closures"],
    ["Pass by value", "Pass by reference"],
    ["Stack vs heap", "Garbage collection", "Memory leaks"],
    ["Compiled", "Interpreted", "JIT"],
    ["Static typing", "Dynamic typing", "Strong vs weak typing"],
  ]);
  // A page is either written in full or left empty, to show "Coming soon".
  for (const part of rows.flatMap((r) => r.parts)) {
    expect(new Set([part.body, part.question, part.answer].map(Boolean)).size, part.title).toBe(1);
  }
});

test("every concept with an area page has sub-topic pages with their own addresses", () => {
  // The "build" section (capstones) has no area page.
  const areas = getMapIndex().areas.filter((a) => a.section !== "build");
  const concepts = areas.flatMap((a) => getArea(a.id)!.topics.flatMap((t) => t.concepts));
  const rows = getLessonRows();
  expect(rows.map((r) => r.concept.id)).toEqual(concepts.map((c) => c.id));
  for (const r of rows) {
    const slugs = r.parts.map((p) => p.slug);
    expect(slugs.length, r.row).toBeGreaterThan(0);
    expect(new Set(slugs).size, r.row).toBe(slugs.length);
  }
  expect(parseParts("## B-trees\n## B+ trees\n").map((p) => p.slug)).toEqual(["b-trees", "b-plus-trees"]);
});

test("every lesson file belongs to a concept, and unknown rows have none", () => {
  const root = new URL("../../content/lessons/", import.meta.url);
  for (const area of readdirSync(root)) {
    const slugs = getArea(area)!.topics.flatMap((t) => t.concepts.map((c) => c.id.split(".").pop()));
    for (const file of readdirSync(new URL(`${area}/`, root))) expect(slugs, file).toContain(file.replace(/\.md$/, ""));
  }
  expect(getRowLesson("cs-fundamentals", "nope")).toBeUndefined();
  expect(getRowLesson("nope", "nope")).toBeUndefined();
});

test("lesson pages are in the sitemap", () => {
  const paths = sitemap().map((e) => new URL(e.url).pathname);
  expect(paths).toContain("/map/cs-fundamentals/variables-types-operators-control-flow/variables");
  // Empty pages are not offered to search engines.
  expect(paths).not.toContain("/map/cs-fundamentals/tries/tries");
  expect(paths).not.toContain("/map/soft-skills/mentoring/mentoring");
});
