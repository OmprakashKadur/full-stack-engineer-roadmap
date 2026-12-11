// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test } from "vitest";
import { UserTable, type User } from "./solution";

afterEach(cleanup);

const users: User[] = Array.from({ length: 23 }, (_, i) => ({
  id: i,
  name: `User ${String(i).padStart(2, "0")}`,
  email: `u${i}@x.com`,
  age: 50 - i,
}));
const names = () => screen.getAllByRole("row").slice(1).map((r) => within(r).getAllByRole("cell")[0].textContent);

async function setup(fetchUsers = async () => users) {
  render(<UserTable fetchUsers={fetchUsers} />);
  await screen.findByRole("table");
  return userEvent.setup();
}

test("pages through the rows", async () => {
  const user = await setup();
  expect(names()).toHaveLength(10);
  expect(screen.getByText("Page 1 of 3")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Next" }));
  await user.click(screen.getByRole("button", { name: "Next" }));
  expect(names()).toEqual(["User 20", "User 21", "User 22"]);
  expect(screen.getByRole("button", { name: "Next" })).toHaveProperty("disabled", true);
});

test("sorts numbers as numbers, and flips direction", async () => {
  const user = await setup();
  await user.click(screen.getByRole("button", { name: /Age/ }));
  expect(names()[0]).toBe("User 22");
  expect(screen.getByRole("columnheader", { name: /Age/ }).getAttribute("aria-sort")).toBe("ascending");
  await user.click(screen.getByRole("button", { name: /Age/ }));
  expect(names()[0]).toBe("User 00");
});

test("searching goes back to page 1, and shows when nothing matches", async () => {
  const user = await setup();
  await user.click(screen.getByRole("button", { name: "Next" }));
  await user.type(screen.getByLabelText("Search users"), "u7@");
  expect(names()).toEqual(["User 07"]);
  await user.type(screen.getByLabelText("Search users"), "zzz");
  expect(screen.getByText(/No users match/)).toBeTruthy();
});

test("shows an error and can try again", async () => {
  let fail = true;
  const fetchUsers = async () => {
    if (fail) throw new Error("500");
    return users;
  };
  render(<UserTable fetchUsers={fetchUsers} />);
  const retry = await screen.findByRole("button", { name: "Try again" });
  fail = false;
  await userEvent.click(retry);
  expect(await screen.findByRole("table")).toBeTruthy();
});
