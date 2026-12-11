import { useEffect, useId, useState, type KeyboardEvent } from "react";

export type Option = { id: string; label: string };

function useDebouncedValue<T>(value: T, ms: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return debounced;
}

/** Wraps the matching part in <mark>. Splitting text is safe; dangerouslySetInnerHTML would not be. */
function Highlight({ text, query }: { text: string; query: string }) {
  const i = text.toLowerCase().indexOf(query.toLowerCase());
  if (i === -1 || !query) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark>{text.slice(i, i + query.length)}</mark>
      {text.slice(i + query.length)}
    </>
  );
}

type Props = {
  label: string;
  /** Must be stable (defined outside the component, or wrapped in useCallback). */
  search: (query: string, signal: AbortSignal) => Promise<Option[]>;
  onSelect: (option: Option) => void;
  debounceMs?: number;
};

export function Autocomplete({ label, search, onSelect, debounceMs = 250 }: Props) {
  const id = useId();
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  /** Answers by query. It's the cache, and it also makes stale results impossible: we only show the entry for `query`. */
  const [results, setResults] = useState<ReadonlyMap<string, Option[] | "error">>(new Map());

  const query = text.trim();
  const debounced = useDebouncedValue(query, debounceMs);

  useEffect(() => {
    if (!debounced || results.has(debounced)) return;
    const ctrl = new AbortController();
    const save = (value: Option[] | "error") => {
      if (!ctrl.signal.aborted) setResults((m) => new Map(m).set(debounced, value));
    };
    search(debounced, ctrl.signal).then(save, () => save("error"));
    return () => ctrl.abort(); // the query changed, so this answer is no longer wanted
  }, [debounced, results, search]);

  const result = results.get(query);
  const options = Array.isArray(result) ? result : [];
  const showList = open && query !== "";
  const optionId = (i: number) => `${id}-option-${i}`;

  useEffect(() => {
    if (active >= 0) document.getElementById(`${id}-option-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, id]);

  function choose(option: Option) {
    setText(option.label);
    setOpen(false);
    setActive(-1);
    onSelect(option);
  }

  function retry() {
    setResults((m) => {
      const next = new Map(m);
      next.delete(query);
      return next;
    });
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.nativeEvent.isComposing) return; // Enter is confirming a Japanese or Chinese character, not a choice
    if (e.key === "Escape") setOpen(false);
    else if (e.key === "Enter" && showList && options[active]) {
      e.preventDefault(); // don't submit the form around it
      choose(options[active]);
    } else if ((e.key === "ArrowDown" || e.key === "ArrowUp") && options.length) {
      e.preventDefault(); // don't move the text cursor
      setOpen(true);
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((a) => (a === -1 && step === -1 ? options.length - 1 : (a + step + options.length) % options.length));
    }
  }

  return (
    // Leaving the whole widget closes the list. That covers clicking outside and tabbing away.
    <div onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={showList}
        aria-controls={`${id}-list`}
        aria-activedescendant={showList && active >= 0 ? optionId(active) : undefined}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onKeyDown={onKeyDown}
      />
      <ul id={`${id}-list`} role="listbox" aria-label={label} hidden={!showList || !options.length}>
        {options.map((o, i) => (
          <li
            key={o.id}
            id={optionId(i)}
            role="option"
            aria-selected={i === active}
            onMouseDown={(e) => e.preventDefault()} // keep focus in the input, or the blur closes the list before the click
            onMouseEnter={() => setActive(i)}
            onClick={() => choose(o)}
          >
            <Highlight text={o.label} query={query} />
          </li>
        ))}
      </ul>
      {showList ? (
        <p role="status">
          {result === undefined ? "Searching…" : null}
          {result === "error" ? (
            <>
              Search failed. <button onClick={retry}>Try again</button>
            </>
          ) : null}
          {Array.isArray(result) && !options.length ? "No matches" : null}
        </p>
      ) : null}
    </div>
  );
}
