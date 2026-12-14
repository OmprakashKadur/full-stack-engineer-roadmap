// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, expect, test } from "vitest";
import { Breadcrumb } from "./Breadcrumb";

afterEach(cleanup);

test("links every step but the current page", () => {
  render(createElement(Breadcrumb, { items: [{ label: "Skill map", href: "/map" }, { label: "Scope" }] }));
  expect(screen.getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(["/map"]);
  expect(screen.getByText("Scope").getAttribute("aria-current")).toBe("page");
});
