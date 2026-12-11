import { expect, test } from "vitest";
import { runAgent as buggy, type Message, type Model, type Reply, type Tools } from "./buggy";
import { runAgent } from "./solution";

const call = (n: number, name = "lookup", args = {}): Reply => ({ text: "", stopReason: "tool_use", toolCalls: [{ id: `call-${n}`, name, args }] });
const say = (text: string): Reply => ({ text, stopReason: "end", toolCalls: [] });
const tools: Tools = { lookup: async () => "42" };

/** Behaves like a real model: keeps asking until it sees a result carrying its own call id. */
const needsItsResult: Model = async (messages) => {
  const result = messages.find((m): m is Extract<Message, { role: "tool" }> => m.role === "tool" && m.toolCallId.startsWith("call-"));
  return result ? say(`The answer is ${result.content}`) : call(messages.length);
};

/** Stops the buggy version after n calls, so the test can finish. */
const fused = (model: Model, n: number): Model => {
  let left = n;
  return async (m) => {
    if (left-- <= 0) throw new Error("infinite loop");
    return model(m);
  };
};

test("bug 1: tool results carry the call id", async () => {
  await expect(buggy("q", fused(needsItsResult, 50), tools)).rejects.toThrow("infinite loop");
  expect(await runAgent("q", needsItsResult, tools)).toMatchObject({ status: "answered", answer: "The answer is 42" });
});

test("bug 2: the model is told about tool errors", async () => {
  const model: Model = async (m) => {
    const last = m.at(-1)!;
    return last.role === "tool" && last.isError ? say(`Sorry: ${last.content}`) : call(m.length);
  };
  const broken: Tools = { lookup: async () => { throw new Error("database is down"); } };
  await expect(buggy("q", fused(model, 50), broken)).rejects.toThrow("infinite loop");
  expect(await runAgent("q", model, broken)).toMatchObject({ answer: "Sorry: Error: database is down" });
});

test("bug 3: the question survives a long conversation", async () => {
  let n = 0;
  const model: Model = async (m) => {
    if (m[0].role !== "user") throw new Error("lost the question");
    return ++n < 8 ? call(n, "lookup", { page: n }) : say("done");
  };
  await expect(buggy("q", model, tools)).rejects.toThrow("lost the question");
  n = 0;
  expect(await runAgent("q", model, tools, { keepTurns: 2 })).toMatchObject({ status: "answered" });
});

test("bug 4: repeated calls and long runs stop with a reason", async () => {
  expect(await runAgent("q", async () => call(1), tools)).toMatchObject({ status: "failed", reason: expect.stringContaining("kept repeating") });
  let n = 0;
  expect(await runAgent("q", async () => call(++n, "lookup", { n }), tools, { maxSteps: 4 })).toEqual({ status: "failed", reason: "no answer after 4 steps", steps: 4 });
});

test("bug 5: an empty or cut-off reply is a failure, not an answer", async () => {
  const cutOff: Model = async () => ({ text: "", stopReason: "max_tokens", toolCalls: [] });
  expect(await buggy("q", cutOff, tools)).toBe("");
  expect(await runAgent("q", cutOff, tools)).toMatchObject({ status: "failed", reason: expect.stringContaining("cut off") });
  expect(await runAgent("q", async () => say(" "), tools)).toMatchObject({ status: "failed", reason: expect.stringContaining("empty") });
});
