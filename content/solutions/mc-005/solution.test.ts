import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { JobQueue } from "./solution";

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

test("never runs more jobs at once than the concurrency limit", async () => {
  const q = new JobQueue();
  let running = 0;
  let peak = 0;
  q.register("work", async () => {
    peak = Math.max(peak, ++running);
    await sleep(100);
    running--;
  });
  for (let i = 0; i < 10; i++) q.enqueue("work", i);
  q.start(3);
  await vi.advanceTimersByTimeAsync(1000);
  expect(peak).toBe(3);
  expect(q.stats.completed).toBe(10);
});

test("retries with growing delays, then dead-letters", async () => {
  const q = new JobQueue({ baseDelayMs: 1000, random: () => 1 });
  const at: number[] = [];
  const t0 = Date.now();
  q.register("bad", async () => {
    at.push(Date.now() - t0);
    throw new Error("boom");
  });
  q.enqueue("bad", {}, { maxAttempts: 3 });
  q.start(1);
  await vi.advanceTimersByTimeAsync(10_000);
  expect(at).toEqual([0, 1000, 3000]);
  expect(q.dead).toHaveLength(1);
  expect(q.dead[0].lastError).toBe("boom");
});

test("runs delayed jobs when due", async () => {
  const q = new JobQueue();
  const done: string[] = [];
  q.register("say", async (p) => void done.push(p as string));
  q.enqueue("say", "later", { delayMs: 5000 });
  q.enqueue("say", "now");
  q.start(1);
  await vi.advanceTimersByTimeAsync(100);
  expect(done).toEqual(["now"]);
  await vi.advanceTimersByTimeAsync(5000);
  expect(done).toEqual(["now", "later"]);
});

test("times out a hung handler and signals it to stop", async () => {
  const q = new JobQueue({ timeoutMs: 50 });
  let aborted = false;
  q.register("hang", (_p, { signal }) => {
    signal.addEventListener("abort", () => (aborted = true));
    return new Promise(() => {});
  });
  q.enqueue("hang", {}, { maxAttempts: 1 });
  q.start(1);
  await vi.advanceTimersByTimeAsync(60);
  expect(aborted).toBe(true);
  expect(q.dead[0].lastError).toContain("timed out");
});

test("stop waits for running jobs and starts no new ones", async () => {
  const q = new JobQueue();
  const done: unknown[] = [];
  q.register("slow", async (p) => {
    await sleep(100);
    done.push(p);
  });
  q.enqueue("slow", 1);
  q.enqueue("slow", 2);
  q.start(1);
  const stopped = q.stop();
  await vi.advanceTimersByTimeAsync(500);
  await stopped;
  expect(done).toEqual([1]);
});
