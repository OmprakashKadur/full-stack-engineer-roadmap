import { arrow, box, conversation, text, type Animation, type Shape, type Step, type Tone } from "./scene";

function eventLoop(): Animation {
  const code = ['log("A")', 'setTimeout(() => log("B"), 0)', 'promise.then(() => log("C"))', 'log("D")'];
  const steps: Step[] = [];
  const show = (say: string, o: { line?: number; stack?: string; micro?: string[]; tasks?: string[]; out?: string[]; hot?: "stack" | "micro" | "tasks" } = {}) => {
    const column = (id: "stack" | "micro" | "tasks", x: number, w: number, title: string, items: string[]): Shape[] => [
      text(`h${id}`, x + w / 2, 132, title, { size: 12, bold: true, tone: o.hot === id ? "plain" : "dim" }),
      box(`col${id}`, x, 144, w, 62, "", o.hot === id ? "info" : "dim", { hollow: true }),
      ...items.map((t, i) => box(`job${t}`, x + 8, 154 + i * 30, w - 16, 26, t, id === "stack" ? "mark" : "plain", { mono: true, size: 12 })),
    ];
    steps.push({
      say,
      shapes: [
        ...code.map((c, i) => box(`line${i}`, 10, 8 + i * 27, 340, 24, c, o.line === i ? "mark" : "plain", { mono: true, size: 12 })),
        ...column("stack", 10, 108, "Running now", o.stack ? [o.stack] : []),
        ...column("micro", 126, 108, "Promises", o.micro ?? []),
        ...column("tasks", 242, 108, "Timers, clicks", o.tasks ?? []),
        text("outl", 10, 228, "Printed:", { at: "start", size: 13, bold: true }),
        ...(o.out ?? []).map((c, i) => box(`out${c}`, 76 + i * 36, 214, 30, 28, c, "done", { size: 14 })),
      ],
    });
  };
  const B = 'log("B")';
  const C = 'log("C")';
  show("JavaScript has **one pair of hands**: it does one thing at a time. What has to wait goes into one of two waiting rooms. Guess first: in which order will the letters appear?");
  show("Line 1 is ordinary code. It runs at once and prints A.", { line: 0, stack: 'log("A")', hot: "stack", out: ["A"] });
  show("Line 2 says \"later\". Even with 0 milliseconds, it doesn't run now. It goes into the waiting room for **timers and clicks**.", { line: 1, tasks: [B], hot: "tasks", out: ["A"] });
  show("Line 3 also says \"later\". But promises have a waiting room **of their own** (the microtasks), and it has priority.", { line: 2, micro: [C], tasks: [B], hot: "micro", out: ["A"] });
  show("Line 4 is ordinary code again: D. So far, nobody from the waiting rooms has had a turn, because the code wasn't finished.", { line: 3, stack: 'log("D")', micro: [C], tasks: [B], hot: "stack", out: ["A", "D"] });
  show("Now the hands are free. The rule: first **everyone** from the promises room. C runs.", { stack: C, tasks: [B], hot: "micro", out: ["A", "D", "C"] });
  show("The promises room is empty. Only then comes **one** from the timers: B.", { stack: B, hot: "tasks", out: ["A", "D", "C", "B"] });
  show("The result is A, D, C, B. The event loop goes on like this for ever: finish the code, empty the promises, take one timer or click, and round again.", { out: ["A", "D", "C", "B"] });
  show("What that means for you: if your code calculates for 2 seconds, **nothing else** gets a turn. No click, no answer to other users. So keep each piece of work short.", { stack: "2 s of work", micro: ["waiting…"], tasks: ["click waits"], hot: "stack" });

  return {
    id: "event-loop",
    group: "Core basics",
    title: "The JavaScript event loop",
    idea: "JavaScript does one thing at a time. Whatever has to wait stands in a queue, and the event loop decides who's next: promises first, then timers and clicks.",
    height: 250,
    steps,
    why: `Think of a cook alone in a kitchen. While the water heats up, they don't stand next to it but chop vegetables. One person, but many dishes at once, because **waiting isn't work**.

**Who does the waiting?** The browser or Node (the operating system) waits for network, files and timers. When something's ready, it puts a note into the queue.

**Why two queues?** A promise usually belongs to what's just being done. It should be finished *before* the browser draws or takes the next click.

| | Runs | How many at a time |
|---|---|---|
| Ordinary code | At once | Until it's finished |
| Promises, \`queueMicrotask\` | Directly after it | **All** of them |
| \`setTimeout\`, clicks, network | Afterwards | **One**, then promises again |

**Where you meet it:** pages that freeze, servers that are suddenly slow for everyone, tests that only work "with a small timeout".`,
    interview: `"JavaScript runs on one thread with one call stack. Synchronous code runs to the end first. Asynchronous callbacks wait in queues. When the stack is empty, the event loop runs all microtasks, that is promise callbacks. Then it takes one macrotask, such as a timer or a click, and then all microtasks again. That's why a resolved promise always runs before setTimeout zero. In practice, it means: never block the thread with heavy calculation. I'd split it up or move it to a worker."`,
    mistakes: [
      "Thinking `setTimeout(fn, 0)` means \"immediately\". It means \"as soon as it's my turn\".",
      "Thinking `await` blocks the program. It only pauses **this** function; others go on.",
      "Microtasks that keep creating new microtasks: the timers never get a turn, and the page freezes.",
    ],
    questions: ["fe-001", "fe-028", "conc-019"],
  };
}

