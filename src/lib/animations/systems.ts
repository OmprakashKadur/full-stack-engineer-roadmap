import { arrow, box, conversation, text, WIDTH, type Animation, type Message, type Shape, type Step, type Tone } from "./scene";

function consistentHashing(): Animation {
  const C = { x: 122, y: 124, r: 72 };
  const OUT = 102;
  const keys = [35, 70, 110, 155, 185, 215, 245, 290, 340];
  const at = (deg: number, r = C.r) => ({ x: C.x + r * Math.sin((deg * Math.PI) / 180), y: C.y - r * Math.cos((deg * Math.PI) / 180) });
  const tones: Record<string, Tone> = { A: "info", B: "done", C: "plain", D: "mark" };
  const owner = (deg: number, servers: Record<string, number>) => {
    const sorted = Object.entries(servers).sort((a, b) => a[1] - b[1]);
    return (sorted.find(([, s]) => s >= deg) ?? sorted[0])[0];
  };
  const three = { A: 20, B: 140, C: 260 };
  const four = { ...three, D: 200 };
  const without = { A: 20, C: 260, D: 200 };
  const steps: Step[] = [];
  const show = (say: string, servers: Record<string, number>, o: { keys?: boolean; moved?: number[]; walk?: number; side?: string[]; gone?: string } = {}) => {
    const shapes: Shape[] = [box("ring", C.x - C.r, C.y - C.r, C.r * 2, C.r * 2, "", "dim", { r: C.r, hollow: true })];
    if (o.walk !== undefined) {
      const goal = servers[owner(o.walk, servers)];
      for (let d = o.walk + 8, i = 0; d < goal - 12; d += 14, i++) {
        const [p, q] = [at(d, C.r - 16), at(Math.min(d + 12, goal - 10), C.r - 16)];
        shapes.push(arrow(`walk${i}`, p.x, p.y, q.x, q.y, "info", { width: 2 }));
      }
    }
    if (o.keys !== false)
      keys.forEach((k, i) => {
        const p = at(k);
        const tone: Tone = o.moved?.includes(k) ? "mark" : o.walk === k ? "mark" : tones[owner(k, servers)];
        shapes.push(box(`k${i}`, p.x - 10, p.y - 10, 20, 20, String(i + 1), tone, { r: 10, size: 11 }));
      });
    Object.entries(servers).forEach(([n, deg]) => {
      const [p, edge] = [at(deg, OUT), at(deg, C.r - 5)];
      shapes.push(arrow(`t${n}`, p.x, p.y, edge.x, edge.y, tones[n], { head: false, width: 2 }));
      shapes.push(box(`s${n}`, p.x - 17, p.y - 15, 34, 30, n, tones[n], { size: 15, r: 5 }));
    });
    const load = Object.keys(servers).sort();
    shapes.push(text("lt", 236, 34, "Who has what?", { at: "start", size: 12, bold: true }));
    load.forEach((n, i) => {
      const mine = keys.flatMap((k, j) => (owner(k, servers) === n ? [j + 1] : []));
      shapes.push(text(`o${n}`, 236, 58 + i * 22, `${n}: ${o.keys === false ? "–" : mine.join(", ")}`, { at: "start", size: 13, tone: tones[n] === "mark" ? "plain" : tones[n] }));
    });
    (o.side ?? []).forEach((l, i) => shapes.push(text(`side${i}`, 236, 166 + i * 20, l, { at: "start", size: 12, bold: i === 0 })));
    steps.push({ say, shapes });
  };
  const moved = (a: Record<string, number>, b: Record<string, number>) => keys.filter((k) => owner(k, a) !== owner(k, b));
  const simple = keys.map((_, i) => i).filter((i) => i % 3 !== i % 4).length;
  const joined = moved(three, four);
  const left = moved(four, without);

  show("Data is to be spread over several servers. The simple way: `number % 3`. But with a 4th server it becomes `% 4`, and nearly **everything** belongs somewhere else. So we arrange it differently: on a **ring**.", three, { keys: false });
  show("Servers and data get a place on the same ring, calculated by a hash function. The rule: each piece of data belongs to the **next server clockwise**.", three, { walk: 35 });
  show("So each server looks after the stretch in front of it. Everybody who knows the ring can work it out, without asking a central place.", three);
  show(`Now server **D** joins. Who's affected? Only the stretch directly in front of D: numbers ${joined.map((k) => keys.indexOf(k) + 1).join(" and ")} move over. Everything else stays where it is.`, four, { moved: joined, side: [`${joined.length} of 9 move`, `With % it would`, `have been ${simple}`] });
  show(`And if **B** fails? Its stretch goes to the next server, D. Again only ${left.length} pieces move, and A and C don't notice a thing.`, without, { moved: left, side: [`${left.length} of 9 move`, "But D now has", "more than others"] });
  show("That's still a bit unfair: D carries B's whole load. The solution: each server gets **many small places** on the ring instead of one (virtual nodes), say 100. If one fails, its share is spread over all the others.", four, { side: ["In practice:", "100 or more places", "per server"] });

  return {
    id: "consistent-hashing",
    group: "Systems",
    title: "Consistent hashing",
    idea: "Put servers and data on the same ring. Each piece of data belongs to the next server clockwise. If a server comes or goes, only its neighbour's stretch changes.",
    height: 240,
    steps,
    why: `Imagine a round table with a cake on it. Each person eats the stretch up to their own seat. If somebody new sits down, they take part of **one** neighbour's stretch. The others go on eating.

**The numbers:** when going from N to N + 1 servers,
- with \`hash % N\`, about N ÷ (N + 1) of everything moves: with 10 servers, around **90%**
- on the ring, about 1 ÷ (N + 1): around **9%**

**Why is this so important?** With a cache, "moved" means "not there". If 90% is missing at the same moment, all the requests hit the database at once, and it goes down.

**Where you meet it:** Cassandra and DynamoDB, distributing caches, load balancers that always send the same user to the same server.

**Alternative:** a fixed number of slots, such as the 16,384 in Redis Cluster, and a table saying which server has which. Easier to control.`,
    interview: `"With hash modulo N, changing the number of servers moves almost all the keys. With a cache, that means a flood of misses. Consistent hashing puts servers and keys on a ring, using the same hash. A key belongs to the first server clockwise. If I add a server, it only takes over part of one neighbour's range, so about one over N of the keys move. To spread the load evenly, each server gets many virtual nodes on the ring. Then, if one fails, its keys are spread over all the others. Looking up is a binary search over the sorted positions."`,
    mistakes: [
      "Leaving out virtual nodes. Without them, a single server can easily have three times as much as another.",
      "Believing that it solves **hot keys**. If one key is wanted a million times, it still lies on one server.",
      "Forgetting that the data itself has to be copied. The ring only says where it *should* be.",
    ],
    questions: ["sd-015"],
  };
}

