// Quick-commerce ordering core: nearest store, stock reservations that expire, and a strict order lifecycle.

export type Point = { lat: number; lng: number };
export type Line = { sku: string; qty: number };
export type Store = { id: string; location: Point; radiusKm: number };
type Stock = { available: number; reserved: number };

/** Every legal move. Anything not listed is rejected. */
const TRANSITIONS = {
  PENDING_PAYMENT: ["PLACED", "CANCELLED"],
  PLACED: ["PACKED", "CANCELLED"],
  PACKED: ["OUT_FOR_DELIVERY", "CANCELLED"],
  OUT_FOR_DELIVERY: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
} as const;
export type OrderStatus = keyof typeof TRANSITIONS;

export type Order = { id: number; userId: string; storeId: string; lines: Line[]; status: OrderStatus; reservedUntil: number };
export class OrderError extends Error {}

export function distanceKm(a: Point, b: Point): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 12_742 * Math.asin(Math.sqrt(h));
}

/** All stock movement goes through here, so the counts can't drift. */
export class Inventory {
  private stock = new Map<string, Stock>();
  private at(storeId: string, sku: string): Stock {
    const key = `${storeId}/${sku}`;
    let s = this.stock.get(key);
    if (!s) this.stock.set(key, (s = { available: 0, reserved: 0 }));
    return s;
  }
  add(storeId: string, sku: string, qty: number) {
    this.at(storeId, sku).available += qty;
  }
  available(storeId: string, sku: string) {
    return this.at(storeId, sku).available;
  }
  hasAll(storeId: string, lines: Line[]) {
    return lines.every((l) => this.available(storeId, l.sku) >= l.qty);
  }
  /**
   * All lines or none. In SQL, one transaction with one statement per line, rolling back if any updates no row:
   *   UPDATE inventory SET available = available - $q, reserved = reserved + $q
   *   WHERE store_id = $s AND sku = $k AND available >= $q
   */
  reserve(storeId: string, lines: Line[]): boolean {
    if (!this.hasAll(storeId, lines)) return false;
    for (const l of lines) {
      const s = this.at(storeId, l.sku);
      s.available -= l.qty;
      s.reserved += l.qty;
    }
    return true;
  }
  release(storeId: string, lines: Line[]) {
    for (const l of lines) {
      const s = this.at(storeId, l.sku);
      s.reserved -= l.qty;
      s.available += l.qty;
    }
  }
  /** Payment went through: reserved units are now sold. */
  commit(storeId: string, lines: Line[]) {
    for (const l of lines) this.at(storeId, l.sku).reserved -= l.qty;
  }
}

/** How to pick a store. A function type, so the rule can change without touching checkout. */
export type StorePicker = (stores: Store[], user: Point, lines: Line[], inventory: Inventory) => Store | null;

export const nearestWithStock: StorePicker = (stores, user, lines, inventory) =>
  stores
    .map((store) => ({ store, km: distanceKm(store.location, user) }))
    .filter(({ store, km }) => km <= store.radiusKm && inventory.hasAll(store.id, lines))
    .sort((a, b) => a.km - b.km)[0]?.store ?? null;

export class OrderService {
  readonly inventory = new Inventory();
  private carts = new Map<string, Map<string, number>>();
  private orders = new Map<number, Order>();
  private checkouts = new Map<string, Order>();
  private stores: Store[];
  private pick: StorePicker;
  private now: () => number;
  private holdMs: number;

  constructor(stores: Store[], { pick = nearestWithStock, now = Date.now, holdMs = 10 * 60_000 } = {}) {
    this.stores = stores;
    this.pick = pick;
    this.now = now;
    this.holdMs = holdMs;
  }

  setCartQty(userId: string, sku: string, qty: number) {
    if (!Number.isInteger(qty) || qty < 0) throw new OrderError("quantity must be a whole number");
    const cart = this.carts.get(userId) ?? new Map<string, number>();
    if (qty === 0) cart.delete(sku);
    else cart.set(sku, qty);
    this.carts.set(userId, cart);
  }

  /** Reserves stock and waits for payment. The same key returns the same order, so a double tap is harmless. */
  checkout(userId: string, location: Point, key: string): Order {
    const existing = this.checkouts.get(`${userId}:${key}`);
    if (existing) return existing;
    this.expireReservations();

    const lines = [...(this.carts.get(userId) ?? [])].map(([sku, qty]) => ({ sku, qty }));
    if (!lines.length) throw new OrderError("cart is empty");
    const store = this.pick(this.stores, location, lines, this.inventory);
    if (!store) throw new OrderError("no nearby store has everything in your cart");
    if (!this.inventory.reserve(store.id, lines)) throw new OrderError("just went out of stock");

    const order: Order = { id: this.orders.size + 1, userId, storeId: store.id, lines, status: "PENDING_PAYMENT", reservedUntil: this.now() + this.holdMs };
    this.orders.set(order.id, order);
    this.checkouts.set(`${userId}:${key}`, order);
    return order;
  }

  paymentSucceeded(orderId: number): Order {
    this.expireReservations();
    const order = this.get(orderId);
    if (order.status === "PLACED") return order; // the payment provider sent the webhook twice
    // If the hold already expired this throws, and the caller must refund.
    this.move(order, "PLACED");
    this.inventory.commit(order.storeId, order.lines);
    this.carts.delete(order.userId);
    return order;
  }

  paymentFailed(orderId: number): Order {
    return this.cancel(orderId);
  }

  cancel(orderId: number): Order {
    const order = this.get(orderId);
    if (order.status === "CANCELLED") return order;
    const wasPaid = order.status !== "PENDING_PAYMENT";
    this.move(order, "CANCELLED");
    if (wasPaid) for (const l of order.lines) this.inventory.add(order.storeId, l.sku, l.qty);
    else this.inventory.release(order.storeId, order.lines);
    return order;
  }

  advance(orderId: number, to: "PACKED" | "OUT_FOR_DELIVERY" | "DELIVERED"): Order {
    const order = this.get(orderId);
    this.move(order, to);
    return order;
  }

  /** Also run this on a timer, so stock comes back even when nobody is checking out. */
  expireReservations() {
    for (const o of this.orders.values())
      if (o.status === "PENDING_PAYMENT" && o.reservedUntil <= this.now()) this.cancel(o.id);
  }

  private get(id: number): Order {
    const o = this.orders.get(id);
    if (!o) throw new OrderError("unknown order");
    return o;
  }

  private move(order: Order, to: OrderStatus) {
    if (!(TRANSITIONS[order.status] as readonly OrderStatus[]).includes(to)) throw new OrderError(`cannot go from ${order.status} to ${to}`);
    order.status = to;
  }
}
