import { beforeEach, expect, test } from "vitest";
import { FlightService } from "./solution";

const at = (time: string) => Date.parse(`2026-12-20T${time}:00Z`);
let s: FlightService;

beforeEach(() => {
  s = new FlightService();
  s.addFlight({ id: "D1", from: "BLR", to: "DEL", departs: at("06:00"), arrives: at("09:00"), fare: 9000, seats: 5 });
  s.addFlight({ id: "A1", from: "BLR", to: "BOM", departs: at("06:00"), arrives: at("08:00"), fare: 3000, seats: 5 });
  s.addFlight({ id: "A2", from: "BOM", to: "DEL", departs: at("10:00"), arrives: at("12:00"), fare: 3500, seats: 2 });
  s.addFlight({ id: "TIGHT", from: "BOM", to: "DEL", departs: at("08:30"), arrives: at("10:30"), fare: 1000, seats: 5 });
});

const ids = (r: ReturnType<FlightService["search"]>) => r.map((i) => i.legs.map((f) => f.id).join("+"));

test("finds direct and one-stop routes, sorted either way", () => {
  expect(ids(s.search("BLR", "DEL", "2026-12-20"))).toEqual(["A1+A2", "D1"]);
  expect(ids(s.search("BLR", "DEL", "2026-12-20", { sortBy: "duration" }))).toEqual(["D1", "A1+A2"]);
});

test("skips short layovers, full flights, other days and unknown routes", () => {
  expect(ids(s.search("BLR", "DEL", "2026-12-20")).join()).not.toContain("TIGHT");
  expect(ids(s.search("BLR", "DEL", "2026-12-20", { seats: 3 }))).toEqual(["D1"]);
  expect(s.search("BLR", "DEL", "2026-12-21")).toEqual([]);
  expect(s.search("BLR", "XXX", "2026-12-20")).toEqual([]);
});

test("booking is all-or-nothing across legs", () => {
  expect(() => s.book("asha", ["A1", "A2"], 3)).toThrow("not enough seats on A2");
  expect(s.seatsLeft("A1")).toBe(5);
  s.book("asha", ["A1", "A2"], 2);
  expect([s.seatsLeft("A1"), s.seatsLeft("A2")]).toEqual([3, 0]);
});

test("rejects legs that don't connect", () => {
  expect(() => s.book("asha", ["A1", "TIGHT"], 1)).toThrow("does not connect");
});

test("cancelling twice frees the seats once", () => {
  const b = s.book("asha", ["D1"], 2);
  s.cancel(b.id);
  s.cancel(b.id);
  expect(s.seatsLeft("D1")).toBe(5);
});
