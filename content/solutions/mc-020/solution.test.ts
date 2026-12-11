import { expect, test } from "vitest";
import { Scheduler } from "./solution";

function setup() {
  let now = 0;
  const s = new Scheduler({ now: () => now, leaseMs: 1000, baseDelayMs: 100, random: () => 1 });
  return { s, advance: (ms: number) => (now += ms), drain: async () => { while (await s.runOnce("w1")); } };
}

test("runs a one-off task when it's due, once", async () => {
  const { s, advance, drain } = setup();
  let runs = 0;
  s.register("job", async () => void runs++);
  const id = s.schedule("job", {}, { runAt: 500 });
  await drain();
  expect(runs).toBe(0);
  advance(500);
  await drain();
  await drain();
  expect(runs).toBe(1);
  expect(s.history(id)[0].status).toBe("SUCCEEDED");
});

test("two workers never run the same execution at once", async () => {
  const { s } = setup();
  let runs = 0;
  s.register("job", async () => {
    runs++;
    await Promise.resolve();
  });
  s.schedule("job", {});
  const results = await Promise.all([s.runOnce("w1"), s.runOnce("w2")]);
  expect(results).toEqual([true, false]);
  expect(runs).toBe(1);
});

test("retries with the same execution id, then goes dead", async () => {
  const { s, advance, drain } = setup();
  const ids: string[] = [];
  s.register("bad", async (_p, { executionId }) => {
    ids.push(executionId);
    throw new Error("boom");
  });
  const id = s.schedule("bad", {}, { maxAttempts: 3 });
  for (let i = 0; i < 5; i++) {
    await drain();
    advance(1000);
  }
  expect(ids).toHaveLength(3);
  expect(new Set(ids).size).toBe(1);
  expect(s.history(id)[0]).toMatchObject({ status: "DEAD", error: "boom" });
});

test("another worker takes over after a lease expires, and the first one's late result is ignored", async () => {
  const { s, advance } = setup();
  let release = () => {};
  let calls = 0;
  s.register("job", async () => {
    if (++calls === 1) {
      await new Promise<void>((r) => (release = r)); // worker 1 stalls...
      throw new Error("late failure");
    }
  });
  const id = s.schedule("job", {});
  const stalled = s.runOnce("w1");
  advance(1000);
  await s.runOnce("w2"); // ...so worker 2 finishes the job
  release();
  await stalled;
  expect(s.history(id)[0]).toMatchObject({ status: "SUCCEEDED", attempts: 2 });
});

test("recurring tasks keep their slots and skip missed ones", async () => {
  const { s, advance, drain } = setup();
  let runs = 0;
  s.register("tick", async () => void runs++);
  const id = s.schedule("tick", {}, { everyMs: 100 });
  await drain();
  advance(100);
  await drain();
  expect(runs).toBe(2);
  advance(450); // down for a while: slots 200..500 pass, only one catch-up run happens
  await drain();
  expect(runs).toBe(3);
  expect(s.history(id).at(-1)!.runAt).toBe(600);
});

test("cancelled tasks don't run", async () => {
  const { s, drain } = setup();
  let runs = 0;
  s.register("job", async () => void runs++);
  const id = s.schedule("job", {}, { everyMs: 100 });
  s.cancel(id);
  await drain();
  expect(runs).toBe(0);
  expect(s.history(id)[0].status).toBe("CANCELLED");
});
