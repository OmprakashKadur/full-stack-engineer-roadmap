// Feature flags: a service that stores and audits flags, and an SDK that evaluates them locally.

export type User = { id: string; [attribute: string]: unknown };
export type Condition = { attribute: string; op: string; value: unknown };
export type Flag = {
  key: string;
  enabled: boolean; // the kill switch
  variants: string[];
  rules: { conditions: Condition[]; serve: string }[]; // all conditions must match; first matching rule wins
  rollout: { variant: string; weight: number }[]; // whole percentages adding up to 100
  fallback: string; // what everyone gets when the flag is off
};

// ---- Evaluation: a pure function, shared by the server and every SDK ----

const compareVersions = (a: string, b: string) => {
  const [x, y] = [a, b].map((v) => v.split(".").map(Number));
  for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0);
  return 0;
};

/** Adding an operator means adding a line here. */
const OPERATORS: Record<string, (actual: unknown, expected: unknown) => boolean> = {
  eq: (a, e) => a === e,
  in: (a, e) => Array.isArray(e) && e.includes(a),
  gte: (a, e) => typeof a === "number" && typeof e === "number" && a >= e,
  semverGte: (a, e) => typeof a === "string" && typeof e === "string" && compareVersions(a, e) >= 0,
};

/** 0 to 9999. Depends only on the flag and the user, so nobody flips between variants and flags are independent. */
export function bucket(flagKey: string, userId: string): number {
  let h = 0x811c9dc5;
  for (const c of `${flagKey}:${userId}`) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b); // mix the bits so similar ids spread out
  h ^= h >>> 13;
  return (h >>> 0) % 10_000;
}

export function evaluate(flag: Flag, user: User): string {
  if (!flag.enabled) return flag.fallback;
  for (const rule of flag.rules)
    // A missing attribute never matches.
    if (rule.conditions.every((c) => user[c.attribute] !== undefined && OPERATORS[c.op](user[c.attribute], c.value))) return rule.serve;

  const b = bucket(flag.key, user.id);
  let edge = 0;
  for (const { variant, weight } of flag.rollout) {
    edge += weight * 100;
    if (b < edge) return variant;
  }
  return flag.fallback;
}

// ---- Service ----

export type AuditEntry = { at: number; actor: string; key: string; before: Flag | null; after: Flag };

function validate(f: Flag) {
  const known = (v: string) => {
    if (!f.variants.includes(v)) throw new Error(`unknown variant "${v}"`);
  };
  known(f.fallback);
  for (const r of f.rules) {
    known(r.serve);
    if (!r.conditions.length) throw new Error("a rule needs at least one condition");
    for (const c of r.conditions) if (!Object.hasOwn(OPERATORS, c.op)) throw new Error(`unknown operator "${c.op}"`);
  }
  for (const r of f.rollout) known(r.variant);
  if (f.rollout.some((r) => r.weight < 0) || f.rollout.reduce((sum, r) => sum + r.weight, 0) !== 100) throw new Error("rollout weights must add up to 100");
}

export class FlagService {
  readonly audit: AuditEntry[] = [];
  private flags = new Map<string, Flag>();
  private version = 0;

  /** Create or replace a flag. */
  put(flag: Flag, actor: string) {
    validate(flag);
    const before = this.flags.get(flag.key) ?? null;
    const after = structuredClone(flag);
    this.flags.set(flag.key, after);
    this.version++;
    this.audit.push({ at: Date.now(), actor, key: flag.key, before, after });
  }

  /** What GET /ruleset returns. The ETag makes polling nearly free: usually it's a 304 with no body. */
  ruleset(ifNoneMatch?: string): RulesetResponse {
    const etag = `"v${this.version}"`;
    if (ifNoneMatch === etag) return { status: 304 };
    return { status: 200, etag, flags: structuredClone([...this.flags.values()]) };
  }
}

// ---- SDK ----

export type RulesetResponse = { status: 304 } | { status: 200; etag: string; flags: Flag[] };

export class FlagClient {
  private flags = new Map<string, Flag>();
  private etag: string | undefined;
  private timer: ReturnType<typeof setInterval> | undefined;
  private fetchRuleset: (etag?: string) => Promise<RulesetResponse>;

  constructor(fetchRuleset: (etag?: string) => Promise<RulesetResponse>) {
    this.fetchRuleset = fetchRuleset;
  }

  async start(pollMs = 30_000) {
    await this.refresh();
    this.timer = setInterval(() => void this.refresh(), pollMs);
  }
  stop() {
    clearInterval(this.timer);
  }

  /** If the service is down, keep using the last rules that worked. A flag outage must not become your outage. */
  async refresh() {
    try {
      const res = await this.fetchRuleset(this.etag);
      if (res.status === 304) return;
      this.flags = new Map(res.flags.map((f) => [f.key, f]));
      this.etag = res.etag;
    } catch (e) {
      console.warn("flag refresh failed, keeping the cached rules:", e);
    }
  }

  /** Local and instant: no network call. `codeDefault` covers unknown flags and a cold start while the service is down. */
  variant(key: string, user: User, codeDefault: string): string {
    const flag = this.flags.get(key);
    return flag ? evaluate(flag, user) : codeDefault;
  }
  isEnabled(key: string, user: User): boolean {
    return this.variant(key, user, "off") === "on";
  }
}
