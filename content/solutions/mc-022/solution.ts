// The five bugs in buggy.ts, each with a regression test in solution.test.ts:
//  1. Results were tagged with the tool's NAME, not the call's id, so the model never saw its answer and asked again.
//  2. Tool errors were swallowed and sent back as "", so the model had no idea it failed and kept retrying.
//  3. Trimming history from the front dropped the user's question, so the model no longer knew its task.
//  4. Nothing limited the loop: no step limit, no check for the same call repeating.
//  5. A reply cut off by max_tokens, or an empty one, was returned as if it were a finished answer.
import type { Message, Model, ToolCall, Tools } from "./buggy";

export type Outcome =
  | { status: "answered"; answer: string; steps: number }
  | { status: "failed"; reason: string; steps: number };

export type Trace = (event: { step: number; kind: string; detail: unknown }) => void;

/** Keep the question and the most recent whole turns. Never split a tool call from its result. */
function trim(messages: Message[], keepTurns: number): Message[] {
  const starts = messages.flatMap((m, i) => (m.role === "assistant" ? [i] : []));
  if (starts.length <= keepTurns) return messages;
  return [messages[0], ...messages.slice(starts[starts.length - keepTurns])];
}

async function callTool(call: ToolCall, tools: Tools): Promise<Message> {
  const reply = (content: string, isError = false): Message => ({ role: "tool", toolCallId: call.id, content, isError });
  if (!Object.hasOwn(tools, call.name)) return reply(`Unknown tool "${call.name}". Available: ${Object.keys(tools).join(", ")}`, true);
  try {
    return reply((await tools[call.name](call.args)) || "(the tool returned nothing)");
  } catch (e) {
    return reply(`Error: ${e instanceof Error ? e.message : e}`, true);
  }
}

export async function runAgent(
  question: string,
  model: Model,
  tools: Tools,
  { maxSteps = 10, maxRepeats = 3, keepTurns = 8, trace = (() => {}) as Trace } = {},
): Promise<Outcome> {
  let messages: Message[] = [{ role: "user", content: question }];
  const seen = new Map<string, number>();

  for (let step = 1; step <= maxSteps; step++) {
    messages = trim(messages, keepTurns);
    const reply = await model(messages);
    trace({ step, kind: "model", detail: reply });

    if (reply.stopReason === "max_tokens") return { status: "failed", reason: "the model's reply was cut off (raise max_tokens)", steps: step };
    if (!reply.toolCalls.length)
      return reply.text.trim()
        ? { status: "answered", answer: reply.text, steps: step }
        : { status: "failed", reason: "the model returned an empty answer", steps: step };

    messages.push({ role: "assistant", content: reply.text, toolCalls: reply.toolCalls });
    for (const call of reply.toolCalls) {
      const key = `${call.name} ${JSON.stringify(call.args)}`;
      seen.set(key, (seen.get(key) ?? 0) + 1);
      if (seen.get(key)! > maxRepeats) return { status: "failed", reason: `kept repeating ${key}`, steps: step };
      const result = await callTool(call, tools);
      trace({ step, kind: "tool", detail: result });
      messages.push(result);
    }
  }
  return { status: "failed", reason: `no answer after ${maxSteps} steps`, steps: maxSteps };
}