function tcp(): Animation {
  const { steps, height } = conversation(
    ["Your computer", "Server"],
    "The internet only promises to **try**: packets can get lost or arrive twice or in the wrong order. TCP makes a reliable line out of it. First, both sides have to say hello.",
    [
      { from: 0, to: 1, text: "SYN, my number: 100", say: "\"Hello, can you hear me? I start counting at 100.\" Each side counts its bytes, so that gaps are noticed. (Real numbers are random, so that nobody can guess them.)" },
      { from: 1, to: 0, text: "SYN + ACK 101, my number: 500", say: "\"Yes, I can hear you. I'm expecting 101 next. And I start at 500.\" So the server has understood, and asks back at the same time." },
      { from: 0, to: 1, text: "ACK 501", say: "\"I can hear you too.\" Now **both** know that both directions work. That's the three-way handshake, and it costs one round trip before any data flows.", note: "Connected" },
      { from: 0, to: 1, text: "data 101 to 200", say: "Now the real data. Each piece carries its number." },
      { from: 1, to: 0, text: "ACK 201", say: "\"Everything up to 200 is here, please go on from 201.\"" },
      { from: 0, to: 1, text: "data 201 to 300", lost: true, tone: "bad", say: "The next piece gets **lost** on the way, perhaps because a router was overloaded. Nobody tells us." },
      { from: 0, to: 1, text: "data 201 to 300, again", say: "But no confirmation comes. After a short wait, the computer sends the same piece again. Your program doesn't notice any of this." },
      { from: 1, to: 0, text: "ACK 301", say: "Arrived. If the first one did turn up late after all, the server would see from the number that it's a duplicate, and throw it away.", note: "Complete and in order" },
    ],
  );
  return {
    id: "tcp",
    group: "Core basics",
    title: "TCP: handshake and lost packets",
    idea: "Number everything, confirm everything, and send again whatever isn't confirmed. So an unreliable network becomes a reliable line.",
    height,
    steps,
    why: `It's like a phone call with a bad connection: "Can you hear me?" – "Yes, can you hear me?" – "Yes." Then you speak, and if there's no "mhm", you repeat.

**Why three messages and not two?** With two, the server wouldn't know whether its answer arrived. With three, both have proof in both directions.

**What it costs:** one round trip before the first byte. To a server 100 ms away, that's 100 ms, plus another one for encryption (TLS 1.3). That's why we **reuse** connections and put servers close to users.

**UDP** does without all that: just send. Good for calls and games, where a late packet is worthless anyway. HTTP/3 is built on UDP and adds reliability itself, separately for each stream.

**Not shown here:** TCP also starts slowly and speeds up, so as not to flood the network, and says goodbye properly at the end.`,
    interview: `"TCP gives me a reliable, ordered stream of bytes over a network that can lose packets. The connection starts with a three-way handshake: SYN, SYN-ACK, ACK. This way, both sides agree on starting numbers and know that both directions work. Every byte has a number, and the receiver confirms what it has. If no confirmation comes, the sender sends again. Duplicates are recognised by their number. It costs one round trip at the beginning, so I keep connections open. When speed is more important than completeness, for example in a call, UDP is the better choice."`,
    mistakes: [
      "Thinking TCP keeps **messages** apart. It's a stream of bytes: two sends can arrive as one piece, or one as two.",
      "Thinking a confirmed packet has been processed. It only reached the other computer, perhaps not the program.",
      "Opening a new connection for each request, and paying for the handshake every time.",
    ],
    questions: ["cs-021", "cs-004", "cs-008"],
  };
}

