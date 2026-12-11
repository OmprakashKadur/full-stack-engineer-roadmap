import { useEffect, useState, type DragEvent, type FormEvent } from "react";

export type Card = { id: string; title: string; columnId: string; rank: number };
export type Column = { id: string; title: string };
export interface BoardApi {
  load(): Promise<{ columns: Column[]; cards: Card[] }>;
  /** Create or update: the server uses the id we send, so a retry can't make a duplicate. */
  save(card: Card): Promise<void>;
  remove(id: string): Promise<void>;
}

const inColumn = (cards: Card[], columnId: string) => cards.filter((c) => c.columnId === columnId).sort((a, b) => a.rank - b.rank);

/**
 * A rank that puts a card at `index` (the column must not include the card being moved). Halfway between its
 * neighbours, so a move changes one card instead of renumbering the column.
 * Doubles run out after about 50 moves into the same gap; real systems use strings (LexoRank) or rebalance.
 */
export function rankAt(column: Card[], index: number): number {
  const before = column[index - 1]?.rank;
  const after = column[index]?.rank;
  if (before === undefined) return after === undefined ? 1 : after - 1;
  return after === undefined ? before + 1 : (before + after) / 2;
}

/** Where to drop: before the first card whose middle is below the pointer. */
export function dropIndex(middles: number[], y: number): number {
  const i = middles.findIndex((m) => y < m);
  return i === -1 ? middles.length : i;
}

export function Kanban({ api }: { api: BoardApi }) {
  const [columns, setColumns] = useState<Column[] | null>(null);
  const [cards, setCards] = useState<Card[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let current = true;
    api.load().then(
      (b) => {
        if (!current) return;
        setColumns(b.columns);
        setCards(b.cards);
      },
      () => current && setMessage("Couldn't load the board"),
    );
    return () => {
      current = false;
    };
  }, [api]);

  const replace = (id: string, card: Card | null) => setCards((cs) => [...cs.filter((c) => c.id !== id), ...(card ? [card] : [])]);

  /** Show the change now, save in the background, undo if saving fails. Undoes only this card, so other moves survive. */
  async function apply(before: Card | null, after: Card | null, done: string) {
    const id = (after ?? before)!.id;
    replace(id, after);
    setMessage(done);
    try {
      await (after ? api.save(after) : api.remove(id));
    } catch {
      replace(id, before);
      setMessage(`Couldn't save "${(before ?? after)!.title}". Change undone.`);
    }
  }

  if (!columns) return <p role="status">{message || "Loading…"}</p>;

  function move(card: Card, columnId: string, index: number) {
    const others = inColumn(cards, columnId).filter((c) => c.id !== card.id);
    const column = columns!.find((c) => c.id === columnId)!;
    void apply(card, { ...card, columnId, rank: rankAt(others, index) }, `Moved "${card.title}" to ${column.title}`);
  }

  function onDrop(e: DragEvent<HTMLElement>, columnId: string) {
    e.preventDefault();
    const card = cards.find((c) => c.id === e.dataTransfer.getData("text/plain"));
    if (!card) return;
    const middles = [...e.currentTarget.querySelectorAll<HTMLElement>("[data-card]")]
      .filter((el) => el.dataset.card !== card.id)
      .map((el) => {
        const box = el.getBoundingClientRect();
        return box.top + box.height / 2;
      });
    move(card, columnId, dropIndex(middles, e.clientY));
  }

  return (
    <div>
      {/* Announces moves to screen readers, and shows errors. */}
      <p aria-live="polite">{message}</p>
      <div style={{ display: "flex", gap: 16 }}>
        {columns.map((col) => {
          const list = inColumn(cards, col.id);
          return (
            <section key={col.id} aria-label={col.title} onDragOver={(e) => e.preventDefault()} onDrop={(e) => onDrop(e, col.id)}>
              <h2>{col.title}</h2>
              {list.map((card, i) => (
                <CardView
                  key={card.id}
                  card={card}
                  columns={columns}
                  isFirst={i === 0}
                  isLast={i === list.length - 1}
                  onMove={(columnId, index) => move(card, columnId, index)}
                  index={i}
                  onEdit={(title) => void apply(card, { ...card, title }, `Renamed to "${title}"`)}
                  onDelete={() => void apply(card, null, `Deleted "${card.title}"`)}
                />
              ))}
              <AddCard
                column={col.title}
                onAdd={(title) => void apply(null, { id: crypto.randomUUID(), title, columnId: col.id, rank: rankAt(list, list.length) }, `Added "${title}"`)}
              />
            </section>
          );
        })}
      </div>
    </div>
  );
}

type CardProps = {
  card: Card;
  columns: Column[];
  index: number;
  isFirst: boolean;
  isLast: boolean;
  onMove: (columnId: string, index: number) => void;
  onEdit: (title: string) => void;
  onDelete: () => void;
};

function CardView({ card, columns, index, isFirst, isLast, onMove, onEdit, onDelete }: CardProps) {
  const [editing, setEditing] = useState(false);

  if (editing)
    return (
      <form
        onSubmit={(e: FormEvent<HTMLFormElement>) => {
          e.preventDefault();
          const title = String(new FormData(e.currentTarget).get("title")).trim();
          if (title && title !== card.title) onEdit(title);
          setEditing(false);
        }}
        onKeyDown={(e) => e.key === "Escape" && setEditing(false)}
      >
        <input name="title" autoFocus aria-label={`Title of ${card.title}`} defaultValue={card.title} />
        <button>Save</button>
      </form>
    );

  return (
    <article data-card={card.id} draggable onDragStart={(e) => e.dataTransfer.setData("text/plain", card.id)}>
      <p>{card.title}</p>
      {/* Dragging needs a mouse. These do the same job from a keyboard. */}
      <button aria-label={`Move ${card.title} up`} disabled={isFirst} onClick={() => onMove(card.columnId, index - 1)}>↑</button>
      <button aria-label={`Move ${card.title} down`} disabled={isLast} onClick={() => onMove(card.columnId, index + 1)}>↓</button>
      <select aria-label={`Column for ${card.title}`} value={card.columnId} onChange={(e) => onMove(e.target.value, Number.MAX_SAFE_INTEGER)}>
        {columns.map((c) => (
          <option key={c.id} value={c.id}>{c.title}</option>
        ))}
      </select>
      <button aria-label={`Edit ${card.title}`} onClick={() => setEditing(true)}>Edit</button>
      <button aria-label={`Delete ${card.title}`} onClick={onDelete}>Delete</button>
    </article>
  );
}

function AddCard({ column, onAdd }: { column: string; onAdd: (title: string) => void }) {
  const [title, setTitle] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (title.trim()) onAdd(title.trim());
        setTitle("");
      }}
    >
      <input aria-label={`New card in ${column}`} value={title} onChange={(e) => setTitle(e.target.value)} />
      <button>Add</button>
    </form>
  );
}