function lostUpdate(): Animation {
  const steps: Step[] = [];
  const show = (say: string, o: { balance: number; a?: string; b?: string; hot?: "a" | "b" | "both"; tone?: Tone; lock?: "a" | "b"; title: string; note?: string; noteTone?: Tone }) => {
    const shapes: Shape[] = [
      text("title", 180, 16, o.title, { size: 14, bold: true }),
      box("a", 10, 40, 100, 54, "Asha's phone", o.hot === "a" || o.hot === "both" ? "mark" : "plain", { size: 12, sub: o.a ?? " " }),
      box("b", 250, 40, 100, 54, "Ben's phone", o.hot === "b" || o.hot === "both" ? "mark" : "plain", { size: 12, sub: o.b ?? " " }),
      box("acc", 125, 122, 110, 58, `€${o.balance}`, o.tone ?? "plain", { size: 20, sub: "in the account" }),
      arrow("la", 70, 96, 122, 138, o.hot === "a" || o.hot === "both" ? "info" : "dim", { width: o.hot === "a" || o.hot === "both" ? 3 : 1.4 }),
      arrow("lb", 290, 96, 238, 138, o.hot === "b" || o.hot === "both" ? "info" : "dim", { width: o.hot === "b" || o.hot === "both" ? 3 : 1.4 }),
    ];
    if (o.lock) shapes.push(box("lock", o.lock === "a" ? 10 : 302, 100, 48, 22, "lock", "done", { size: 12 }));
    if (o.note) shapes.push(text("note", 180, 202, o.note, { size: 13, bold: true, tone: o.noteTone ?? "plain" }));
    steps.push({ say, shapes });
  };
  const bad = "Without protection";
  show("A shared account with €100. Asha and Ben each pay in €10, at exactly the same moment. Afterwards there should be **€120**.", { balance: 100, title: bad });
  show("Paying in is really **three** steps: read the balance, add to it, write it back. Asha's request reads: 100.", { balance: 100, a: "read: 100", hot: "a", title: bad });
  show("Before she can write, Ben's request reads too. He also sees 100. That's the dangerous gap.", { balance: 100, a: "read: 100", b: "read: 100", hot: "b", title: bad });
  show("Asha calculates 100 + 10, and writes 110. So far, everything looks right.", { balance: 110, a: "write: 110", b: "read: 100", hot: "a", title: bad });
  show("Ben calculates with his **old** number: 100 + 10. He also writes 110, and so wipes out Asha's €10. No error, no warning.", { balance: 110, a: "done", b: "write: 110", hot: "b", tone: "bad", title: bad, note: "€10 has disappeared", noteTone: "bad" });
  const good = "With a lock";
  show("Once more, with a **lock**: whoever wants to change the account has to hold it. There's only one.", { balance: 100, title: good });
  show("Asha gets the lock and reads 100. Ben has to **wait**, and can't read the old number at all.", { balance: 100, a: "read: 100", b: "waiting…", hot: "a", lock: "a", title: good });
  show("Asha writes 110 and gives the lock back.", { balance: 110, a: "write: 110", b: "waiting…", hot: "a", lock: "a", title: good });
  show("Now it's Ben's turn. He reads the **new** number, 110, and writes 120. Correct.", { balance: 120, a: "done", b: "write: 120", hot: "b", lock: "b", tone: "done", title: good, note: "€120, as it should be", noteTone: "done" });
  show("Better still, if possible: make **one** step out of the three. `SET balance = balance + 10`. The database does that in one go, so there's no gap in between.", { balance: 120, hot: "both", a: "+ 10", b: "+ 10", tone: "done", title: "In one step", note: "balance = balance + 10", noteTone: "done" });

  return {
    id: "race-condition",
    group: "Systems",
    title: "Race condition and locks",
    idea: "Two read the same old number, both calculate with it, and one overwrites the other. The remedy: one after the other, or everything in a single step.",
    height: 218,
    steps,
    why: `Like two people writing on the same shopping list at home: both see "2 apples", both cross it out and write "3 apples". But there should be 4.

**The pattern behind it:** *read → think → write*, and in between someone else can get in. You'll find it everywhere: stock, free seats, usernames, counters.

**Four ways to prevent it**

| Way | Good when |
|---|---|
| One step: \`SET x = x + 10\` | It can be expressed like that. Always try this first |
| Lock: \`SELECT … FOR UPDATE\` | The code has to think in between |
| Check the version: "only if it's still version 7" | Conflicts are rare, or a person is editing |
| Rule in the database: \`UNIQUE\`, \`CHECK\` | As a safety net, always |

**JavaScript too?** Yes. One thread doesn't help if there's an \`await\` between reading and writing. And with two servers, there are two threads anyway.`,
    interview: `"A race condition means the result depends on who's faster. The classic case is read, modify, write: two requests read 100, both add 10, both write 110, and one deposit is lost. The best fix is a single atomic operation, such as UPDATE accounts SET balance = balance + 10. If I need logic in between, I lock the row with SELECT FOR UPDATE, or use optimistic locking with a version number and retry. I also add constraints in the database as a safety net. Being in a transaction isn't enough: at the default level, Read Committed, this update can still be lost."`,
    mistakes: [
      "\"It's in a transaction, so it's safe.\" Not at the default isolation level.",
      "A lock in the program's memory, although there are several servers. Each has its own.",
      "Checking with `if` whether there's still one left, and *then* writing. That's exactly the gap.",
    ],
    questions: ["conc-001", "conc-003", "cs-018", "be-004"],
  };
}

function deadlock(): Animation {
  const steps: Step[] = [];
  const show = (say: string, o: { aHas?: string[]; bHas?: string[]; aWants?: string; bWants?: string; title: string; note?: string; tone?: Tone; aDone?: boolean; bDone?: boolean }) => {
    const spot = { L1: { x: 130, y: 44 }, L2: { x: 130, y: 144 } } as const;
    const name = { L1: "Account 1", L2: "Account 2" } as const;
    const A = { x: 10, y: 92 };
    const B = { x: 268, y: 92 };
    const shapes: Shape[] = [
      text("title", 180, 16, o.title, { size: 14, bold: true }),
      box("A", A.x, A.y, 82, 44, "Transfer A", o.aDone ? "done" : o.aWants ? (o.note ? "bad" : "info") : "plain", { size: 12.5, sub: o.aDone ? "finished" : "from 1 to 2" }),
      box("B", B.x, B.y, 82, 44, "Transfer B", o.bDone ? "done" : o.bWants ? (o.note ? "bad" : "info") : "plain", { size: 12.5, sub: o.bDone ? "finished" : "from 2 to 1" }),
    ];
    (["L1", "L2"] as const).forEach((l) => {
      const { x, y } = spot[l];
      const holder = o.aHas?.includes(l) ? "A" : o.bHas?.includes(l) ? "B" : null;
      shapes.push(box(l, x, y, 100, 40, name[l], holder ? "mark" : "plain", { sub: holder ? `locked by ${holder}` : "free" }));
      if (holder === "A") shapes.push(arrow(`h${l}`, A.x + 84, A.y + (l === "L1" ? 10 : 34), x - 3, y + 20, "done", { width: 3 }));
      if (holder === "B") shapes.push(arrow(`h${l}`, B.x - 2, B.y + (l === "L1" ? 10 : 34), x + 103, y + 20, "done", { width: 3 }));
      if (o.aWants === l) shapes.push(arrow(`wa${l}`, A.x + 84, A.y + (l === "L1" ? 10 : 34), x - 3, y + 20, o.note ? "bad" : "info", { dashed: true, width: 2 }));
      if (o.bWants === l) shapes.push(arrow(`wb${l}`, B.x - 2, B.y + (l === "L1" ? 10 : 34), x + 103, y + 20, o.note ? "bad" : "info", { dashed: true, width: 2 }));
    });
    if (o.note) shapes.push(text("note", 180, 208, o.note, { size: 13, bold: true, tone: o.tone ?? "bad" }));
    steps.push({ say, shapes });
  };
  const bad = "Each begins with \"its\" account";
  show("Two transfers at the same time: A from account 1 to 2, B from 2 to 1. Each has to lock **both** accounts, so that nothing gets in between.", { title: bad });
  show("A locks account 1, since that's where its money comes from.", { title: bad, aHas: ["L1"] });
  show("At the same moment, B locks account 2. Also no problem so far.", { title: bad, aHas: ["L1"], bHas: ["L2"] });
  show("Now A needs account 2 as well. That's locked, so A **waits** for B.", { title: bad, aHas: ["L1"], bHas: ["L2"], aWants: "L2" });
  show("And B needs account 1, so B waits for A. Each has what the other wants, and neither gives anything up. They'll stand there **for ever**: a deadlock.", { title: bad, aHas: ["L1"], bHas: ["L2"], aWants: "L2", bWants: "L1", note: "Nobody can go on" });
  const good = "Always the smaller number first";
  show("The solution is one simple rule for everyone: **always lock the account with the smaller number first**, whichever way the money flows.", { title: good });
  show("A locks account 1. B wants to begin with account 1 **too**, and waits, but with **empty hands**. That's the difference.", { title: good, aHas: ["L1"], bWants: "L1" });
  show("So account 2 is free, and A gets it without any problem.", { title: good, aHas: ["L1", "L2"], bWants: "L1" });
  show("A is finished and releases both. Now it's B's turn. A circle can't arise any more.", { title: good, aDone: true, bHas: ["L1", "L2"] });
  show("Both finished. And if you can't keep to an order? Then wait only for a limited time, let go of everything, and try again after a short random pause.", { title: good, aDone: true, bDone: true, note: "Both went through", tone: "done" });

  return {
    id: "deadlock",
    group: "Systems",
    title: "Deadlock",
    idea: "Two each hold what the other needs, and both wait for ever. If everyone takes the locks in the same order, it can't happen.",
    height: 222,
    steps,
    why: `Two people eat with **one** knife and **one** fork. One picks up the knife, the other the fork, and both wait. If the rule is "always the knife first", one person eats, then the other.

**Four conditions must all be true:**
1. Only one can have it at a time.
2. You hold on to one thing while waiting for another.
3. Nobody can take it away from you.
4. The waiting forms a **circle**.

It's enough to break **one** of them. The easiest is the fourth, with a fixed order.

**In the database:** Postgres notices the circle after about a second, ends one of the two and reports \`deadlock detected\`. So your program has to be able to **repeat** the transaction.

**How to avoid it:** the same order everywhere (\`ORDER BY id\` when locking), short transactions, and no waiting for other services while holding a lock.`,
    interview: `"A deadlock is a circle of waiting: A holds lock one and wants two, B holds two and wants one. Four conditions are needed: mutual exclusion, hold and wait, no preemption and circular wait. In practice, I break the circle by always taking locks in the same order, for example by account ID. I also keep transactions short. Databases detect deadlocks and abort one transaction, so I make the operation safe to retry. In application code, I use a timeout when taking the lock, rather than waiting for ever."`,
    mistakes: [
      "Only raising the timeout. The circle still arises, you just wait longer.",
      "Retrying at once without a random pause. Then both collide again and again.",
      "Overlooking hidden locks, for example from foreign keys or when updating many rows in a random order.",
    ],
    questions: ["conc-018", "cs-002", "conc-006"],
  };
}

