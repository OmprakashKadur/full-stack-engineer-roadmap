import { useEffect, useRef, useState } from "react";

export type Item = { id: string; title: string };
export type Page = { items: Item[]; nextCursor: string | null };
/** Must be stable (defined outside the component, or wrapped in useCallback). */
export type Search = (req: { q: string; cursor: string | null; signal: AbortSignal }) => Promise<Page>;

/** Everything we know about one query. `q` says which one, so results for an old query are never shown. */
type Results = { q: string; items: Item[]; cursor: string | null; status: "ready" | "loadingMore" | "error" };

export function SearchPage({ search, debounceMs = 300 }: { search: Search; debounceMs?: number }) {
  const [text, setText] = useState(() => new URLSearchParams(window.location.search).get("q") ?? "");
  const [q, setQ] = useState(text.trim()); // the debounced query
  const [results, setResults] = useState<Results | null>(null);
  const [attempt, setAttempt] = useState(0);
  const request = useRef<AbortController | null>(null); // whatever is in flight, so a new query can cancel it

  useEffect(() => {
    const t = setTimeout(() => setQ(text.trim()), debounceMs);
    return () => clearTimeout(t);
  }, [text, debounceMs]);

  // Keep ?q= in the URL so a refresh or a shared link works. replaceState avoids one history entry per keystroke.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (q) url.searchParams.set("q", q);
    else url.searchParams.delete("q");
    window.history.replaceState(null, "", url);
  }, [q]);

  // A new query: fetch page one.
  useEffect(() => {
    if (!q) return;
    const ctrl = new AbortController();
    request.current = ctrl;
    search({ q, cursor: null, signal: ctrl.signal }).then(
      (page) => !ctrl.signal.aborted && setResults({ q, items: page.items, cursor: page.nextCursor, status: "ready" }),
      () => !ctrl.signal.aborted && setResults({ q, items: [], cursor: null, status: "error" }),
    );
    return () => request.current?.abort(); // also cancels a "load more" for the old query
  }, [q, search, attempt]);

  const current = results?.q === q ? results : null;

  async function loadMore() {
    if (!current?.cursor || current.status === "loadingMore") return;
    const ctrl = new AbortController();
    request.current = ctrl;
    setResults({ ...current, status: "loadingMore" });
    try {
      const page = await search({ q, cursor: current.cursor, signal: ctrl.signal });
      if (ctrl.signal.aborted) return;
      // Pages can overlap if rows were added in between, so drop anything already shown.
      const seen = new Set(current.items.map((i) => i.id));
      setResults({ q, items: [...current.items, ...page.items.filter((i) => !seen.has(i.id))], cursor: page.nextCursor, status: "ready" });
    } catch {
      if (!ctrl.signal.aborted) setResults({ ...current, status: "error" }); // keep the items and the cursor
    }
  }

  function retry() {
    if (current?.items.length) void loadMore();
    else {
      setResults(null);
      setAttempt((n) => n + 1);
    }
  }

  return (
    <section>
      <input type="search" aria-label="Search" value={text} onChange={(e) => setText(e.target.value)} />

      <ul>
        {(q ? (current?.items ?? []) : []).map((i) => (
          <li key={i.id}>{i.title}</li>
        ))}
      </ul>

      <p role="status">
        {!q ? "Type to search" : null}
        {q && !current ? "Searching…" : null}
        {q && current?.status === "ready" && !current.items.length ? `No results for “${q}”` : null}
      </p>
      {q && current?.status === "error" ? (
        <p role="alert">
          Something went wrong. <button onClick={retry}>Try again</button>
        </p>
      ) : null}
      {q && current?.cursor && current.status !== "error" ? (
        <button disabled={current.status === "loadingMore"} onClick={() => void loadMore()}>
          {current.status === "loadingMore" ? "Loading…" : "Load more"}
        </button>
      ) : null}
    </section>
  );
}
