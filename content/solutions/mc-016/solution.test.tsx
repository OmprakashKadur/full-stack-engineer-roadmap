// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { SearchPage, type Page, type Search } from "./solution";

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});

const page = (ids: string[], nextCursor: string | null = null): Page => ({ items: ids.map((id) => ({ id, title: id })), nextCursor });
const titles = () => screen.queryAllByRole("listitem").map((li) => li.textContent);
const type = (value: string) => fireEvent.change(screen.getByRole("searchbox"), { target: { value } });

test("searches once after typing stops, and updates the URL", async () => {
  const search = vi.fn<Search>(async () => page(["react"]));
  render(<SearchPage search={search} debounceMs={20} />);
  for (const v of ["r", "re", "rea"]) type(v);
  await screen.findByText("react");
  expect(search.mock.calls.map(([r]) => r.q)).toEqual(["rea"]);
  expect(window.location.search).toBe("?q=rea");
});

test("starts from the query in the URL", async () => {
  window.history.replaceState(null, "", "/?q=vue");
  const search = vi.fn<Search>(async () => page(["vue"]));
  render(<SearchPage search={search} debounceMs={5} />);
  await screen.findByText("vue");
  expect(search.mock.calls[0][0].q).toBe("vue");
});

test("a slow answer to an old query is ignored", async () => {
  const waiting: Record<string, (p: Page) => void> = {};
  render(<SearchPage search={({ q }) => new Promise((r) => (waiting[q] = r))} debounceMs={5} />);
  type("rea");
  await waitFor(() => expect(waiting.rea).toBeDefined());
  type("react");
  await waitFor(() => expect(waiting.react).toBeDefined());
  waiting.react(page(["react result"]));
  await screen.findByText("react result");
  waiting.rea(page(["rea result"]));
  await new Promise((r) => setTimeout(r, 20));
  expect(titles()).toEqual(["react result"]);
});

test("load more appends without duplicates, then hides the button", async () => {
  const search: Search = async ({ cursor }) => (cursor ? page(["b", "c"]) : page(["a", "b"], "c1"));
  render(<SearchPage search={search} debounceMs={5} />);
  type("x");
  await userEvent.click(await screen.findByRole("button", { name: "Load more" }));
  await waitFor(() => expect(titles()).toEqual(["a", "b", "c"]));
  expect(screen.queryByRole("button", { name: "Load more" })).toBeNull();
});

test("a failed load-more keeps the results and retries the same page", async () => {
  let fail = true;
  const search: Search = async ({ cursor }) => {
    if (!cursor) return page(["a"], "c1");
    if (fail) throw new Error("500");
    return page(["b"]);
  };
  render(<SearchPage search={search} debounceMs={5} />);
  type("x");
  await userEvent.click(await screen.findByRole("button", { name: "Load more" }));
  const retry = await screen.findByRole("button", { name: "Try again" });
  expect(titles()).toEqual(["a"]);
  fail = false;
  await userEvent.click(retry);
  await waitFor(() => expect(titles()).toEqual(["a", "b"]));
});
