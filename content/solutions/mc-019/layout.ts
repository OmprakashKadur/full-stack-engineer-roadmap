// The arithmetic behind a virtual list with rows of different heights. Pure functions, no DOM.

/** offsets[i] is where row i starts; the extra last entry is the total height. */
export function buildOffsets(count: number, heightOf: (i: number) => number): number[] {
  const offsets = [0];
  for (let i = 0; i < count; i++) offsets.push(offsets[i] + heightOf(i));
  return offsets;
}

/** The row that covers pixel y. Binary search, because scanning 10,000 rows on every scroll event is too slow. */
export function rowAt(offsets: number[], y: number): number {
  let lo = 0;
  let hi = Math.max(0, offsets.length - 2);
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (offsets[mid] <= y) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

/** Rows to render, as [first, last] inclusive. A few extra each side avoids blank flashes while scrolling fast. */
export function visibleRange(offsets: number[], scrollTop: number, viewport: number, overscan = 4): [number, number] {
  const last = offsets.length - 2;
  return [Math.max(0, rowAt(offsets, scrollTop) - overscan), Math.min(last, rowAt(offsets, scrollTop + viewport) + overscan)];
}