function raft(): Animation {
  const C = { x: 108, y: 116, r: 78 };
  const pos = [0, 1, 2, 3, 4].map((i) => ({ x: C.x + C.r * Math.sin((i * 2 * Math.PI) / 5), y: C.y - C.r * Math.cos((i * 2 * Math.PI) / 5) }));
  const steps: Step[] = [];
  type State = { leader?: number; candidate?: number; dead?: number[]; votes?: number[]; send?: number[]; from?: number; logs: string[][]; committed?: number; term: number; side?: string[]; sideTone?: Tone };
  const show = (say: string, s: State) => {
    const shapes: Shape[] = [];
    const hub = s.from ?? s.leader ?? s.candidate;
    (s.send ?? []).forEach((i) => {
      const [a, b] = [pos[hub!], pos[i]];
      const d = Math.hypot(b.x - a.x, b.y - a.y);
      const cut = (p: typeof a, q: typeof a) => ({ x: p.x + ((q.x - p.x) / d) * 24, y: p.y + ((q.y - p.y) / d) * 24 });
      const [p, q] = [cut(a, b), cut(b, a)];
      shapes.push(arrow(`s${i}`, p.x, p.y, q.x, q.y, "info", { width: 2.2 }));
    });
    pos.forEach((p, i) => {
      const dead = s.dead?.includes(i);
      const tone: Tone = dead ? "bad" : i === s.leader ? "mark" : i === s.candidate ? "info" : s.votes?.includes(i) ? "done" : "plain";
      shapes.push(box(`n${i}`, p.x - 21, p.y - 21, 42, 42, dead ? "✕" : `${i + 1}`, tone, { r: 21, size: 15 }));
    });
    shapes.push(text("term", 214, 20, `Term ${s.term}`, { at: "start", size: 14, bold: true }));
    shapes.push(text("lt", 214, 42, "Log of each server", { at: "start", size: 11, tone: "dim" }));
    s.logs.forEach((log, i) => {
      const y = 54 + i * 25;
      shapes.push(text(`ln${i}`, 222, y + 10, String(i + 1), { size: 12, tone: s.dead?.includes(i) ? "bad" : "plain" }));
      log.forEach((e, j) => shapes.push(box(`e${i}-${j}`, 234 + j * 58, y, 54, 21, e, s.dead?.includes(i) ? "dim" : j < (s.committed ?? 0) ? "done" : "info", { size: 11.5 })));
    });
    (s.side ?? []).forEach((l, i) => shapes.push(text(`side${i}`, 214, 192 + i * 18, l, { at: "start", size: 12, bold: true, tone: s.sideTone ?? "plain" })));
    steps.push({ say, shapes });
  };
  const empty = [[], [], [], [], []] as string[][];
  show("Five servers are to store **the same thing**, even if one fails. The trick: one is the leader and decides the order. And whatever a **majority** (3 of 5) has, counts.", { term: 1, logs: empty });
  show("At first there's no leader. Each waits a **random** time. Server 1 is the first to lose patience, and stands for election: \"Please vote for me!\"", { term: 1, candidate: 0, send: [1, 2, 3, 4], logs: empty });
  show("Each server has **one** vote per term. Server 1 gets all five, and three would have been enough: it's the leader. Because everyone has only one vote, there can never be two leaders in the same term.", { term: 1, leader: 0, votes: [1, 2, 3, 4], logs: empty, side: ["5 of 5 votes"], sideTone: "done" });
  show("From now on, the leader regularly sends a sign of life. As long as it comes, the others stay calm.", { term: 1, leader: 0, send: [1, 2, 3, 4], logs: empty });
  show("A customer wants to save \"x = 5\". The leader writes it into its log, but **doesn't confirm it yet**. Then it sends it to everyone.", { term: 1, leader: 0, send: [1, 2, 3, 4], logs: [["x = 5"], [], [], [], []] });
  show("2 and 3 have saved it. With the leader that's 3 of 5: a majority. **Now it counts** (committed), and the customer gets \"saved\". 4 and 5 are slow, but nobody has to wait for them.", { term: 1, leader: 0, votes: [1, 2], logs: [["x = 5"], ["x = 5"], ["x = 5"], [], []], committed: 1, side: ["3 of 5 have it:", "confirmed"], sideTone: "done" });
  show("Then the leader **fails**. No more signs of life.", { term: 1, dead: [0], logs: [["x = 5"], ["x = 5"], ["x = 5"], [], []], committed: 1 });
  show("Server 4 is the first to notice, and stands for election. But its log is missing \"x = 5\". Servers 2 and 3 know more, and **refuse** to vote for it. So it only gets 2 votes.", { term: 2, dead: [0], candidate: 3, votes: [4], send: [1, 2, 4], logs: [["x = 5"], ["x = 5"], ["x = 5"], [], []], committed: 1, side: ["2 votes:", "not enough"], sideTone: "bad" });
  show("Server 2 tries next. It has everything that was confirmed, so it gets 4 votes. This rule is the core: **whoever lacks something confirmed can't become leader.** Nothing is lost.", { term: 3, dead: [0], leader: 1, votes: [2, 3, 4], logs: [["x = 5"], ["x = 5"], ["x = 5"], [], []], committed: 1, side: ["4 votes:", "new leader"], sideTone: "done" });
  show("The new leader brings 4 and 5 up to date, and goes on working. The customers noticed a pause of perhaps a second.", { term: 3, dead: [0], leader: 1, send: [2, 3, 4], logs: [["x = 5"], ["x = 5"], ["x = 5"], ["x = 5"], ["x = 5"]], committed: 1 });
  show("When server 1 comes back, it hears \"term 3\". Its own term was 1, so it's out of date: it steps back and follows. And if **three** fail? Then there's no majority, and the system would rather stop than say something wrong.", { term: 3, leader: 1, send: [0, 2, 3, 4], logs: empty.map(() => ["x = 5"]), committed: 1 });

  return {
    id: "raft",
    group: "Systems",
    title: "Raft: agreeing in spite of failures",
    idea: "The servers elect a leader. Something only counts once a majority has saved it, and only those who know everything confirmed can become the next leader.",
    height: 222,
    steps,
    why: `Imagine a **committee** of five. One person chairs it and takes the minutes. A decision is only valid when three have it in writing. If the chair falls ill, a new one is elected, but only somebody with complete minutes.

**Why a majority?** Two majorities of five always have **at least one person in common** (3 + 3 is more than 5). So there's always someone in the new majority who knows about the last decision. That's the whole secret.

| Servers | Majority | May fail |
|---|---|---|
| 3 | 2 | 1 |
| 5 | 3 | 2 |
| 6 | 4 | 2: no better than 5 |

**Why a random waiting time?** If all stood for election at the same moment, each would vote for itself, and nobody would win.

**Where you meet it:** etcd (the memory of Kubernetes), Consul, CockroachDB, Kafka (KRaft). You hardly ever build it yourself, but you should know what it costs: one round trip to a majority for each write.`,
    interview: `"Raft keeps a log identical on several servers. There's one leader per term, elected by a majority. All writes go through the leader, which sends them to the followers. As soon as a majority has stored an entry, it's committed and can be confirmed. If the leader fails, a follower whose timeout runs out starts an election. A server only votes for someone whose log is at least as up to date as its own, and since two majorities always overlap, a new leader has every committed entry. With five nodes, two may fail. If the majority is lost, it stops accepting writes: consistency before availability."`,
    mistakes: [
      "\"All servers have to confirm.\" No, a majority is enough. Otherwise a single slow one would hold up everything.",
      "Choosing an even number. Four servers tolerate as few failures as three.",
      "Using consensus for everything. It's for small, important things: who's the leader, what's the configuration?",
    ],
    questions: ["conc-010"],
  };
}