function typeUrl(): Animation {
  const parts: [string, string, number, number][] = [
    ["you", "Browser", 14, 108],
    ["dns", "DNS", 134, 14],
    ["cdn", "CDN", 134, 108],
    ["app", "App server", 254, 108],
    ["db", "Database", 254, 204],
  ];
  const W = 92;
  const H = 42;
  const links: Record<string, [number, number, number, number]> = {
    dns: [84, 104, 136, 60],
    cdn: [108, 129, 132, 129],
    app: [228, 129, 252, 129],
    db: [300, 152, 300, 202],
  };
  const back = (k: string): [number, number, number, number] => {
    const [a, b, c, d] = links[k];
    return [c, d, a, b];
  };
  const steps: Step[] = [];
  let total = 0;
  const show = (say: string, o: { hot?: string[]; link?: string; home?: boolean; label?: string; ms?: number; tone?: Tone } = {}) => {
    total += o.ms ?? 0;
    const shapes: Shape[] = [
      ...Object.entries(links).map(([k, l]) => (o.link === k ? arrow(`on${k}`, ...(o.home ? back(k) : l), o.home ? "done" : "info", { width: 3 }) : arrow(`l${k}`, ...l, "dim", { head: false, dashed: true }))),
      ...parts.map(([id, name, x, y]) => box(id, x, y, W, H, name, o.hot?.includes(id) ? (o.tone ?? "mark") : "plain", { size: 13 })),
      text("time", 14, 190, `${total} ms`, { at: "start", size: 22, bold: true }),
      text("timel", 14, 212, "since you pressed Enter", { at: "start", size: 11, tone: "dim" }),
    ];
    if (o.label) shapes.push(text("label", 14, 236, o.label, { at: "start", size: 13, bold: true, tone: o.home ? "done" : "info" }));
    steps.push({ say, shapes });
  };
  show("You type `shop.com` and press Enter. Half a second later, there's a page. What happened in between? We follow the request. (The times are typical examples.)", { hot: ["you"] });
  show("Computers don't find each other by names but by numbers. So first a question to **DNS**, the phone book of the internet: \"What's the address of shop.com?\"", { hot: ["dns"], link: "dns", label: "shop.com?", ms: 15 });
  show("The answer: `203.0.113.7`. The browser remembers it for a while, so next time this step is free.", { hot: ["you"], link: "dns", home: true, label: "203.0.113.7", ms: 15 });
  show("Now connect. First the **TCP** handshake: \"Can you hear me?\" At the other end is a CDN, a server close to you, so that it's only a short way.", { hot: ["cdn"], link: "cdn", label: "TCP: hello", ms: 20 });
  show("Then **TLS**, the S in HTTPS: the server proves with a certificate that it really is shop.com, and both agree on a secret key. From now on, nobody can read along.", { hot: ["you", "cdn"], link: "cdn", label: "TLS: certificate and key", ms: 20 });
  show("Only now the actual request: \"Please give me the home page.\" Pictures and scripts the CDN already has. But this page is personal, so it passes the request on.", { hot: ["cdn"], link: "cdn", label: "GET /", ms: 10 });
  show("The app server receives it: who are you (cookie)? What do you want to see?", { hot: ["app"], link: "app", label: "GET / passed on", ms: 40 });
  show("It asks the database for your orders. With an index, that takes a few milliseconds.", { hot: ["db"], link: "db", label: "SELECT …", ms: 5 });
  show("The data comes back, and the server builds the HTML out of it.", { hot: ["app"], link: "db", home: true, label: "rows", ms: 25 });
  show("The HTML travels back through the CDN to you. These are the first bytes you get.", { hot: ["you"], link: "cdn", home: true, label: "200 OK, HTML", ms: 50 });
  show("The browser reads the HTML, fetches styles, scripts and pictures (at the same time, over the **same** connection), works out where everything goes, and paints. **Now you see the page.**", { hot: ["you"], tone: "done", label: "Page visible", ms: 200 });

  return {
    id: "what-happens-when-you-type-a-url",
    group: "Core basics",
    title: "What happens when you type a URL",
    idea: "Find the address, connect, agree on a secret, ask for the page, and draw it. Five steps, and each one can be the slow one.",
    height: 250,
    steps,
    why: `It's the most popular warm-up question, because you can go **as deep as you like** anywhere. So give the overview first (one minute), then ask: "Where shall I go deeper?"

**A sentence to remember the order:** *Name → Connection → Encryption → Request → Page.* (DNS → TCP → TLS → HTTP → rendering)

**What does each step teach you about speed?**

| Slow at | What helps |
|---|---|
| DNS | Remembered answers, fewer different domains |
| TCP and TLS | Servers near the user, keep connections open |
| Server | Indexes, caches, fewer questions to the database |
| Drawing | Less JavaScript, smaller pictures |

**And if it doesn't work?** You can search for faults along the same chain: Does the name resolve? Can I connect? Is the certificate valid? What status code comes back?`,
    interview: `"First the browser needs the IP address, so it looks in its cache and then asks DNS. Then it opens a TCP connection, and with HTTPS there's a TLS handshake, in which the server proves who it is and both agree on keys. Then it sends an HTTP GET. Often a CDN or load balancer answers first. Static files come straight from there; anything personal goes on to the app server, which asks the database and builds the response. The browser parses the HTML, loads CSS, JavaScript and images, works out the layout and paints. I can go deeper anywhere: which part interests you?"`,
    mistakes: [
      "Getting lost in details for ten minutes at the first step. Overview first, then depth.",
      "Leaving out TLS, or putting it before TCP.",
      "Ending when the server has answered. The browser's part is often the slowest.",
    ],
    questions: ["ops-001", "cs-008", "fe-003"],
  };
}

