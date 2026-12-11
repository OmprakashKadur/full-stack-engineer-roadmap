import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { buildOffsets, rowAt, visibleRange } from "./layout";

const ESTIMATE = 160; // a guess for rows that haven't been measured yet

type Props<T extends { id: string }> = {
  /** Kept by the parent (or a cache), so the loaded pages survive navigating away and back. */
  items: T[];
  hasMore: boolean;
  /** Must be stable (useCallback). */
  loadMore: () => Promise<void>;
  renderItem: (item: T) => ReactNode;
  /** Remembers the scroll position under this name for the browser session. */
  storageKey: string;
  height?: number;
};

export function VirtualFeed<T extends { id: string }>({ items, hasMore, loadMore, renderItem, storageKey, height = 600 }: Props<T>) {
  const box = useRef<HTMLDivElement>(null);
  const loading = useRef(false);
  const [failed, setFailed] = useState(false);
  const [scrollTop, setScrollTop] = useState(0);
  const [heights, setHeights] = useState<ReadonlyMap<string, number>>(new Map());

  const offsets = useMemo(() => buildOffsets(items.length, (i) => heights.get(items[i].id) ?? ESTIMATE), [items, heights]);
  const [first, last] = visibleRange(offsets, scrollTop, height);

  function measured(index: number, id: string, h: number) {
    const before = heights.get(id) ?? ESTIMATE;
    if (Math.abs(before - h) < 1) return;
    setHeights((m) => new Map(m).set(id, h));
    // A row above the screen turned out taller or shorter than guessed. Shift by the same amount so nothing jumps.
    if (box.current && offsets[index] < box.current.scrollTop) box.current.scrollTop += h - before;
  }

  // Get the next page when fewer than 10 loaded rows remain. `loading` stops a second request for the same page.
  useEffect(() => {
    if (!hasMore || failed || loading.current || last < items.length - 10) return;
    loading.current = true;
    loadMore()
      .catch(() => setFailed(true))
      .finally(() => {
        loading.current = false;
      });
  }, [hasMore, failed, last, items.length, loadMore]);

  // Restore the scroll position before the first paint. We save "row 120, 30 px into it" rather than a pixel
  // offset, which would be wrong until every row above had been measured again.
  useLayoutEffect(() => {
    const saved = sessionStorage.getItem(storageKey);
    if (!saved || !box.current) return;
    const { index, into } = JSON.parse(saved) as { index: number; into: number };
    box.current.scrollTop = index * ESTIMATE + into; // nothing is measured yet, so every row is ESTIMATE tall
  }, [storageKey]);

  function onScroll() {
    const top = box.current!.scrollTop;
    setScrollTop(top);
    const index = rowAt(offsets, top);
    sessionStorage.setItem(storageKey, JSON.stringify({ index, into: top - offsets[index] }));
  }

  return (
    <div ref={box} role="feed" aria-busy={hasMore} tabIndex={0} onScroll={onScroll} style={{ height, overflowY: "auto" }}>
      {/* As tall as the whole list, so the scrollbar is right even though only a few rows exist. */}
      <div style={{ height: offsets[items.length], position: "relative" }}>
        {items.slice(first, last + 1).map((item, n) => (
          <Row key={item.id} item={item} index={first + n} total={hasMore ? -1 : items.length} top={offsets[first + n]} render={renderItem} onMeasure={measured} />
        ))}
      </div>
      {failed ? <button onClick={() => setFailed(false)}>Couldn&apos;t load more. Try again</button> : null}
      {hasMore && !failed ? <p>Loading…</p> : null}
      {!hasMore ? <p>You&apos;re all caught up</p> : null}
    </div>
  );
}

type RowProps<T> = {
  item: T;
  index: number;
  total: number;
  top: number;
  render: (item: T) => ReactNode;
  onMeasure: (index: number, id: string, height: number) => void;
};

function RowInner<T extends { id: string }>({ item, index, total, top, render, onMeasure }: RowProps<T>) {
  const el = useRef<HTMLElement>(null);
  const report = useRef(onMeasure);
  useLayoutEffect(() => {
    report.current = onMeasure;
  });

  // Measures once now, and again whenever the height changes (an image loads, the window narrows).
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => report.current(index, item.id, entry.borderBoxSize[0].blockSize));
    observer.observe(el.current!);
    return () => observer.disconnect();
  }, [index, item.id]);

  return (
    <article ref={el} aria-posinset={index + 1} aria-setsize={total} style={{ position: "absolute", width: "100%", transform: `translateY(${top}px)` }}>
      {render(item)}
    </article>
  );
}
// Scrolling re-renders the list many times a second; a row only needs to when its own data or position changes.
const Row = memo(RowInner, (a, b) => a.item === b.item && a.top === b.top && a.total === b.total && a.render === b.render) as typeof RowInner;