function kafka(): Animation {
  const parts = [
    ["a1", "a2", "a3"],
    ["b1", "b2"],
    ["c1", "c2", "c3"],
  ];
  const steps: Step[] = [];
  const show = (say: string, o: { parts?: string[][]; owner?: (number | null)[]; offset?: number[]; hot?: string; dead?: boolean; second?: boolean; title?: string; again?: string } = {}) => {
    const p = o.parts ?? parts;
    const owner = o.owner ?? [null, null, null];
    const offset = o.offset ?? [0, 0, 0];
    const who = [
      { id: "w1", name: "Consumer 1", y: 58 },
      { id: "w2", name: "Consumer 2", y: 132 },
    ];
    const shapes: Shape[] = [text("title", 118, 16, o.title ?? "Topic \"orders\"", { size: 13, bold: true })];
    p.forEach((list, i) => {
      const y = 36 + i * 56;
      shapes.push(box(`p${i}`, 6, y, 222, 40, "", "dim", { hollow: true }), text(`pn${i}`, 18, y + 20, String(i), { size: 13, bold: true, tone: "dim" }));
      list.forEach((m, j) => shapes.push(box(`m${m}`, 32 + j * 48, y + 6, 42, 28, m, o.hot === m ? "mark" : o.again === m ? "bad" : j < offset[i] ? "done" : "plain", { size: 12.5 })));
      const w = owner[i];
      if (w !== null) shapes.push(arrow(`o${i}`, 230, y + 20, 262, who[w].y + 21, "info", { width: 2 }));
    });
    if (o.second !== undefined)
      who.forEach((w, i) => {
        if (i === 1 && !o.second) return;
        const dead = i === 1 && o.dead;
        shapes.push(box(w.id, 264, w.y, 90, 42, w.name, dead ? "bad" : "plain", { size: 12.5, sub: dead ? "failed" : "shipping" }));
      });
    steps.push({ say, shapes });
  };
  show("A shop reports every order to Kafka. Kafka is a **diary**: new entries are added at the end, and nothing is crossed out. So that it can take in a lot, it consists of several volumes: **partitions**.", { parts: [[], [], []] });
  show("Which partition? The **key** decides. All about order A goes to 0, all about B to 1, all about C to 2. So everything about **one** order stays in the right sequence. Between different orders, there's no fixed sequence.");
  show("Now the shipping team reads along. It starts two consumers as a **group**. Kafka shares out the partitions: 0 and 1 to the first, 2 to the second. Each partition belongs to just **one** in the group.", { owner: [0, 0, 1], second: true });
  show("Consumer 1 reads a1 and deals with it. The message isn't deleted. The group only puts in a **bookmark** (offset): \"partition 0: read up to here\".", { owner: [0, 0, 1], second: true, hot: "a1" });
  show("So both work through their partitions in parallel, each with its own bookmarks. Another team, for example accounting, could read the same messages with bookmarks **of its own**.", { owner: [0, 0, 1], offset: [2, 1, 1], second: true });
  show("Consumer 2 is just dealing with c2, and **crashes** before it has moved the bookmark.", { owner: [0, 0, 1], offset: [2, 1, 1], second: true, dead: true, hot: "c2" });
  show("Kafka notices that there's no sign of life, and shares out again (rebalance). Partition 2 now belongs to consumer 1.", { owner: [0, 0, 0], offset: [3, 2, 1], second: true, dead: true });
  show("It continues from the bookmark, so c2 comes **once more**. That's called *at least once*. The program has to cope with it, for example by remembering the order number: \"I've already shipped that.\"", { owner: [0, 0, 0], offset: [3, 2, 1], second: true, dead: true, again: "c2" });
  show("Not fast enough? Add consumers, but at most as many as there are partitions. With 3 partitions, a fourth consumer would have nothing to do. So plan enough partitions from the start.", { owner: [0, 0, 0], offset: [3, 2, 3], second: false });

  return {
    id: "kafka",
    group: "Systems",
    title: "Kafka: partitions and consumer groups",
    idea: "A diary in several volumes. Writers add at the end, and every group of readers has its own bookmarks and shares out the volumes among its members.",
    height: 206,
    steps,
    why: `**The difference from an ordinary queue:** there, a message is a **parcel**: whoever collects it has it, and it's gone. Here it's a **diary**: anyone may read it, as often as they like, even last week's entries.

**Why is it so fast?** Adding at the end is the simplest thing a disk can do. And the partitions lie on different servers.

**Three rules you can derive everything from**
1. Order only exists **within** a partition. So choose the key by asking: what has to stay in order?
2. Each partition has at most one reader per group. So partitions are the limit for parallel work.
3. The bookmark is moved **after** the work → at least once, duplicates possible. *Before* the work → messages may get lost.

**When something falls behind:** *consumer lag* is the distance between the bookmark and the end. That's the number you should watch.`,
    interview: `"A Kafka topic is an append-only log, split into partitions. The key decides on the partition, and order is guaranteed only within one. Consumers work in groups: each partition is read by exactly one member of the group, so the number of partitions limits the parallelism. The group stores an offset per partition. If a consumer fails, its partitions are given to others, which go on from the last committed offset. A message may therefore be processed twice, so I make consumers idempotent. Unlike with a classic queue, messages stay, so other groups can read them too, or I can replay them."`,
    mistakes: [
      "Expecting order across the whole topic. It only exists per partition.",
      "Starting more consumers than partitions, and wondering why it doesn't get faster.",
      "Choosing a key where one value dominates (one large customer). Then one partition is overloaded and the others are idle.",
    ],
    questions: ["be-030", "be-017", "be-032", "mc-023"],
  };
}

