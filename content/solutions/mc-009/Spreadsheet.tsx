import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { cellId, Sheet, type Value } from "./solution";

const show = (v: Value) => (typeof v === "object" ? v.error : String(v));

export function Spreadsheet({ sheet }: { sheet: Sheet }) {
  useSyncExternalStore(sheet.subscribe, sheet.getVersion, sheet.getVersion);
  const [active, setActive] = useState({ col: 0, row: 0 });
  /** The text being typed, or null when not editing. */
  const [draft, setDraft] = useState<string | null>(null);
  const grid = useRef<HTMLTableElement>(null);
  /** Set once an edit has been saved or cancelled, so the blur that follows doesn't save again. */
  const done = useRef(false);
  const editing = draft !== null;

  function edit(text: string) {
    done.current = false;
    setDraft(text);
  }

  // Keep focus on the active cell, so the arrow keys work and the browser scrolls it into view.
  useEffect(() => {
    if (!editing && grid.current?.contains(document.activeElement))
      grid.current.querySelector<HTMLElement>('td[tabindex="0"]')?.focus();
  }, [active, editing]);

  function move(dCol: number, dRow: number) {
    setActive(({ col, row }) => ({
      col: Math.max(0, Math.min(sheet.cols - 1, col + dCol)),
      row: Math.max(0, Math.min(sheet.rows - 1, row + dRow)),
    }));
  }

  function finish(save: boolean) {
    done.current = true;
    if (save && draft !== null) sheet.set(cellId(active.col, active.row), draft);
    setDraft(null);
    grid.current?.focus(); // the effect above then moves focus to the active cell
  }

  function onKeyDown(e: KeyboardEvent) {
    if (editing) {
      if (e.key === "Escape") finish(false);
      else if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        finish(true);
        if (e.key === "Enter") move(0, 1);
        else move(e.shiftKey ? -1 : 1, 0);
      }
      return;
    }
    const id = cellId(active.col, active.row);
    if (e.key === "ArrowUp") move(0, -1);
    else if (e.key === "ArrowDown") move(0, 1);
    else if (e.key === "ArrowLeft") move(-1, 0);
    else if (e.key === "ArrowRight") move(1, 0);
    else if (e.key === "Enter" || e.key === "F2") edit(sheet.raw(id));
    else if (e.key === "Delete" || e.key === "Backspace") sheet.set(id, "");
    else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) edit(e.key); // typing replaces the cell
    else return;
    e.preventDefault();
  }

  return (
    <table ref={grid} role="grid" tabIndex={-1} onKeyDown={onKeyDown}>
      <thead>
        <tr>
          <th />
          {Array.from({ length: sheet.cols }, (_, c) => (
            <th key={c} scope="col">{String.fromCharCode(65 + c)}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: sheet.rows }, (_, row) => (
          <tr key={row}>
            <th scope="row">{row + 1}</th>
            {Array.from({ length: sheet.cols }, (_, col) => {
              const id = cellId(col, row);
              const isActive = active.col === col && active.row === row;
              return (
                <td
                  key={id}
                  aria-label={id}
                  aria-selected={isActive}
                  tabIndex={isActive ? 0 : -1}
                  onFocus={() => !editing && setActive({ col, row })}
                  onDoubleClick={() => edit(sheet.raw(id))}
                >
                  {isActive && editing ? (
                    <input
                      autoFocus
                      aria-label={`Edit ${id}`}
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      // Clicking another cell saves.
                      onBlur={() => {
                        if (done.current) return;
                        sheet.set(id, draft);
                        setDraft(null);
                      }}
                    />
                  ) : (
                    show(sheet.value(id))
                  )}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
