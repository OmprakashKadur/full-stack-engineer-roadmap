// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

vi.mock("server-only", () => ({}));

// The stores cache what they read, so each test gets fresh copies.
const load = async () => ({
  ...(await import("./SkillMap")),
  ...(await import("./ProgressWidgets")),
  ...(await import("@/lib/progress")),
});

beforeEach(() => {
  vi.resetModules();
  localStorage.clear();
});
afterEach(cleanup);

const resource = { title: "MDN: Functions", url: "https://example.com/functions" };
const concept = (id: string, title: string, lesson: { kind: "question"; label: string; href: string }[] = []) => ({
  id,
  title,
  lesson,
  build: [],
});
const question = (id: string) => ({ kind: "question" as const, label: `Ask ${id}`, href: `/questions/js#${id}` });
const topics = [
  {
    id: "t.one",
    title: "Functions",
    resource,
    concepts: [concept("c.linked", "Closures", [question("q1")]), concept("c.gap", "`this` binding")],
  },
  { id: "t.two", title: "Devops only", roles: ["devops"], concepts: [concept("c.bare", "Pipes")] },
];

test("ticks a concept and points an unlinked one to the outside source", async () => {
  const { AreaChecklist, exportProgress } = await load();
  render(createElement(AreaChecklist, { topics }));
  fireEvent.click(screen.getByRole("checkbox", { name: "Closures" }));
  expect(Object.keys(JSON.parse(exportProgress()).skills)).toEqual(["c.linked"]);
  expect(screen.getByRole("link", { name: "Question: Ask q1" }).getAttribute("href")).toBe("/questions/js#q1");

  const gap = document.getElementById("c.gap")!;
  expect(gap.textContent).toContain("No lesson yet");
  // The outside source is shown once, in the heading of a topic with a gap.
  expect(screen.getAllByRole("link", { name: /MDN: Functions/ }).map((a) => a.getAttribute("href"))).toEqual([resource.url]);
  expect(gap.querySelector("code")?.textContent).toBe("this");
  expect(document.getElementById("c.linked")!.textContent).not.toContain("No lesson yet");
  // No resource on the topic: the label stays.
  const bare = document.getElementById("c.bare")!;
  expect(bare.textContent).toContain("No lesson yet");
  expect(bare.querySelector("a")).toBeNull();
});

test("counts the learned concepts and how many have a lesson", async () => {
  const { AreaChecklist, toggleSkill } = await load();
  toggleSkill("c.gap", 1);
  render(createElement(AreaChecklist, { topics }));
  expect(document.body.textContent).toContain("1 of 3 learned · 1 with a lesson here");
});

test("lists several questions with how many are known", async () => {
  const { AreaChecklist, rateCard } = await load();
  rateCard("q1", "easy");
  rateCard("q1", "easy");
  const many = [{ id: "t", title: "T", concepts: [concept("c", "C", [question("q1"), question("q2")])] }];
  render(createElement(AreaChecklist, { topics: many }));
  expect(document.querySelector("summary")?.textContent).toBe("2 questions · known 1/2");
  expect(screen.getByRole("link", { name: "Ask q2" }).getAttribute("href")).toBe("/questions/js#q2");
});

test("the area page shows every topic whatever the role", async () => {
  localStorage.setItem("role:v1", "full-stack");
  const { AreaChecklist } = await load();
  render(createElement(AreaChecklist, { topics }));
  expect(screen.getByRole("heading", { name: "Functions" })).toBeTruthy();
  expect(screen.getByRole("heading", { name: "Devops only" })).toBeTruthy();
});

test("the overview hides areas outside the chosen role and switches role", async () => {
  localStorage.setItem("role:v1", "devops");
  const { MapOverview } = await load();
  const groups = [
    { id: "g", title: "Group" },
    { id: "empty", title: "Nothing here" },
  ];
  const areas = [
    { id: "ops", title: "Ops", group: "g", roles: ["devops"], topics: [{ ids: ["a", "b"] }] },
    { id: "mob", title: "Mobile", group: "g", roles: [], topics: [{ ids: ["m"] }] },
    { id: "none", title: "Blank", group: "empty", roles: ["devops"], topics: [] },
  ];
  render(createElement(MapOverview, { groups, areas }));
  expect(screen.getByRole("link", { name: /Ops/ }).getAttribute("href")).toBe("/map/ops");
  expect(screen.queryByText("Mobile")).toBeNull();
  expect(screen.queryByText("Nothing here")).toBeNull();
  expect(document.body.textContent).toContain("0 of 2 learned");
  expect(document.body.textContent).toContain("Not started");
  expect(document.body.innerHTML).not.toContain("NaN");

  fireEvent.click(screen.getByRole("button", { name: "All" }));
  expect(screen.getByText("Mobile")).toBeTruthy();
  expect(document.body.innerHTML).not.toContain("NaN");
});

