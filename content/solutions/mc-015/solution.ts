// Expense sharing. Expenses are immutable records; balances are always calculated from them. Amounts are whole paise.

export type Split =
  | { type: "equal"; among: string[] }
  | { type: "exact"; amounts: Record<string, number> }
  | { type: "percent"; percents: Record<string, number> };

export type Expense = { kind: "expense"; paidBy: string; amount: number; note: string; shares: Map<string, number> };
export type Settlement = { kind: "settlement"; from: string; to: string; amount: number };
export type Payment = { from: string; to: string; amount: number };

const sum = (xs: Iterable<number>) => [...xs].reduce((a, b) => a + b, 0);

/** Round every share down, then hand out the leftover paise one by one, so shares always add up to the total. */
function distribute(total: number, weights: [user: string, weight: number][]): Map<string, number> {
  const all = sum(weights.map(([, w]) => w));
  const shares = new Map(weights.map(([u, w]) => [u, Math.floor((total * w) / all)]));
  let left = total - sum(shares.values());
  for (const [u] of weights) {
    if (left === 0) break;
    shares.set(u, shares.get(u)! + 1);
    left--;
  }
  return shares;
}

export function computeShares(amount: number, split: Split): Map<string, number> {
  switch (split.type) {
    case "equal": {
      if (!split.among.length || new Set(split.among).size !== split.among.length) throw new Error("list each person once");
      return distribute(amount, split.among.map((u) => [u, 1]));
    }
    case "exact": {
      const entries = Object.entries(split.amounts);
      if (entries.some(([, a]) => !Number.isInteger(a) || a < 0)) throw new Error("shares must be whole paise");
      if (sum(entries.map(([, a]) => a)) !== amount) throw new Error("shares must add up to the total");
      return new Map(entries);
    }
    case "percent": {
      const entries = Object.entries(split.percents);
      if (entries.some(([, p]) => p < 0)) throw new Error("percentages cannot be negative");
      if (Math.abs(sum(entries.map(([, p]) => p)) - 100) > 1e-9) throw new Error("percentages must add up to 100");
      return distribute(amount, entries);
    }
  }
}

/**
 * Who pays whom, in at most n - 1 payments: the largest debtor pays the largest creditor until everyone is at zero.
 * (The true minimum number of payments is NP-hard; this greedy answer is what interviewers expect.)
 */
export function simplify(net: Map<string, number>): Payment[] {
  const left = new Map([...net].filter(([, n]) => n !== 0));
  const out: Payment[] = [];
  while (left.size) {
    const people = [...left].sort((a, b) => a[1] - b[1]);
    const [from, debt] = people[0];
    const [to, credit] = people[people.length - 1];
    const amount = Math.min(-debt, credit);
    out.push({ from, to, amount });
    for (const [user, delta] of [[from, amount], [to, -amount]] as const) {
      const n = left.get(user)! + delta;
      if (n === 0) left.delete(user);
      else left.set(user, n);
    }
  }
  return out;
}

export class Group {
  private members: Set<string>;
  private records: (Expense | Settlement)[] = [];

  constructor(members: string[]) {
    this.members = new Set(members);
  }

  addExpense(paidBy: string, amount: number, split: Split, note = ""): Expense {
    this.check(amount, [paidBy]);
    const shares = computeShares(amount, split);
    this.check(amount, [...shares.keys()]);
    const e: Expense = { kind: "expense", paidBy, amount, note, shares };
    this.records.push(e);
    return e;
  }

  settle(from: string, to: string, amount: number) {
    this.check(amount, [from, to]);
    if (from === to) throw new Error("cannot settle with yourself");
    this.records.push({ kind: "settlement", from, to, amount });
  }

  /** Positive: the group owes them. Negative: they owe the group. Always adds up to zero. */
  balances(): Map<string, number> {
    const net = new Map([...this.members].map((m) => [m, 0]));
    const add = (u: string, n: number) => net.set(u, net.get(u)! + n);
    for (const r of this.records) {
      if (r.kind === "expense") {
        add(r.paidBy, r.amount);
        for (const [u, share] of r.shares) add(u, -share);
      } else {
        add(r.from, r.amount);
        add(r.to, -r.amount);
      }
    }
    return net;
  }

  settleUp(): Payment[] {
    return simplify(this.balances());
  }

  private check(amount: number, users: string[]) {
    if (!Number.isSafeInteger(amount) || amount <= 0) throw new Error("amount must be a positive whole number of paise");
    for (const u of users) if (!this.members.has(u)) throw new Error(`${u} is not in this group`);
  }
}
