import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { AllFailedError, BudgetError, LlmClient, ProviderError, type LlmProvider } from "./solution";

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

const OK = { text: "hi", inputTokens: 1, outputTokens: 1 };
/** Plays back a script: an error to throw, "hang", or "ok". The last step repeats. */
function fake(name: string, ...script: (Error | "ok" | "hang")[]): LlmProvider & { calls: number } {
  return {
    name,
    calls: 0,
    async complete() {
      const step = script[Math.min(this.calls++, script.length - 1)];
      if (step === "hang") return new Promise(() => {});
      if (step === "ok") return OK;
      throw step;
    },
  };
}
const client = (providers: LlmProvider[], extra = {}) => new LlmClient(providers, { baseDelayMs: 100, random: () => 1, ...extra });

test("retries transient errors, then succeeds", async () => {
  const p = fake("main", new ProviderError(500, "oops"), new ProviderError(429, "slow down"), "ok");
  const result = client([p]).complete("hello");
  await vi.advanceTimersByTimeAsync(1000);
  const r = await result;
  expect(r.model).toBe("main");
  expect(r.attempts.map((a) => a.ok)).toEqual([false, false, true]);
});

test("waits as long as Retry-After says", async () => {
  const p = fake("main", new ProviderError(429, "slow down", 5000), "ok");
  const result = client([p]).complete("hello");
  await vi.advanceTimersByTimeAsync(4999);
  expect(p.calls).toBe(1);
  await vi.advanceTimersByTimeAsync(1);
  await result;
  expect(p.calls).toBe(2);
});

test("does not retry a bad request", async () => {
  const p = fake("main", new ProviderError(400, "bad prompt"));
  const backup = fake("backup", "ok");
  await expect(client([p, backup]).complete("hello")).rejects.toThrow("bad prompt");
  expect([p.calls, backup.calls]).toEqual([1, 0]);
});

test("falls back to the second model", async () => {
  const result = client([fake("main", new ProviderError(503, "down")), fake("backup", "ok")]).complete("hello");
  await vi.advanceTimersByTimeAsync(5000);
  expect((await result).model).toBe("backup");
});

test("times out a hung call", async () => {
  const result = client([fake("main", "hang", "ok")], { attemptTimeoutMs: 1000 }).complete("hello");
  await vi.advanceTimersByTimeAsync(2000);
  expect((await result).attempts[0].error).toContain("timed out");
});

test("refuses a request over the token budget without calling the model", async () => {
  const p = fake("main", "ok");
  await expect(client([p], { tokenBudget: 100 }).complete("x".repeat(1000), { maxTokens: 50 })).rejects.toThrow(BudgetError);
  expect(p.calls).toBe(0);
});

test("reports every attempt when all models fail", async () => {
  const result = client([fake("a", new ProviderError(500, "x")), fake("b", new ProviderError(500, "y"))]).complete("hello");
  const caught = result.catch((e) => e);
  await vi.advanceTimersByTimeAsync(10_000);
  const e = await caught;
  expect(e).toBeInstanceOf(AllFailedError);
  expect(e.attempts).toHaveLength(6);
});
