import { expect, test } from "vitest";
import { Board, Game, type Dice } from "./solution";

const scripted = (...rolls: number[]): Dice => ({ roll: () => rolls.shift()! });

test("players alternate and move by the roll", () => {
  const g = new Game(new Board(20, []), ["A", "B"], scripted(3, 5));
  g.playTurn();
  g.playTurn();
  expect(Object.fromEntries(g.positions)).toEqual({ A: 3, B: 5 });
});

test("ladders go up and snakes go down", () => {
  const g = new Game(new Board(20, [[3, 10], [5, 2]]), ["A", "B"], scripted(3, 5));
  expect(g.playTurn().map((e) => e.type)).toEqual(["moved", "ladder"]);
  expect(g.playTurn().map((e) => e.type)).toEqual(["moved", "snake"]);
  expect(Object.fromEntries(g.positions)).toEqual({ A: 10, B: 2 });
});

test("a roll past the end is skipped", () => {
  const g = new Game(new Board(10, [[2, 8]]), ["A", "B"], scripted(2, 1, 5));
  g.playTurn();
  g.playTurn();
  expect(g.playTurn()).toEqual([{ type: "stayed", player: "A", roll: 5, at: 8 }]);
});

test("an exact landing wins and ends the game", () => {
  const g = new Game(new Board(6, []), ["A", "B"], scripted(6));
  expect(g.playTurn().at(-1)).toEqual({ type: "won", player: "A" });
  expect(() => g.playTurn()).toThrow("over");
});

test("rejects invalid boards", () => {
  expect(() => new Board(100, [[100, 5]])).toThrow("off the board");
  expect(() => new Board(100, [[5, 20], [5, 2]])).toThrow("same cell");
  expect(() => new Board(100, [[5, 20], [20, 5]])).toThrow("lands on another jump");
});
