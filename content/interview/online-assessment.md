# Online assessments

> A timed, automatically graded test, usually the first step at large companies and the main filter for campus and early-career hiring in India. Nobody sees your reasoning, so **passing tests is all that counts.**

## The common formats

| Format | What to expect | Tip |
|---|---|---|
| **Two or three DSA problems** | 60–90 minutes on HackerRank, CodeSignal, Codility or similar | Easy to medium; the last may be hard |
| **Four problems, rising difficulty** | About 70 minutes; CodeSignal's general test is the best-known | Speed matters. Few people finish all four |
| **Progressive project** | One program built in four levels, each unlocking the next | Write clean code at level 1; you'll extend it |
| **DSA plus work simulation** | Coding, then workplace scenarios (Amazon is the best-known) | Read the company's published values first |
| **Aptitude plus coding** | Quantitative, logical and verbal sections, then easy coding (common at Indian IT services companies) | Practise aptitude separately: it has its own cut-off |
| **Multiple choice** | CS fundamentals, output prediction, SQL | Don't sink time into one question |

Read the invitation closely: languages allowed, whether you can leave the tab, camera rules, and whether **AI tools are banned (usually yes)**.

## The week before

1. Do the platform's practice test. Learn its editor, its input style and how to run custom tests.
2. Choose one language and stick with it.
3. Memorise your language's essentials: reading input, sorting with a comparator, heap, queue, binary search.
4. Do two timed mocks. Mix easy and medium problems from the [problem list](/problems).

## Reading input, ready to paste

Many Indian platforms give raw standard input instead of a function to fill in.

```ts
// Node: read all of stdin, then take numbers one by one
const data = require("fs").readFileSync(0, "utf8").split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const n = Number(next());
const nums = Array.from({ length: n }, () => Number(next()));
console.log(nums.reduce((a, b) => a + b, 0));
```

```python
import sys

data = iter(sys.stdin.read().split())
n = int(next(data))
nums = [int(next(data)) for _ in range(n)]
print(sum(nums))
```

## On the day

1. **Read every question first (3 minutes).** Do the easiest first; it isn't always question 1.
2. **Let the limits choose the algorithm:**

| Input size | You can afford | Think of |
|---|---|---|
| n ≤ 20 | O(2ⁿ) | Backtracking, bitmask |
| n ≤ 500 | O(n³) | Triple loop, some DP |
| n ≤ 5,000 | O(n²) | Two loops, 2-D DP |
| n ≤ 10⁵ to 10⁶ | O(n log n) or O(n) | Sort, heap, two pointers, hash map |
| n ≥ 10⁹ | O(log n) or O(1) | Binary search, maths |

3. **Submit a brute force early.** Partial credit is real: it often passes a third to half of the tests.
4. **Stuck for 15 minutes?** Move on and come back.
5. **Test the edges before submitting:** empty, one element, all the same, negatives, the maximum size.

## When hidden tests fail

| Symptom | Likely cause |
|---|---|
| Wrong answer on a few tests | An edge case: empty, duplicates, negatives, ties |
| Wrong answer on large tests | Integer overflow. In JavaScript, numbers above 2⁵³ need `BigInt` |
| Time limit exceeded | One factor of n too slow, or `shift()` / `includes()` / string building inside a loop |
| Runtime error | Index out of range, or recursion too deep (use an explicit stack) |

## Proctoring

Expect some mix of camera, screen recording, tab-switch logging, paste detection and comparison with other people's code. So:

- Close other apps and notifications. Use one monitor.
- Write code in the test's editor. Pasting from elsewhere gets flagged.
- Don't use AI or a friend. Beyond being dishonest, you'll meet the same kind of problem in the next round with someone watching.
- If your connection drops, screenshot it and email the recruiter straight away.

## Afterwards

Write down the questions the same day (for your own notes; don't publish them if you agreed not to). Solve whatever you missed. Many companies let you retry after 6 to 12 months, and some share one score across several employers, so don't take a shared test until you're ready.
