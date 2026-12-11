// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { emptyTree, FileExplorer, nameError, reducer, visibleRows, type Tree } from "./solution";

let tree: Tree;
beforeEach(() => {
  const add = (id: string, parentId: string, kind: "file" | "folder", name: string) =>
    (tree = reducer(tree, { type: "create", id, parentId, kind, name }));
  tree = emptyTree;
  add("z", "root", "file", "a-file.txt");
  add("src", "root", "folder", "src");
  add("lib", "src", "folder", "lib");
  add("util", "lib", "file", "util.ts");
});
afterEach(cleanup);

const items = () => screen.queryAllByRole("treeitem").map((i) => i.textContent!.replace(/^\S+ /, ""));

test("folders come first and only open folders show their children", () => {
  const names = (open: string[]) => visibleRows(tree, new Set(open)).map((r) => `${r.depth}:${r.node.name}`);
  expect(names([])).toEqual(["0:src", "0:a-file.txt"]);
  expect(names(["src", "lib"])).toEqual(["0:src", "1:lib", "2:util.ts", "0:a-file.txt"]);
});

test("deleting a folder removes everything inside it", () => {
  expect(Object.keys(reducer(tree, { type: "delete", id: "src" })).sort()).toEqual(["root", "z"]);
});

test("names must be present and unique within a folder", () => {
  expect(nameError(tree, "root", " ")).toBe("Enter a name");
  expect(nameError(tree, "root", "SRC")).toContain("already exists");
  expect(nameError(tree, "lib", "src")).toBeNull();
  expect(nameError(tree, "root", "src", "src")).toBeNull(); // renaming to its own name is fine
});

test("creates inside the selected folder and rejects duplicates", async () => {
  const user = userEvent.setup();
  render(<FileExplorer initial={tree} />);
  await user.click(screen.getByText("src"));
  await user.click(screen.getByRole("button", { name: "New folder" }));
  await user.type(screen.getByLabelText("New folder name"), "lib{Enter}");
  expect(screen.getByRole("alert").textContent).toContain("already exists");
  await user.type(screen.getByLabelText("New folder name"), "2{Enter}");
  expect(items()).toEqual(["src", "lib", "lib2", "a-file.txt"]);
});

test("the keyboard can move, open, close, rename and delete", async () => {
  const user = userEvent.setup();
  const confirm = vi.spyOn(window, "confirm").mockReturnValue(true);
  render(<FileExplorer initial={tree} />);
  screen.getByRole("tree").focus();
  await user.keyboard("{ArrowDown}{ArrowRight}{ArrowDown}");
  expect(screen.getByRole("treeitem", { selected: true }).textContent).toContain("lib");
  await user.keyboard("{F2}");
  await user.clear(screen.getByLabelText("Rename to"));
  await user.type(screen.getByLabelText("Rename to"), "core{Enter}");
  expect(items()).toEqual(["src", "core", "a-file.txt"]);
  screen.getByRole("tree").focus();
  await user.keyboard("{Delete}");
  expect(confirm).toHaveBeenCalledWith('Delete "core" and the 1 item(s) inside?');
  expect(items()).toEqual(["src", "a-file.txt"]);
  await user.keyboard("{ArrowLeft}");
  expect(screen.getByRole("treeitem", { name: /src/ }).getAttribute("aria-expanded")).toBe("false");
});