function databaseIndex(): Animation {
  const leaves = [
    [3, 9, 14],
    [21, 25, 28],
    [34, 42, 47],
    [56, 63, 70],
  ];
  const target = 42;
  const LW = 80;
  const lx = (i: number) => 8 + i * 88;
  const steps: Step[] = [];
  const show = (say: string, o: { root?: Tone; inner?: number; leaf?: number; keys?: number[]; scan?: number; row?: boolean; links?: boolean; read?: string; path?: [boolean, number?, number?] } = {}) => {
    const [a, b, c] = o.path ?? [false];
    const inner = [
      { x: 52, label: "under 21 | from 21" },
      { x: 228, label: "under 56 | from 56" },
    ];
    const shapes: Shape[] = [
      box("root", 116, 10, 128, 32, "under 34 | from 34", o.root ?? "plain", { size: 11.5 }),
      ...inner.flatMap((n, i) => [
        arrow(`r${i}`, 180, 43, n.x + 40, 70, a && b === i ? "done" : "dim", { width: a && b === i ? 3 : 1.4 }),
        box(`in${i}`, n.x - 24, 72, 128, 32, n.label, o.inner === i ? "mark" : "plain", { size: 11.5 }),
      ]),
      ...leaves.flatMap((keys, i) => {
        const p = Math.floor(i / 2);
        const on = c === i;
        return [
          arrow(`i${i}`, inner[p].x + 40, 105, lx(i) + LW / 2, 134, on ? "done" : "dim", { width: on ? 3 : 1.4 }),
          ...keys.map((k, j) => box(`k${k}`, lx(i) + j * 27, 136, 26, 30, String(k), o.keys?.includes(k) ? "done" : o.leaf === i ? "mark" : "plain", { size: 12, r: 4 })),
        ];
      }),
      ...(o.links ? leaves.slice(1).map((_, i) => arrow(`s${i}`, lx(i) + LW - 22, 176, lx(i + 1) + 22, 176, "info", { width: 2 })) : []),
      text("tl", 8, 198, "Table (12 rows of millions, in no order)", { at: "start", size: 11, tone: "dim" }),
      ...[56, 9, 28, 70, 3, 42, 63, 21, 47, 14, 25, 34].map((k, i) =>
        box(`row${k}`, 8 + i * 29, 208, 26, 26, String(k), o.row && k === target ? "done" : o.scan !== undefined && i <= o.scan ? (k === target ? "done" : "bad") : "dim", { size: 11.5, r: 3 }),
      ),
    ];
    if (o.read) shapes.push(text("read", 352, 250, o.read, { at: "end", size: 13, bold: true, tone: "done" }));
    steps.push({ say, shapes });
  };
  show(`Find the customer with number ${target}. The table lies there in no particular order, as the rows arrived.`);
  show("**Without an index,** there's only one way: look at every row, from the beginning. With 10 million rows, that's 10 million looks.", { scan: 5 });
  show("**With an index,** there's a sorted tree beside the table, like the index at the back of a book. We begin at the top. Is 42 under 34, or from 34 upwards? From 34 upwards, so **right**.", { root: "mark", path: [false], read: "1 page read" });
  show("Next sign: under 56, or from 56? Under, so **left**. We've already ruled out three quarters.", { inner: 1, path: [true, 1], read: "2 pages read" });
  show("At the bottom are the actual numbers, sorted. There's 42.", { leaf: 2, keys: [target], path: [true, 1, 2], read: "3 pages read" });
  show("Beside each number is written **where the row lies** in the table. One more jump, and we have the customer.", { keys: [target], row: true, path: [true, 1, 2], read: "4 pages instead of all" });
  show("The bottom level is also linked sideways. So \"all from 25 to 47\" is easy: find the 25, then just **keep walking right**. A hash map can't do that.", { keys: [25, 28, 34, 42, 47], links: true });
  show("Here, each sign has 2 directions. In a real database it has **hundreds**. So 3 or 4 levels are enough for hundreds of millions of rows.", { links: true });
  show("The price: with each new row, the tree has to be updated too. So don't index every column, just those you search or sort by.");

  return {
    id: "database-index",
    group: "Core basics",
    title: "Database index (B+ tree)",
    idea: "A sorted tree beside the table. At each level, a sign says which way to go, so three or four steps are enough instead of reading everything.",
    height: 262,
    steps,
    why: `Without its index, you'd have to read a whole book to find every page about "deadlock".

**Why a wide, flat tree?** Data is read in blocks (pages) of 8 or 16 KB, and each read is slow compared to calculating. A page has room for hundreds of signs. 300 × 300 × 300 = 27 million after three levels. A binary tree would need about 25.

**When an index doesn't help**
- \`WHERE lower(email) = …\`: the index is sorted by \`email\`, not by \`lower(email)\`.
- \`LIKE '%son'\`: a phone book doesn't help you find names that *end* in "son".
- The condition fits half of the table: then reading everything is quicker.

**Several columns:** \`(city, name)\` is sorted by city, and *within* it by name. It helps with "city" or "city and name", but not with "name" alone.

**Where you meet it:** the most common reason for slow pages is a missing index. \`EXPLAIN ANALYZE\` shows whether one is used.`,
    interview: `"An index is a second, sorted structure beside the table, usually a B plus tree. Instead of reading all rows, the database walks from the root to a leaf, and each page narrows it down by a factor of a few hundred. So three or four page reads are enough even for very large tables. The leaves hold the values in order with a pointer to the row, and are linked, so ranges and sorting work too. In return, every write has to update the index, and it takes up space. So I index what's in WHERE, JOIN and ORDER BY, and check with EXPLAIN that it's really used."`,
    mistakes: [
      "Indexing every column \"to be safe\": writing gets slower, and most of them are never used.",
      "Putting the columns in the wrong order. First those compared with `=`, then the one for the range or sorting.",
      "Believing an index is always used. The database calculates, and sometimes reading everything is cheaper.",
    ],
    questions: ["be-003", "cs-009", "sql-024"],
  };
}

