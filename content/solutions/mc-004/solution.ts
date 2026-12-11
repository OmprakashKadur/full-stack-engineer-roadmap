// URL shortener. Layers: HTTP handler -> Shortener (rules) -> LinkRepo (storage).
// The handler uses the web Request/Response types, so it runs in Next.js, Hono, Bun or Deno and needs no server in tests.
import { randomInt } from "node:crypto";

export type Link = { code: string; url: string; expiresAt: number | null; createdAt: number };

/** Storage behind an interface: memory in tests, Postgres in production. */
export interface LinkRepo {
  /** Returns false when the code is taken. In SQL: INSERT ... ON CONFLICT DO NOTHING. */
  insert(link: Link): Promise<boolean>;
  find(code: string): Promise<Link | undefined>;
  addClicks(code: string, n: number): Promise<void>;
  clicks(code: string): Promise<number>;
}

export class MemoryRepo implements LinkRepo {
  private links = new Map<string, Link>();
  private counts = new Map<string, number>();
  async insert(link: Link) {
    if (this.links.has(link.code)) return false;
    this.links.set(link.code, link);
    return true;
  }
  async find(code: string) {
    return this.links.get(code);
  }
  async addClicks(code: string, n: number) {
    this.counts.set(code, (this.counts.get(code) ?? 0) + n);
  }
  async clicks(code: string) {
    return this.counts.get(code) ?? 0;
  }
}

/** An error the client should see. Anything else becomes a 500. */
export class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
export const randomCode = () => Array.from({ length: 7 }, () => ALPHABET[randomInt(62)]).join("");

type Options = { repo: LinkRepo; now?: () => number; newCode?: () => string };

export class Shortener {
  private repo: LinkRepo;
  private now: () => number;
  private newCode: () => string;
  /** Clicks not yet written. Counting in memory keeps redirects fast. */
  private pending = new Map<string, number>();

  constructor({ repo, now = Date.now, newCode = randomCode }: Options) {
    this.repo = repo;
    this.now = now;
    this.newCode = newCode;
  }

  async create(input: { url?: unknown; alias?: unknown; expiresAt?: unknown }): Promise<Link> {
    const url = this.parseUrl(input.url);
    const expiresAt = this.parseExpiry(input.expiresAt);
    const link = { url, expiresAt, createdAt: this.now() };

    if (input.alias !== undefined) {
      if (typeof input.alias !== "string" || !/^[\w-]{3,32}$/.test(input.alias) || input.alias === "links")
        throw new ApiError(400, "bad_alias", "alias must be 3-32 letters, digits, _ or -");
      const named = { ...link, code: input.alias };
      if (!(await this.repo.insert(named))) throw new ApiError(409, "alias_taken", "That alias is already in use");
      return named;
    }
    // Let the storage layer decide uniqueness: checking first and inserting later would race.
    for (let attempt = 0; attempt < 5; attempt++) {
      const candidate = { ...link, code: this.newCode() };
      if (await this.repo.insert(candidate)) return candidate;
    }
    throw new Error("could not find a free code");
  }

  async resolve(code: string): Promise<string> {
    const link = await this.repo.find(code);
    if (!link) throw new ApiError(404, "not_found", "No such link");
    if (link.expiresAt !== null && link.expiresAt <= this.now()) throw new ApiError(410, "expired", "This link has expired");
    this.pending.set(code, (this.pending.get(code) ?? 0) + 1);
    return link.url;
  }

  async stats(code: string) {
    const link = await this.repo.find(code);
    if (!link) throw new ApiError(404, "not_found", "No such link");
    return { ...link, clicks: (await this.repo.clicks(code)) + (this.pending.get(code) ?? 0) };
  }

  /** Call every few seconds and on shutdown. A crash loses at most one interval of clicks. */
  async flush() {
    const batch = this.pending;
    this.pending = new Map();
    for (const [code, n] of batch) await this.repo.addClicks(code, n);
  }

  private parseUrl(value: unknown): string {
    try {
      const u = new URL(String(value));
      if (u.protocol === "http:" || u.protocol === "https:") return u.href;
    } catch {}
    throw new ApiError(400, "bad_url", "url must be a valid http or https URL");
  }

  private parseExpiry(value: unknown): number | null {
    if (value === undefined || value === null) return null;
    const t = Date.parse(String(value));
    if (Number.isNaN(t) || t <= this.now()) throw new ApiError(400, "bad_expiry", "expiresAt must be a future date");
    return t;
  }
}

/** Each key holds up to `capacity` tokens and regains `perSecond` of them. One request costs one token. */
export class TokenBucket {
  private buckets = new Map<string, { tokens: number; at: number }>();
  private capacity: number;
  private perSecond: number;
  private now: () => number;
  constructor(capacity: number, perSecond: number, now: () => number = Date.now) {
    this.capacity = capacity;
    this.perSecond = perSecond;
    this.now = now;
  }
  /** Returns 0 when allowed, otherwise how many seconds to wait. */
  take(key: string): number {
    const t = this.now();
    const b = this.buckets.get(key) ?? { tokens: this.capacity, at: t };
    const tokens = Math.min(this.capacity, b.tokens + ((t - b.at) / 1000) * this.perSecond);
    const ok = tokens >= 1;
    this.buckets.set(key, { tokens: ok ? tokens - 1 : tokens, at: t });
    return ok ? 0 : Math.ceil((1 - tokens) / this.perSecond);
  }
}

export function createHandler(service: Shortener, limiter: TokenBucket, baseUrl: string) {
  return async function handle(req: Request, ip: string): Promise<Response> {
    try {
      const wait = limiter.take(ip);
      if (wait > 0)
        return Response.json({ error: { code: "rate_limited", message: "Too many requests" } }, { status: 429, headers: { "Retry-After": String(wait) } });

      const path = new URL(req.url).pathname;
      if (req.method === "POST" && path === "/links") {
        const body = await req.json().catch(() => null);
        if (!body || typeof body !== "object") throw new ApiError(400, "bad_json", "Body must be a JSON object");
        const link = await service.create(body);
        return Response.json({ code: link.code, shortUrl: `${baseUrl}/${link.code}` }, { status: 201 });
      }
      const stats = path.match(/^\/links\/([\w-]+)\/stats$/);
      if (req.method === "GET" && stats) return Response.json(await service.stats(stats[1]));

      const code = path.match(/^\/([\w-]+)$/);
      // 302, not 301: browsers cache a 301, which would hide later clicks and ignore expiry.
      if (req.method === "GET" && code) return new Response(null, { status: 302, headers: { Location: await service.resolve(code[1]) } });

      throw new ApiError(404, "not_found", "No such route");
    } catch (e) {
      if (e instanceof ApiError) return Response.json({ error: { code: e.code, message: e.message } }, { status: e.status });
      console.error(e);
      return Response.json({ error: { code: "internal", message: "Something went wrong" } }, { status: 500 });
    }
  };
}
