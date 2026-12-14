// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

// Both modules cache what they read, so each test gets fresh copies.
const load = async () => ({ ...(await import("./progress")), ...(await import("./role")) });

beforeEach(() => {
  vi.resetModules();
  localStorage.clear();
});
afterEach(() => {
  vi.restoreAllMocks();
});

test("skill ticks and ladder status survive old data and old export files", async () => {
  const { exportProgress, importProgress, toggleSkill, setLadderStatus } = await load();
  const saved = () => JSON.parse(exportProgress());
  localStorage.setItem("progress:v1", JSON.stringify({ cards: {} })); // old data
  toggleSkill("a", 5);
  expect(saved().skills).toEqual({ a: 5 });
  setLadderStatus("step-01", "doing");
  importProgress(JSON.stringify({ cards: {} })); // old export file
  expect(saved()).toMatchObject({ skills: { a: 5 }, ladder: { "step-01": "doing" } });
  toggleSkill("a");
  expect(saved().skills).toEqual({});
  setLadderStatus("step-01", null);
  expect(saved().ladder).toEqual({});
});

test("an export file with skills and ladder replaces the current ones", async () => {
  const { exportProgress, importProgress, toggleSkill } = await load();
  toggleSkill("a", 5);
  importProgress(JSON.stringify({ cards: {}, skills: { b: 7 }, ladder: { "step-02": "done" } }));
  expect(JSON.parse(exportProgress())).toMatchObject({ skills: { b: 7 }, ladder: { "step-02": "done" } });
});

test("parseRole falls back to all", async () => {
  const { parseRole } = await load();
  expect([parseRole("fde"), parseRole("junk"), parseRole(null)]).toEqual(["fde", "all", "all"]);
});

test("useRole reads and stores the role under role:v1", async () => {
  localStorage.setItem("role:v1", "devops");
  const { useRole } = await load();
  const { result } = renderHook(() => useRole());
  expect(result.current[0]).toBe("devops");
  act(() => result.current[1]("genai"));
  expect(result.current[0]).toBe("genai");
  expect(localStorage.getItem("role:v1")).toBe("genai");
});

test("useRole still works when localStorage throws", async () => {
  const fail = () => {
    throw new Error("blocked");
  };
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(fail);
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(fail);
  const { useRole } = await load();
  const { result } = renderHook(() => useRole());
  expect(result.current[0]).toBe("all");
  act(() => result.current[1]("fde"));
  expect(result.current[0]).toBe("fde");
});
