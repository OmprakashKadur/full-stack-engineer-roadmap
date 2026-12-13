import { arrow, box, cells, rowLayout, text, type Animation, type Shape, type Step, type Tone } from "./scene";

function binarySearch(): Animation {
  const a = [3, 7, 11, 15, 19, 24, 31, 38, 42, 57];
  const target = 31;
  const w = 31;
  const { middle } = rowLayout(a.length, { w });
  const steps: Step[] = [];
  const show = (say: string, lo: number, hi: number, mid: number | null, found = false) => {
    const shapes: Shape[] = [
      text("goal", 180, 22, `Looking for ${target}`, { size: 15, bold: true }),
      ...cells("c", a, 70, { w, index: true, tone: (i) => (i === mid ? (found ? "done" : "mark") : i < lo || i > hi ? "dim" : "plain") }),
      text("left", 180, 168, found ? "Found at index 6" : `${hi - lo + 1} numbers still possible`, { size: 13, tone: found ? "done" : "plain", bold: found }),
    ];
    if (!found) {
      shapes.push(text("lo", middle(lo), 54, lo === hi ? "low = high" : "low", { size: 12, bold: true, tone: "info" }));
      if (lo !== hi) shapes.push(text("hi", middle(hi), 54, "high", { size: 12, bold: true, tone: "info" }));
    }
    if (mid !== null) shapes.push(text("mid", middle(mid), 138, "middle", { size: 12, bold: true }));
    steps.push({ say, shapes });
  };

  let lo = 0;
  let hi = a.length - 1;
  show(`The numbers are **sorted**: that's the one thing this trick needs. We look for ${target}. It could be anywhere, so "low" and "high" mark the whole row.`, lo, hi, null);
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (a[mid] === target) {
      show(`The middle is index ${mid}, and there's ${a[mid]}. **Found**, after looking at ${steps.filter((s) => s.say.startsWith("The middle")).length + 1} of the 10 numbers.`, lo, hi, mid, true);
      break;
    }
    const smaller = a[mid] < target;
    show(
      `The middle is index ${mid}, with ${a[mid]}. ${a[mid]} is ${smaller ? "smaller" : "larger"} than ${target}, so ${target} can only be on the ${smaller ? "right" : "left"}. We never have to look at the other side again.`,
      lo,
      hi,
      mid,
    );
    if (smaller) lo = mid + 1;
    else hi = mid - 1;
    show(`So we move "${smaller ? "low" : "high"}" next to the middle. Only ${hi - lo + 1} ${hi - lo ? "numbers are" : "number is"} left.`, lo, hi, null);
  }
  steps.push({
    say: "Each look throws away half. That's why it stays fast however much there is: a million numbers need at most 20 looks, a billion need 30.",
    shapes: [
      text("goal", 180, 22, "Looks needed at most", { size: 15, bold: true }),
      ...[
        ["10", 4],
        ["1,000", 10],
        ["1 million", 20],
        ["1 billion", 30],
      ].flatMap(([n, looks], i) => [
        text(`n${i}`, 124, 58 + i * 34, `${n} numbers`, { at: "end", size: 12 }),
        box(`b${i}`, 134, 46 + i * 34, Number(looks) * 6, 24, "", "mark"),
        text(`l${i}`, 142 + Number(looks) * 6, 58 + i * 34, String(looks), { at: "start", size: 13, bold: true }),
      ]),
    ],
  });

  return {
    id: "binary-search",
    group: "Core basics",
    title: "Binary search",
    idea: "In a sorted list, look at the middle. It tells you which half to throw away. Repeat until one is left.",
    height: 190,
    steps,
    why: `You do this yourself with a dictionary: open it in the middle, see whether your word comes before or after, and forget the other half.

**Why so few looks?** Halving is powerful. 1,000,000 → 500,000 → 250,000 … after 20 halvings, one is left. In Big O terms: **O(log n)**.

**Where you meet it:** every database index, \`git bisect\` (which commit broke it?), and questions such as "what's the smallest server size that still works?". Those have no list at all, only a range in which the answer flips once from "no" to "yes".`,
    interview: `"Binary search works on anything sorted. I keep two borders, low and high, and look at the middle. If the middle is too small, the answer must be to the right, so low moves to middle plus one. Otherwise high moves to middle minus one. Each step halves what's left, so it's O(log n): about 20 steps for a million items. The condition is that the data is sorted. If I only search once, sorting first costs more than simply going through the list."`,
    mistakes: [
      "Using it on data that isn't sorted. It gives a wrong answer, not an error.",
      "Writing `low = mid` instead of `low = mid + 1`: with two numbers left, it can go round for ever.",
      "Mixing two versions: `while (low <= high)` goes with `high = mid - 1`. `while (low < high)` goes with `high = mid`.",
    ],
    questions: ["dsa-024", "dsa-006"],
  };
}

