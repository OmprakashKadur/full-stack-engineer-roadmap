// In-memory message broker. A topic is a set of append-only logs (partitions); each consumer group remembers its place in them.

export type Message = { key: string; value: unknown; partition: number; offset: number };
export type Handler = (msg: Message) => Promise<void>;
type Options = { maxAttempts?: number; retryDelayMs?: number };

/** FNV-1a: the same key always lands on the same partition, which is what keeps per-key order. */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return h >>> 0;
}

class Topic {
  readonly partitions: Message[][];
  readonly groups = new Map<string, Group>();
  constructor(partitions: number) {
    this.partitions = Array.from({ length: partitions }, () => []);
  }
  append(key: string, value: unknown): Message {
    const partition = hash(key) % this.partitions.length;
    const log = this.partitions[partition];
    const msg = { key, value, partition, offset: log.length };
    log.push(msg);
    for (const g of this.groups.values()) void g.drain(partition);
    return msg;
  }
}

class Group {
  /** Next offset to read, per partition. */
  readonly committed: number[];
  private members: { handler: Handler }[] = [];
  private busy: boolean[];
  private topic: Topic;
  private o: Required<Options>;
  private deadLetter: (msg: Message, error: unknown) => void;

  constructor(topic: Topic, o: Required<Options>, deadLetter: (msg: Message, error: unknown) => void) {
    this.topic = topic;
    this.o = o;
    this.deadLetter = deadLetter;
    this.committed = topic.partitions.map(() => 0);
    this.busy = topic.partitions.map(() => false);
  }

  join(handler: Handler): () => void {
    const member = { handler };
    this.members.push(member);
    this.topic.partitions.forEach((_, p) => void this.drain(p));
    return () => {
      this.members = this.members.filter((m) => m !== member);
    };
  }

  /** Round-robin assignment. Looked up before each message, so joining or leaving rebalances at once. */
  private ownerOf(partition: number) {
    return this.members.length ? this.members[partition % this.members.length] : undefined;
  }

  /** Process one partition in order. `busy` allows one message in flight per partition, which is also the backpressure. */
  async drain(p: number) {
    if (this.busy[p]) return;
    this.busy[p] = true;
    const log = this.topic.partitions[p];
    let owner;
    while ((owner = this.ownerOf(p)) && this.committed[p] < log.length) {
      const msg = log[this.committed[p]];
      await this.process(msg, owner.handler);
      this.committed[p]++; // commit AFTER processing: a crash here repeats the message (at-least-once)
    }
    this.busy[p] = false;
  }

  /** Retry in place. This blocks the partition but keeps order; a retry topic would do the opposite. */
  private async process(msg: Message, handler: Handler) {
    for (let attempt = 1; ; attempt++) {
      try {
        return await handler(msg);
      } catch (e) {
        if (attempt >= this.o.maxAttempts) return this.deadLetter(msg, e);
        await new Promise((r) => setTimeout(r, this.o.retryDelayMs * 2 ** (attempt - 1)));
      }
    }
  }
}

export class Broker {
  private topics = new Map<string, Topic>();
  private o: Required<Options>;

  constructor(options: Options = {}) {
    this.o = { maxAttempts: 3, retryDelayMs: 100, ...options };
  }

  createTopic(name: string, partitions = 1) {
    if (this.topics.has(name)) throw new Error(`topic ${name} already exists`);
    if (partitions < 1) throw new Error("a topic needs at least one partition");
    this.topics.set(name, new Topic(partitions));
  }

  publish(topic: string, key: string, value: unknown): Message {
    return this.topic(topic).append(key, value);
  }

  /** Every group gets every message; within a group, one consumer gets each. Returns a function that leaves the group. */
  subscribe(topic: string, group: string, handler: Handler): () => void {
    const t = this.topic(topic);
    let g = t.groups.get(group);
    if (!g) {
      g = new Group(t, this.o, (msg, error) => {
        const dlq = `${topic}.dlq`;
        if (!this.topics.has(dlq)) this.createTopic(dlq);
        this.publish(dlq, msg.key, { group, value: msg.value, error: String(error) });
      });
      t.groups.set(group, g);
    }
    return g.join(handler);
  }

  /** How far behind a group is: the number to alert on. */
  lag(topic: string, group: string): number {
    const t = this.topic(topic);
    const g = t.groups.get(group);
    return t.partitions.reduce((sum, log, p) => sum + log.length - (g?.committed[p] ?? 0), 0);
  }

  private topic(name: string): Topic {
    const t = this.topics.get(name);
    if (!t) throw new Error(`unknown topic ${name}`);
    return t;
  }
}
