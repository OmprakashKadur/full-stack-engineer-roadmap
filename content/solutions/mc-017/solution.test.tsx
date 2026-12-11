// @vitest-environment jsdom
import { cleanup, createEvent, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { dropIndex, Kanban, rankAt, type BoardApi, type Card } from "./solution";

afterEach(cleanup);

const card = (id: string, columnId: string, rank: number): Card => ({ id, title: id, columnId, rank });

async function setup(over: Partial<BoardApi> = {}) {
  const api: BoardApi = {
    load: async () => ({
      columns: [{ id: "todo", title: "To do" }, { id: "done", title: "Done" }],
      cards: [card("A", "todo", 1), card("B", "todo", 2), card("C", "todo", 3), card("D", "done", 1)],
    }),
    save: vi.fn(async () => {}),
    remove: vi.fn(async () => {}),
    ...over,
  };
  render(<Kanban api={api} />);
  await screen.findByText("A");
  return { api, user: userEvent.setup() };
}
const column = (name: string) => screen.getByRole("region", { name });
const titles = (name: string) => within(column(name)).queryAllByRole("article").map((a) => a.querySelector("p")!.textContent);

test("a rank lands between its neighbours", () => {
  const list = [card("A", "x", 1), card("B", "x", 2)];
  expect([rankAt([], 0), rankAt(list, 0), rankAt(list, 1), rankAt(list, 2)]).toEqual([1, 0, 1.5, 3]);
});

test("the drop position depends on card midpoints", () => {
  expect([dropIndex([50, 150], 10), dropIndex([50, 150], 100), dropIndex([50, 150], 999)]).toEqual([0, 1, 2]);
});

test("moves with the keyboard controls, saving only the moved card", async () => {
  const { api, user } = await setup();
  await user.click(screen.getByRole("button", { name: "Move C up" }));
  expect(titles("To do")).toEqual(["A", "C", "B"]);
  await user.selectOptions(screen.getByLabelText("Column for A"), "Done");
  expect(titles("Done")).toEqual(["D", "A"]);
  expect(vi.mocked(api.save).mock.calls.map(([c]) => c.id)).toEqual(["C", "A"]);
  expect(screen.getByText('Moved "A" to Done')).toBeTruthy();
});

test("moves by drag and drop", async () => {
  await setup();
  const dataTransfer = { getData: () => "B", setData: () => {} };
  const drop = createEvent.drop(column("Done"), { dataTransfer });
  fireEvent(column("Done"), drop);
  expect(titles("To do")).toEqual(["A", "C"]);
  expect(titles("Done")).toContain("B");
});

test("undoes a move that fails to save, keeping the ones that worked", async () => {
  const save = vi.fn(async (c: Card) => {
    if (c.id === "B") throw new Error("500");
  });
  const { user } = await setup({ save });
  await user.selectOptions(screen.getByLabelText("Column for B"), "Done");
  await user.selectOptions(screen.getByLabelText("Column for A"), "Done");
  await waitFor(() => expect(titles("To do")).toEqual(["B", "C"]));
  expect(titles("Done")).toEqual(["D", "A"]);
});

test("adds, edits and deletes cards", async () => {
  const { api, user } = await setup();
  await user.type(screen.getByLabelText("New card in Done"), "E{Enter}");
  expect(titles("Done")).toEqual(["D", "E"]);
  await user.click(screen.getByRole("button", { name: "Edit E" }));
  await user.type(screen.getByLabelText("Title of E"), "2{Enter}");
  expect(titles("Done")).toEqual(["D", "E2"]);
  await user.click(screen.getByRole("button", { name: "Delete D" }));
  expect(titles("Done")).toEqual(["E2"]);
  expect(api.remove).toHaveBeenCalledWith("D");
});