function hashMap(): Animation {
  const N = 6;
  const hash = (k: string) => [...k].reduce((s, c) => s + c.charCodeAt(0), 0) % N;
  const steps: Step[] = [];
  const buckets: [string, number][][] = Array.from({ length: N }, () => []);
  const show = (say: string, o: { key?: string; bucket?: number; entry?: string; tone?: Tone; formula?: string } = {}) => {
    const shapes: Shape[] = [
      box("key", 14, 10, 80, 32, o.key ?? "", o.key ? "mark" : "dim", { hollow: !o.key }),
      arrow("a1", 98, 26, 128, 26, o.key ? "plain" : "dim"),
      box("hash", 132, 10, 90, 32, "hash", o.formula ? "info" : "plain"),
      arrow("a2", 226, 26, 256, 26, o.bucket !== undefined ? "plain" : "dim"),
      box("num", 260, 10, 86, 32, o.bucket !== undefined ? `box ${o.bucket}` : "", o.bucket !== undefined ? "mark" : "dim", { hollow: o.bucket === undefined }),
    ];
    if (o.formula) shapes.push(text("formula", 180, 58, o.formula, { size: 11, mono: true }));
    buckets.forEach((list, b) => {
      const y = 76 + b * 32;
      shapes.push(box(`b${b}`, 14, y, 36, 27, String(b), o.bucket === b ? "mark" : "plain", { size: 12 }));
      if (!list.length) shapes.push(text(`e${b}`, 62, y + 14, "empty", { at: "start", size: 11, tone: "dim" }));
      list.forEach(([k, v], i) => {
        const x = 62 + i * 104;
        if (i) shapes.push(arrow(`l${k}`, x - 16, y + 13, x - 3, y + 13));
        shapes.push(box(`k${k}`, x, y, 86, 27, `${k}: ${v}`, o.entry === k ? (o.tone ?? "mark") : "plain", { size: 12 }));
      });
    });
    steps.push({ say, shapes });
  };
  const formula = (k: string) => `${[...k].map((c) => c.charCodeAt(0)).join("+")} = ${[...k].reduce((s, c) => s + c.charCodeAt(0), 0)}, ÷ ${N} leaves ${hash(k)}`;

  show("We want to store ages by name, and find them again **without searching**. Inside, a hash map is just a row of numbered boxes.");
  for (const [k, v] of [["asha", 31], ["ben", 27], ["cem", 45]] as [string, number][]) {
    const b = hash(k);
    const clash = buckets[b].length > 0;
    show(
      clash
        ? `"${k}" also leads to box ${b}, where "${buckets[b][0][0]}" already lives. That's a **collision**. It's normal: there are more possible names than boxes.`
        : k === "asha"
          ? `Store "asha". The **hash function** turns the name into a number. Here it adds up the letter codes and takes the rest after dividing by ${N}. The rest is the box number: ${b}.`
          : `Store "${k}". The same calculation says box ${b}. We go straight there.`,
      { key: k, bucket: b, formula: formula(k) },
    );
    buckets[b].push([k, v]);
    show(
      clash ? `No problem: the box holds a short list, and "${k}" is added to it, **together with its name**, so that we can tell them apart later.` : `The name and the age go into box ${b}.`,
      { key: k, bucket: b, entry: k },
    );
  }
  // Two names that share a box, to show a lookup with a collision.
  const shared = buckets.findIndex((l) => l.length > 1);
  if (shared < 0) throw new Error("hash map animation needs a collision");
  const [first, second] = buckets[shared];
  show(`Now find "${second[0]}". We don't go through all the boxes. We calculate again: same name, same number, box ${shared}.`, { key: second[0], bucket: shared, formula: formula(second[0]) });
  show(`In the box, compare the names. "${first[0]}"? No, not this one.`, { key: second[0], bucket: shared, entry: first[0], tone: "bad" });
  show(`"${second[0]}"? Yes: ${second[1]}. One calculation and two comparisons, and it'd be the same with a million names.`, { key: second[0], bucket: shared, entry: second[0], tone: "done" });
  show("When the boxes get too full, the map makes about twice as many and sorts everything in again. That takes a moment, but happens rarely, so on average each action stays quick.");

  return {
    id: "hash-map",
    group: "Core basics",
    title: "Hash map",
    idea: "Turn the key into a number, and the number says which box to look in. So you jump to the right place rather than searching for it.",
    height: 274,
    steps,
    why: `Think of a cloakroom: your ticket says 42, so nobody looks through all the coats.

**Why is it fast?** Calculating the box takes the same time whether there are 10 or 10 million entries. On average: **O(1)** for storing, finding and deleting.

**Why can it get slow?** If everything ends up in the *same* box, we're searching a list again: O(n). A good hash function spreads the keys evenly, and the map grows in time.

**Where you meet it:** \`Map\` and objects in JavaScript, \`dict\` in Python, caches, counting things, finding duplicates. In coding interviews, "have I seen this before?" is nearly always a hash map or a set.`,
    interview: `"A hash map stores pairs of key and value in an array of buckets. A hash function turns the key into a number, and the remainder after dividing by the number of buckets says where it goes. So finding something takes constant time on average, because I calculate the place instead of searching. Two keys can land in the same bucket. Then the bucket keeps a small list, and I compare the actual keys. When it gets too full, it's resized, usually doubled. The worst case is O(n), if everything collides. And it keeps no sorted order: for ranges, I'd use a tree."`,
    mistakes: [
      "Saying \"always O(1)\". It's O(1) **on average**; the worst case is O(n).",
      "Forgetting that the key itself is stored too. Without it, two keys in one box couldn't be told apart.",
      "Changing an object after using it as a key: its hash changes, and you won't find it any more.",
    ],
    questions: ["dsa-001", "cs-009"],
  };
}

