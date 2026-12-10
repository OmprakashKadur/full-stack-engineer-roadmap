"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { SearchEntry } from "@/lib/search";

const MAX = 40;

function rank(entries: SearchEntry[], query: string): SearchEntry[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const scored: { e: SearchEntry; s: number }[] = [];
  for (const e of entries) {
    const title = e.t.toLowerCase();
    const all = `${title} ${e.k.toLowerCase()} ${e.x.toLowerCase()}`;
    if (!words.every((w) => all.includes(w))) continue;
    let s = 0;
    for (const w of words) {
      if (title.startsWith(w)) s += 6;
      else if (new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(title)) s += 4;
      else if (title.includes(w)) s += 2;
    }
    if (e.k === "Page" || e.k === "Track") s += 3;
    if (e.k !== "Page" && !e.k.includes("·")) s += 1;
    scored.push({ e, s: s - title.length / 400 });
  }
  return scored.sort((a, b) => b.s - a.s).slice(0, MAX).map((x) => x.e);
}

export function SiteSearch() {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [entries, setEntries] = useState<SearchEntry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listId = useId();

  const open = useCallback(() => {
    dialog.current?.showModal();
    input.current?.select();
    if (!entries && !failed)
      fetch("/search-index.json")
        .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
        .then((d: SearchEntry[]) => setEntries(d))
        .catch(() => setFailed(true));
  }, [entries, failed]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        open();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const results = useMemo(() => (entries ? rank(entries, query) : []), [entries, query]);

  const go = (e: SearchEntry) => {
    dialog.current?.close();
    router.push(e.h);
  };

  const onInputKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter" && results[active]) {
      e.preventDefault();
      go(results[active]);
    }
  };

  useEffect(() => {
    document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, listId]);

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="ml-auto flex items-center gap-2 rounded-md border border-rule bg-sheet px-3 py-1 text-[0.95rem] text-ink-soft hover:border-ink hover:text-ink"
        aria-keyshortcuts="Control+K Meta+K /"
        aria-label="Search the site"
      >
        <span>Search</span>
        <kbd className="hidden rounded border border-rule px-1.5 font-mono text-xs sm:inline">⌘K</kbd>
      </button>
      <dialog
        ref={dialog}
        aria-label="Search the site"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
        className="mx-auto mt-[10vh] w-[min(40rem,calc(100%-2rem))] rounded-xl border border-rule bg-paper p-0 text-ink shadow-xl backdrop:bg-ink/40"
      >
        <div className="border-b border-rule p-3">
          <input
            ref={input}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onInputKey}
            placeholder="Search questions, guides, labs, problems…"
            aria-label="Search"
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls={listId}
            aria-activedescendant={results.length ? `${listId}-${active}` : undefined}
            className="w-full rounded-md border border-rule bg-sheet px-3 py-2 text-lg"
          />
        </div>
        <div className="max-h-[60vh] overflow-y-auto p-2">
          {failed ? (
            <p className="p-3 text-ink-soft">Search couldn’t load. Check your connection and open it again.</p>
          ) : !entries ? (
            <p className="p-3 text-ink-soft">Loading…</p>
          ) : !query.trim() ? (
            <p className="p-3 text-ink-soft">
              Type a topic, company, problem or question. Use ↑ ↓ to move and Enter to open.
            </p>
          ) : results.length === 0 ? (
            <p className="p-3 text-ink-soft">Nothing matches “{query}”. Try fewer or shorter words.</p>
          ) : (
            <ul id={listId} role="listbox" aria-label="Results">
              {results.map((r, i) => (
                <li
                  key={`${r.h}-${r.t}`}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseMove={() => setActive(i)}
                  onClick={() => go(r)}
                  className={`cursor-pointer rounded-md px-3 py-2 ${i === active ? "bg-rule-soft" : ""}`}
                >
                  <span className="block text-sm text-ink-soft">{r.k}</span>
                  <span className="line-clamp-2 font-semibold">{r.t}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </dialog>
    </>
  );
}
