// Wallet app: transfers plus cashback offers. Every amount is an integer number of paise, never a float.

export type TxType = "TOPUP" | "TRANSFER" | "CASHBACK";
export type Transaction = { id: number; type: TxType; amount: number; from: string | null; to: string; at: number; note?: string };

export class WalletError extends Error {}

// ---- Offers. Each is a strategy: adding one means adding an object, not editing the engine. ----

export type OfferContext = { sender: string; amount: number; previousTransfers: number };
export interface Offer {
  name: string;
  isEligible(ctx: OfferContext): boolean;
  cashback(ctx: OfferContext): number;
}

export const firstTransferPercent = (percent: number, cap: number): Offer => ({
  name: `${percent}% off your first transfer`,
  isEligible: (c) => c.previousTransfers === 0,
  cashback: (c) => Math.min(cap, Math.floor((c.amount * percent) / 100)),
});

export const flatAbove = (threshold: number, reward: number): Offer => ({
  name: "Flat reward on large transfers",
  isEligible: (c) => c.amount > threshold,
  cashback: () => reward,
});

/** The single best eligible offer, or null. */
export function bestOffer(offers: Offer[], ctx: OfferContext): { offer: Offer; amount: number } | null {
  let best: { offer: Offer; amount: number } | null = null;
  for (const offer of offers) {
    if (!offer.isEligible(ctx)) continue;
    const amount = offer.cashback(ctx);
    if (amount > 0 && (!best || amount > best.amount)) best = { offer, amount };
  }
  return best;
}

// ---- Wallets ----

export class WalletService {
  private balances = new Map<string, number>();
  private ledger: Transaction[] = [];
  private seen = new Map<string, { request: string; tx: Transaction }>();
  private offers: Offer[];
  private now: () => number;

  constructor(offers: Offer[] = [], now: () => number = Date.now) {
    this.offers = offers;
    this.now = now;
  }

  register(user: string) {
    if (this.balances.has(user)) throw new WalletError(`${user} already exists`);
    this.balances.set(user, 0);
  }

  balance(user: string): number {
    const b = this.balances.get(user);
    if (b === undefined) throw new WalletError(`unknown user ${user}`);
    return b;
  }

  topUp(user: string, amount: number): Transaction {
    this.checkAmount(amount);
    this.balance(user);
    return this.post("TOPUP", null, user, amount);
  }

  /**
   * Validate everything first, then change state, so a failure leaves nothing half-done.
   * With a database this whole method is one transaction that locks both wallet rows in id order.
   */
  transfer(from: string, to: string, amount: number, idempotencyKey: string): Transaction {
    const request = JSON.stringify([from, to, amount]);
    const earlier = this.seen.get(idempotencyKey);
    if (earlier) {
      if (earlier.request !== request) throw new WalletError("idempotency key reused for a different transfer");
      return earlier.tx; // a retry: return the first result, don't send the money again
    }

    this.checkAmount(amount);
    if (from === to) throw new WalletError("cannot send money to yourself");
    this.balance(to);
    if (this.balance(from) < amount) throw new WalletError("insufficient balance");

    const previousTransfers = this.ledger.filter((t) => t.type === "TRANSFER" && t.from === from).length;
    const tx = this.post("TRANSFER", from, to, amount);
    const reward = bestOffer(this.offers, { sender: from, amount, previousTransfers });
    if (reward) this.post("CASHBACK", null, from, reward.amount, reward.offer.name);

    this.seen.set(idempotencyKey, { request, tx });
    return tx;
  }

  history(user: string): Transaction[] {
    this.balance(user);
    return this.ledger.filter((t) => t.from === user || t.to === user);
  }

  private checkAmount(amount: number) {
    if (!Number.isSafeInteger(amount) || amount <= 0) throw new WalletError("amount must be a positive whole number of paise");
  }

  private post(type: TxType, from: string | null, to: string, amount: number, note?: string): Transaction {
    if (from !== null) this.balances.set(from, this.balance(from) - amount);
    this.balances.set(to, this.balance(to) + amount);
    const tx: Transaction = { id: this.ledger.length + 1, type, amount, from, to, at: this.now(), ...(note ? { note } : {}) };
    this.ledger.push(tx);
    return tx;
  }
}