function recursion(): Animation {
  const steps: Step[] = [];
  type Frame = { n: number; result?: number };
  const stack: Frame[] = [];
  const show = (say: string, tone: Tone = "mark", back?: string) => {
    const shapes: Shape[] = [
      box("c1", 10, 10, 340, 26, "fact(n):  if n is 1, return 1", stack.at(-1)?.n === 1 && !back ? "mark" : "plain", { mono: true, size: 12 }),
      box("c2", 10, 40, 340, 26, "          otherwise, return n × fact(n − 1)", "plain", { mono: true, size: 12 }),
      text("label", 180, 88, stack.length ? `Call stack: ${stack.length} waiting or working` : "Call stack: empty", { size: 12, tone: "dim" }),
    ];
    stack.forEach((f, i) => {
      const top = i === stack.length - 1;
      const label = f.result !== undefined ? `fact(${f.n}) = ${f.result}` : top && f.n !== 1 ? `fact(${f.n}) = ${f.n} × ?` : top ? `fact(${f.n})` : `fact(${f.n}) = ${f.n} × ?`;
      shapes.push(box(`f${f.n}`, 80, 236 - i * 38, 200, 33, label, top ? (f.result !== undefined ? "done" : tone) : "plain", { mono: true }));
    });
    if (back) shapes.push(text("back", 180, 104, back, { size: 13, bold: true, tone: "done" }));
    steps.push({ say, shapes });
  };
  const fact = (n: number): number => {
    stack.push({ n });
    if (n === 1) {
      show("fact(1) needs no help: the answer is simply 1. That's the **base case**, the point at which it stops. Without it, the pile would grow until the program crashes.");
      stack.at(-1)!.result = 1;
      show("fact(1) is finished and gives back 1.");
      stack.pop();
      return 1;
    }
    show(
      n === 4
        ? "We want 4 × 3 × 2 × 1. fact(4) says: \"That's 4 times fact(3). But I don't know fact(3) yet.\" So it has to **wait**."
        : `fact(${n}) is put **on top**. It needs fact(${n - 1}), so it waits too. The ones underneath remember where they were.`,
    );
    const below = fact(n - 1);
    stack.at(-1)!.result = n * below;
    show(`Back in fact(${n}). Now it knows fact(${n - 1}) = ${below}, so ${n} × ${below} = **${n * below}**. Finished, and it's taken off the pile.`, "done");
    stack.pop();
    return n * below;
  };
  const result = fact(4);
  show(`The pile is empty and the answer is ${result}. It went **down** to the smallest case, then **back up**, with each one finishing its own small calculation.`, "done", `fact(4) = ${result}`);

  return {
    id: "recursion",
    group: "Core basics",
    title: "Recursion and the call stack",
    idea: "A function solves a smaller version of the same problem by calling itself. Each call waits on a pile until the one above it is finished.",
    height: 280,
    steps,
    why: `Imagine standing in a queue and wanting to know your position. You ask the person in front, who asks the person in front of them … The first one says "I'm number 1", and the answer comes back, plus one each time.

**Two parts are always needed:** a **base case** that answers at once, and a step that makes the problem **smaller**.

**What does it cost?** Each waiting call takes up memory. 4 are nothing; 100,000 are a *stack overflow*. Then use a loop, with a list of your own as the pile.

**Where you meet it:** everything that contains itself. Folders within folders, comments with replies, HTML, JSON, trees and graphs.`,
    interview: `"Recursion means that a function calls itself with a smaller input until it reaches a base case that it can answer directly. Each call gets its own frame on the call stack, with its own variables, and waits for the one above. Then the results are combined on the way back up. I trust that the call for the smaller problem is right, and only think about my own level. The price is memory: the depth of the recursion. If the input can be very deep, I turn it into a loop with an explicit stack."`,
    mistakes: [
      "No base case, or one that's jumped over (`n === 1` when called with 0).",
      "Forgetting `return` in front of the recursive call, so the result is lost on the way up.",
      "Calculating the same thing again and again, as in simple Fibonacci. Remember results (memoisation).",
    ],
    questions: ["cs-024", "dsa-010", "dsa-003"],
  };
}

