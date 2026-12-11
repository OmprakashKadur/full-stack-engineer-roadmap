import { expect, test, vi } from "vitest";
import { bucket, evaluate, FlagClient, FlagService, type Flag } from "./solution";

const flag = (over: Partial<Flag> = {}): Flag => ({
  key: "new-checkout",
  enabled: true,
  variants: ["on", "off"],
  rules: [],
  rollout: [{ variant: "on", weight: 0 }, { variant: "off", weight: 100 }],
  fallback: "off",
  ...over,
});
const rollout = (percent: number) => flag({ rollout: [{ variant: "on", weight: percent }, { variant: "off", weight: 100 - percent }] });
const users = Array.from({ length: 10_000 }, (_, i) => ({ id: `user-${i}` }));

test("the first matching rule wins, and a missing attribute doesn't match", () => {
  const f = flag({
    rules: [
      { conditions: [{ attribute: "email", op: "eq", value: "blocked@x.com" }], serve: "off" },
      { conditions: [{ attribute: "country", op: "in", value: ["IN", "UK"] }, { attribute: "app", op: "semverGte", value: "2.10.0" }], serve: "on" },
    ],
  });
  expect(evaluate(f, { id: "1", country: "IN", app: "2.10.1" })).toBe("on");
  expect(evaluate(f, { id: "1", country: "IN", app: "2.9.9" })).toBe("off");
  expect(evaluate(f, { id: "1", country: "IN" })).toBe("off");
  expect(evaluate(f, { id: "1", email: "blocked@x.com", country: "IN", app: "3.0.0" })).toBe("off");
});

test("a rollout reaches about the right share of users", () => {
  const on = users.filter((u) => evaluate(rollout(20), u) === "on").length;
  expect(on).toBeGreaterThan(1800);
  expect(on).toBeLessThan(2200);
});

test("raising the percentage never removes anyone", () => {
  for (const u of users) if (evaluate(rollout(10), u) === "on") expect(evaluate(rollout(50), u)).toBe("on");
});

test("different flags pick different users", () => {
  const both = users.filter((u) => bucket("a", u.id) < 1000 && bucket("b", u.id) < 1000).length;
  expect(both).toBeLessThan(200); // about 100 if independent, 1000 if the same users were picked
});

test("the kill switch beats everything", () => {
  expect(evaluate(flag({ ...rollout(100), enabled: false }), users[0])).toBe("off");
});

test("the service rejects bad flags and records who changed what", () => {
  const s = new FlagService();
  expect(() => s.put(flag({ rollout: [{ variant: "on", weight: 50 }] }), "asha")).toThrow("100");
  expect(() => s.put(flag({ fallback: "purple" }), "asha")).toThrow("unknown variant");
  s.put(rollout(10), "asha");
  s.put(rollout(50), "ben");
  expect(s.audit.map((a) => a.actor)).toEqual(["asha", "ben"]);
  expect(s.audit[1].before!.rollout[0].weight).toBe(10);
});

test("the SDK uses 304s, survives an outage, and has a cold-start default", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  const s = new FlagService();
  s.put(rollout(100), "asha");
  let down = true;
  const statuses: number[] = [];
  const sdk = new FlagClient(async (etag) => {
    if (down) throw new Error("service down");
    const res = s.ruleset(etag);
    statuses.push(res.status);
    return res;
  });
  await sdk.refresh();
  expect(sdk.variant("new-checkout", users[0], "off")).toBe("off"); // cold start, service down

  down = false;
  await sdk.refresh();
  await sdk.refresh();
  expect(statuses).toEqual([200, 304]);

  down = true;
  await sdk.refresh();
  expect(sdk.isEnabled("new-checkout", users[0])).toBe(true); // still serving the cached rules
  warn.mockRestore();
});