function tokenBucket(): Animation {
  const cap = 5;
  let tokens = cap;
  const steps: Step[] = [];
  let history: boolean[] = [];
  const show = (say: string, time: string, o: { fresh?: number } = {}) => {
    const shapes: Shape[] = [
      text("time", 20, 18, `Time: ${time}`, { at: "start", size: 14, bold: true }),
      text("rate", 340, 18, "+1 token per second", { at: "end", size: 12, tone: "info" }),
      box("bucket", 110, 44, 140, 108, "", "plain", { hollow: true, r: 14 }),
      ...Array.from({ length: tokens }, (_, i) => {
        const row = i < 3 ? 0 : 1;
        const x = row === 0 ? 124 + i * 39 : 143 + (i - 3) * 39;
        return box(`tok${i}`, x, row === 0 ? 112 : 73, 34, 34, "●", o.fresh !== undefined && i >= tokens - o.fresh ? "done" : "mark", { r: 17, size: 12 });
      }),
      text("n", 180, 170, `${tokens} of ${cap} tokens`, { size: 13, bold: true, tone: tokens ? "plain" : "bad" }),
      text("hl", 10, 204, "Requests:", { at: "start", size: 12, bold: true }),
      ...history.map((ok, i) => box(`r${i}`, 78 + i * 27, 192, 24, 24, ok ? "✓" : "✕", ok ? "done" : "bad", { size: 13, r: 4 })),
    ];
    steps.push({ say, shapes });
  };
  const request = (n: number) => {
    for (let i = 0; i < n; i++) {
      const ok = tokens > 0;
      if (ok) tokens--;
      history = [...history, ok];
    }
  };
  show("Each customer gets a **bucket** with at most 5 tokens. Each request costs one. Every second, a new one drops in. No token, no answer.", "0 s");
  request(1);
  show("One request: take out a token, let it through. 4 are left.", "0 s");
  request(4);
  show("Then 4 at once, as when a page loads. All go through. Short **bursts are allowed**, and that's the advantage: real use is never even.", "0 s");
  request(2);
  show("Two more in the same second. The bucket is empty: rejected with **429 Too Many Requests**, along with a hint as to when to try again.", "0 s");
  tokens = 2;
  show("Two seconds later, 2 tokens have dropped in.", "2 s", { fresh: 2 });
  request(3);
  show("Three requests come: two go through, the third doesn't. So in the long run, it's never more than **one per second**.", "2 s");
  tokens = cap;
  show("Nothing happens for a minute. The bucket fills up, but only **to the top**: 5, not 60. Otherwise you could save up for days and then fire off everything at once.", "60 s", { fresh: 5 });
  show("In practice, there's no timer that drops in tokens. We store just two numbers: how many there were, and when. With the next request we **calculate**: `min(5, old + seconds passed × 1)`.", "60 s");

  return {
    id: "token-bucket",
    group: "Systems",
    title: "Rate limiting with a token bucket",
    idea: "Each request costs a token. Tokens come back at a steady pace, up to a maximum. So short bursts are fine, but not in the long run.",
    height: 226,
    steps,
    why: `Like pocket money: €1 every day, and at most €5 in the purse. You may spend €5 at once, but after that it's €1 a day.

**Two numbers decide everything:** the size of the bucket (*how big may a burst be?*) and the refill rate (*how many in the long run?*).

**Compared with others**

| Method | Problem |
|---|---|
| "100 per minute", counter reset on the minute | 100 at 11:59:59 and 100 at 12:00:00: 200 in one second |
| Remember every request of the last minute | Exact, but takes a lot of memory |
| **Token bucket** | Two numbers per customer, allows bursts |

**With several servers,** the two numbers belong in Redis, and reading and writing must be **one** step (a Lua script). Otherwise it's a race condition: two servers see the last token, and both take it.

**Where you meet it:** practically every public API. And the other way round: so that *you* don't call others too often.`,
    interview: `"I'd use a token bucket. Each client has a bucket with a capacity and a refill rate. A request takes one token; if there's none, it gets a 429 with a Retry-After header. That allows short bursts up to the capacity, but limits the average. I don't need a timer: I store the number of tokens and the time of the last update, and calculate the refill when a request comes. With several servers, I keep this in Redis and do read, calculate and write in one Lua script, so that it's atomic. And I decide what happens if Redis is down: let requests through, or block them."`,
    mistakes: [
      "Counting per IP address only. Behind one address, there can be a whole office.",
      "Reading the number from Redis, checking in the program, and then writing: two servers give out the same token.",
      "Answering 429 without saying when it makes sense to try again. Then clients just keep trying.",
    ],
    questions: ["sd-002", "lld-008"],
  };
}

function circuitBreaker(): Animation {
  const steps: Step[] = [];
  type S = "closed" | "open" | "half";
  const show = (say: string, state: S, o: { results?: string; call?: "ok" | "slow" | "blocked"; note?: string; tone?: Tone; down?: boolean } = {}) => {
    const states: [S, string, string, number][] = [
      ["closed", "Closed", "let through", 8],
      ["half", "Half-open", "try one", 130],
      ["open", "Open", "refuse at once", 252],
    ];
    const tone: Tone = o.call === "ok" ? "done" : o.call ? "bad" : "dim";
    const shapes: Shape[] = [
      ...states.map(([id, name, sub, x]) => box(`st${id}`, x, 10, 100, 46, name, state === id ? "mark" : "plain", { sub })),
      box("shop", 8, 92, 86, 46, "Your shop", "plain", { size: 12.5 }),
      box("fuse", 144, 92, 72, 46, "Fuse", state === "open" ? "bad" : state === "half" ? "info" : "done", { size: 12.5 }),
      box("rec", 262, 92, 90, 46, "Suggestions", o.down ? "bad" : "plain", { size: 12.5, sub: o.down ? "very slow" : "service" }),
      arrow("a1", 96, 115, 141, 115, o.call ? "info" : "dim", { width: o.call ? 2.6 : 1.4 }),
      o.call === "blocked" ? text("x", 238, 115, "✕", { size: 20, bold: true, tone: "bad" }) : arrow("a2", 218, 115, 259, 115, tone, { width: o.call ? 2.6 : 1.4 }),
      text("rl", 8, 164, "Last calls:", { at: "start", size: 12, bold: true }),
      ...[...(o.results ?? "")].map((c, i) => box(`res${i}`, 82 + i * 27, 152, 24, 24, c === "o" ? "✓" : "✕", c === "o" ? "done" : "bad", { size: 13, r: 4 })),
    ];
    if (o.note) shapes.push(text("note", 180, 200, o.note, { size: 13, bold: true, tone: o.tone ?? "plain" }));
    steps.push({ say, shapes });
  };
  show("Your shop asks another service for suggestions. In between sits a **fuse**, as in a house. Normally it's closed, and the current flows.", "closed", { call: "ok", results: "oooo", note: "Answer after 50 ms", tone: "done" });
  show("Now the service gets very slow. Each call waits 2 seconds until the time limit, and then fails. In this time, it holds on to a connection.", "closed", { call: "slow", results: "oooox", down: true, note: "Waited 2 seconds, then an error", tone: "bad" });
  show("The fuse counts along. **Half** of the last calls went wrong: that's enough.", "closed", { call: "slow", results: "ooooxxxx", down: true, note: "50% errors: limit reached", tone: "bad" });
  show("The fuse blows: **open**. From now on, we don't even ask. The answer \"not available\" comes at once, and we show bestsellers instead.", "open", { call: "blocked", results: "ooooxxxx", down: true, note: "Replacement after 1 ms", tone: "done" });
  show("That helps **both** sides. Your shop doesn't wait any more, so checkout goes on working. And the sick service gets some peace, rather than being flooded with more questions.", "open", { call: "blocked", results: "ooooxxxx", down: true, note: "Wait 30 seconds" });
  show("After 30 seconds: **half-open**. We let just **one** call through as a test. All the others still get the replacement.", "half", { call: "slow", results: "x", down: true, note: "Test failed: open again", tone: "bad" });
  show("Another 30 seconds later, the next test. This time the answer comes quickly.", "half", { call: "ok", results: "xo", note: "Test succeeded", tone: "done" });
  show("So the fuse **closes** again, and everything runs as before. Nobody had to get up at night.", "closed", { call: "ok", results: "o", note: "Back to normal", tone: "done" });

  return {
    id: "circuit-breaker",
    group: "Systems",
    title: "Circuit breaker",
    idea: "If a service fails again and again, stop asking it for a while. Answer at once with a replacement, and test now and then whether it's back.",
    height: 216,
    steps,
    why: `If a shop is closed, you don't stand at the door all day. You go away, and come back later to have a look.

**Why is slow worse than dead?** A dead service gives an error immediately. A slow one makes everybody wait. With 100 requests a second and 2 seconds of waiting, 200 are hanging at the same time. Then your own server is full, and **everything** stops, even what has nothing to do with it.

**What else belongs to it**
- **Time limit** on every call. Without it, the fuse has nothing to count.
- **A replacement:** saved data, bestsellers, or simply leaving the area out.
- **Limit per service** (bulkhead): at most 20 calls at once to this one.

**What to set:** from what share of errors (often 50%), over how many calls (not 1 of 2), how long to wait (30 s).

**Not for everything:** for payment there's no replacement. There, an honest "please try again later" is right.`,
    interview: `"A circuit breaker protects me from a failing dependency. Normally it's closed and calls go through, while it counts failures. If the failure rate goes over a limit, it opens: calls fail immediately without touching the network, and I return a fallback. After a pause it's half-open and lets a test call through. If this succeeds, it closes; if not, it opens again. The benefit is that slow calls don't use up my threads and connections, and the other service gets time to recover. I combine it with timeouts, and with retries only inside the breaker's limits."`,
    mistakes: [
      "Mixing up the words. **Closed** means the current flows; **open** means it's interrupted. As with an electric circuit.",
      "No time limit on the call itself. The breaker then learns of the problem far too late.",
      "Counting 404 or \"wrong input\" as a failure. The service is fine then, the question was wrong.",
    ],
    questions: ["be-011", "sd-034"],
  };
}