function slidingWindow(): Animation {
  const s = [..."abcabdec"];
  const { at } = rowLayout(s.length, { w: 38 });
  const steps: Step[] = [];
  let left = 0;
  let best = "";
  const seen = new Set<string>();
  const show = (say: string, right: number, bad?: number) => {
    const size = right - left + 1;
    const shapes: Shape[] = [
      text("title", 180, 18, "Longest part without a repeated letter", { size: 14, bold: true }),
      ...cells("c", s, 56, { w: 38, h: 38, size: 16, index: true, tone: (i) => (i === bad ? "bad" : i >= left && i <= right ? "mark" : "dim") }),
      text("win", 20, 140, `Window: ${s.slice(left, right + 1).join("") || "–"} (${Math.max(size, 0)})`, { at: "start", size: 14 }),
      text("best", 20, 164, `Best so far: ${best || "–"} (${best.length})`, { at: "start", size: 14, bold: true, tone: "done" }),
    ];
    if (size > 0) shapes.unshift(box("frame", at(left) - 5, 49, size * 42 + 6, 52, "", "info", { hollow: true, r: 10 }));
    steps.push({ say, shapes });
  };
  show("We look for the longest stretch in which no letter appears twice. Checking every stretch separately would be slow. Instead, we push **one window** across.", -1);
  for (let right = 0; right < s.length; right++) {
    const c = s[right];
    if (seen.has(c)) {
      const first = s.indexOf(c, left);
      show(`The next letter is "${c}", but there's already one in the window. A repeated letter isn't allowed.`, right, first);
      while (seen.has(c)) {
        seen.delete(s[left]);
        left++;
      }
      seen.add(c);
      show(`So the **left edge** moves until the old "${c}" is outside. We don't start from the beginning: what's left in the window is certainly fine.`, right);
    } else {
      seen.add(c);
      const now = s.slice(left, right + 1).join("");
      const better = now.length > best.length;
      if (better) best = now;
      show(
        right === 0
          ? `The **right edge** takes in "${c}". One letter, no repeat.`
          : `"${c}" is new, so the window grows to ${now.length}.${better ? " That's the longest so far, so we remember it." : ""}`,
        right,
      );
    }
  }
  show(`Finished: "${best}" with ${best.length} letters. Each letter went in once and out at most once, so it's one pass: **O(n)**.`, s.length - 1);

  return {
    id: "sliding-window",
    group: "Core basics",
    title: "Sliding window",
    idea: "Move a window over the data: the right edge takes things in, the left edge lets them go as soon as a rule is broken.",
    height: 184,
    steps,
    why: `**Why is it quicker?** The simple way tries every start and every end: for 10,000 letters, that's about 50 million stretches. The window never goes back, so it's about 20,000 steps.

**Why are we allowed to?** If "abca" contains a repeat, then everything that contains "abca" does too. So we needn't try any of it.

**How to recognise it in an interview:** "longest / shortest / number of … *contiguous* parts (substring, subarray) with a condition".

**Where you meet it:** rate limits ("100 requests in the last minute"), moving averages, TCP sending several packets before it waits.`,
    interview: `"I use a sliding window. The right edge moves forward one at a time and takes in the next letter. A set remembers which letters are inside. If the new one's already there, I move the left edge until it's gone. After each step, the window is valid, and I keep the largest size. Each letter enters once and leaves at most once, so it's O(n) time, and the memory is the number of different letters."`,
    mistakes: [
      "Emptying the window completely when there's a repeat. Only the left part has to go.",
      "Using it for sums with **negative numbers**: growing can then make the sum smaller, and the rule no longer works. Use prefix sums.",
      "Updating the best result while the window is still invalid.",
    ],
    questions: ["dsa-002"],
  };
}

