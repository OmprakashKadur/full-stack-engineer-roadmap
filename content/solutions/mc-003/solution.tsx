import { useId, useReducer, useState, type FormEvent, type KeyboardEvent } from "react";

export type Node = { id: string; name: string; type: "folder" | "file"; parentId: string | null; childIds: string[] };
/** A flat map, not nested objects: any node is one lookup, and a rename changes one entry. */
export type Tree = Record<string, Node>;

export const ROOT = "root";
export const emptyTree: Tree = { [ROOT]: { id: ROOT, name: "", type: "folder", parentId: null, childIds: [] } };

export type Action =
  | { type: "create"; id: string; parentId: string; kind: Node["type"]; name: string }
  | { type: "rename"; id: string; name: string }
  | { type: "delete"; id: string };

export function reducer(tree: Tree, action: Action): Tree {
  switch (action.type) {
    case "create": {
      const parent = tree[action.parentId];
      return {
        ...tree,
        [parent.id]: { ...parent, childIds: [...parent.childIds, action.id] },
        [action.id]: { id: action.id, name: action.name, type: action.kind, parentId: parent.id, childIds: [] },
      };
    }
    case "rename":
      return { ...tree, [action.id]: { ...tree[action.id], name: action.name } };
    case "delete": {
      const gone = new Set(descendants(tree, action.id));
      const next = Object.fromEntries(Object.entries(tree).filter(([id]) => !gone.has(id)));
      const parent = tree[tree[action.id].parentId!];
      next[parent.id] = { ...parent, childIds: parent.childIds.filter((id) => id !== action.id) };
      return next;
    }
  }
}

/** The node and everything under it. */
function descendants(tree: Tree, id: string): string[] {
  return [id, ...tree[id].childIds.flatMap((c) => descendants(tree, c))];
}

/** Why this name isn't allowed, or null if it is. */
export function nameError(tree: Tree, parentId: string, name: string, selfId?: string): string | null {
  if (!name.trim()) return "Enter a name";
  if (name.includes("/")) return "Names can't contain /";
  const taken = tree[parentId].childIds.some((id) => id !== selfId && tree[id].name.toLowerCase() === name.trim().toLowerCase());
  return taken ? `"${name.trim()}" already exists here` : null;
}

export type Row = { node: Node; depth: number };

/**
 * The tree as the list of rows on screen: folders first, then by name. Rendering a flat list keeps the
 * arrow keys trivial (previous row, next row) and is what you'd virtualise for 10,000 files.
 */
export function visibleRows(tree: Tree, expanded: ReadonlySet<string>, id = ROOT, depth = 0): Row[] {
  return tree[id].childIds
    .map((c) => tree[c])
    .sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name) : a.type === "folder" ? -1 : 1))
    .flatMap((node) => [{ node, depth }, ...(expanded.has(node.id) ? visibleRows(tree, expanded, node.id, depth + 1) : [])]);
}

/** What the name box is for: a new item in a folder, or an existing item. */
type Editing = { kind: "new"; parentId: string; type: Node["type"] } | { kind: "rename"; id: string };

