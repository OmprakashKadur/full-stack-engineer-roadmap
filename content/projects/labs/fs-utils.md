# Lab: JS/TS utilities from scratch

> About 10 hours, foundation level. You'll end with a typed, tested library of the utilities interviewers most often ask you to write live, and the muscle memory to rebuild each in under 15 minutes.

## Setup

```bash
mkdir fs-utils && cd fs-utils
npm init -y
npm i -D typescript vitest @types/node
npm i zod
npx tsc --init --strict --target es2022 --module nodenext
```

One file per utility in `src/`, one test file per utility in `test/`. Write the test first for each one; the tests are what make this a portfolio piece.

## Milestones

1. **debounce and throttle.** Support `leading`, `trailing` and `cancel()`. Test with `vi.useFakeTimers()` and `vi.advanceTimersByTime()`: never rely on real time. Edge cases: called once, called during the wait, `cancel` between calls, `this` and arguments preserved.
2. **Promise combinators.** `all`, `allSettled`, `race`. Keep results in input order even when promises resolve out of order; reject `all` on the first failure; handle an empty array (resolves to `[]` for `all`, never settles for `race`).
3. **deepClone.** Primitives, arrays, plain objects, `Date`, `Map`, `Set`, and cycles (a `WeakMap` from original to copy). Decide and document what you do with functions and class instances.
4. **EventEmitter.** `on`, `off`, `once`, `emit`. Removing a listener during `emit` must not skip the next one: iterate over a copy. `once` listeners must be removable with `off` using the original function.
5. **Typed fetch wrapper.** Timeout with `AbortController`, retries with exponential backoff and jitter on network errors and 5xx (never on 4xx), and response validation with a zod schema so the return type is inferred from the schema.
6. **memoize.** A `key` function option; a size limit with least-recently-used eviction is a good extension.

A starting point for the fetch wrapper's retry logic:

```ts
export async function withRetry<T>(fn: () => Promise<T>, attempts = 3, baseMs = 200): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (e) {
      lastError = e;
      if (i === attempts - 1) break;
      const delay = baseMs * 2 ** i * (0.5 + Math.random() / 2); // exponential backoff with jitter
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw lastError;
}
```

## Stretch

- A tiny `signal()` / `effect()` reactive system: effects re-run when a signal they read changes.
- A promise pool: run at most N async tasks at once and return results in input order.

## Common mistakes

- Debounce that loses `this` or the latest arguments.
- `Promise.all` that pushes results in completion order instead of input order.
- deepClone that recurses forever on cycles.
- Retrying non-idempotent requests (POST) without an idempotency key.

## Prove it

- Every function has tests with edge cases; timing tests use fake timers.
- Time yourself rebuilding each utility from a blank file. Note the times in the README; aim for under 15 minutes each.

## In the interview

Most frontend loops include one of these. Narrate edge cases before coding ("what should happen if it's called again during the wait?"), write the happy path, then handle the edge cases you listed. Practise with the [frontend question bank](../../questions/frontend.json).
