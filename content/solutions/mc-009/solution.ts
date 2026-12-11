// The spreadsheet engine: parse formulas, track which cells depend on which, recalculate in order. No UI here.

export type Value = number | string | { error: string };
type Expr =
  | { kind: "number"; value: number }
  | { kind: "ref"; id: string }
  | { kind: "range"; ids: string[] }
  | { kind: "negate"; of: Expr }
  | { kind: "binary"; op: string; left: Expr; right: Expr }
  | { kind: "call"; name: string; args: Expr[] };

class FormulaError extends Error {}
const fail = (code: string): never => {
  throw new FormulaError(code);
};

// ---- Cell names ----

export const cellId = (col: number, row: number) => `${String.fromCharCode(65 + col)}${row + 1}`;

function parseId(id: string) {
  const m = /^([A-Z])(\d+)$/.exec(id);
  return m ? { col: m[1].charCodeAt(0) - 65, row: Number(m[2]) - 1 } : null;
}

// ---- Parser: one method per precedence level, lowest first. Never use eval on user input. ----

class Parser {
  readonly refs = new Set<string>();
  private tokens: string[];
  private i = 0;
  private cols: number;
  private rows: number;

  constructor(source: string, cols: number, rows: number) {
    this.tokens = source.toUpperCase().match(/\d+\.?\d*|\.\d+|[A-Z]+\d*|[^\s]/g) ?? [];
    this.cols = cols;
    this.rows = rows;
  }

  parse(): Expr {
    const e = this.sum();
    if (this.i < this.tokens.length) fail("#ERROR!");
    return e;
  }

  private sum(): Expr {
    let left = this.product();
    while (this.peek("+") || this.peek("-")) left = { kind: "binary", op: this.next(), left, right: this.product() };
    return left;
  }
  private product(): Expr {
    let left = this.unary();
    while (this.peek("*") || this.peek("/")) left = { kind: "binary", op: this.next(), left, right: this.unary() };
    return left;
  }
  private unary(): Expr {
    if (!this.peek("-")) return this.primary();
    this.next();
    return { kind: "negate", of: this.unary() };
  }
  private primary(): Expr {
    const t = this.next();
    if (/^[\d.]/.test(t)) return { kind: "number", value: Number(t) };
    if (t === "(") {
      const e = this.sum();
      this.expect(")");
      return e;
    }
    if (/^[A-Z]+\d+$/.test(t)) {
      if (!this.peek(":")) return { kind: "ref", id: this.ref(t) };
      this.next();
      return this.range(t, this.next());
    }
    if (/^[A-Z]+$/.test(t)) {
      if (!this.peek("(")) fail("#NAME?");
      this.next();
      const args: Expr[] = [];
      if (!this.peek(")")) {
        args.push(this.sum());
        while (this.peek(",")) {
          this.next();
          args.push(this.sum());
        }
      }
      this.expect(")");
      return { kind: "call", name: t, args };
    }
    return fail("#ERROR!");
  }

  private range(from: string, to: string): Expr {
    this.ref(from);
    this.ref(to);
    const a = parseId(from)!;
    const b = parseId(to)!;
    const ids: string[] = [];
    for (let row = Math.min(a.row, b.row); row <= Math.max(a.row, b.row); row++)
      for (let col = Math.min(a.col, b.col); col <= Math.max(a.col, b.col); col++) ids.push(this.ref(cellId(col, row)));
    return { kind: "range", ids };
  }
  /** Check the cell exists, and remember that this formula depends on it. */
  private ref(id: string): string {
    const p = parseId(id);
    if (!p || p.col >= this.cols || p.row < 0 || p.row >= this.rows) fail("#REF!");
    this.refs.add(id);
    return id;
  }
  private peek(t: string) {
    return this.tokens[this.i] === t;
  }
  private next(): string {
    return this.tokens[this.i++] ?? fail("#ERROR!");
  }
  private expect(t: string) {
    if (this.next() !== t) fail("#ERROR!");
  }
}

// ---- Functions ----

const average = (n: number[]) => (n.length ? n.reduce((a, b) => a + b, 0) / n.length : fail("#DIV/0!"));
const FUNCTIONS: Record<string, (n: number[]) => number> = {
  SUM: (n) => n.reduce((a, b) => a + b, 0),
  AVG: average,
  MIN: (n) => (n.length ? Math.min(...n) : 0),
  MAX: (n) => (n.length ? Math.max(...n) : 0),
};

// ---- Sheet ----