function canary(): Animation {
  const steps: Step[] = [];
  const show = (say: string, v2: number, o: { share?: number; errors?: string; tone?: Tone; title: string; bad?: boolean; starting?: number } = { title: "" }) => {
    const total = 10;
    const shapes: Shape[] = [
      text("title", 180, 16, o.title, { size: 14, bold: true }),
      ...Array.from({ length: total }, (_, i) => {
        const isNew = i < v2;
        const starting = i >= v2 && i < v2 + (o.starting ?? 0);
        return box(`p${i}`, 22 + (i % 5) * 65, 38 + Math.floor(i / 5) * 46, 56, 38, starting ? "…" : isNew ? "v2" : "v1", isNew ? (o.bad ? "bad" : "mark") : starting ? "dim" : "plain", { size: 14, sub: starting ? "starting" : undefined });
      }),
    ];
    if (o.share !== undefined) {
      const w = 316;
      shapes.push(
        text("sl", 22, 146, "Who gets which version?", { at: "start", size: 12, tone: "dim" }),
        box("bar1", 22, 156, w, 24, "", "plain", { r: 4 }),
        ...(o.share ? [box("bar2", 22, 156, (w * o.share) / 100, 24, "", o.bad ? "bad" : "mark", { r: 4 })] : []),
        text("pc", 338, 146, `${o.share}% v2`, { at: "end", size: 13, bold: true }),
      );
    }
    if (o.errors) shapes.push(text("err", 180, 200, o.errors, { size: 13, bold: true, tone: o.tone ?? "plain" }));
    steps.push({ say, shapes });
  };
  show("Ten copies of your service are running with version 1. Version 2 is to go live **without anyone noticing a break**. There are two good ways.", 0, { title: "Everything on v1" });
  const r = "Rolling: replace one after the other";
  show("**Rolling update.** First *one* new copy starts. It only gets visitors when it says \"I'm ready\" (readiness). Until then, the old ones do the work.", 0, { title: r, starting: 1 });
  show("It's ready, so an old one may finish its requests and stop. Then the next, and so on. There are always enough copies there.", 4, { title: r, starting: 1 });
  show("Finished. Simple, and included in Kubernetes. The weakness: it only looks at whether the copies are **running**, not whether they do the right thing. If v2 has a bug, soon **everybody** has it.", 10, { title: r, bad: true, errors: "A bug would now affect 100%", tone: "bad" });
  const c = "Canary: ask a few first";
  show("**Canary.** Miners used to take a canary along: it noticed bad air first. Here, one copy gets v2, and only **5%** of the visitors.", 1, { title: c, share: 5 });
  show("Now we wait and **compare**: does v2 make more errors than v1? Is it slower? v1 at the same time is the fair comparison, not v1 yesterday.", 1, { title: c, share: 5, errors: "v1: 0.1% errors, v2: 4% errors", tone: "bad", bad: true });
  show("4% errors: far too many. So **back** to 0%, automatically. Only a few visitors noticed anything, and only for a few minutes.", 0, { title: c, share: 0, errors: "Back to v1 after 5 minutes", tone: "done" });
  show("The bug is repaired. The second attempt: 5%, all good. Then 25% …", 3, { title: c, share: 25, errors: "v1: 0.1% errors, v2: 0.1% errors", tone: "done" });
  show("… then 50%, and finally 100%. At every stage there's a look at the numbers. It takes longer, perhaps an hour, but an error stays small.", 10, { title: c, share: 100, errors: "v2 is live", tone: "done" });

  return {
    id: "canary-deployment",
    group: "Systems",
    title: "Rolling update and canary",
    idea: "Don't replace everything at once. Rolling goes copy by copy. Canary first shows the new version to a few visitors, and only goes on if the numbers are right.",
    height: 216,
    steps,
    why: `When cooking for 100 guests, you taste it yourself before it's served.

| | Rolling | Blue-green | Canary |
|---|---|---|---|
| How | One after the other | Second complete environment, then switch | A few percent first |
| An error affects | More and more | Everybody at once, but back in seconds | Only a few |
| Costs | Hardly any | Twice the servers for a short time | Good metrics needed |

**What's often overlooked:** with all three, v1 and v2 run **at the same time** for a while, on the same database. So a change there must suit both: first add the new column, then use it, and only weeks later remove the old one.

**How many visitors do you need?** With 5% of 100 visitors, that's 5: it proves nothing. The canary needs enough traffic, or more time.

**Feature flags** go well with it: deploy the code switched off, and switch it on later for some. Then turning it off takes a second.`,
    interview: `"A rolling update replaces instances step by step, and readiness probes make sure that there's always enough capacity. But it only checks whether the process is healthy. With a canary, I send perhaps five percent of the traffic to the new version and compare its error rate and latency with the old one at the same time. If it's worse, it's rolled back automatically, and only a few users were affected. If it's fine, I raise the share in steps. Blue-green gives the fastest way back, but needs double the capacity. In all cases, both versions run in parallel, so database changes have to be backwards compatible."`,
    mistakes: [
      "Deleting or renaming a database column in the same deploy. The old version still needs it, and the way back is blocked.",
      "Only looking at errors. Fewer orders with 0 errors is also a bug.",
      "Having a way back that's never been tried out.",
    ],
    questions: ["ops-019", "ops-044", "ops-043"],
  };
}

