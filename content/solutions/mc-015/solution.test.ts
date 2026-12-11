import { expect, test } from "vitest";
import { computeShares, Group, simplify } from "./solution";

test("an equal split gives the leftover paisa to someone", () => {
  expect([...computeShares(10_000, { type: "equal", among: ["a", "b", "c"] }).values()]).toEqual([3334, 3333, 3333]);
});

test("exact and percent splits are validated", () => {
  expect(computeShares(1000, { type: "exact", amounts: { a: 400, b: 600 } }).get("b")).toBe(600);
  expect(() => computeShares(1000, { type: "exact", amounts: { a: 400 } })).toThrow("add up to the total");
  expect([...computeShares(1001, { type: "percent", percents: { a: 50, b: 50 } }).values()]).toEqual([501, 500]);
  expect(() => computeShares(1000, { type: "percent", percents: { a: 90 } })).toThrow("100");
});

test("balances come from the records and always sum to zero", () => {
  const g = new Group(["asha", "ben", "chi"]);
  g.addExpense("asha", 30_000, { type: "equal", among: ["asha", "ben", "chi"] }, "dinner");
  g.addExpense("ben", 6_000, { type: "exact", amounts: { asha: 6_000 } }, "cab");
  expect(Object.fromEntries(g.balances())).toEqual({ asha: 14_000, ben: -4_000, chi: -10_000 });

  g.settle("chi", "asha", 10_000);
  expect(g.balances().get("chi")).toBe(0);
  expect([...g.balances().values()].reduce((a, b) => a + b)).toBe(0);
  expect(g.settleUp()).toEqual([{ from: "ben", to: "asha", amount: 4_000 }]);
});

test("simplifying removes the middleman", () => {
  // a owes b 100 and b owes c 100: b nets to zero, so a pays c directly
  expect(simplify(new Map([["a", -100], ["b", 0], ["c", 100]]))).toEqual([{ from: "a", to: "c", amount: 100 }]);
  expect(simplify(new Map([["a", -70], ["b", -30], ["c", 60], ["d", 40]]))).toHaveLength(3);
});

test("rejects people outside the group", () => {
  expect(() => new Group(["a"]).addExpense("a", 100, { type: "equal", among: ["a", "z"] })).toThrow("not in this group");
});
