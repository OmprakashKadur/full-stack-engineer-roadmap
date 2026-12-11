import { useEffect, useReducer, useRef, useState, type FormEvent } from "react";

export type Todo = { id: string; text: string; done: boolean };
type Filter = "all" | "active" | "done";
type Action =
  | { type: "add"; id: string; text: string }
  | { type: "edit"; id: string; text: string }
  | { type: "toggle" | "delete"; id: string }
  | { type: "clearDone" };

/** Every change to the list lives here. Pure, so it's easy to test: the id comes in with the action. */
export function reducer(todos: Todo[], action: Action): Todo[] {
  switch (action.type) {
    case "add":
      return [...todos, { id: action.id, text: action.text, done: false }];
    case "edit":
      return todos.map((t) => (t.id === action.id ? { ...t, text: action.text } : t));
    case "toggle":
      return todos.map((t) => (t.id === action.id ? { ...t, done: !t.done } : t));
    case "delete":
      return todos.filter((t) => t.id !== action.id);
    case "clearDone":
      return todos.filter((t) => !t.done);
  }
}

const KEY = "todos";

/** Saved data may be missing, from an older version, or corrupt. Never let it crash the app. */
function load(): Todo[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(saved)) return [];
    return saved.filter((t) => t && typeof t.id === "string" && typeof t.text === "string" && typeof t.done === "boolean");
  } catch {
    return [];
  }
}

const FILTERS: Record<Filter, (t: Todo) => boolean> = { all: () => true, active: (t) => !t.done, done: (t) => t.done };

export function TodoApp() {
  const [todos, dispatch] = useReducer(reducer, undefined, load);
  const [filter, setFilter] = useState<Filter>("all");
  const [text, setText] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(todos));
    } catch {} // storage full or blocked: the app still works, it just won't remember
  }, [todos]);

  // Derived while rendering. Keeping these in state would let them drift out of sync.
  const visible = todos.filter(FILTERS[filter]);
  const left = todos.filter(FILTERS.active).length;

  function add(e: FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    dispatch({ type: "add", id: crypto.randomUUID(), text: text.trim() });
    setText("");
  }

  return (
    <section>
      <form onSubmit={add}>
        <input aria-label="New todo" placeholder="What needs doing?" value={text} onChange={(e) => setText(e.target.value)} />
        <button>Add</button>
      </form>

      <ul>
        {visible.map((t) => (
          <TodoItem
            key={t.id}
            todo={t}
            onToggle={() => dispatch({ type: "toggle", id: t.id })}
            onDelete={() => dispatch({ type: "delete", id: t.id })}
            onEdit={(text) => dispatch({ type: "edit", id: t.id, text })}
          />
        ))}
      </ul>

      <p>
        {left} {left === 1 ? "item" : "items"} left
      </p>
      <div role="group" aria-label="Filter">
        {(Object.keys(FILTERS) as Filter[]).map((f) => (
          <button key={f} aria-pressed={f === filter} onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
      </div>
      {left < todos.length ? <button onClick={() => dispatch({ type: "clearDone" })}>Clear completed</button> : null}
    </section>
  );
}

type ItemProps = { todo: Todo; onToggle: () => void; onDelete: () => void; onEdit: (text: string) => void };

function TodoItem({ todo, onToggle, onDelete, onEdit }: ItemProps) {
  const [editing, setEditing] = useState(false);
  const cancelled = useRef(false);

  if (editing)
    return (
      <li>
        <input
          autoFocus
          aria-label={`Edit ${todo.text}`}
          defaultValue={todo.text}
          // Enter, Escape and clicking away all end in a blur, so saving happens in one place.
          onKeyDown={(e) => {
            if (e.key === "Escape") cancelled.current = true;
            if (e.key === "Enter" || e.key === "Escape") e.currentTarget.blur();
          }}
          onBlur={(e) => {
            const text = e.target.value.trim();
            if (!cancelled.current && text) onEdit(text);
            cancelled.current = false;
            setEditing(false);
          }}
        />
      </li>
    );

  return (
    <li>
      <label>
        <input type="checkbox" checked={todo.done} onChange={onToggle} />
        <span onDoubleClick={() => setEditing(true)}>{todo.text}</span>
      </label>
      {/* Double-click alone can't be used from a keyboard, so there's a button too. */}
      <button aria-label={`Edit ${todo.text}`} onClick={() => setEditing(true)}>✎</button>
      <button aria-label={`Delete ${todo.text}`} onClick={onDelete}>×</button>
    </li>
  );
}
