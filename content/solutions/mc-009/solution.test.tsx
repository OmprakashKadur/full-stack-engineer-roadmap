// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test } from "vitest";
import { Sheet } from "./solution";
import { Spreadsheet } from "./Spreadsheet";

let s: Sheet;
beforeEach(() => void (s = new Sheet()));
afterEach(cleanup);
const set = (cells: Record<string, string>) => Object.entries(cells).forEach(([id, raw]) => s.set(id, raw));

test("follows operator precedence, brackets and unary minus", () => {
  set({ A1: "=2+3*4", A2: "=(2+3)*4", A3: "=-A1+10/4", A4: "=8-2-1" });
  expect([s.value("A1"), s.value("A2"), s.value("A3"), s.value("A4")]).toEqual([14, 20, -11.5, 5]);
});

test("functions and ranges skip text and blanks", () => {
  set({ A1: "1", A2: "text", A4: "5", B1: "=SUM(A1:A5)", B2: "=AVG(A1:A5, 12)", B3: "=MAX(A1:A5)" });
  expect([s.value("B1"), s.value("B2"), s.value("B3")]).toEqual([6, 6, 5]);
});

test("an edit recalculates everything downstream, in order", () => {
  set({ A1: "1", B1: "=A1*2", C1: "=A1+B1", D1: "=C1+B1" });
  expect(s.value("D1")).toBe(5);
  s.set("A1", "10");
  expect([s.value("B1"), s.value("C1"), s.value("D1")]).toEqual([20, 30, 50]);
});

test("formulas may mention cells that are filled in later", () => {
  s.set("B1", "=A1+1");
  expect(s.value("B1")).toBe(1);
  s.set("A1", "4");
  expect(s.value("B1")).toBe(5);
});

test("detects cycles, and recovers when one is broken", () => {
  set({ A1: "=B1", B1: "=C1", C1: "=A1", D1: "=A1+1" });
  for (const id of ["A1", "B1", "C1", "D1"]) expect(s.value(id)).toEqual({ error: "#CYCLE!" });
  s.set("C1", "7");
  expect([s.value("A1"), s.value("B1"), s.value("D1")]).toEqual([7, 7, 8]);
  s.set("E1", "=E1");
  expect(s.value("E1")).toEqual({ error: "#CYCLE!" });
});

test("reports errors, and passes them on", () => {
  set({ A1: "=1/0", A2: "=A1+1", A3: "=Z99", A4: "=NOPE(1)", A5: "=1+", A6: "hi", A7: "=A6+1", A8: "=SUM(A1:A2)" });
  const errors = ["A1", "A2", "A3", "A4", "A5", "A7", "A8"].map((id) => (s.value(id) as { error: string }).error);
  expect(errors).toEqual(["#DIV/0!", "#DIV/0!", "#REF!", "#NAME?", "#ERROR!", "#VALUE!", "#DIV/0!"]);
});

test("the grid: type, Enter, formulas, Escape", async () => {
  const user = userEvent.setup();
  render(<Spreadsheet sheet={s} />);
  await user.click(screen.getByLabelText("A1"));
  await user.keyboard("5{Enter}=A1*2{Enter}");
  expect(screen.getByLabelText("A2").textContent).toBe("10");
  await user.keyboard("{ArrowUp}{ArrowUp}");
  expect(document.activeElement).toBe(screen.getByLabelText("A1"));
  await user.keyboard("9{Escape}");
  expect(s.raw("A1")).toBe("5");
  await user.keyboard("8{Enter}");
  expect(screen.getByLabelText("A2").textContent).toBe("16");
});

test("double-clicking shows the formula, and clicking away saves it", async () => {
  const user = userEvent.setup();
  set({ A1: "2", B1: "=A1+1" });
  render(<Spreadsheet sheet={s} />);
  await user.dblClick(screen.getByLabelText("B1"));
  expect(screen.getByLabelText("Edit B1")).toHaveProperty("value", "=A1+1");
  await user.type(screen.getByLabelText("Edit B1"), "0");
  await user.click(screen.getByLabelText("C5"));
  expect(s.value("B1")).toBe(12);
});
