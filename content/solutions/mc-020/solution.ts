// Task scheduler. Workers claim due executions with a lease, so a crashed worker's task is picked up by another.

export type Status = "SCHEDULED" | "RUNNING" | "SUCCEEDED" | "DEAD" | "CANCELLED";

export type Task = { id: string; handler: string; payload: unknown; everyMs?: number; maxAttempts: number; cancelled: boolean };
export type Execution = {
  id: string; // stable across retries: handlers use it to avoid doing the work twice
  taskId: string;
  runAt: number;
  status: Status;
  attempts: number;
  workerId?: string;
  leaseUntil?: number;
  error?: string;
};

export type Handler = (payload: unknown, ctx: { executionId: string; attempt: number }) => Promise<void>;

/** What must be atomic lives behind this interface. Memory here; Postgres in production. */
export interface ExecutionStore {
  add(e: Execution): void;
  /**
   * Atomically take one due execution, or one whose lease ran out:
   *   UPDATE executions SET status = 'RUNNING', worker_id = $1, lease_until = $2, attempts = attempts + 1
   *   WHERE id = (SELECT id FROM executions
   *               WHERE (status = 'SCHEDULED' AND run_at <= $3) OR (status = 'RUNNING' AND lease_until <= $3)
   *               ORDER BY run_at FOR UPDATE SKIP LOCKED LIMIT 1)
   *   RETURNING *
   */
  claim(workerId: string, now: number, leaseMs: number): Execution | null;
  /** Update only if this claim is still the current one. Returns false for a worker that lost its lease. */
  finish(claim: Execution, change: Partial<Execution>): boolean;
  forTask(taskId: string): Execution[];
}

export class MemoryStore implements ExecutionStore {
  private rows: Execution[] = [];
  add(e: Execution) {
    this.rows.push(e);
  }
  claim(workerId: string, now: number, leaseMs: number) {
    const due = this.rows
      .filter((e) => (e.status === "SCHEDULED" && e.runAt <= now) || (e.status === "RUNNING" && e.leaseUntil! <= now))
      .sort((a, b) => a.runAt - b.runAt)[0];
    if (!due) return null;
    Object.assign(due, { status: "RUNNING", workerId, leaseUntil: now + leaseMs, attempts: due.attempts + 1 });
    return { ...due };
  }
  finish(claim: Execution, change: Partial<Execution>) {
    const row = this.rows.find((e) => e.id === claim.id);
    // The attempt number works as a fencing token: it goes up each time the execution is claimed.
    if (!row || row.status !== "RUNNING" || row.attempts !== claim.attempts) return false;
    Object.assign(row, change, { workerId: undefined, leaseUntil: undefined });
    return true;
  }
  forTask(taskId: string) {
    return this.rows.filter((e) => e.taskId === taskId);
  }
}

type Options = { store?: ExecutionStore; now?: () => number; leaseMs?: number; baseDelayMs?: number; random?: () => number };

export class Scheduler {
  private tasks = new Map<string, Task>();
  private handlers = new Map<string, Handler>();
  private store: ExecutionStore;
  private o: Required<Omit<Options, "store">>;

  constructor({ store = new MemoryStore(), ...rest }: Options = {}) {
    this.store = store;
    this.o = { now: Date.now, leaseMs: 30_000, baseDelayMs: 1000, random: Math.random, ...rest };
  }

  register(name: string, handler: Handler) {
    this.handlers.set(name, handler);
  }

  /** One-off when `everyMs` is missing, otherwise recurring. (A cron parser would replace `everyMs` with "next time after t".) */
  schedule(handler: string, payload: unknown, opts: { runAt?: number; everyMs?: number; maxAttempts?: number } = {}): string {
    if (!this.handlers.has(handler)) throw new Error(`unknown handler ${handler}`);
    if (opts.everyMs !== undefined && opts.everyMs <= 0) throw new Error("everyMs must be positive");
    const task: Task = { id: `task-${this.tasks.size + 1}`, handler, payload, everyMs: opts.everyMs, maxAttempts: opts.maxAttempts ?? 3, cancelled: false };
    this.tasks.set(task.id, task);
    this.addExecution(task, opts.runAt ?? this.o.now());
    return task.id;
  }

  /** Stops future executions. One that's already running is allowed to finish. */
  cancel(taskId: string) {
    const task = this.tasks.get(taskId);
    if (!task) throw new Error("unknown task");
    task.cancelled = true;
  }

  history(taskId: string): Execution[] {
    return this.store.forTask(taskId);
  }

  /** One worker step. Returns false when nothing was due. Real workers call this in a loop with a short sleep. */
  async runOnce(workerId: string): Promise<boolean> {
    const claim = this.store.claim(workerId, this.o.now(), this.o.leaseMs);
    if (!claim) return false;
    const task = this.tasks.get(claim.taskId)!;

    if (task.cancelled) {
      this.store.finish(claim, { status: "CANCELLED" });
      return true;
    }
    // A lease that keeps expiring (a task that crashes its worker) must not run forever.
    if (claim.attempts > task.maxAttempts) {
      this.end(task, claim, { status: "DEAD", error: "lease expired too many times" });
      return true;
    }
    try {
      await this.handlers.get(task.handler)!(task.payload, { executionId: claim.id, attempt: claim.attempts });
      this.end(task, claim, { status: "SUCCEEDED" });
    } catch (e) {
      const error = e instanceof Error ? e.message : String(e);
      if (claim.attempts >= task.maxAttempts) this.end(task, claim, { status: "DEAD", error });
      else {
        const delay = this.o.baseDelayMs * 2 ** (claim.attempts - 1) * (0.5 + this.o.random() / 2);
        this.store.finish(claim, { status: "SCHEDULED", runAt: this.o.now() + delay, error });
      }
    }
    return true;
  }

  /** Finish an execution for good. Only the worker that still owns it may queue the next recurrence. */
  private end(task: Task, claim: Execution, change: Partial<Execution>) {
    const owned = this.store.finish(claim, change);
    if (!owned || !task.everyMs || task.cancelled) return;
    // Fixed slots from the planned time, so runs don't drift. Slots missed during downtime are skipped, not replayed.
    const slot = Number(claim.id.split("@")[1]);
    const missed = Math.max(0, Math.floor((this.o.now() - slot) / task.everyMs));
    this.addExecution(task, slot + (missed + 1) * task.everyMs);
  }

  private addExecution(task: Task, runAt: number) {
    this.store.add({ id: `${task.id}@${runAt}`, taskId: task.id, runAt, status: "SCHEDULED", attempts: 0 });
  }
}