function breadthFirst(): Animation {
  const pos: Record<string, [number, number]> = { A: [48, 92], B: [130, 46], C: [130, 138], D: [212, 46], E: [212, 138], F: [294, 92] };
  const links = ["AB", "AC", "BD", "CE", "BE", "DF", "EF"];
  const next = (n: string) => links.filter((l) => l.includes(n)).map((l) => l.replace(n, ""));
  const steps: Step[] = [];
  const dist: Record<string, number> = { A: 0 };
  const from: Record<string, string> = {};
  const done = new Set<string>();
  let queue = ["A"];
  const show = (say: string, now?: string, path: string[] = []) => {
    const onPath = (l: string) => path.some((p, i) => i && [p + path[i - 1], path[i - 1] + p].includes(l));
    const shapes: Shape[] = [
      ...links.map((l) => {
        const [[x1, y1], [x2, y2]] = [pos[l[0]], pos[l[1]]];
        return arrow(`l${l}`, x1, y1, x2, y2, onPath(l) ? "done" : "dim", { head: false, width: onPath(l) ? 4 : 1.5 });
      }),
      ...Object.entries(pos).map(([n, [x, y]]) =>
        box(`n${n}`, x - 21, y - 21, 42, 42, n, path.includes(n) ? "done" : n === now ? "mark" : done.has(n) ? "done" : n in dist ? "info" : "plain", {
          r: 21,
          size: 15,
          sub: n in dist ? String(dist[n]) : undefined,
        }),
      ),
      text("qt", 14, 198, "Queue:", { at: "start", size: 13, bold: true }),
      ...queue.map((n, i) => box(`q${n}`, 72 + i * 38, 182, 32, 32, n, "info")),
    ];
    if (!queue.length) shapes.push(text("qe", 74, 198, "empty", { at: "start", size: 12, tone: "dim" }));
    steps.push({ say, shapes });
  };
  show("Which is the shortest way from A to F? We put A into a **queue**, like at a till: first come, first served. The small number is the distance from A.");
  while (queue.length) {
    const n = queue[0];
    queue = queue.slice(1);
    const fresh = next(n).filter((m) => !(m in dist));
    for (const m of fresh) {
      dist[m] = dist[n] + 1;
      from[m] = n;
      queue.push(m);
    }
    const list = fresh.join(" and ");
    show(
      n === "F"
        ? "It's F's turn: that's our goal. Because we went ring by ring, there can't be a shorter way."
        : fresh.length
          ? `Take ${n} from the front. ${list} ${fresh.length > 1 ? "are" : "is"} new, so ${fresh.length > 1 ? "they join" : "it joins"} the back of the queue with distance ${dist[n] + 1}.`
          : `Take ${n}. Everything next to it is already known, so nothing new joins. Without this check, we'd go round in circles.`,
      n,
    );
    done.add(n);
    if (n === "F") break;
  }
  const path = ["F"];
  while (path[0] !== "A") path.unshift(from[path[0]]);
  show(`Each one remembers who found it. Going back from F gives the way: **${path.join(" → ")}**, ${dist.F} steps.`, undefined, path);

  return {
    id: "breadth-first-search",
    group: "Core basics",
    title: "Breadth-first search (BFS)",
    idea: "Explore in rings, like a wave in water: first everything one step away, then two, then three. So the first time you reach something, it's by the shortest way.",
    height: 222,
    steps,
    why: `**Why a queue?** Those found first are dealt with first. So all with distance 1 come before all with distance 2. If you take a **stack** instead (last in, first out), you run deep into one path: that's *depth-first search* (DFS).

| | BFS | DFS |
|---|---|---|
| Uses | Queue | Stack or recursion |
| Good for | Shortest way, "nearest" | "Is there a way?", cycles, order of tasks |
| Memory | Width of the graph | Depth of the graph |

**If the ways have different lengths** (roads in km), BFS isn't enough. Then you need Dijkstra, which uses a priority queue.

**Where you meet it:** friends of friends, web crawlers, mazes, "fewest moves".`,
    interview: `"BFS explores a graph level by level with a queue. I put the start in and mark it as visited. Then I take one from the front and add all its neighbours that I haven't seen. Because everything at distance one is handled before anything at distance two, the first time I reach the goal is the shortest way, as long as every edge counts the same. It's O(V + E), as I look at each node and each edge once. If I need the path itself, I remember for each node where I came from."`,
    mistakes: [
      "Marking as visited when **taking out** rather than when **putting in**. Then the same node gets into the queue many times.",
      "Using `array.shift()` as a queue in JavaScript for large inputs: each call moves everything. Use an index instead.",
      "Using BFS for shortest ways when the edges have different costs.",
    ],
    questions: ["dsa-016", "dsa-003"],
  };
}

