// In-process job queue: N workers, per-attempt timeout, retries with exponential backoff and jitter, dead-letter list.

export type Job = {
  id: number;
  type: string;
  payload: unknown;
  attempts: number;
  maxAttempts: number;
  runAt: number;
  lastError?: string;
};

export type Handler = (payload: unknown, ctx: { jobId: number; attempt: number; signal: AbortSignal }) => Promise<void>;

type Options = { baseDelayMs?: number; maxDelayMs?: number; timeoutMs?: number; random?: () => number };

export class JobQueue {
  readonly dead: Job[] = [];
  readonly stats = { completed: 0, failed: 0 };
  private pending: Job[] = []; // sorted by runAt; use a min-heap when the backlog is large
  private handlers = new Map<string, Handler>();
  private active = new Set<Promise<void>>();
  private concurrency = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private nextId = 1;
  private opts: Required<Options>;

  constructor(opts: Options = {}) {
    this.opts = { baseDelayMs: 1000, maxDelayMs: 60_000, timeoutMs: 30_000, random: Math.random, ...opts };
  }

  register(type: string, handler: Handler) {
    this.handlers.set(type, handler);
  }

  enqueue(type: string, payload: unknown, { maxAttempts = 3, delayMs = 0 } = {}): number {
    if (!this.handlers.has(type)) throw new Error(`no handler for job type "${type}"`);
    const job: Job = { id: this.nextId++, type, payload, attempts: 0, maxAttempts, runAt: Date.now() + delayMs };
    this.insert(job);
    this.pump();
    return job.id;
  }

  start(concurrency: number) {
    this.concurrency = concurrency;
    this.pump();
  }

  /** Graceful stop: take no new jobs and wait for the running ones. */
  async stop() {
    this.concurrency = 0;
    clearTimeout(this.timer);
    await Promise.all(this.active);
  }

  private insert(job: Job) {
    const i = this.pending.findIndex((j) => j.runAt > job.runAt);
    this.pending.splice(i === -1 ? this.pending.length : i, 0, job);
  }

  /** Start as many due jobs as there are free slots, then set one timer for the next future job. */
  private pump() {
    clearTimeout(this.timer);
    // Checking and removing a job is synchronous, so two workers can never take the same one.
    while (this.active.size < this.concurrency && this.pending.length && this.pending[0].runAt <= Date.now()) {
      const job = this.pending.shift()!;
      const run: Promise<void> = this.run(job).finally(() => {
        this.active.delete(run);
        this.pump();
      });
      this.active.add(run);
    }
    if (this.concurrency && this.active.size < this.concurrency && this.pending.length)
      this.timer = setTimeout(() => this.pump(), this.pending[0].runAt - Date.now());
  }

  private async run(job: Job) {
    job.attempts++;
    const abort = new AbortController();
    let timeout: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([
        this.handlers.get(job.type)!(job.payload, { jobId: job.id, attempt: job.attempts, signal: abort.signal }),
        new Promise<never>((_, reject) => {
          timeout = setTimeout(() => {
            abort.abort(); // ask the handler to stop; it keeps running if it ignores the signal
            reject(new Error(`timed out after ${this.opts.timeoutMs} ms`));
          }, this.opts.timeoutMs);
        }),
      ]);
      this.stats.completed++;
    } catch (e) {
      this.stats.failed++;
      job.lastError = e instanceof Error ? e.message : String(e);
      if (job.attempts >= job.maxAttempts) this.dead.push(job);
      else {
        job.runAt = Date.now() + this.backoff(job.attempts);
        this.insert(job);
      }
    } finally {
      clearTimeout(timeout);
    }
  }

  /** "Full jitter": a random delay up to the exponential cap, so failed jobs don't all retry together. */
  private backoff(attempt: number) {
    const cap = Math.min(this.opts.maxDelayMs, this.opts.baseDelayMs * 2 ** (attempt - 1));
    return Math.round(this.opts.random() * cap);
  }
}
