// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { buildOffsets, rowAt, visibleRange } from "./layout";
import { VirtualFeed } from "./VirtualFeed";

test("finds the row at a pixel", () => {
  const offsets = buildOffsets(4, (i) => [100, 50, 200, 100][i]); // 0, 100, 150, 350, 450
  expect([0, 99, 100, 149, 150, 349, 350, 9999].map((y) => rowAt(offsets, y))).toEqual([0, 0, 1, 1, 2, 2, 3, 3]);
});

test("the visible range includes overscan and stays inside the list", () => {
  const offsets = buildOffsets(100, () => 100);
  expect(visibleRange(offsets, 5000, 500, 2)).toEqual([48, 57]);
  expect(visibleRange(offsets, 0, 500, 2)).toEqual([0, 7]);
  expect(visibleRange(buildOffsets(0, () => 0), 0, 500)).toEqual([0, -1]);
});

// jsdom has no layout, so the test decides when a row reports its height.
let measure: Map<Element, (h: number) => void>;
beforeEach(() => {
  measure = new Map();
  sessionStorage.clear();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      private cb: (e: unknown[]) => void;
      constructor(cb: (e: unknown[]) => void) {
        this.cb = cb;
      }
      observe(el: Element) {
        measure.set(el, (h) => this.cb([{ borderBoxSize: [{ blockSize: h }] }]));
      }
      disconnect() {}
    },
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const make = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `p${i}` }));
const renderItem = (p: { id: string }) => <p>{p.id}</p>;
const rows = () => screen.getAllByRole("article");
const feed = (n: number, hasMore = false, loadMore = async () => {}) => (
  <VirtualFeed items={make(n)} hasMore={hasMore} loadMore={loadMore} renderItem={renderItem} storageKey="feed" />
);
function scrollTo(top: number) {
  const el = screen.getByRole("feed");
  el.scrollTop = top;
  fireEvent.scroll(el);
}

test("renders a handful of 10,000 rows, and follows the scroll", () => {
  render(feed(10_000));
  expect(rows().length).toBeLessThan(15);
  scrollTo(160 * 5000);
  expect(screen.getByText("p5000")).toBeTruthy();
  expect(rows().length).toBeLessThan(20);
});

test("a measured height moves the rows after it", () => {
  render(feed(100));
  act(() => measure.get(rows()[0])!(400));
  expect(rows()[1].style.transform).toBe("translateY(400px)");
});

test("loads the next page near the end, once at a time", async () => {
  let finish = () => {};
  const loadMore = vi.fn(() => new Promise<void>((r) => (finish = r)));
  const { rerender } = render(feed(30, true, loadMore));
  expect(loadMore).not.toHaveBeenCalled();
  scrollTo(160 * 25);
  scrollTo(160 * 26);
  expect(loadMore).toHaveBeenCalledTimes(1);
  await act(async () => finish());
  rerender(feed(40, false, loadMore));
  expect(screen.getByText(/all caught up/)).toBeTruthy();
});

test("offers a retry when loading fails", async () => {
  let fail = true;
  const loadMore = vi.fn(async () => {
    if (fail) throw new Error("offline");
  });
  render(feed(5, true, loadMore));
  const retry = await screen.findByRole("button", { name: /Try again/ });
  fail = false;
  fireEvent.click(retry);
  await waitFor(() => expect(loadMore).toHaveBeenCalledTimes(2));
});

test("comes back to the same post", () => {
  const { unmount } = render(feed(1000));
  scrollTo(160 * 500 + 30);
  unmount();
  render(feed(1000));
  expect(screen.getByRole("feed").scrollTop).toBe(160 * 500 + 30);
});
