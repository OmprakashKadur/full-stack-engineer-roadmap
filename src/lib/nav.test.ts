import { expect, test } from "vitest";
import { NAV, activeSection } from "./nav";

test("five menu items", () => {
  expect(NAV.map((n) => [n.label, n.href])).toEqual([
    ["Map", "/map"],
    ["Practise", "/practise"],
    ["Build", "/projects"],
    ["Plan", "/plan"],
    ["Guides", "/guides/strategy"],
  ]);
});

test("each page lights up its section", () => {
  expect(activeSection("/questions/fde")).toBe("Practise");
  expect(activeSection("/tracks/fde")).toBe("Plan");
  expect(activeSection("/resources")).toBe("Guides");
  expect(activeSection("/")).toBeUndefined();
  for (const p of ["/practise", "/drill", "/mock", "/animations/event-loop", "/problems", "/solutions/x"]) {
    expect(activeSection(p)).toBe("Practise");
  }
  expect(activeSection("/map/javascript")).toBe("Map");
  expect(activeSection("/projects")).toBe("Build");
  expect(activeSection("/guides/lab-x")).toBe("Guides");
  expect(activeSection("/mapping")).toBeUndefined();
});
