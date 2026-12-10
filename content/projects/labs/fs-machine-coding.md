# Lab: machine-coding set (timed)

> About 12 hours, intermediate. Four classic frontend machine-coding rounds, each built first under a strict 90-minute timer, then refined. Machine coding decides many product-company loops, especially in India.

## Setup

```bash
npm create vite@latest machine-coding -- --template react-ts
cd machine-coding
npm i -D vitest @testing-library/react @testing-library/user-event jsdom
```

One folder per build under `src/builds/`. Keep a `TIMES.md` with your start time, finish time and what was missing when the timer ran out.

## How to run each round

1. **5 minutes:** read the brief, write down requirements and what you'll skip.
2. **10 minutes:** component tree and state shape on paper.
3. **60 minutes:** build the core path first, so something works early.
4. **15 minutes:** edge cases, keyboard support, a quick test.
5. **After the timer:** refine for an hour, then write the README (trade-offs, what you'd do with more time).

## The four builds

1. **Autocomplete.** Debounced fetch (300 ms); ignore stale responses (track the latest request id, or abort the previous request); keyboard navigation (arrows, Enter, Escape); highlight the matched part; ARIA combobox roles (`role="combobox"`, `aria-expanded`, `aria-activedescendant`, `role="listbox"`).
2. **Virtualised list of 100,000 rows with variable heights.** Render only visible rows plus a buffer; measure rows once rendered and keep an offset table; binary-search the offset table to find the first visible row on scroll; load more when near the end.
3. **Multi-step form.** Per-step validation (zod or hand-written), back and next without losing data, the draft saved to `localStorage` and restored, a summary step before submit.
4. **Kanban board.** Drag and drop between columns (the HTML drag-and-drop API or pointer events), plus a keyboard alternative (select a card, move it with buttons or arrow keys), and order preserved after reload.

A pattern you'll reuse in the autocomplete: ignore responses that arrive after a newer request.

```ts
let latest = 0;
export async function search(query: string, fetcher: (q: string) => Promise<string[]>, show: (r: string[]) => void) {
  const id = ++latest;
  const results = await fetcher(query);
  if (id === latest) show(results); // drop stale responses
}
```

## Stretch

- Nested comments with optimistic replies (and rollback on failure).
- A spreadsheet grid with formula cells and dependency-ordered recalculation.

## Common mistakes

- Starting with styling. Interviewers grade working behaviour first.
- Keeping derived state in `useState` and letting it drift out of sync.
- Forgetting keyboard and screen-reader users; it's often an explicit criterion.
- Debounce implemented inside the render so it resets every render (use `useRef` or `useMemo`).

## Prove it

- Each first version finished within 90 minutes, recorded in `TIMES.md`.
- Keyboard-only use works for all four.
- At least three component tests per build.
- A README per build listing trade-offs and next steps.

## In the interview

State the plan before coding, check in with the interviewer at each milestone, and say what you're leaving out. Practise more prompts in the [machine-coding bank](../../questions/machine-coding.json).