function reactRender(): Animation {
  const steps: Step[] = [];
  type Node = [id: string, label: string, x: number, y: number, parent?: string];
  const tree: Node[] = [
    ["app", "Page", 62, 34],
    ["search", "Search", 10, 88, "app"],
    ["list", "List", 106, 88, "app"],
    ["a", "Asha", 4, 146, "list"],
    ["b", "Ben", 64, 146, "list"],
    ["c", "Cem", 124, 146, "list"],
  ];
  const show = (say: string, o: { hot?: string[]; same?: string[]; likes?: [number, number]; dom?: "bad" | "done"; state?: boolean; bottom?: string; tone?: Tone } = {}) => {
    const [calc, real] = o.likes ?? [3, 3];
    const size = (id: string) => (["a", "b", "c"].includes(id) ? 54 : 70);
    const shapes: Shape[] = [
      text("lt", 92, 14, "What React calculates", { size: 12, bold: true }),
      text("rt", 278, 14, "The real page", { size: 12, bold: true }),
      arrow("sep", 188, 8, 188, 206, "dim", { head: false, dashed: true }),
      ...tree.flatMap(([id, label, x, y, parent]): Shape[] => {
        const p = tree.find((n) => n[0] === parent);
        const tone: Tone = o.hot?.includes(id) ? "mark" : o.same?.includes(id) ? "done" : "plain";
        const count = id === "a" ? 1 : id === "b" ? calc : id === "c" ? 5 : undefined;
        const b = box(id, x, y, size(id), 38, label, tone, { size: 12, sub: count === undefined ? undefined : `${count} likes` });
        return p ? [arrow(`l${id}`, p[2] + 35, p[3] + 38, x + size(id) / 2, y, "dim", { head: false }), b] : [b];
      }),
      box("d0", 204, 30, 148, 30, "Search field", "plain", { size: 12 }),
      box("d1", 204, 68, 148, 30, "Asha, 1 like", "plain", { size: 12 }),
      box("d2", 204, 106, 148, 30, `Ben, ${real} likes`, o.dom ?? "plain", { size: 12 }),
      box("d3", 204, 144, 148, 30, "Cem, 5 likes", "plain", { size: 12 }),
    ];
    if (o.state) shapes.push(text("st", 137, 60, "new state", { size: 10.5, bold: true, tone: "info", at: "start" }));
    if (o.bottom) shapes.push(text("bottom", 180, 216, o.bottom, { size: 13, bold: true, tone: o.tone ?? "info" }));
    steps.push({ say, shapes });
  };
  show("On the left, the components as functions. On the right, the real page. The likes are stored as **state** in `List`. Now someone clicks \"like\" on Ben.");
  show("`setLikes(4)` doesn't change the page. It only **notes** that something's different, and asks for a new drawing. Several changes in a row are collected.", { hot: ["list"], state: true, bottom: "setLikes(4): noted" });
  show("**Step 1, rendering.** React calls `List` again, and then everything **underneath** it. `Search` and `Page` aren't touched, because they're not below `List`. So where you keep state decides how much is recalculated.", { hot: ["list", "a", "b", "c"], likes: [4, 3], bottom: "Step 1: 4 functions called" });
  show("The result is only a description, a light object in memory: \"Ben should have 4 likes\". The real page **still** says 3.", { hot: ["b"], likes: [4, 3], dom: "bad", bottom: "Description: 4, page: 3", tone: "plain" });
  show("**Step 2, comparing.** React lays the old and the new description side by side. Asha: the same. Cem: the same. Ben: the text is different.", { same: ["a", "c"], hot: ["b"], likes: [4, 3], bottom: "Step 2: one difference" });
  show("**Step 3, the page.** Only this one text is changed. The rest isn't touched: the text in the search field and the scroll position remain.", { likes: [4, 4], dom: "done", bottom: "Step 3: one text changed", tone: "done" });
  show("In lists, React recognises an element by its **key**. With the ID as the key, it knows: \"That's still Ben\", even if a new person is added at the top. With the position as the key, it would mix everybody up.", { same: ["a", "b", "c"], likes: [4, 4], bottom: "key = who is it?", tone: "done" });
  show("So \"rendering\" doesn't mean \"changing the page\". It means **calculating**. That's often cheap. It only gets slow with a lot of components, or with expensive calculations inside them.", { likes: [4, 4] });

  return {
    id: "react-rendering",
    group: "Core basics",
    title: "How React updates the page",
    idea: "When state changes, React calculates what the page should look like, compares it with before, and only changes the difference.",
    height: 230,
    steps,
    why: `Imagine an architect. If a window is moved, they draw a **new plan**, lay it over the old one, and tell the builders only: "move this window". Nobody tears the house down.

**Why this detour?** You describe what it should look like, and needn't think about how to get there. Changing the real page is expensive, because the browser may have to lay it out again. Comparing objects is cheap.

**When is a component called again?**
1. Its own state has changed.
2. Its parent was called again (even if the props are the same).
3. A context that it reads has changed.

**How to make it faster, in this order**
1. Move state down, to where it's needed.
2. Don't draw what nobody sees (long lists).
3. \`memo\` and \`useMemo\`, or the React Compiler, which does that for you.`,
    interview: `"A state change triggers a render: React calls that component and everything below it, and gets a new description of the UI. That's the render phase, and it doesn't touch the DOM. Then React compares it with the previous one, which is called reconciliation, and in the commit phase it applies only the differences. In lists, keys tell React which element is which, so I use stable IDs and not the index. Re-rendering is usually cheap. When it isn't, I first move the state closer to where it's used, and only then think about memo."`,
    mistakes: [
      "\"Re-rendering means that the DOM is rebuilt.\" No: the function is called, and the DOM only changes where something is different.",
      "Using the index as key in lists that are sorted or extended. Then text typed into Ben's field suddenly appears at Asha's.",
      "Changing state directly (`likes.push(…)`). React sees the same object and does nothing.",
    ],
    questions: ["fe-004"],
  };
}

export const web: Animation[] = [eventLoop(), typeUrl(), tcp(), databaseIndex(), reactRender()];
