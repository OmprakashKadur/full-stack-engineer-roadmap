import { expect, test } from "vitest";
import { analyse, Histogram, normalisePath, parseLine } from "./solution";

const line = (ip: string, path: string, status = 200, seconds = 0.05, clock = "10:00:00") =>
  `${ip} - - [10/Dec/2026:${clock} +0000] "GET ${path} HTTP/1.1" ${status} 532 ${seconds}`;

test("parses a line and rejects a malformed one", () => {
  expect(parseLine(line("10.0.0.1", "/users/12"))).toEqual({
    ip: "10.0.0.1",
    time: Date.parse("2026-12-10T10:00:00Z"),
    method: "GET",
    path: "/users/12",
    status: 200,
    latencyMs: 50,
  });
  expect(parseLine("not a log line")).toBeNull();
});

test("groups paths that differ only by id or query", () => {
  expect(normalisePath("/users/123/orders/9?page=2")).toBe("/users/:id/orders/:id");
  expect(normalisePath("/v2/files")).toBe("/v2/files");
});

test("percentiles are within 5%", () => {
  const h = new Histogram();
  for (let i = 1; i <= 1000; i++) h.add(i);
  expect(h.percentile(50)).toBeGreaterThanOrEqual(500);
  expect(h.percentile(50)).toBeLessThanOrEqual(525);
  expect(h.percentile(95)).toBeGreaterThanOrEqual(950);
  expect(h.percentile(95)).toBeLessThanOrEqual(998);
});

test("builds the report, counting malformed lines and honouring since", async () => {
  const lines = [
    line("1.1.1.1", "/early", 200, 0.05, "09:00:00"),
    line("1.1.1.1", "/users/1"),
    line("1.1.1.1", "/users/2", 500),
    line("2.2.2.2", "/home"),
    "garbage",
  ];
  const r = await analyse(lines, Date.parse("2026-12-10T09:30:00Z"));
  expect(r.total).toBe(3);
  expect(r.malformed).toBe(1);
  expect(r.topIps[0]).toEqual({ ip: "1.1.1.1", count: 2 });
  expect(r.statuses).toEqual({ 200: 2, 500: 1 });
  expect(r.endpoints[0]).toMatchObject({ endpoint: "GET /users/:id", count: 2 });
});
