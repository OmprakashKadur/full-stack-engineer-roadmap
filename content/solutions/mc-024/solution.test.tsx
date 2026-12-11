// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { Chat } from "./Chat";
import { streamChat } from "./client";
import { createChatHandler, type ChatMessage } from "./server";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const encoder = new TextEncoder();
/** A response whose bytes arrive exactly in the pieces given. */
const responseOf = (...chunks: (string | Uint8Array<ArrayBuffer>)[]) =>
  new Response(
    new ReadableStream({
      start(c) {
        for (const chunk of chunks) c.enqueue(typeof chunk === "string" ? encoder.encode(chunk) : chunk);
        c.close();
      },
    }),
  );
const stubFetch = (fn: (url: string, init: RequestInit) => Promise<Response>) => vi.stubGlobal("fetch", vi.fn(fn));
const delta = (text: string) => `data: ${JSON.stringify({ type: "delta", text })}\n\n`;
const DONE = 'data: {"type":"done"}\n\n';

async function collect(messages: ChatMessage[] = []) {
  let out = "";
  for await (const t of streamChat(messages, new AbortController().signal)) out += t;
  return out;
}

test("reassembles events and emoji split across network chunks", async () => {
  const bytes = encoder.encode(delta("Hi 👋 there") + DONE);
  const pieces = Array.from(bytes, (b) => new Uint8Array([b])); // the worst case: one byte at a time
  stubFetch(async () => responseOf(...pieces));
  expect(await collect()).toBe("Hi 👋 there");
});

test("a stream that just ends, or reports an error, is a failure", async () => {
  stubFetch(async () => responseOf(delta("partial")));
  await expect(collect()).rejects.toThrow("connection was lost");
  stubFetch(async () => responseOf('data: {"type":"error","message":"interrupted"}\n\n'));
  await expect(collect()).rejects.toThrow("interrupted");
});

test("the server streams what the model says, and rejects bad input", async () => {
  const handle = createChatHandler(async function* () {
    yield "Hello ";
    yield "world";
  });
  const post = (body: unknown) => handle(new Request("http://x/api/chat", { method: "POST", body: JSON.stringify(body) }));
  expect((await post({ messages: [{ role: "system", content: "x" }] })).status).toBe(400);
  expect(await (await post({ messages: [{ role: "user", content: "hi" }] })).text()).toBe(delta("Hello ") + delta("world") + DONE);
});

async function ask(text: string) {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Message"), `${text}{Enter}`);
  return user;
}

test("streams a reply and renders markdown", async () => {
  stubFetch(async () => responseOf(delta("Use **bold"), delta("** text"), DONE));
  render(<Chat />);
  await ask("hi");
  await screen.findByText("Reply finished");
  expect(screen.getByText("bold").tagName).toBe("STRONG");
});

test("Stop keeps the partial reply", async () => {
  stubFetch(
    async (_url, { signal }) =>
      new Response(
        new ReadableStream({
          start(c) {
            c.enqueue(encoder.encode(delta("Once upon a time")));
            signal!.addEventListener("abort", () => c.error(new DOMException("Aborted", "AbortError")));
          },
        }),
      ),
  );
  render(<Chat />);
  const user = await ask("story");
  await screen.findByText("Once upon a time");
  await user.click(screen.getByRole("button", { name: "Stop" }));
  await screen.findByText("Stopped");
  expect(screen.getByText("Once upon a time")).toBeTruthy();
  expect(screen.queryByRole("alert")).toBeNull();
});

test("an error shows inline, and Retry replaces it", async () => {
  let calls = 0;
  stubFetch(async () => (++calls === 1 ? new Response(null, { status: 500 }) : responseOf(delta("Better now"), DONE)));
  render(<Chat />);
  const user = await ask("hi");
  expect((await screen.findByRole("alert")).textContent).toBe("Something went wrong");
  await user.click(screen.getByRole("button", { name: "Retry" }));
  await screen.findByText("Better now");
  await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
  expect(screen.getAllByRole("article")).toHaveLength(2);
});
