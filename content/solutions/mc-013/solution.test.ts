import { beforeEach, expect, test } from "vitest";
import { firstTransferPercent, flatAbove, WalletService } from "./solution";

const rupees = (n: number) => n * 100;
let app: WalletService;

beforeEach(() => {
  app = new WalletService([firstTransferPercent(10, rupees(50)), flatAbove(rupees(500), rupees(20))]);
  for (const u of ["asha", "ben"]) app.register(u);
  app.topUp("asha", rupees(2000));
});

test("moves money and gives the best eligible offer", () => {
  app.transfer("asha", "ben", rupees(600), "k1"); // 10% capped at 50 beats the flat 20
  expect(app.balance("ben")).toBe(rupees(600));
  expect(app.balance("asha")).toBe(rupees(1450));

  app.transfer("asha", "ben", rupees(600), "k2"); // not the first transfer any more: flat 20
  expect(app.balance("asha")).toBe(rupees(870));

  app.transfer("asha", "ben", rupees(100), "k3"); // no offer applies
  expect(app.balance("asha")).toBe(rupees(770));
  expect(app.history("asha").map((t) => t.type)).toEqual(["TOPUP", "TRANSFER", "CASHBACK", "TRANSFER", "CASHBACK", "TRANSFER"]);
});

test("a retry with the same key sends the money once", () => {
  const first = app.transfer("asha", "ben", rupees(100), "k1");
  expect(app.transfer("asha", "ben", rupees(100), "k1")).toBe(first);
  expect(app.balance("ben")).toBe(rupees(100));
  expect(() => app.transfer("asha", "ben", rupees(999), "k1")).toThrow("reused");
});

test("a failed transfer changes nothing", () => {
  expect(() => app.transfer("asha", "ben", rupees(5000), "k1")).toThrow("insufficient");
  expect(() => app.transfer("asha", "asha", 100, "k2")).toThrow("yourself");
  expect(() => app.transfer("asha", "nobody", 100, "k3")).toThrow("unknown user");
  expect(() => app.transfer("asha", "ben", 10.5, "k4")).toThrow("whole number");
  expect(app.balance("asha")).toBe(rupees(2000));
  expect(app.history("ben")).toEqual([]);
});
