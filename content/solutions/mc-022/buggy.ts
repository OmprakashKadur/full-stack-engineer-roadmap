// The agent you're given. It sometimes loops forever and sometimes returns "". Find the bugs before reading solution.ts.

export type ToolCall = { id: string; name: string; args: Record<string, unknown> };
export type Message =
  | { role: "user"; content: string }
  | { role: "assistant"; content: string; toolCalls: ToolCall[] }
  | { role: "tool"; toolCallId: string; content: string; isError?: boolean };
export type Reply = { text: string; toolCalls: ToolCall[]; stopReason: "end" | "tool_use" | "max_tokens" };
export type Model = (messages: Message[]) => Promise<Reply>;
export type Tools = Record<string, (args: Record<string, unknown>) => Promise<string>>;

export async function runAgent(question: string, model: Model, tools: Tools): Promise<string> {
  const messages: Message[] = [{ role: "user", content: question }];
  let reply: Reply;
  do {
    reply = await model(messages);
    messages.push({ role: "assistant", content: reply.text, toolCalls: reply.toolCalls });
    for (const call of reply.toolCalls) {
      let result = "";
      try {
        result = await tools[call.name](call.args);
      } catch {}
      messages.push({ role: "tool", toolCallId: call.name, content: result });
    }
    if (messages.length > 6) messages.splice(0, messages.length - 6);
  } while (reply.stopReason === "tool_use");
  return reply.text;
}
