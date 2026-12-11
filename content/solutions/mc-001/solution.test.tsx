// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test } from "vitest";
import { TodoApp } from "./solution";

beforeEach(() => localStorage.clear());
afterEach(cleanup);

async function setup(...todos: string[]) {
  const user = userEvent.setup();
  render(<TodoApp />);
  for (const t of todos) await user.type(screen.getByLabelText("New todo"), `${t}{Enter}`);
  return user;
}
const texts = () => screen.queryAllByRole("checkbox").map((c) => c.closest("label")!.textContent);

test("adds todos, ignores blanks, and counts what's left", async () => {
  const user = await setup("milk", "eggs", "   ");
  expect(texts()).toEqual(["milk", "eggs"]);
  await user.click(screen.getByLabelText("milk"));
  expect(screen.getByText("1 item left")).toBeTruthy();
});

test("filters and clears completed", async () => {
  const user = await setup("milk", "eggs");
  await user.click(screen.getByLabelText("milk"));
  await user.click(screen.getByRole("button", { name: "active" }));
  expect(texts()).toEqual(["eggs"]);
  await user.click(screen.getByRole("button", { name: "all" }));
  await user.click(screen.getByRole("button", { name: "Clear completed" }));
  expect(texts()).toEqual(["eggs"]);
});

test("Enter saves an edit and Escape throws it away", async () => {
  const user = await setup("milk");
  await user.dblClick(screen.getByText("milk"));
  await user.clear(screen.getByLabelText("Edit milk"));
  await user.type(screen.getByLabelText("Edit milk"), "oat milk{Enter}");
  expect(texts()).toEqual(["oat milk"]);

  await user.click(screen.getByRole("button", { name: "Edit oat milk" }));
  await user.type(screen.getByLabelText("Edit oat milk"), " xxx{Escape}");
  expect(texts()).toEqual(["oat milk"]);
});

test("survives a reload, and corrupt storage", async () => {
  await setup("milk");
  cleanup();
  render(<TodoApp />);
  expect(texts()).toEqual(["milk"]);
  cleanup();
  localStorage.setItem("todos", "{not json");
  render(<TodoApp />);
  expect(texts()).toEqual([]);
});
