// Analyse an access log of any size in constant memory.
// Run it: node solution.ts --file access.log [--since 2026-12-10T10:00:00Z] [--format json]   (.gz files work too)
import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { createGunzip } from "node:zlib";

export type Entry = { ip: string; time: number; method: string; path: string; status: number; latencyMs: number };

// 10.0.0.1 - - [10/Dec/2026:10:00:00 +0000] "GET /users/12?x=1 HTTP/1.1" 200 532 0.045
const LINE = /^(\S+) \S+ \S+ \[(\d{2})\/(\w{3})\/(\d{4}):(\S+) ([+-]\d{4})\] "([A-Z]+) (\S+)[^"]*" (\d{3}) \S+ ([\d.]+)$/;

export function parseLine(line: string): Entry | null {
  const m = LINE.exec(line);
  if (!m) return null;
  const [, ip, day, month, year, clock, zone, method, path, status, seconds] = m;
  const time = Date.parse(`${day} ${month} ${year} ${clock} ${zone}`);
  const latencyMs = Number(seconds) * 1000;
  if (Number.isNaN(time) || Number.isNaN(latencyMs)) return null;
  return { ip, time, method, path, status: Number(status), latencyMs };
}

/** /users/123?x=1 -> /users/:id, so every user counts as one endpoint. */
export function normalisePath(path: string): string {
  return path
    .split("?")[0]
    .replace(/\/[0-9a-f]{8}-[0-9a-f-]{27}(?=\/|$)/gi, "/:id")
    .replace(/\/\d+(?=\/|$)/g, "/:id");
}

/**
 * Percentiles without keeping every value. Buckets grow by 5%, so an answer is at most about 5% too high,
 * and even a one-hour latency fits in about 300 buckets.
 */
export class Histogram {
  count = 0;
  private buckets = new Map<number, number>();
  add(ms: number) {
    const b = ms <= 1 ? 0 : Math.ceil(Math.log(ms) / Math.log(1.05));
    this.buckets.set(b, (this.buckets.get(b) ?? 0) + 1);
    this.count++;
  }
  percentile(p: number): number {
    const target = Math.ceil((p / 100) * this.count);
    let seen = 0;
    for (const [b, n] of [...this.buckets].sort((x, y) => x[0] - y[0])) {
      seen += n;
      if (seen >= target) return 1.05 ** b;
    }
    return 0;
  }
}

const bump = <K>(map: Map<K, number>, key: K) => map.set(key, (map.get(key) ?? 0) + 1);

export async function analyse(lines: AsyncIterable<string> | Iterable<string>, since = -Infinity) {
  const ips = new Map<string, number>();
  const statuses = new Map<number, number>();
  const endpoints = new Map<string, Histogram>();
  let total = 0;
  let malformed = 0;

  for await (const line of lines) {
    if (!line.trim()) continue;
    const e = parseLine(line);
    if (!e) {
      malformed++;
      continue;
    }
    if (e.time < since) continue;
    total++;
    bump(ips, e.ip);
    bump(statuses, e.status);
    const key = `${e.method} ${normalisePath(e.path)}`;
    let h = endpoints.get(key);
    if (!h) endpoints.set(key, (h = new Histogram()));
    h.add(e.latencyMs);
  }

  return {
    total,
    malformed,
    topIps: [...ips].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([ip, count]) => ({ ip, count })),
    statuses: Object.fromEntries(statuses),
    endpoints: [...endpoints]
      .sort((a, b) => b[1].count - a[1].count)
      .map(([endpoint, h]) => ({ endpoint, count: h.count, p50: Math.round(h.percentile(50)), p95: Math.round(h.percentile(95)) })),
  };
}

async function main(): Promise<number> {
  const { values } = parseArgs({
    options: { file: { type: "string" }, since: { type: "string" }, format: { type: "string", default: "table" }, help: { type: "boolean" } },
  });
  if (values.help || !values.file) {
    console.log("Usage: node solution.ts --file <log> [--since <ISO date>] [--format table|json]");
    return values.help ? 0 : 2;
  }
  const since = values.since ? Date.parse(values.since) : -Infinity;
  if (Number.isNaN(since)) {
    console.error("--since must be an ISO date");
    return 2;
  }
  const raw = createReadStream(values.file);
  const input = values.file.endsWith(".gz") ? raw.pipe(createGunzip()) : raw;
  const report = await analyse(createInterface({ input, crlfDelay: Infinity }), since);

  if (values.format === "json") console.log(JSON.stringify(report, null, 2));
  else {
    console.log(`${report.total} requests, ${report.malformed} malformed lines skipped\n`);
    console.table(report.topIps);
    console.table(report.statuses);
    console.table(report.endpoints);
  }
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main().then(
    (code) => (process.exitCode = code),
    (e) => {
      console.error(e instanceof Error ? e.message : e);
      process.exitCode = 1;
    },
  );