function reverseList(): Animation {
  const v = ["1", "2", "3", "4"];
  const x = (i: number) => 34 + i * 82;
  const next: (number | null)[] = [1, 2, 3, null];
  const steps: Step[] = [];
  const show = (say: string, prev: number | null, cur: number | null, saved: number | null, hot?: number) => {
    const shapes: Shape[] = v.flatMap((value, i): Shape[] => {
      const node = box(`n${i}`, x(i), 66, 46, 42, value, i === cur ? "mark" : next[i] === i - 1 || (i === 0 && next[0] === null) ? "done" : "plain", { size: 16 });
      const to = next[i];
      const tone: Tone = i === hot ? "mark" : "plain";
      if (to === null) return [node, text(`end${i}`, i === 0 ? x(0) - 14 : x(i) + 60, 87, "∅", { size: 15, tone: "dim" })];
      return [node, to > i ? arrow(`f${i}`, x(i) + 48, 87, x(to) - 4, 87, tone, { width: 2 }) : arrow(`r${i}`, x(i) - 2, 87, x(to) + 50, 87, "done", { width: 2.4 })];
    });
    const label = (id: string, name: string, i: number | null, y: number, tone: Tone) =>
      shapes.push(text(id, i === null ? 30 : x(i) + 23, y, i === null ? `${name} = ∅` : name, { size: 13, bold: true, tone, at: i === null ? "start" : "middle" }));
    label("prev", "prev", prev, 130, "done");
    if (cur !== null) label("cur", "current", cur, 50, "plain");
    if (saved !== null) label("saved", "next", saved, 28, "info");
    steps.push({ say, shapes });
  };
  let prev: number | null = null;
  let cur: number | null = 0;
  show("Each box knows only the next one. We want all arrows to point the other way. We need no second list, just **three fingers**: previous, current and next.", prev, cur, null);
  while (cur !== null) {
    const after: number | null = next[cur];
    if (cur < 2)
      show(
        cur === 0
          ? `First put a finger on the next one${after === null ? "" : ` (${v[after]})`}. If we turned the arrow straight away, we'd **lose the rest** of the list.`
          : `Again: first remember the next one (${v[after!]}).`,
        prev,
        cur,
        after,
      );
    next[cur] = prev;
    show(cur === 0 ? "Now turn the arrow of 1 round. In front of it there's nothing, so it points to nothing: 1 will be the **last** one." : `Turn the arrow: ${v[cur]} now points back to ${v[prev!]}.`, prev, cur, after, cur);
    prev = cur;
    cur = after;
    if (cur !== null) show("Both fingers move one to the right, and the same again.", prev, cur, null);
  }
  show(`"Current" has reached the end. "Previous" stands on ${v[prev!]}: that's the new beginning. 4 → 3 → 2 → 1, one pass, no extra memory.`, prev, null, null);

  return {
    id: "reverse-linked-list",
    group: "Core basics",
    title: "Reversing a linked list",
    idea: "Go through the list once and turn each arrow round, but remember the next box first, or you'll lose the rest.",
    height: 150,
    steps,
    why: `A **linked list** is like a treasure hunt: each note only says where the next one is. You can't jump to number 50, but you can insert or remove something without moving the rest.

| | Array | Linked list |
|---|---|---|
| Element number 50 | At once | Walk 50 steps |
| Insert at the front | Move everything | At once |

**Why is this asked so often?** It's short, and shows whether you can think precisely about references. The order of four lines decides whether it works.

**Where you meet it:** the LRU cache, undo lists, blocks of memory. And "turn the second half round" is part of several harder questions.`,
    interview: `"I walk through the list with three pointers. For each node, I first save the next one, because I'm about to overwrite that link. Then the current node points to the previous one. Then both move on. When current is null, previous is the new head. It's O(n) time and O(1) memory. A recursive version is possible too, but takes O(n) memory on the call stack. An empty list and a single node work without special handling."`,
    mistakes: [
      "Turning the arrow before saving the next node: the rest of the list is gone.",
      "Returning `current` at the end. It's null; the new head is `previous`.",
      "Forgetting that the old first node must point to null, or the list runs in a circle.",
    ],
    questions: ["dsa-010", "dsa-023"],
  };
}