type Cell = { raw: string; expr: Expr | null; parseError: string | null; refs: Set<string>; value: Value };

export class Sheet {
  readonly cols: number;
  readonly rows: number;
  private cells = new Map<string, Cell>();
  /** The reverse of `refs`: which cells read this one, so we know what to recalculate. */
  private dependents = new Map<string, Set<string>>();
  private listeners = new Set<() => void>();
  private version = 0;

  constructor(cols = 8, rows = 15) {
    this.cols = cols;
    this.rows = rows;
  }

  raw(id: string): string {
    return this.cells.get(id)?.raw ?? "";
  }
  value(id: string): Value {
    return this.cells.get(id)?.value ?? "";
  }

  set(id: string, raw: string) {
    for (const ref of this.cells.get(id)?.refs ?? []) this.dependents.get(ref)?.delete(id);

    const cell: Cell = { raw, expr: null, parseError: null, refs: new Set(), value: "" };
    if (raw.startsWith("=")) {
      const parser = new Parser(raw.slice(1), this.cols, this.rows);
      try {
        cell.expr = parser.parse();
        cell.refs = parser.refs;
      } catch (e) {
        if (!(e instanceof FormulaError)) throw e;
        cell.parseError = e.message;
      }
    }
    this.cells.set(id, cell);
    for (const ref of cell.refs) {
      if (!this.dependents.has(ref)) this.dependents.set(ref, new Set());
      this.dependents.get(ref)!.add(id);
    }
    this.recalculate(id);
    this.version++;
    this.listeners.forEach((l) => l());
  }

  /**
   * Recalculate the edited cell and everything downstream, each after all the cells it reads (Kahn's algorithm).
   * Cells that never become ready are in a cycle, or read one.
   */
  private recalculate(start: string) {
    const affected = new Set<string>();
    const visit = [start];
    for (let id = visit.pop(); id !== undefined; id = visit.pop()) {
      if (affected.has(id)) continue;
      affected.add(id);
      visit.push(...(this.dependents.get(id) ?? []));
    }
    const waitingFor = new Map([...affected].map((id) => [id, [...this.cells.get(id)!.refs].filter((r) => affected.has(r)).length]));
    const ready = [...affected].filter((id) => waitingFor.get(id) === 0);
    for (let id = ready.pop(); id !== undefined; id = ready.pop()) {
      const cell = this.cells.get(id)!;
      cell.value = this.compute(cell);
      affected.delete(id);
      for (const d of this.dependents.get(id) ?? []) {
        waitingFor.set(d, waitingFor.get(d)! - 1);
        if (waitingFor.get(d) === 0) ready.push(d);
      }
    }
    for (const id of affected) this.cells.get(id)!.value = { error: "#CYCLE!" };
  }

  private compute(cell: Cell): Value {
    if (cell.parseError) return { error: cell.parseError };
    if (!cell.expr) return cell.raw.trim() !== "" && !Number.isNaN(Number(cell.raw)) ? Number(cell.raw) : cell.raw;
    try {
      return this.evaluate(cell.expr);
    } catch (e) {
      if (e instanceof FormulaError) return { error: e.message };
      throw e;
    }
  }

  private evaluate(e: Expr): number {
    switch (e.kind) {
      case "number":
        return e.value;
      case "negate":
        return -this.evaluate(e.of);
      case "ref": {
        const v = this.read(e.id);
        if (v === "") return 0; // empty counts as zero
        return typeof v === "number" ? v : fail("#VALUE!");
      }
      case "binary": {
        const [l, r] = [this.evaluate(e.left), this.evaluate(e.right)];
        if (e.op === "+") return l + r;
        if (e.op === "-") return l - r;
        if (e.op === "*") return l * r;
        return r === 0 ? fail("#DIV/0!") : l / r;
      }
      case "call": {
        if (!Object.hasOwn(FUNCTIONS, e.name)) return fail("#NAME?");
        // Text and blanks inside a range are skipped, as in Excel.
        const numbers = e.args.flatMap((a) => (a.kind === "range" ? a.ids.map((id) => this.read(id)).filter((v) => typeof v === "number") : [this.evaluate(a)]));
        return FUNCTIONS[e.name](numbers);
      }
      case "range":
        return fail("#VALUE!"); // a range outside a function
    }
  }

  /** An error in a cell spreads to every formula that reads it. */
  private read(id: string): number | string {
    const v = this.value(id);
    return typeof v === "object" ? fail(v.error) : v;
  }

  // For React's useSyncExternalStore.
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };
  getVersion = () => this.version;
}