function stampede(): Animation {
  const steps: Step[] = [];
  const show = (say: string, o: { cache?: "full" | "empty"; left?: string; dbLoad: number; hit?: number; waiting?: number; title: string; tone?: Tone; lock?: boolean }) => {
    const shapes: Shape[] = [
      text("title", 180, 16, o.title, { size: 14, bold: true }),
      ...Array.from({ length: 12 }, (_, i) => box(`u${i}`, 8 + (i % 3) * 26, 46 + Math.floor(i / 3) * 26, 22, 22, "", i < (o.waiting ?? 0) ? "info" : "plain", { r: 11 })),
      text("ul", 45, 164, "1,000 visitors", { size: 12, tone: "dim" }),
      box("cache", 136, 68, 84, 58, "Cache", o.cache === "empty" ? "bad" : "done", { sub: o.cache === "empty" ? "empty" : o.left }),
      box("db", 268, 68, 84, 58, "Database", o.dbLoad > 50 ? "bad" : "plain", { sub: `${o.dbLoad.toLocaleString("en")} ${o.dbLoad === 1 ? "query" : "queries"}` }),
      arrow("a1", 90, 97, 133, 97, "info", { width: 4 }),
    ];
    const n = o.dbLoad === 0 ? 0 : o.dbLoad === 1 ? 1 : 5;
    for (let i = 0; i < n; i++) shapes.push(arrow(`q${i}`, 223, 97 + (i - (n - 1) / 2) * 10, 265, 97 + (i - (n - 1) / 2) * 10, o.dbLoad > 50 ? "bad" : "done", { width: 2 }));
    if (o.lock) shapes.push(text("lock", 244, 142, "one fetches, the rest wait", { size: 12, bold: true, tone: "info" }));
    shapes.push(text("res", 180, 188, o.dbLoad > 50 ? "Database overloaded" : o.cache === "empty" ? "Database calm" : "Answer in 1 ms", { size: 13, bold: true, tone: o.dbLoad > 50 ? "bad" : "done" }));
    steps.push({ say, shapes });
  };
  const n = "Normal operation";
  show("A popular product. The first visitor looked it up in the database, and the answer was put into the **cache**. It's kept for 60 seconds. All others get it from there, in 1 ms.", { title: n, left: "45 s left", dbLoad: 0 });
  show("1,000 visitors a second, and the database has nothing to do. The time is running …", { title: n, left: "1 s left", dbLoad: 0 });
  const s = "The entry expires";
  show("Expired! In the next moment, 1,000 visitors ask at the same time. Each one sees \"empty\", and each thinks: **\"Then I'll fetch it.\"**", { title: s, cache: "empty", dbLoad: 1000 });
  show("1,000 identical queries hit the database. It gets slow, so fetching takes longer, so even more pile up. One expired entry can bring down the whole shop: a **cache stampede**.", { title: s, cache: "empty", dbLoad: 4000 });
  const l = "Remedy 1: only one fetches";
  show("**Only one may fetch.** The first visitor notes: \"I'm on it.\" The other 999 see that and wait a moment for *their* result.", { title: l, cache: "empty", dbLoad: 1, waiting: 11, lock: true });
  show("After 50 ms the answer is there, and everybody gets it. 1 query instead of 1,000.", { title: l, left: "60 s left", dbLoad: 0 });
  const st = "Remedy 2: hand out the old one";
  show("**Even better:** don't let it run out at all. When it's nearly time, everyone still gets the **old** answer at once, and one fetches the new one in the background. Nobody waits.", { title: st, left: "a little old", dbLoad: 1 });
  show("**Remedy 3:** don't let everything expire at the same moment. If 10,000 entries were stored at 12:00 with 60 seconds each, they all expire at 12:01. So add something random: 50 to 70 seconds.", { title: "Remedy 3: spread it out", left: "50 to 70 s", dbLoad: 1 });

  return {
    id: "cache-stampede",
    group: "Systems",
    title: "Cache stampede",
    idea: "If a popular cache entry expires, a thousand requests want to fetch the same thing at once. Let just one do it.",
    height: 204,
    steps,
    why: `Like in an office when the coffee's finished: if everyone gets up to make some, there's chaos in the kitchen. If one goes and the others wait, there's coffee in three minutes.

**How normal caching works (cache-aside):** look in the cache → not there → ask the database → put it into the cache. That's right as long as not too many do it *at the same time*.

**The remedies compared**

| | Who waits? | Note |
|---|---|---|
| Only one fetches (*single flight*) | Everybody, briefly | Per server it's a \`Map\` of promises; across servers a short lock in Redis |
| Hand out the old one (*stale-while-revalidate*) | Nobody | The data may be a few seconds old |
| Random expiry | – | Always sensible, one line of code |

**The same thing happens** after a restart with an empty cache. So warm it up before visitors come, or let them in slowly.`,
    interview: `"A cache stampede happens when a hot entry expires and all requests miss at the same time. They all go to the database with the same query, and it may collapse. I prevent this with request coalescing: the first one loads, and the others wait for the same promise. Across several servers, I use a short lock in Redis with an expiry. If slightly old data is acceptable, stale-while-revalidate is even better: everyone gets the old value immediately and one refreshes it in the background. I also add jitter to the TTL so that not all entries expire together."`,
    mistakes: [
      "Setting a lock without an expiry. If the one who's fetching crashes, everyone waits for ever.",
      "Storing \"not found\" nowhere. Then each request for a product that doesn't exist goes to the database.",
      "Simply raising the TTL. Then it happens less often, but just as hard.",
    ],
    questions: ["be-007", "conc-022", "sd-033"],
  };
}