function coinChange(): Animation {
  const coins = [1, 3, 4];
  const amount = 6;
  const best: number[] = [0];
  const via: number[] = [0];
  const steps: Step[] = [];
  const { middle } = rowLayout(amount + 1, { w: 42 });
  const show = (say: string, now?: number, o: { from?: number[]; chosen?: number; path?: number[]; lines?: string[] } = {}) => {
    const values = Array.from({ length: amount + 1 }, (_, i) => (best[i] === undefined ? "?" : best[i]));
    const shapes: Shape[] = [
      text("coins", 180, 18, "Coins: 1, 3, 4. Make 6 with as few as possible.", { size: 13, bold: true }),
      text("la", 180, 42, "Amount", { size: 11, tone: "dim" }),
      ...values.map((_, i) => text(`a${i}`, middle(i), 60, String(i), { size: 13, tone: i === now ? "plain" : "dim", bold: i === now })),
      ...cells("c", values, 72, { w: 42, h: 38, size: 16, tone: (i) => (o.path?.includes(i) ? "done" : i === now ? "mark" : i === o.chosen ? "done" : o.from?.includes(i) ? "info" : best[i] === undefined ? "dim" : "plain") }),
      text("lb", 180, 126, "Fewest coins for this amount", { size: 11, tone: "dim" }),
      ...(o.lines ?? []).map((l, i) => text(`o${i}`, 180, 150 + i * 20, l, { size: 12.5, mono: true, bold: l.includes("←"), tone: l.includes("←") ? "done" : "plain" })),
    ];
    steps.push({ say, shapes });
  };
  show("Always taking the largest coin gives 4 + 1 + 1: three coins. But 3 + 3 needs only **two**. So greedy is wrong here. Instead, we solve every smaller amount first.", undefined, { lines: ["greedy: 4 + 1 + 1 = 3 coins", "better: 3 + 3 = 2 coins ←"] });
  show("We start with what's certain: for amount 0, we need 0 coins.", 0);
  for (let a = 1; a <= amount; a++) {
    const options = coins.filter((c) => c <= a).map((c) => ({ c, n: best[a - c] + 1 }));
    const top = options.reduce((x, y) => (y.n < x.n ? y : x));
    best[a] = top.n;
    via[a] = top.c;
    const lines = options.map(({ c, n }) => `last coin ${c}: best(${a - c}) + 1 = ${n}${c === top.c ? " ←" : ""}`);
    show(
      a === 1
        ? "Amount 1: the last coin can only be 1. Before it, there was amount 0, which needs 0 coins. So 0 + 1 = 1."
        : a === 3
          ? "Amount 3: the last coin is 1 or 3. With the 3, we come from amount 0, so it's just one coin. We take the **smaller** result."
          : a === amount
            ? "Amount 6: the last coin is 1, 3 or 4. We needn't think about what came before: the answers for 5, 3 and 2 are **already in the table**. The 3 wins: best(3) + 1 = 2."
            : `Amount ${a}: try every coin as the *last* one, look up the rest in the table, and take the best: ${best[a]}.`,
      a,
      { from: options.map((o) => a - o.c), chosen: a - top.c, lines },
    );
  }
  const path = [amount];
  const used: number[] = [];
  while (path[0] > 0) {
    used.push(via[path[0]]);
    path.unshift(path[0] - via[path[0]]);
  }
  show(`The answer is ${best[amount]}: ${used.join(" + ")}. Each small problem was solved **once** and then only looked up. That's all dynamic programming is.`, undefined, { path, lines: [`${used.join(" + ")} = ${amount} ←`] });

  return {
    id: "dynamic-programming",
    group: "Core basics",
    title: "Dynamic programming (coin change)",
    idea: "Solve the small problems first, write down the answers, and build the large one out of them. Never calculate the same thing twice.",
    height: 220,
    steps,
    why: `**What's 1+1+1+1+1?** Five. **And plus another 1?** Six, at once, because you *remembered* the five. That's dynamic programming.

**When does it fit?** Two signs:
1. The large answer is made up of answers to smaller versions of the same question.
2. The same small questions come up again and again.

**Four questions to find the solution:**
1. What does one cell mean? *"Fewest coins for amount a."*
2. How do I get it from earlier ones? *"Best of all coins: best(a − coin) + 1."*
3. What do I know for certain? *"best(0) = 0."*
4. In which order do I fill it in? *"From small to large."*

**Where you meet it:** comparing two texts (\`git diff\`), suggestions for typing errors, route planning.`,
    interview: `"Greedy doesn't work for every set of coins, and I can show that with 1, 3, 4 and amount 6. So I use dynamic programming. Let best of a be the fewest coins for amount a. The last coin is one of the given ones, so best of a is the minimum over all coins of best of a minus coin, plus one. The base is best of zero equals zero. I fill it from small to large. Amounts that can't be reached stay at infinity, and I return minus one for those. It takes amount times number of coins in time, and amount in memory."`,
    mistakes: [
      "Starting to write code before being able to say in one sentence what a cell means.",
      "Forgetting amounts that can't be made, for example 3 with only coins of 2.",
      "Believing that the largest coin first is always right. With euros or rupees it works, with other sets it doesn't.",
    ],
    questions: ["dsa-005", "dsa-027"],
  };
}

