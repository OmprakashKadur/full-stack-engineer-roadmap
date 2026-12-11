import { memo, useEffect, useRef, useState, type FormEvent } from "react";
import ReactMarkdown from "react-markdown"; // renders no raw HTML by default, and copes with unfinished code blocks
import { streamChat } from "./client";

type Message = { id: string; role: "user" | "assistant"; content: string; status: "done" | "streaming" | "stopped" | "error"; error?: string };

const NEAR_BOTTOM = 50; // px

export function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [following, setFollowing] = useState(true);
  const request = useRef<AbortController | null>(null);
  const log = useRef<HTMLDivElement>(null);

  const last = messages.at(-1);
  const streaming = last?.status === "streaming";

  useEffect(() => () => request.current?.abort(), []); // leaving the page stops the stream

  // Follow new text, unless the user scrolled up to read something.
  useEffect(() => {
    if (following && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages, following]);

  /** Ask for a reply to `history`, which ends with a user message. */
  async function reply(history: Message[]) {
    const id = crypto.randomUUID();
    const ctrl = new AbortController();
    request.current = ctrl;
    setMessages([...history, { id, role: "assistant", content: "", status: "streaming" }]);
    setFollowing(true);

    const update = (change: (m: Message) => Partial<Message>) =>
      setMessages((ms) => ms.map((m) => (m.id === id ? { ...m, ...change(m) } : m)));

    // Tokens can arrive hundreds of times a second. Collect them and draw once per frame.
    let waiting = "";
    let frame = 0;
    const flush = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      const text = waiting;
      waiting = "";
      if (text) update((m) => ({ content: m.content + text }));
    };

    try {
      // Failed replies with no text aren't part of the conversation the model should see.
      const context = history.filter((m) => m.content).map(({ role, content }) => ({ role, content }));
      for await (const text of streamChat(context, ctrl.signal)) {
        waiting += text;
        frame ||= requestAnimationFrame(flush);
      }
      flush();
      update(() => ({ status: "done" }));
    } catch (e) {
      flush(); // keep whatever arrived
      update(() => (ctrl.signal.aborted ? { status: "stopped" } : { status: "error", error: e instanceof Error ? e.message : "Something went wrong" }));
    }
  }

  function send(e: FormEvent) {
    e.preventDefault();
    const content = input.trim();
    if (!content || streaming) return;
    setInput("");
    void reply([...messages, { id: crypto.randomUUID(), role: "user", content, status: "done" }]);
  }

  return (
    <section>
      <div
        ref={log}
        style={{ height: 400, overflowY: "auto" }}
        onScroll={(e) => {
          const el = e.currentTarget;
          setFollowing(el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_BOTTOM);
        }}
      >
        {messages.map((m) => (
          <Bubble key={m.id} message={m} />
        ))}
      </div>

      {!following ? <button onClick={() => setFollowing(true)}>Jump to latest</button> : null}
      {streaming ? <button onClick={() => request.current?.abort()}>Stop</button> : null}
      {last?.role === "assistant" && !streaming ? <button onClick={() => void reply(messages.slice(0, -1))}>Retry</button> : null}
      {/* Announces the state, not every token: that would be unbearable with a screen reader. */}
      <p role="status">{streaming ? "Assistant is replying" : last?.role === "assistant" && last.status === "done" ? "Reply finished" : ""}</p>

      <form onSubmit={send}>
        <textarea
          aria-label="Message"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              e.currentTarget.form!.requestSubmit();
            }
          }}
        />
        <button disabled={streaming || !input.trim()}>Send</button>
      </form>
    </section>
  );
}

// memo: while a reply streams, only its own bubble re-renders its markdown.
const Bubble = memo(function Bubble({ message: m }: { message: Message }) {
  return (
    <article aria-label={m.role === "user" ? "You" : "Assistant"}>
      {m.role === "user" ? <p style={{ whiteSpace: "pre-wrap" }}>{m.content}</p> : <ReactMarkdown>{m.content}</ReactMarkdown>}
      {m.status === "stopped" ? <small>Stopped</small> : null}
      {m.status === "error" ? <p role="alert">{m.error}</p> : null}
    </article>
  );
});
