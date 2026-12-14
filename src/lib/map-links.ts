import "server-only";
import { cache } from "react";
import { getAnimation } from "./animations";
import { GUIDES, getAllBanks, getLadder } from "./content";
import type { Concept, Topic } from "./types";

export type LessonLink = { kind: "question" | "animation" | "guide"; label: string; href: string };
export type BuildLink = { label: string; href: string };
export type ConceptLinks = { lesson: LessonLink[]; build: BuildLink[] };
/** href, parts and notes describe the row's own lesson pages, when it has them. */
export type LinkedConcept = { id: string; title: string; href?: string; parts?: string[]; notes?: boolean } & ConceptLinks;
export type LinkedTopic = Pick<Topic, "id" | "title" | "resource"> & { concepts: LinkedConcept[] };

// Cached per render: there are hundreds of concepts and reading every bank for each one is slow.
const questionIndex = cache(
  () => new Map(getAllBanks().flatMap((b) => b.questions.map((q) => [q.id, { bank: b.id, text: q.question }]))),
);
const ladderTitles = cache(() => new Map(getLadder().map((s) => [s.id, s.title])));

/** Turns a concept's content ids into page links. Unknown ids are left out. */
export function resolveLinks(c: Concept): ConceptLinks {
  const { questions = [], animations = [], guides = [], ladder = [] } = c.links ?? {};
  const lesson: LessonLink[] = [
    ...questions.flatMap((id) => {
      const q = questionIndex().get(id);
      return q ? [{ kind: "question" as const, label: q.text, href: `/questions/${q.bank}#${id}` }] : [];
    }),
    ...animations.flatMap((id) => {
      const a = getAnimation(id);
      return a ? [{ kind: "animation" as const, label: a.title, href: `/animations/${id}` }] : [];
    }),
    ...guides.flatMap((slug) => {
      const g = GUIDES.find((x) => x.slug === slug);
      return g ? [{ kind: "guide" as const, label: g.title, href: `/guides/${slug}` }] : [];
    }),
  ];
  const build = ladder.flatMap((id) => {
    const title = ladderTitles().get(id);
    return title ? [{ label: title, href: `/projects#${id}` }] : [];
  });
  return { lesson, build };
}