function lruCache(): Animation {
  const cap = 3;
  let order: string[] = [];
  const steps: Step[] = [];
  const show = (say: string, o: { hot?: string; out?: string; ask?: string; result?: string; tone?: Tone } = {}) => {
    const x = (i: number) => 24 + i * 108;
    const shapes: Shape[] = [
      text("ask", 180, 20, o.ask ?? "A cache with 3 places", { size: 15, bold: true, mono: !!o.ask }),
      text("new", x(0) + 48, 50, "used last", { size: 12, tone: "dim" }),
      text("old", x(2) + 48, 50, "next to go", { size: 12, tone: "dim" }),
      ...Array.from({ length: cap }, (_, i) => box(`s${i}`, x(i), 62, 96, 50, "", "dim", { hollow: true })),
      ...order.map((k, i) => box(`k${k}`, x(i), 62, 96, 50, k, o.hot === k ? (o.tone ?? "mark") : "plain", { size: 15 })),
      ...Array.from({ length: cap - 1 }, (_, i) => arrow(`a${i}`, x(i) + 97, 87, x(i + 1) - 1, 87, "dim")),
    ];
    if (o.out) shapes.push(box(`k${o.out}`, x(2), 124, 96, 34, o.out, "bad", { size: 14 }));
    if (o.result) shapes.push(text("res", 24, 142, o.result, { at: "start", size: 13, bold: true, tone: o.tone ?? "plain" }));
    steps.push({ say, shapes });
  };
  const open = (k: string, say: string) => {
    const hit = order.includes(k);
    let out: string | undefined;
    if (hit) order = [k, ...order.filter((o) => o !== k)];
    else {
      if (order.length === cap) {
        out = order.at(-1);
        order = order.slice(0, -1);
      }
      order = [k, ...order];
    }
    show(say, { hot: k, out, ask: `open("${k}")`, result: hit ? "Hit: no loading" : "Miss: load it", tone: hit ? "done" : "mark" });
  };
  show("A cache keeps a few things close at hand. It has only 3 places, so it has to decide **what goes** when something new comes. The rule: whatever hasn't been used for longest.");
  open("home", "Open \"home\". It isn't there yet (a **miss**), so load it and put it at the front.");
  open("news", "Open \"news\": also a miss. It goes to the front, and \"home\" moves back.");
  open("chat", "Open \"chat\". Now the cache is full.");
  open("home", "Open \"home\" again: it's there, a **hit**. It was just used, so it moves **to the front**. This is the step that makes it \"LRU\".");
  open("maps", "Open \"maps\". No room! The one at the back goes: \"news\", since it's not been used for longest. Without the last step, it would have been \"home\".");
  open("news", "Open \"news\": unlucky, we've just thrown it away. So it's loaded again, and \"chat\" goes.");
  show("Two things have to be quick: **finding** an entry (a hash map does that) and **moving it to the front** (a doubly linked list does that). Together, each action takes the same short time however large the cache is.");

  return {
    id: "lru-cache",
    group: "Core basics",
    title: "LRU cache",
    idea: "Keep only a few things at hand. When it's full, throw out whatever hasn't been used for the longest time.",
    height: 168,
    steps,
    why: `LRU = **least recently used**. It's like your desk: what you've just used lies on top, and what's right at the bottom goes back on the shelf.

**Why does it work?** What was needed a moment ago is often needed again soon. Not always, but often enough.

**Why two structures?**

| | Find by name | Move to the front |
|---|---|---|
| Hash map alone | Quick | It has no order |
| List alone | Search everything | Quick |
| **Both together** | Quick | Quick |

The map points directly to the node in the list. And the list is *doubly* linked, so that a node can be taken out without walking from the beginning.

**Where you meet it:** Redis (\`allkeys-lru\`), memory pages in the operating system, \`functools.lru_cache\` in Python.`,
    interview: `"I combine a hash map with a doubly linked list. The map leads from the key to the node in O(1). The list holds the order: just used at the front, longest unused at the back. With get, I find the node and move it to the front. With put, I insert at the front, and if it's over capacity, I remove the last node and delete its key from the map, which is why the node stores the key as well. Everything is O(1). In JavaScript, a Map alone will do, because it remembers the order of insertion: delete and set again moves it to the end."`,
    mistakes: [
      "Not moving the entry to the front when **reading**. Then it's just a queue (FIFO).",
      "Deleting the last node from the list but not from the map: a memory leak.",
      "Special cases at the beginning and end of the list. Two dummy nodes make them disappear.",
    ],
    questions: ["dsa-007", "lld-014", "py-024"],
  };
}

export const algorithms: Animation[] = [binarySearch(), hashMap(), recursion(), slidingWindow(), breadthFirst(), reverseList(), coinChange(), lruCache()];