function outbox(): Animation {
  const steps: Step[] = [];
  const show = (say: string, o: { order?: boolean; letter?: "new" | "sent"; broker?: number; mail?: number; crash?: "app" | "relay"; arrow?: "save" | "send" | "read" | "publish" | "deliver"; outbox: boolean; title: string; note?: string; tone?: Tone }) => {
    const hot = (k: string): [Tone, { width: number }] => (o.arrow === k ? ["info", { width: 3 }] : ["dim", { width: 1.4 }]);
    const shapes: Shape[] = [
      text("title", 180, 16, o.title, { size: 14, bold: true }),
      box("app", 8, 40, 84, 44, "Shop", o.crash === "app" ? "bad" : "plain", { sub: o.crash === "app" ? "crashed" : "your code" }),
      box("dbf", 132, 32, 100, 128, "", o.outbox && o.order && o.letter ? "done" : "dim", { hollow: true }),
      text("dbl", 182, 46, "Database", { size: 11, tone: "dim" }),
      box("orders", 142, 58, 80, 40, "Order 7", o.order ? "done" : "dim", { size: 12.5, sub: o.order ? "paid" : "not there" }),
      box("broker", 270, 40, 82, 44, "Queue", o.broker ? "mark" : "plain", { sub: `${o.broker ?? 0} ${o.broker === 1 ? "message" : "messages"}` }),
      box("ship", 270, 136, 82, 44, "Shipping", o.mail ? "done" : "plain", { sub: o.mail ? `${o.mail} parcel` : "waiting" }),
      arrow("save", 94, 62, 130, 76, ...hot("save")),
      arrow("deliver", 311, 86, 311, 133, ...hot("deliver")),
    ];
    if (o.outbox)
      shapes.push(
        box("out", 142, 108, 80, 42, "Outbox", o.letter === "new" ? "mark" : o.letter === "sent" ? "done" : "dim", { size: 12.5, sub: o.letter === "new" ? "1 letter" : o.letter === "sent" ? "sent ✓" : "empty" }),
        box("relay", 142, 184, 80, 40, "Messenger", o.crash === "relay" ? "bad" : "plain", { size: 12, sub: o.crash === "relay" ? "crashed" : "separate" }),
        arrow("read", 182, 152, 182, 181, ...hot("read")),
        arrow("publish", 224, 196, 268, 88, ...hot("publish")),
      );
    else {
      const [tone, { width }] = hot("send");
      shapes.push(
        arrow("send1", 50, 39, 50, 28, tone, { width, head: false }),
        arrow("send2", 50, 28, 311, 28, tone, { width, head: false }),
        arrow("send3", 311, 28, 311, 39, tone, { width }),
      );
    }
    if (o.note) shapes.push(text("note", 180, 244, o.note, { size: 13, bold: true, tone: o.tone ?? "plain" }));
    steps.push({ say, shapes });
  };
  const bad = "Save, then report it";
  show("After a payment, two things have to happen: **save** the order, and **tell** shipping through a queue. Two different systems.", { title: bad, outbox: false });
  show("First we save. That works.", { title: bad, outbox: false, order: true, arrow: "save" });
  show("And then, just before the report, the server **crashes**. The order's been paid for, but shipping never hears of it. The customer waits for ever.", { title: bad, outbox: false, order: true, crash: "app", note: "Paid, but never shipped", tone: "bad" });
  show("Do it the other way round? Then the report is out, saving fails, and something is shipped that nobody ordered. **No order of the two is safe.**", { title: "Report it, then save", outbox: false, broker: 1, arrow: "send", crash: "app", note: "Shipped, but never ordered", tone: "bad" });
  const good = "With an outbox";
  show("The trick: write **both into the same database**, in one transaction. The order, and a letter into the outgoing tray: the **outbox**. Either both are there, or neither is.", { title: good, outbox: true, order: true, letter: "new", arrow: "save" });
  show("If the shop crashes now, it doesn't matter. The letter is lying safely in the database.", { title: good, outbox: true, order: true, letter: "new", crash: "app" });
  show("A separate program, the **messenger**, looks in the tray every second, and takes the letter to the queue.", { title: good, outbox: true, order: true, letter: "new", broker: 1, arrow: "publish" });
  show("Then it ticks it off, and shipping packs the parcel.", { title: good, outbox: true, order: true, letter: "sent", mail: 1, arrow: "deliver", note: "Arrived", tone: "done" });
  show("And if the messenger crashes **after** delivering but **before** ticking it off? Then it delivers the letter once more. So shipping has to check: \"Have I already done order 7?\" Twice is harmless, never would be bad.", { title: good, outbox: true, order: true, letter: "new", broker: 1, mail: 1, crash: "relay", note: "Duplicate recognised: still 1 parcel", tone: "done" });

  return {
    id: "transactional-outbox",
    group: "Systems",
    title: "Transactional outbox",
    idea: "You can't safely save to two systems at once. So save the order and the message together in the database, and have the message delivered afterwards.",
    height: 260,
    steps,
    why: `Like in an office: you put the finished letter into your **outgoing tray**. Whether the postman comes in five minutes or in an hour isn't your problem. It's there, and won't be forgotten.

**The name of the problem:** *dual write*. It occurs whenever your code writes to two systems: database and queue, database and search index, database and cache.

**Why doesn't \`try / catch\` help?** Because a crash, a power cut or a killed container catches nothing. The program is simply gone, in the middle.

**How does the messenger work?**
- **Ask regularly:** \`SELECT … WHERE sent_at IS NULL … FOR UPDATE SKIP LOCKED\`. Simple, and enough for most.
- **Read along in the database's log** (Debezium). Faster, but one more system to look after.

**Don't forget:** delete sent letters after some days, and an alarm if the oldest unsent one is more than a minute old.`,
    interview: `"Saving to the database and publishing to a queue is a dual write: if the process dies in between, the two disagree. With the outbox pattern, I write the business change and the event in the same local transaction, the event into an outbox table. A separate relay reads the table, or the database log with CDC, publishes the events and marks them as sent. That guarantees at-least-once delivery, because the relay can crash between publishing and marking. So the consumers have to be idempotent, for example by storing the event ID in the same transaction as their own change."`,
    mistakes: [
      "Promising \"exactly once\". It's at least once, plus a recipient who recognises duplicates.",
      "Sending the message **inside** the transaction. If it's then rolled back, the message is out already.",
      "Forgetting to watch the messenger. If it stops, everything looks fine, but nothing gets shipped.",
    ],
    questions: ["be-008"],
  };
}

function oauth(): Animation {
  const messages: Message[] = [
    { from: 0, to: 1, text: "\"Sign me in\"", say: "Asha clicks on \"Sign in with Google\" in your app. Your app should find out who she is, but **never see her Google password**." },
    { from: 1, to: 0, text: "go to Google + hash", say: "Your app thinks up a random **secret** and keeps it. It only sends along its fingerprint (hash): from that, nobody can work out the secret. Then it sends the browser to Google." },
    { from: 0, to: 2, text: "here I am + hash", say: "The browser opens **Google's** page. You can tell from the address. Google remembers the fingerprint." },
    { from: 2, to: 0, text: "password? allow this app?", say: "Asha enters her password **at Google**, and sees what the app is asking for: \"may see your name and email\"." },
    { from: 0, to: 2, text: "yes", say: "She agrees." },
    { from: 2, to: 0, text: "back to the app + code", say: "Google sends the browser back with a **code**. It's like a cloakroom ticket: valid for about a minute, only once, and worth nothing by itself." },
    { from: 0, to: 1, text: "code", say: "The browser hands the ticket to your app. Up to here, everything went through the browser, where others might read along. That's why it was only a ticket." },
    { from: 1, to: 2, text: "code + the secret", say: "Now your app talks to Google **directly**, without the browser: \"Here's the ticket, and here's my secret.\" Google calculates the fingerprint and compares." },
    { from: 2, to: 1, text: "tokens", say: "It fits. So it's really the app that started it. Only now do the real keys come: an *ID token* (who is it?) and an *access token* (what may the app do?).", note: "Signed in" },
    { from: 1, to: 0, text: "session cookie", say: "Your app remembers Asha, and gives the browser a normal session cookie. The Google tokens **stay on the server**.", note: "A thief with only the code gets nothing" },
  ];
  const { steps, height } = conversation(["Browser", "Your app", "Google"], "Three are involved: Asha's browser, your app, and Google, where Asha has her account. This is the *Authorization Code Flow with PKCE*. It sounds difficult, but it's just a cloakroom with a ticket.", messages);
  if (steps[0].shapes.some((s) => s.t === "box" && s.x + s.w > WIDTH)) throw new Error("too wide");
  return {
    id: "oauth-pkce",
    group: "Systems",
    title: "\"Sign in with Google\": OAuth and PKCE",
    idea: "Your app never sees the password. It gets a ticket through the browser, and exchanges it directly with Google for the real keys.",
    height,
    steps,
    why: `**Why the detour with the code?** The address bar, the history and extensions can see what passes through the browser. If the real token passed through there, it could be stolen. A code without the secret is worthless.

**What does PKCE add?** (pronounced "pixy") It proves that the one who **exchanges** the ticket is the one who **started**. If somebody steals the code on the way, they're missing the secret.

**OAuth or OpenID Connect?**

| | Question | Gets |
|---|---|---|
| **OAuth 2.0** | "What **may** this app do?" | Access token |
| **OpenID Connect** | "**Who** is this?" | ID token |

"Sign in with …" is OpenID Connect, which is built on top of OAuth.

**Also important:** the \`state\` value. Your app sends something random along and compares it when the user returns. That prevents someone from slipping *their* sign-in to you. And Google only sends people back to addresses that were registered beforehand.`,
    interview: `"The user clicks sign in, and my app creates a random code verifier, sends its hash as the code challenge, plus a state value, and redirects to the provider. The user logs in there and gives consent, so my app never sees the password. The provider redirects back with a short-lived code. My backend checks the state, and exchanges the code together with the verifier directly with the provider. It gets an access token for calling APIs and, with OpenID Connect, an ID token that says who the user is. I verify its signature, issuer, audience and expiry, and then create my own session with an HttpOnly cookie."`,
    mistakes: [
      "Using the access token as proof of **who** someone is. That's what the ID token is for.",
      "Storing tokens in `localStorage`: any script that gets into the page can read them.",
      "Not checking the ID token (signature, for whom, until when), and simply believing what's in it.",
    ],
    questions: ["sec-003", "be-033"],
  };
}

export const systems: Animation[] = [
  lostUpdate(),
  deadlock(),
  stampede(),
  tokenBucket(),
  circuitBreaker(),
  consistentHashing(),
  kafka(),
  outbox(),
  raft(),
  canary(),
  oauth(),
];
