// POST /api/chat: streams the model's reply as server-sent events. Works as a Next.js route handler.

export type ChatMessage = { role: "user" | "assistant"; content: string };
/** Wraps your provider's streaming call. The API key stays on the server. */
export type StreamModel = (messages: ChatMessage[], signal: AbortSignal) => AsyncIterable<string>;

export function createChatHandler(streamModel: StreamModel) {
  return async (req: Request): Promise<Response> => {
    const body = await req.json().catch(() => null);
    const messages: unknown = body?.messages;
    const valid = (m: unknown): m is ChatMessage => {
      const c = m as ChatMessage | null;
      return (c?.role === "user" || c?.role === "assistant") && typeof c.content === "string";
    };
    if (!Array.isArray(messages) || !messages.length || !messages.every(valid)) return Response.json({ error: "bad messages" }, { status: 400 });

    const abort = new AbortController(); // stops paying for tokens once the user presses Stop
    req.signal.addEventListener("abort", () => abort.abort());
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const send = (data: unknown) => controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
        try {
          for await (const text of streamModel(messages, abort.signal)) send({ type: "delta", text });
          send({ type: "done" });
        } catch (e) {
          // The 200 status has already gone out, so a failure part-way has to be sent as an event.
          if (!abort.signal.aborted) {
            console.error(e);
            send({ type: "error", message: "The reply was interrupted" });
          }
        }
        if (!abort.signal.aborted) controller.close();
      },
      cancel: () => abort.abort(),
    });
    return new Response(stream, { headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" } });
  };
}
