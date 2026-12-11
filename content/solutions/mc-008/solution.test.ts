import { beforeEach, expect, test } from "vitest";
import { TaskAgent, TaskDb, type Message, type Model } from "./solution";

let db: TaskDb;
beforeEach(() => {
  db = new TaskDb();
  db.create("Write report", null);
  db.create("Book flights", null);
});

type Turn = { text?: string; calls?: [name: string, args: Record<string, unknown>][] };
/** Plays a script, so the loop and the approval rules are tested without a real model. */
function scripted(...turns: Turn[]): Model & { seen: Message[] } {
  let t = 0;
  const model: Model & { seen: Message[] } = Object.assign(
    async (_system: string, messages: Message[]) => {
      model.seen = [...messages];
      const turn = turns[Math.min(t, turns.length - 1)];
      const toolCalls = (turn.calls ?? []).map(([name, args], i) => ({ id: `c${t}-${i}`, name, args }));
      t++;
      return { text: turn.text ?? "", toolCalls, tokens: 10 };
    },
    { seen: [] as Message[] },
  );
  return model;
}

test("safe tools run straight away", async () => {
  const agent = new TaskAgent(db, scripted({ calls: [["create_task", { title: "Call mum", due: "2026-12-31" }]] }, { text: "Added." }));
  expect(await agent.send("remind me to call mum")).toEqual({ status: "done", answer: "Added." });
  expect(db.list()).toHaveLength(3);
  expect(agent.summary()).toEqual({ modelCalls: 2, tokens: 20 });
});

test("deleting waits for approval, and only then happens", async () => {
  const agent = new TaskAgent(db, scripted({ calls: [["delete_tasks", { ids: [1, 2] }]] }, { text: "Deleted." }));
  const r = await agent.send("delete everything");
  expect(r).toMatchObject({ status: "needs_approval", effect: 'Delete 2 task(s): "Write report" (#1), "Book flights" (#2)' });
  expect(db.list()).toHaveLength(2);
  if (r.status !== "needs_approval") throw new Error("unreachable");
  expect(await agent.decide(r.approvalId, true)).toEqual({ status: "done", answer: "Deleted." });
  expect(db.list()).toHaveLength(0);
  await expect(agent.decide(r.approvalId, true)).rejects.toThrow("no such approval");
});

test("declining keeps the data and tells the model", async () => {
  const model = scripted({ calls: [["delete_tasks", { ids: [1] }]] }, { text: "OK, I left it." });
  const agent = new TaskAgent(db, model);
  const r = await agent.send("delete the report task");
  if (r.status !== "needs_approval") throw new Error("expected approval");
  await agent.decide(r.approvalId, false);
  expect(db.list()).toHaveLength(2);
  expect(model.seen.at(-1)).toMatchObject({ role: "tool", isError: true, content: expect.stringContaining("declined") });
});

test("updating one task is fine; updating several needs approval", async () => {
  const one = new TaskAgent(db, scripted({ calls: [["update_tasks", { ids: [1], status: "done" }]] }, { text: "ok" }));
  expect((await one.send("finish the report")).status).toBe("done");
  const many = new TaskAgent(db, scripted({ calls: [["update_tasks", { ids: [1, 2], status: "done" }]] }));
  expect((await many.send("finish everything")).status).toBe("needs_approval");
});

test("calls after one that's waiting don't run early", async () => {
  const agent = new TaskAgent(db, scripted({ calls: [["delete_tasks", { ids: [1] }], ["create_task", { title: "New" }]] }, { text: "ok" }));
  const r = await agent.send("swap it");
  expect(db.list().map((t) => t.title)).toEqual(["Write report", "Book flights"]);
  if (r.status === "needs_approval") await agent.decide(r.approvalId, true);
  expect(db.list().map((t) => t.title)).toEqual(["Book flights", "New"]);
});

test("bad arguments come back to the model as errors", async () => {
  const model = scripted({ calls: [["update_tasks", { ids: [99], status: "done" }]] }, { text: "I couldn't find it." });
  await new TaskAgent(db, model).send("finish 99");
  expect(model.seen.at(-1)).toMatchObject({ isError: true, content: "no task with id 99" });
});

test("stops after the step limit", async () => {
  const agent = new TaskAgent(db, scripted({ calls: [["list_tasks", {}]] }), 3);
  expect(await agent.send("hi")).toEqual({ status: "stopped", reason: "no answer after 3 steps" });
});
