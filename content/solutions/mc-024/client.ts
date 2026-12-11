import type { ChatMessage } from "./server";

type Event = { type: "delta"; text: string } | { type: "done" } | { type: "error"; message: string };

/** Yields the reply piece by piece. Throws if the request fails or the stream ends early. */
export async function* streamChat(messages: ChatMessage[], signal: AbortSignal): AsyncGenerator<string> {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
    signal,
  });
  if (!res.ok || !res.body) throw new Error(res.status === 429 ? "Too many requests. Wait a moment." : "Something went wrong");

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) throw new Error("The connection was lost");
      // { stream: true } because a network chunk can end halfway through an emoji...
      buffer += decoder.decode(value, { stream: true });
      // ...or halfway through an event, so keep the unfinished part for next time.
      const events = buffer.split("\n\n");
      buffer = events.pop()!;
      for (const raw of events) {
        if (!raw.startsWith("data: ")) continue;
        const event = JSON.parse(raw.slice(6)) as Event;
        if (event.type === "done") return;
        if (event.type === "error") throw new Error(event.message);
        yield event.text;
      }
    }
  } finally {
    void reader.cancel().catch(() => {});
  }
}
