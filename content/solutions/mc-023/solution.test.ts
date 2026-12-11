import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { Broker, type Message } from "./solution";

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());
const settle = () => vi.advanceTimersByTimeAsync(5000);

test("keeps order for each key", async () => {
  const b = new Broker();
  b.createTopic("orders", 4);
  const seen: Record<string, unknown[]> = {};
  b.subscribe("orders", "billing", async (m) => {
    await new Promise((r) => setTimeout(r, Math.random() * 20));
    (seen[m.key] ??= []).push(m.value);
  });
  for (let i = 0; i < 5; i++) for (const key of ["a", "b", "c"]) b.publish("orders", key, i);
  await settle();
  expect(seen).toEqual({ a: [0, 1, 2, 3, 4], b: [0, 1, 2, 3, 4], c: [0, 1, 2, 3, 4] });
});

test("every group gets every message, and one consumer in a group gets each", async () => {
  const b = new Broker();
  b.createTopic("t", 2);
  const got: Record<string, number> = { x1: 0, x2: 0, y: 0 };
  b.subscribe("t", "x", async () => void got.x1++);
  b.subscribe("t", "x", async () => void got.x2++);
  b.subscribe("t", "y", async () => void got.y++);
  for (let i = 0; i < 20; i++) b.publish("t", `key-${i}`, i);
  await settle();
  expect(got.x1 + got.x2).toBe(20);
  expect(got.x1).toBeGreaterThan(0);
  expect(got.x2).toBeGreaterThan(0);
  expect(got.y).toBe(20);
});

test("when a consumer leaves, another takes over its partitions", async () => {
  const b = new Broker();
  b.createTopic("t", 2);
  const second: unknown[] = [];
  const leave = b.subscribe("t", "g", async () => {});
  b.subscribe("t", "g", async (m) => void second.push(m.value));
  leave();
  for (let i = 0; i < 10; i++) b.publish("t", `key-${i}`, i);
  await settle();
  expect(second).toHaveLength(10);
});

test("a late group reads from the start, and lag shows what's left", async () => {
  const b = new Broker();
  b.createTopic("t");
  b.publish("t", "k", 1);
  b.publish("t", "k", 2);
  expect(b.lag("t", "late")).toBe(2);
  const got: unknown[] = [];
  b.subscribe("t", "late", async (m) => void got.push(m.value));
  await settle();
  expect(got).toEqual([1, 2]);
  expect(b.lag("t", "late")).toBe(0);
});

test("a poison message goes to the dead-letter topic and doesn't block the rest", async () => {
  const b = new Broker({ maxAttempts: 3, retryDelayMs: 10 });
  b.createTopic("t");
  let tries = 0;
  const ok: unknown[] = [];
  b.subscribe("t", "g", async (m) => {
    if (m.value === "poison") {
      tries++;
      throw new Error("cannot parse");
    }
    ok.push(m.value);
  });
  b.publish("t", "k", "poison");
  b.publish("t", "k", "fine");
  await settle();
  expect(tries).toBe(3);
  expect(ok).toEqual(["fine"]);

  const dead: Message[] = [];
  b.subscribe("t.dlq", "ops", async (m) => void dead.push(m));
  await settle();
  expect(dead[0].value).toMatchObject({ value: "poison", error: "Error: cannot parse" });
});
