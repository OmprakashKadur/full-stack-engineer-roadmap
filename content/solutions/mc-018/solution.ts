// A dependable client around an undependable LLM API: timeouts, retries, token budget, fallback model, usage log.

export type LlmRequest = { prompt: string; maxTokens: number };
export type LlmResult = { text: string; inputTokens: number; outputTokens: number };
export interface LlmProvider {
  name: string;
  complete(req: LlmRequest, signal: AbortSignal): Promise<LlmResult>;
}

export class ProviderError extends Error {
  status: number;
  retryAfterMs?: number;
  constructor(status: number, message: string, retryAfterMs?: number) {
    super(message);
    this.status = status;
    this.retryAfterMs = retryAfterMs;
  }
}
export class BudgetError extends Error {}
export class TimeoutError extends Error {}

export type Attempt = { model: string; ok: boolean; ms: number; error?: string };
export type Completion = LlmResult & { model: string; attempts: Attempt[] };
/** Thrown when every model failed. Carries the attempt log so callers can report what happened. */
export class AllFailedError extends Error {
  attempts: Attempt[];
  constructor(attempts: Attempt[], cause: unknown) {
    super(`all models failed: ${attempts.at(-1)?.error}`, { cause });
    this.attempts = attempts;
  }
}

/** Rough estimate. Use the provider's tokenizer when being exact matters. */
export const estimateTokens = (text: string) => Math.ceil(text.length / 4);

/** Worth trying again: rate limits, server errors, timeouts and network failures. Never 400 or 401. */
export function isRetryable(e: unknown): boolean {
  if (e instanceof ProviderError) return e.status === 429 || e.status >= 500;
  return e instanceof TimeoutError || e instanceof TypeError; // fetch reports network failures as TypeError
}

async function withTimeout<T>(ms: number, run: (signal: AbortSignal) => Promise<T>): Promise<T> {
  const ctrl = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const expired = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new TimeoutError(`timed out after ${ms} ms`));
      ctrl.abort();
    }, ms);
  });
  try {
    return await Promise.race([run(ctrl.signal), expired]);
  } finally {
    clearTimeout(timer);
  }
}

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export type ClientOptions = {
  tokenBudget?: number; // prompt plus reserved output, per request
  attemptsPerModel?: number;
  attemptTimeoutMs?: number;
  deadlineMs?: number; // for the whole call, across retries and fallbacks
  baseDelayMs?: number;
  random?: () => number;
};

export class LlmClient {
  private providers: LlmProvider[];
  private o: Required<ClientOptions>;

  /** Providers in order of preference: primary first, then fallbacks. */
  constructor(providers: LlmProvider[], options: ClientOptions = {}) {
    this.providers = providers;
    this.o = { tokenBudget: 8000, attemptsPerModel: 3, attemptTimeoutMs: 20_000, deadlineMs: 60_000, baseDelayMs: 500, random: Math.random, ...options };
  }

  async complete(prompt: string, { maxTokens = 1000 } = {}): Promise<Completion> {
    const needed = estimateTokens(prompt) + maxTokens;
    if (needed > this.o.tokenBudget) throw new BudgetError(`needs about ${needed} tokens, budget is ${this.o.tokenBudget}`);

    const deadline = Date.now() + this.o.deadlineMs;
    const attempts: Attempt[] = [];
    let lastError: unknown;

    for (const provider of this.providers) {
      for (let i = 0; i < this.o.attemptsPerModel; i++) {
        const timeLeft = deadline - Date.now();
        if (timeLeft <= 0) throw new AllFailedError(attempts, new TimeoutError("deadline exceeded"));
        const started = Date.now();
        try {
          const result = await withTimeout(Math.min(this.o.attemptTimeoutMs, timeLeft), (signal) => provider.complete({ prompt, maxTokens }, signal));
          attempts.push({ model: provider.name, ok: true, ms: Date.now() - started });
          return { ...result, model: provider.name, attempts };
        } catch (e) {
          lastError = e;
          attempts.push({ model: provider.name, ok: false, ms: Date.now() - started, error: e instanceof Error ? e.message : String(e) });
          if (!isRetryable(e)) throw e; // our request is wrong: retrying or switching model won't help
          if (i < this.o.attemptsPerModel - 1) {
            const asked = e instanceof ProviderError ? (e.retryAfterMs ?? 0) : 0;
            const backoff = this.o.baseDelayMs * 2 ** i * (0.5 + this.o.random() / 2);
            const wait = Math.max(asked, backoff);
            if (Date.now() + wait >= deadline) break; // no time to wait here: try the next model now
            await sleep(wait);
          }
        }
      }
    }
    throw new AllFailedError(attempts, lastError);
  }
}
