import { expect, test } from "vitest";
import { ROLES, areaStatus, hasLesson, tally, topicsForRole } from "./skillmap";

test("roles are listed in filter order", () => {
  expect(ROLES.map((r) => `${r.id}:${r.label}`)).toEqual(["all:All", "full-stack:Full stack", "genai:GenAI", "devops:DevOps", "fde:FDE"]);
});

test("a ladder link alone is not a lesson", () => {
  expect(hasLesson({ id: "a", title: "a" })).toBe(false);
  expect(hasLesson({ id: "a", title: "a", links: { ladder: ["step-01"] } })).toBe(false);
  expect(hasLesson({ id: "a", title: "a", links: { questions: [] } })).toBe(false);
  for (const key of ["questions", "animations", "guides"] as const) {
    expect(hasLesson({ id: "a", title: "a", links: { [key]: ["x"] } })).toBe(true);
  }
});

test("topic roles override area roles", () => {
  expect(topicsForRole(["fde"], [{}, { roles: ["genai"] }], "fde")).toHaveLength(1);
  expect(topicsForRole([], [{ roles: ["fde"] }], "fde")).toHaveLength(1);
  expect(topicsForRole([], [{}], "all")).toHaveLength(1);
  expect(topicsForRole([], [{}], "fde")).toHaveLength(0);
});

test("tally ignores ticks for ids that are gone", () => {
  expect(tally(["a", "b"], { a: 1, gone: 1 })).toEqual({ done: 1, total: 2 });
});

test("area status thresholds", () => {
  expect(areaStatus(0, 0)).toBe("not-started");
  expect(areaStatus(0, 10)).toBe("not-started");
  expect([areaStatus(1, 10), areaStatus(5, 10), areaStatus(9, 10)]).toEqual(["started", "comfortable", "mastered"]);
  expect([areaStatus(4, 10), areaStatus(8, 10)]).toEqual(["started", "comfortable"]);
});
