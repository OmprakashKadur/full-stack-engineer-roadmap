// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, beforeAll, expect, test } from "vitest";
import { Modal } from "./Modal";
import { Tabs } from "./Tabs";

// jsdom doesn't implement showModal. Focus trapping and Escape are the browser's job, so test those in Playwright.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
    this.dispatchEvent(new Event("close"));
  };
});
afterEach(cleanup);

function ModalDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Open</button>
      <Modal open={open} onOpenChange={setOpen} title="Delete file?">
        <p>This cannot be undone.</p>
      </Modal>
    </>
  );
}

test("the modal opens with a name, and closes from the button", async () => {
  const user = userEvent.setup();
  render(<ModalDemo />);
  expect(screen.queryByRole("dialog")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Open" }));
  expect(screen.getByRole("dialog", { name: "Delete file?" })).toBeTruthy();
  expect(document.body.style.overflow).toBe("hidden");
  await user.click(screen.getByRole("button", { name: "Close" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.body.style.overflow).toBe("");
});

test("clicking the backdrop closes it; clicking inside doesn't", async () => {
  const user = userEvent.setup();
  render(<ModalDemo />);
  await user.click(screen.getByRole("button", { name: "Open" }));
  await user.click(screen.getByText("This cannot be undone."));
  expect(screen.queryByRole("dialog")).toBeTruthy();
  await user.click(screen.getByRole("dialog"));
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("when the browser closes it (Escape), the parent finds out", async () => {
  render(<ModalDemo />);
  fireEvent.click(screen.getByRole("button", { name: "Open" }));
  const dialog = screen.getByRole<HTMLDialogElement>("dialog");
  fireEvent(dialog, new Event("close"));
  expect(document.body.style.overflow).toBe("");
});

function TabsDemo() {
  const [value, setValue] = useState("a");
  const tabs = ["a", "b", "c"].map((id) => ({ id, label: id.toUpperCase(), content: `Panel ${id}` }));
  return <Tabs label="Demo" tabs={tabs} value={value} onValueChange={setValue} />;
}

test("tabs switch by click and by arrow keys, wrapping around", async () => {
  const user = userEvent.setup();
  render(<TabsDemo />);
  await user.click(screen.getByRole("tab", { name: "B" }));
  expect(screen.getByRole("tabpanel").textContent).toBe("Panel b");
  await user.keyboard("{ArrowRight}{ArrowRight}");
  expect(screen.getByRole("tab", { selected: true }).textContent).toBe("A");
  expect(document.activeElement).toBe(screen.getByRole("tab", { name: "A" }));
  await user.keyboard("{End}");
  expect(screen.getByRole("tabpanel").textContent).toBe("Panel c");
});

test("only the active tab is in the Tab order", () => {
  render(<TabsDemo />);
  expect(screen.getAllByRole("tab").map((t) => t.tabIndex)).toEqual([0, -1, -1]);
});
