import { beforeEach, expect, test } from "vitest";
import { OrderService } from "./solution";

const HOME = { lat: 12.97, lng: 77.59 };
let now: number;
let s: OrderService;

beforeEach(() => {
  now = 0;
  s = new OrderService(
    [
      { id: "far", location: { lat: 12.99, lng: 77.59 }, radiusKm: 5 },
      { id: "near", location: { lat: 12.971, lng: 77.59 }, radiusKm: 5 },
    ],
    { now: () => now, holdMs: 1000 },
  );
  s.inventory.add("near", "milk", 1);
  s.inventory.add("far", "milk", 10);
  s.setCartQty("asha", "milk", 1);
  s.setCartQty("ben", "milk", 1);
});

test("uses the nearest store that has everything", () => {
  expect(s.checkout("asha", HOME, "k1").storeId).toBe("near");
  expect(s.checkout("ben", HOME, "k1").storeId).toBe("far"); // the last unit nearby is now reserved
  expect(() => s.checkout("asha", { lat: 40, lng: 0 }, "k2")).toThrow("no nearby store");
});

test("a double tap on checkout reserves once", () => {
  expect(s.checkout("asha", HOME, "k1")).toBe(s.checkout("asha", HOME, "k1"));
  expect(s.inventory.available("near", "milk")).toBe(0);
});

test("an unpaid reservation expires and the stock comes back", () => {
  const order = s.checkout("asha", HOME, "k1");
  now = 1000;
  s.expireReservations();
  expect(order.status).toBe("CANCELLED");
  expect(s.inventory.available("near", "milk")).toBe(1);
  expect(() => s.paymentSucceeded(order.id)).toThrow("cannot go from CANCELLED");
});

test("a failed payment releases the stock", () => {
  s.paymentFailed(s.checkout("asha", HOME, "k1").id);
  expect(s.inventory.available("near", "milk")).toBe(1);
});

test("the order lifecycle only moves forward", () => {
  const { id } = s.checkout("asha", HOME, "k1");
  expect(() => s.advance(id, "PACKED")).toThrow("cannot go from PENDING_PAYMENT");
  s.paymentSucceeded(id);
  s.paymentSucceeded(id); // duplicate webhook
  s.advance(id, "PACKED");
  s.advance(id, "OUT_FOR_DELIVERY");
  expect(() => s.cancel(id)).toThrow("cannot go from OUT_FOR_DELIVERY to CANCELLED");
  expect(s.advance(id, "DELIVERED").status).toBe("DELIVERED");
});

test("cancelling a paid order restocks it once", () => {
  const { id } = s.checkout("asha", HOME, "k1");
  s.paymentSucceeded(id);
  s.cancel(id);
  s.cancel(id);
  expect(s.inventory.available("near", "milk")).toBe(1);
});