export function FileExplorer({ initial = emptyTree }: { initial?: Tree }) {
  const baseId = useId();
  const [tree, dispatch] = useReducer(reducer, initial);
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  const [selected, setSelected] = useState<string | null>(null);
  const [editing, setEditing] = useState<Editing | null>(null);

  const rows = visibleRows(tree, expanded);
  const index = rows.findIndex((r) => r.node.id === selected);
  const current = rows[index]?.node;

  const setOpen = (id: string, open: boolean) =>
    setExpanded((s) => {
      const next = new Set(s);
      if (open) next.add(id);
      else next.delete(id);
      return next;
    });

  /** New items go into the selected folder, or next to the selected file. */
  function startNew(type: Node["type"]) {
    const parentId = current ? (current.type === "folder" ? current.id : current.parentId!) : ROOT;
    setEditing({ kind: "new", parentId, type });
  }

  function remove(node: Node) {
    const count = descendants(tree, node.id).length - 1;
    if (!window.confirm(count ? `Delete "${node.name}" and the ${count} item(s) inside?` : `Delete "${node.name}"?`)) return;
    dispatch({ type: "delete", id: node.id });
    setSelected(node.parentId === ROOT ? null : node.parentId);
  }

  function onKeyDown(e: KeyboardEvent) {
    const isOpen = current && expanded.has(current.id);
    const actions: Record<string, () => void> = {
      ArrowDown: () => setSelected(rows[Math.min(index + 1, rows.length - 1)]?.node.id ?? null),
      ArrowUp: () => setSelected(rows[Math.max(index - 1, 0)]?.node.id ?? null),
      ArrowRight: () => current?.type === "folder" && setOpen(current.id, true),
      ArrowLeft: () => {
        if (current && isOpen) setOpen(current.id, false);
        else if (current && current.parentId !== ROOT) setSelected(current.parentId);
      },
      Enter: () => current?.type === "folder" && setOpen(current.id, !isOpen),
      F2: () => current && setEditing({ kind: "rename", id: current.id }),
      Delete: () => current && remove(current),
    };
    if (!actions[e.key]) return;
    e.preventDefault();
    actions[e.key]();
  }

  function save(name: string) {
    if (editing?.kind === "new") {
      const id = crypto.randomUUID();
      dispatch({ type: "create", id, parentId: editing.parentId, kind: editing.type, name });
      setOpen(editing.parentId, true);
      setSelected(id);
    } else if (editing) dispatch({ type: "rename", id: editing.id, name });
    setEditing(null);
  }

  return (
    <section>
      <button onClick={() => startNew("file")}>New file</button>
      <button onClick={() => startNew("folder")}>New folder</button>
      <button disabled={!current} onClick={() => current && setEditing({ kind: "rename", id: current.id })}>Rename</button>
      <button disabled={!current} onClick={() => current && remove(current)}>Delete</button>

      {editing ? (
        <NameForm
          key={editing.kind === "new" ? "new" : editing.id}
          label={editing.kind === "new" ? `New ${editing.type} name` : "Rename to"}
          initial={editing.kind === "new" ? "" : tree[editing.id].name}
          validate={(name) =>
            editing.kind === "new"
              ? nameError(tree, editing.parentId, name)
              : nameError(tree, tree[editing.id].parentId!, name, editing.id)
          }
          onSave={save}
          onCancel={() => setEditing(null)}
        />
      ) : null}

      {/* Focus stays on the tree; aria-activedescendant tells screen readers which row is current. */}
      <ul role="tree" aria-label="Files" tabIndex={0} onKeyDown={onKeyDown} aria-activedescendant={current ? `${baseId}-${current.id}` : undefined}>
        {rows.map(({ node, depth }) => (
          <li
            key={node.id}
            id={`${baseId}-${node.id}`}
            role="treeitem"
            aria-level={depth + 1}
            aria-selected={node.id === selected}
            aria-expanded={node.type === "folder" ? expanded.has(node.id) : undefined}
            style={{ paddingLeft: depth * 16 }}
            onClick={() => {
              setSelected(node.id);
              if (node.type === "folder") setOpen(node.id, !expanded.has(node.id));
            }}
          >
            <span aria-hidden>{node.type === "folder" ? (expanded.has(node.id) ? "📂 " : "📁 ") : "📄 "}</span>
            {node.name}
          </li>
        ))}
      </ul>
    </section>
  );
}

type NameFormProps = { label: string; initial: string; validate: (name: string) => string | null; onSave: (name: string) => void; onCancel: () => void };

function NameForm({ label, initial, validate, onSave, onCancel }: NameFormProps) {
  const [name, setName] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  function submit(e: FormEvent) {
    e.preventDefault();
    const problem = validate(name);
    if (problem) setError(problem);
    else onSave(name.trim());
  }
  return (
    <form onSubmit={submit} onKeyDown={(e) => e.key === "Escape" && onCancel()}>
      <input autoFocus aria-label={label} value={name} onChange={(e) => setName(e.target.value)} />
      <button>Save</button>
      {error ? <p role="alert">{error}</p> : null}
    </form>
  );
}
