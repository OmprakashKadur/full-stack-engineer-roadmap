// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { Autocomplete, type Option } from "./solution";

beforeEach(() => {
  Element.prototype.scrollIntoView = () => {}; // jsdom has no layout
});
afterEach(cleanup);

const options = (...labels: string[]): Option[] => labels.map((label) => ({ id: label, label }));

function setup(search: (q: string, s: AbortSignal) => Promise<Option[]>) {
  const onSelect = vi.fn();
  render(<Autocomplete label="City" search={search} onSelect={onSelect} debounceMs={10} />);
  return { onSelect, user: userEvent.setup(), input: screen.getByRole("combobox") };
}
const labels = () => screen.queryAllByRole("option").map((o) => o.textContent);

test("waits for typing to stop, then searches once and highlights the match", async () => {
  const search = vi.fn(async () => options("Delhi", "New Delhi"));
  const { input } = setup(search);
  for (const value of ["d", "de", "del"]) fireEvent.change(input, { target: { value } });
  await screen.findAllByRole("option");
  expect(search.mock.calls.map((c) => (c as unknown[])[0])).toEqual(["del"]);
  expect(screen.getAllByText("Del", { selector: "mark" })).toHaveLength(2);
});

test("a slow old answer never replaces a newer one", async () => {
  const waiting: Record<string, (o: Option[]) => void> = {};
  const { user, input } = setup((q) => new Promise((resolve) => (waiting[q] = resolve)));
  await user.type(input, "a");
  await vi.waitFor(() => expect(waiting.a).toBeDefined());
  await user.type(input, "b");
  await vi.waitFor(() => expect(waiting.ab).toBeDefined());
  waiting.ab(options("abacus"));
  await screen.findByRole("option");
  waiting.a(options("apple"));
  await new Promise((r) => setTimeout(r, 20));
  expect(labels()).toEqual(["abacus"]);
});

test("works with the keyboard, wrapping at the ends", async () => {
  const { user, input, onSelect } = setup(async () => options("Pune", "Patna"));
  await user.type(input, "p");
  await screen.findAllByRole("option");
  await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
  expect(screen.getByRole("option", { selected: true }).textContent).toBe("Pune");
  await user.keyboard("{ArrowUp}{Enter}");
  expect(onSelect).toHaveBeenCalledWith({ id: "Patna", label: "Patna" });
  expect(input).toHaveProperty("value", "Patna");
  expect(input.getAttribute("aria-expanded")).toBe("false");
});

test("clicking an option selects it; clicking away closes the list", async () => {
  const { user, input, onSelect } = setup(async () => options("Pune"));
  await user.type(input, "p");
  await user.click(await screen.findByRole("option"));
  expect(onSelect).toHaveBeenCalledOnce();
  await user.type(input, "{Backspace}");
  await screen.findByRole("option");
  await user.click(document.body);
  expect(labels()).toEqual([]);
});

test("shows errors with a retry, and empty results", async () => {
  let fail = true;
  const { user, input } = setup(async () => {
    if (fail) throw new Error("500");
    return [];
  });
  await user.type(input, "x");
  const retry = await screen.findByRole("button", { name: "Try again" });
  fail = false;
  await user.click(retry);
  expect(await screen.findByText("No matches")).toBeTruthy();
});
