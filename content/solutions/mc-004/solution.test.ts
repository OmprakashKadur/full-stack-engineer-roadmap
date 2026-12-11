import { expect, test } from "vitest";
import { createHandler, MemoryRepo, Shortener, TokenBucket } from "./solution";

function setup({ codes = [] as string[], capacity = 100 } = {}) {
  let now = Date.parse("2026-01-01T00:00:00Z");
  let i = 0;
  const repo = new MemoryRepo();
  const service = new Shortener({ repo, now: () => now, newCode: () => codes[i++] ?? `code${i}` });
  const handle = createHandler(service, new TokenBucket(capacity, 1, () => now), "https://s.io");
  return {
    repo,
    service,
    advance: (ms: number) => (now += ms),
    get: (path: string) => handle(new Request(`https://s.io${path}`), "1.1.1.1"),
    post: (body: unknown) => handle(new Request("https://s.io/links", { method: "POST", body: JSON.stringify(body) }), "1.1.1.1"),
  };
}

test("creates a link, redirects, and counts clicks", async () => {
  const s = setup();
  const res = await s.post({ url: "https://example.com/a", alias: "my-link" });
  expect(res.status).toBe(201);
  expect(await res.json()).toEqual({ code: "my-link", shortUrl: "https://s.io/my-link" });

  const go = await s.get("/my-link");
  expect(go.status).toBe(302);
  expect(go.headers.get("location")).toBe("https://example.com/a");

  expect((await (await s.get("/links/my-link/stats")).json()).clicks).toBe(1);
  await s.service.flush();
  expect(await s.repo.clicks("my-link")).toBe(1);
});

test("rejects bad URLs, taken aliases and unknown codes", async () => {
  const s = setup();
  expect((await s.post({ url: "javascript:alert(1)" })).status).toBe(400);
  expect((await s.post({ url: "https://a.com", alias: "x!" })).status).toBe(400);
  await s.post({ url: "https://a.com", alias: "taken" });
  expect((await s.post({ url: "https://b.com", alias: "taken" })).status).toBe(409);
  expect((await s.get("/nope")).status).toBe(404);
});

test("expired links return 410", async () => {
  const s = setup();
  await s.post({ url: "https://a.com", alias: "soon", expiresAt: "2026-01-01T00:01:00Z" });
  expect((await s.get("/soon")).status).toBe(302);
  s.advance(60_000);
  expect((await s.get("/soon")).status).toBe(410);
});

test("retries when a generated code collides", async () => {
  const s = setup({ codes: ["dup", "dup", "fresh"] });
  await s.post({ url: "https://a.com" });
  expect((await (await s.post({ url: "https://b.com" })).json()).code).toBe("fresh");
});

test("limits requests per IP and recovers", async () => {
  const s = setup({ capacity: 2 });
  await s.get("/x");
  await s.get("/x");
  const blocked = await s.get("/x");
  expect(blocked.status).toBe(429);
  expect(blocked.headers.get("retry-after")).toBe("1");
  s.advance(1000);
  expect((await s.get("/x")).status).toBe(404);
});