test("resolveLinks turns content ids into page links and drops unknown ones", async () => {
  const { resolveLinks } = await import("@/lib/map-links");
  const { getAllBanks, getLadder, GUIDES } = await import("@/lib/content");
  const { ANIMATIONS } = await import("@/lib/animations");
  const bank = getAllBanks()[0];
  const [q, animation, guide, step] = [bank.questions[0], ANIMATIONS[0], GUIDES[0], getLadder()[0]];
  expect(
    resolveLinks({
      id: "c",
      title: "C",
      links: {
        questions: [q.id, "nope"],
        animations: [animation.id],
        guides: [guide.slug],
        ladder: [step.id, "nope"],
      },
    }),
  ).toEqual({
    lesson: [
      { kind: "question", label: q.question, href: `/questions/${bank.id}#${q.id}` },
      { kind: "animation", label: animation.title, href: `/animations/${animation.id}` },
      { kind: "guide", label: guide.title, href: `/guides/${guide.slug}` },
    ],
    build: [{ label: step.title, href: `/projects#${step.id}` }],
  });
});

test("sets and clears the status of a ladder step", async () => {
  const { LadderStatus, exportProgress } = await load();
  render(createElement(LadderStatus, { id: "step-01" }));
  const select = screen.getByRole("combobox", { name: "Status" });
  fireEvent.change(select, { target: { value: "done" } });
  expect(JSON.parse(exportProgress()).ladder).toEqual({ "step-01": "done" });
  expect(JSON.parse(exportProgress()).projects).toEqual({});
  fireEvent.change(select, { target: { value: "" } });
  expect(JSON.parse(exportProgress()).ladder).toEqual({});
});

test("a row with lesson pages links to them and can still be ticked", async () => {
  const { AreaChecklist, exportProgress } = await load();
  const rows = [{ ...topics[0], concepts: [{ ...concept("c.page", "Variables, `let`"), href: "/map/a/row/variables", parts: ["a", "b", "c", "d"], notes: true }] }];
  render(createElement(AreaChecklist, { topics: rows }));
  expect(screen.getByRole("link", { name: /Variables/ }).getAttribute("href")).toBe("/map/a/row/variables");
  fireEvent.click(screen.getByRole("checkbox", { name: "Variables, let" }));
  expect(Object.keys(JSON.parse(exportProgress()).skills)).toEqual(["c.page"]);
  const card = document.getElementById("c.page")!;
  expect(card.textContent).toContain("Short notes");
  expect(card.textContent).toContain("4 sub-topics");
  // A short note is not a lesson.
  expect(document.body.textContent).toContain("0 with a lesson here");
});

test("a row whose pages are still empty says coming soon", async () => {
  const { AreaChecklist } = await load();
  const rows = [{ ...topics[0], concepts: [{ ...concept("c.soon", "Tries"), href: "/map/a/tries/tries", parts: ["tries"], notes: false }] }];
  render(createElement(AreaChecklist, { topics: rows }));
  const card = document.getElementById("c.soon")!;
  expect(card.textContent).toContain("Coming soon");
  expect(card.textContent).toContain("1 sub-topic →");
});

test("an empty page does not hide that the site already covers the row", async () => {
  const { AreaChecklist } = await load();
  const covered = { ...concept("c.covered", "Joins", [question("q1")]), href: "/map/a/joins/joins", parts: ["joins"], notes: false };
  render(createElement(AreaChecklist, { topics: [{ ...topics[0], concepts: [covered] }] }));
  expect(document.getElementById("c.covered")!.textContent).not.toContain("Coming soon");
});

test("a tick left by a renamed sub-topic does not count", async () => {
  const { AreaChecklist, toggleSkill } = await load();
  toggleSkill("c.old#gone", 1);
  toggleSkill("c.old#a", 1);
  const rows = [{ ...topics[0], concepts: [{ ...concept("c.old", "Old"), href: "/map/a/old/a", parts: ["a", "b"] }] }];
  render(createElement(AreaChecklist, { topics: rows }));
  expect((document.getElementById("c.old")!.lastElementChild!.firstElementChild as HTMLElement).style.width).toBe("50%");
});
