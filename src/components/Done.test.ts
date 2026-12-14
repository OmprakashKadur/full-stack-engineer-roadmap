// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

// The store caches what it reads, so each test gets a fresh copy.
const load = async () => ({ ...(await import("./Done")), ...(await import("@/lib/progress")) });

beforeEach(() => {
  vi.resetModules();
  localStorage.clear();
});
afterEach(cleanup);

const slugs = ["variables", "types"];
const skills = (json: string) => Object.keys(JSON.parse(json).skills).sort();

test("a row is ticked once all its sub-topics are done, and unticked when one is undone", async () => {
  const { togglePart, exportProgress } = await load();
  togglePart("c", "variables", slugs, 1);
  expect(skills(exportProgress())).toEqual(["c#variables"]);
  togglePart("c", "types", slugs, 1);
  expect(skills(exportProgress())).toEqual(["c", "c#types", "c#variables"]);
  togglePart("c", "types", slugs, 1);
  expect(skills(exportProgress())).toEqual(["c#variables"]);
});

test("ticking a row covers its sub-topics, and unticking it clears them", async () => {
  const { togglePart, toggleSkill, exportProgress } = await load();
  toggleSkill("c", 1);
  // Undoing one sub-topic of a ticked row keeps the others done.
  togglePart("c", "types", slugs, 1);
  expect(skills(exportProgress())).toEqual(["c#variables"]);
  toggleSkill("c", 1);
  toggleSkill("c", 1);
  expect(skills(exportProgress())).toEqual([]);
});

test("the button and circles show what is done", async () => {
  const { MarkDone, Dot } = await load();
  render(
    createElement(
      "div",
      null,
      createElement(MarkDone, { concept: "c", part: "variables", parts: slugs }),
      createElement(Dot, { concepts: ["c"], part: "variables" }),
      createElement(Dot, { concepts: ["c"] }),
      createElement(Dot, { concepts: ["c", "other"] }),
    ),
  );
  expect(screen.getAllByRole("img").map((d) => d.getAttribute("aria-label"))).toEqual(["Not done", "Not done", "Not done"]);
  const button = screen.getByRole("button", { name: "Mark as done" });
  fireEvent.click(button);
  expect(button.textContent).toBe("Done");
  expect(screen.getAllByRole("img").map((d) => d.getAttribute("aria-label"))).toEqual(["Done", "Partly done", "Partly done"]);
});
