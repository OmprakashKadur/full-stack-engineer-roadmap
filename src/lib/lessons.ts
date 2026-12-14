import "server-only";
import fs from "node:fs";
import path from "node:path";
import { cache } from "react";
import { getArea, getMapIndex, readMarkdown } from "./content";
import type { Concept, Topic } from "./types";

// Lesson pages: content/lessons/<area>/<row>.md, one "##" heading per part.
export type Part = { slug: string; title: string; body: string; question: string; answer: string };
export type RowLesson = { area: string; row: string; topic: Topic; concept: Concept; parts: Part[] };

// "+" is spelled out so "B+ trees" and "B-trees" get different addresses.
const slugify = (title: string) =>
  title.toLowerCase().replaceAll("+", " plus ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Each "## Title" block: a note, then one "Q:" line and one "A:" line. A bare heading is a page still to be written. */
export function parseParts(markdown: string): Part[] {
  return markdown
    .split(/^## /m)
    .slice(1)
    .map((block) => {
      const [title, ...lines] = block.split("\n");
      const line = (mark: string) => lines.find((l) => l.startsWith(mark))?.slice(mark.length).trim() ?? "";
      const body = lines.filter((l) => !l.startsWith("Q: ") && !l.startsWith("A: "));
      return {
        slug: slugify(title),
        title: title.trim(),
        body: body.join("\n").trim(),
        question: line("Q: "),
        answer: line("A: "),
      };
    });
}

export const rowSlug = (conceptId: string) => conceptId.split(".").pop()!;
export const partHref = (area: string, row: string, part: string) => `/map/${area}/${row}/${part}`;

/** Every row of an area that has a lesson file, in map order. Cached: every lesson page needs the whole menu. */
const areaRows = cache((area: string): RowLesson[] => {
  return (getArea(area)?.topics ?? []).flatMap((topic) =>
    topic.concepts.flatMap((concept) => {
      const row = rowSlug(concept.id);
      const file = `lessons/${area}/${row}.md`;
      if (!fs.existsSync(path.join(process.cwd(), "content", file))) return [];
      return [{ area, row, topic, concept, parts: parseParts(readMarkdown(file)) }];
    }),
  );
});

export const getAreaLessons = (area: string) => areaRows(area);

export function getLessonRows(): RowLesson[] {
  return getMapIndex().areas.flatMap((a) => areaRows(a.id));
}

export function getRowLesson(area: string, row: string): RowLesson | undefined {
  return areaRows(area).find((r) => r.row === row);
}

/** For each row with lesson pages: where its card leads, its page slugs and whether any is written. */
export function lessonCards(area: string): Map<string, { href: string; parts: string[]; notes: boolean }> {
  return new Map(
    areaRows(area).map((r) => [
      r.concept.id,
      { href: partHref(area, r.row, r.parts[0].slug), parts: r.parts.map((p) => p.slug), notes: r.parts.some((p) => p.body) },
    ]),
  );
}
