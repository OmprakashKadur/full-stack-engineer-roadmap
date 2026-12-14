// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

// The stores cache what they read, so each test gets fresh copies.
const load = async () => ({ ...(await import("./HomeMap")), ...(await import("@/lib/progress")) });

beforeEach(() => {
  vi.resetModules();
  localStorage.clear();
});
afterEach(cleanup);

const groups = [
  { id: "cs", title: "CS fundamentals" },
  { id: "ops", title: "Operations" },
];
const areas = [
  { id: "a", title: "A", group: "cs", roles: ["full-stack"], topics: [{ ids: ["a1", "a2"] }] },
  { id: "b", title: "B", group: "cs", roles: ["full-stack"], topics: [{ ids: ["b1", "b2"] }] },
  { id: "c", title: "C", group: "ops", roles: ["devops"], topics: [{ ids: ["c1"] }] },
];
const steps = [
  { id: "step-01", title: "First build" },
  { id: "step-02", title: "Job tracker SaaS" },
];

test("sums each group for the role and names the next ladder step", async () => {
  localStorage.setItem("role:v1", "full-stack");
  const { HomeMap, toggleSkill, setLadderStatus } = await load();
  toggleSkill("a1", 1);
  toggleSkill("b1", 1);
  setLadderStatus("step-01", "done");
  render(createElement(HomeMap, { groups, areas, steps }));
  expect(screen.getByRole("link", { name: /CS fundamentals/ }).textContent).toContain("50% · Comfortable");
  expect(screen.queryByText("Operations")).toBeNull();
  expect(document.body.textContent).toContain("2 of 4 learned");
  expect(screen.getByRole("link", { name: "2. Job tracker SaaS" }).getAttribute("href")).toBe("/projects#step-02");
});

test("a step being built is still next, and a finished ladder says so", async () => {
  const { HomeMap, setLadderStatus } = await load();
  setLadderStatus("step-01", "doing");
  render(createElement(HomeMap, { groups, areas, steps }));
  expect(screen.getByRole("link", { name: "1. First build" })).toBeTruthy();
  act(() => {
    setLadderStatus("step-01", "done");
    setLadderStatus("step-02", "done");
  });
  expect(screen.getByRole("link", { name: "all 2 steps done" }).getAttribute("href")).toBe("/projects");
});
