// Snake & Ladder. The engine only returns events; the CLI at the bottom prints them.
// Run it: node solution.ts Asha Ben Chitra
import { randomInt } from "node:crypto";
import { pathToFileURL } from "node:url";

/** Snakes and ladders are the same thing: land on one cell, move to another. */
export class Board {
  readonly size: number;
  private jumps: Map<number, number>;

  constructor(size: number, jumps: [from: number, to: number][]) {
    this.size = size;
    this.jumps = new Map(jumps);
    if (this.jumps.size !== jumps.length) throw new Error("two jumps start on the same cell");
    for (const [from, to] of jumps) {
      if (from < 1 || from >= size || to < 1 || to > size) throw new Error(`jump ${from} -> ${to} is off the board`);
      if (from === to) throw new Error(`jump ${from} goes nowhere`);
      // One jump may not land on another. This also rules out cycles.
      if (this.jumps.has(to)) throw new Error(`jump ${from} -> ${to} lands on another jump`);
    }
  }

  jumpFrom(cell: number): number | undefined {
    return this.jumps.get(cell);
  }
}

/** Injected, so tests can script the rolls. */
export interface Dice {
  roll(): number;
}
export const fairDie: Dice = { roll: () => randomInt(1, 7) };

export type Event =
  | { type: "moved"; player: string; roll: number; from: number; to: number }
  | { type: "stayed"; player: string; roll: number; at: number }
  | { type: "snake" | "ladder"; player: string; from: number; to: number }
  | { type: "won"; player: string };

export class Game {
  winner: string | null = null;
  readonly positions: Map<string, number>;
  private board: Board;
  private players: string[];
  private dice: Dice;
  private turn = 0;

  constructor(board: Board, players: string[], dice: Dice) {
    if (players.length < 2) throw new Error("need at least two players");
    if (new Set(players).size !== players.length) throw new Error("player names must be unique");
    this.board = board;
    this.players = players;
    this.dice = dice;
    this.positions = new Map(players.map((p) => [p, 0]));
  }

  /** Play one turn and report what happened. */
  playTurn(): Event[] {
    if (this.winner) throw new Error("the game is over");
    const player = this.players[this.turn];
    this.turn = (this.turn + 1) % this.players.length;

    const from = this.positions.get(player)!;
    const roll = this.dice.roll();
    if (from + roll > this.board.size) return [{ type: "stayed", player, roll, at: from }];

    let at = from + roll;
    const events: Event[] = [{ type: "moved", player, roll, from, to: at }];
    const jump = this.board.jumpFrom(at);
    if (jump !== undefined) {
      events.push({ type: jump > at ? "ladder" : "snake", player, from: at, to: jump });
      at = jump;
    }
    this.positions.set(player, at);
    if (at === this.board.size) {
      this.winner = player;
      events.push({ type: "won", player });
    }
    return events;
  }
}

export function describe(e: Event): string {
  switch (e.type) {
    case "moved":
      return `${e.player} rolls ${e.roll}: ${e.from} -> ${e.to}`;
    case "stayed":
      return `${e.player} rolls ${e.roll} and stays at ${e.at} (too high)`;
    case "snake":
      return `  bitten by a snake: ${e.from} -> ${e.to}`;
    case "ladder":
      return `  climbs a ladder: ${e.from} -> ${e.to}`;
    case "won":
      return `${e.player} wins!`;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const names = process.argv.slice(2);
  const board = new Board(100, [[4, 25], [21, 39], [43, 76], [63, 80], [27, 5], [47, 19], [74, 12], [99, 41]]);
  const game = new Game(board, names.length >= 2 ? names : ["Player 1", "Player 2"], fairDie);
  while (!game.winner) for (const e of game.playTurn()) console.log(describe(e));
}
