import { arrow, box, text, type Animation, type Shape, type Step, type Tone } from "./scene";

const softmax = (scores: number[]) => {
  const e = scores.map(Math.exp);
  const sum = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / sum);
};

function attention(): Animation {
  const words = ["The", "cat", "drank", "milk", "because", "it", "was", "thirsty"];
  const scores = [0.1, 3.2, 1.0, 1.6, 0.2, 1.2, 0.3, 2.0];
  const weights = softmax(scores);
  const w = [36, 34, 46, 36, 58, 28, 36, 52];
  const gap = (350 - w.reduce((a, b) => a + b, 0)) / 7;
  const x = w.map((_, i) => 5 + w.slice(0, i).reduce((a, b) => a + b + gap, 0));
  const mid = (i: number) => x[i] + w[i] / 2;
  const IT = 5;
  const pct = (v: number) => `${Math.round(v * 100)}%`;
  const steps: Step[] = [];
  const show = (say: string, o: { tones?: Record<number, Tone>; under?: "key" | "score" | "weight"; lines?: boolean; top?: string; result?: boolean; title?: string } = {}) => {
    const shapes: Shape[] = [text("title", 180, 16, o.title ?? "What does \"it\" mean here?", { size: 14, bold: true })];
    if (o.top) shapes.push(box("top", 110, 34, 140, 34, o.top, o.result ? "done" : "mark", { size: 12.5 }));
    if (o.lines)
      weights.forEach((v, i) => {
        shapes.push(arrow(`w${i}`, mid(i), 132, 180 + (i - 3.5) * 8, 70, v > 0.3 ? "done" : "info", { head: false, width: Math.max(0.7, v * 16) }));
      });
    words.forEach((t, i) => shapes.push(box(`t${i}`, x[i], 134, w[i], 32, t, o.tones?.[i] ?? "plain", { size: 11.5 })));
    if (o.under)
      words.forEach((_, i) => {
        const value = o.under === "weight" ? pct(weights[i]) : o.under === "score" ? scores[i].toFixed(1) : ["–", "noun", "verb", "noun", "link", "?", "verb", "state"][i];
        shapes.push(text(`u${i}`, mid(i), 184, value, { size: 11, bold: o.under === "weight" && weights[i] > 0.3, tone: o.under === "weight" && weights[i] > 0.3 ? "done" : "dim" }));
      });
    steps.push({ say, shapes });
  };
  const top = weights.indexOf(Math.max(...weights));
  show("What's \"it\": the cat or the milk? You know at once: **the cat**, because milk isn't thirsty. For this, you looked at the other words. Attention does exactly that. (The numbers here are an example.)", { tones: { [IT]: "mark" } });
  show("Each word asks a **question** (Query). \"It\" asks something like: \"I'm a pronoun. Which thing do I stand for?\"", { tones: { [IT]: "mark" }, top: "Who am I?" });
  show("Each word also holds up a **sign** (Key): \"This is what I have to offer.\" \"Cat\" says: thing, animal, can be thirsty. In reality, these are long rows of numbers.", { tones: { [IT]: "mark" }, top: "Who am I?", under: "key" });
  show("Now the question is compared with each sign. The better they fit, the higher the **score**. \"Cat\" fits best, \"the\" hardly at all.", { tones: { [IT]: "mark", [top]: "info" }, top: "Who am I?", under: "score" });
  show(`The scores become **shares** that add up to 100% (softmax). "Cat" gets ${pct(weights[top])}, "thirsty" ${pct(weights[7])}, "milk" ${pct(weights[3])}. The thicker the line, the more it listens.`, { tones: { [IT]: "mark", [top]: "done" }, top: "Who am I?", under: "weight", lines: true });
  show("Each word also has some **content** (Value). \"It\" now mixes the contents together in these shares: a lot of cat, a little thirsty, a bit of milk.", { tones: { [IT]: "mark", [top]: "done" }, top: "mostly cat, thirsty", under: "weight", lines: true, result: true });
  show("The result: \"it\" is no longer an empty word but carries **\"the thirsty cat\"** within it. The next layer can build on that.", { tones: { [IT]: "done" }, top: "it = the thirsty cat", result: true, title: "\"it\" has understood its context" });
  show("All words do this **at the same time**, not one after another. That's why it suits graphics cards so well. And several \"heads\" ask different questions: one about meaning, one about grammar …", { tones: Object.fromEntries(words.map((_, i) => [i, "info" as Tone])), title: "All words at once" });
  show("When **writing**, a model such as GPT may only look back, not at words that come later. They don't exist yet. (Causal mask)", { tones: { 0: "info", 1: "info", 2: "info", 3: "info", 4: "info", 5: "mark", 6: "dim", 7: "dim" }, title: "When writing: only look back" });

  return {
    id: "attention",
    group: "AI",
    title: "Attention in a transformer",
    idea: "Each word looks at all the others, decides who's important for it, and takes on a bit of their meaning.",
    height: 200,
    steps,
    why: `Picture a **library**. You have a question (Query). On each book's spine is a title (Key). You compare your question with the titles, and then read mostly the books that fit (Value).

As a formula, it looks more difficult than it is:

\`Attention = softmax(Q · Kᵀ / √d) · V\`

- \`Q · Kᵀ\`: how well do question and sign fit?
- \`/ √d\`: make the numbers smaller, so that one doesn't win everything straight away
- \`softmax\`: turn them into shares of 100%
- \`· V\`: mix the contents

**What does it cost?** Each word looks at every other: twice as much text means **four times** the calculation. That's why long texts are expensive, and why there are tricks such as the KV cache, which keeps the signs of earlier words.

**What attention doesn't know:** the order. "Dog bites man" and "man bites dog" would be the same. So the position is added separately.`,
    interview: `"Attention lets each token collect information from the others. From each token, the model makes three vectors: query, key and value. The query of one is compared with the keys of all by a dot product, scaled, and put through a softmax. That gives weights that add up to one. The output is the weighted sum of the values. For example, 'it' puts most weight on 'cat' and takes on its meaning. Several heads do this in parallel for different relations. It's quadratic in the length of the sequence. In a decoder like GPT, a causal mask hides later tokens."`,
    mistakes: [
      "Presenting Q, K and V as three different inputs. In self-attention, all three come from the **same** words, through three learned matrices.",
      "Forgetting that the order has to be added separately (position encoding).",
      "Saying the weights *explain* why the model decides something. They're a hint, not a proof.",
    ],
    questions: ["ml-005", "ml-018", "ml-019"],
  };
}

function rag(): Animation {
  // Points on a map of meaning; the question lies near the two about holidays.
  const docs: { id: string; label: string; x: number; y: number }[] = [
    { id: "d1", label: "Holiday: 28 days", x: 64, y: 110 },
    { id: "d2", label: "Carry over until March", x: 104, y: 150 },
    { id: "d3", label: "Travel costs", x: 206, y: 112 },
    { id: "d4", label: "Password rules", x: 252, y: 150 },
    { id: "d5", label: "Sick leave", x: 112, y: 84 },
  ];
  const q = { x: 90, y: 128 };
  const ranked = [...docs].sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y));
  const best = ranked.slice(0, 2).map((d) => d.id);
  const steps: Step[] = [];
  const show = (say: string, o: { docs?: boolean; question?: boolean; asked?: boolean; hits?: boolean; prompt?: number; answer?: string; tone?: Tone } = {}) => {
    const shapes: Shape[] = [box("q", 10, 8, 340, 32, o.asked === false ? "" : "\"Can I take my holiday next year?\"", o.asked === false ? "dim" : o.question ? "mark" : "plain", { size: 12.5, hollow: o.asked === false })];
    shapes.push(box("map", 10, 62, 340, 116, "", "dim", { hollow: true }), text("mapl", 342, 54, "Map of meaning", { size: 11, at: "end", tone: "dim" }));
    if (o.docs !== false)
      docs.forEach((d) => {
        const hit = o.hits && best.includes(d.id);
        shapes.push(box(`p${d.id}`, d.x - 5, d.y - 5, 10, 10, "", hit ? "done" : "info", { r: 5 }), text(`l${d.id}`, d.x + 10, d.y, d.label, { size: 11, at: "start", tone: hit ? "done" : "dim", bold: hit }));
      });
    if (o.question) {
      if (o.hits) docs.filter((d) => best.includes(d.id)).forEach((d) => shapes.push(arrow(`h${d.id}`, q.x, q.y, d.x, d.y, "done", { head: false, width: 2 })));
      shapes.push(box("qp", q.x - 7, q.y - 7, 14, 14, "?", "mark", { r: 7, size: 11 }));
    }
    if (o.prompt) {
      const lines = ["Rule: answer only from these texts", "[1] Holiday: 28 days   [2] Carry over until March", "Question: can I take my holiday next year?"];
      lines.slice(0, o.prompt).forEach((l, i) => shapes.push(box(`pr${i}`, 10, 190 + i * 26, 340, 23, l, i === o.prompt! - 1 ? "mark" : "plain", { size: 11.5 })));
    }
    if (o.answer) shapes.push(box("ans", 10, 274, 340, 34, o.answer, o.tone ?? "done", { size: 12.5 }));
    steps.push({ say, shapes });
  };
  show("A language model hasn't read your company's documents. Ask it anyway, and it guesses, often very convincingly. RAG means: **look it up first, then answer.** Like an exam where books are allowed.", { docs: false });
  show("**Beforehand:** cut the documents into short passages. Each one is turned into a row of numbers (an *embedding*) that describes its meaning. So each gets a place on a map. Similar things lie close together.", { asked: false });
  show("Now someone asks. The question is turned into numbers **by the same model**, and gets a place on the map as well.", { question: true });
  show("**Retrieve:** which passages lie nearest? \"Holiday\" and \"carry over\", though the question doesn't contain the words \"carry over\" at all. We search by meaning, not by letters.", { question: true, hits: true });
  show("**Augment:** we write a note for the model. First the rule …", { hits: true, question: true, prompt: 1 });
  show("… then the passages found, numbered, and the question at the end. The model now has in front of it what it needs.", { hits: true, question: true, prompt: 3 });
  show("**Generate:** the model answers from these texts and says where it's from. So everyone can check it.", { hits: true, question: true, prompt: 3, answer: "Yes, until the end of March. [2]" });
  show("If nothing suitable is found, it has to be able to say **\"I don't know\"**. And the most common mistake isn't in the model at all: the right passage simply wasn't found. So always check the search first.", { prompt: 1, question: true, answer: "I can't find that in the documents.", tone: "info" });

  return {
    id: "rag",
    group: "AI",
    title: "RAG: look it up, then answer",
    idea: "Search for the right passages first and hand them to the model along with the question. So it answers from your documents instead of from memory.",
    height: 316,
    steps,
    why: `RAG = **R**etrieval-**A**ugmented **G**eneration.

**Why not simply train the model with the documents?** Because documents change every day, because you can't see where an answer came from, and because then everybody could ask about everything. With RAG, you change a document, and the next answer is right.

**Where it usually breaks**

| Symptom | Cause |
|---|---|
| The right passage isn't found | Cut badly, or an exact code such as "E-4012": then also search by words |
| It's found, but the answer is wrong | Too many passages, or contradictory ones |
| It invents something | No permission to say "I don't know" |
| Somebody sees something secret | Rights weren't checked **during the search** |

**Measure both parts separately:** was the right passage among those found? And does the answer say what's in it?`,
    interview: `"RAG gives the model the knowledge it needs at the moment of the question. Beforehand, I split documents into passages, create an embedding for each and store them in a vector index. When a question comes, I embed it with the same model, search for the nearest passages, ideally combined with keyword search, and let a reranker choose the best few. These go into the prompt with the instruction to answer only from them and to cite sources. The advantages are that it's up to date, can be checked, and respects access rights, as I filter in the search. When quality is poor, I check retrieval first and generation second."`,
    mistakes: [
      "Changing the prompt for days, although the right passage was never found.",
      "Searching for IDs and error codes only by meaning. `E-4012` and `E-4013` mean nearly the same to an embedding.",
      "Checking rights only after the answer. By then, the model has already read the secret text.",
    ],
    questions: ["ai-002", "ai-019", "ai-029", "sd-005"],
  };
}

function agentLoop(): Animation {
  type Msg = { who: string; text: string; tone?: Tone };
  const log: Msg[] = [];
  const steps: Step[] = [];
  const show = (say: string, hot: "model" | "code" | "done" | null, o: { arrow?: "call" | "result"; extra?: string } = {}) => {
    const shapes: Shape[] = [
      box("model", 10, 10, 130, 50, "Model", hot === "model" ? "mark" : hot === "done" ? "done" : "plain", { sub: "decides" }),
      box("code", 220, 10, 130, 50, "Your code", hot === "code" ? "mark" : "plain", { sub: "carries out" }),
      arrow("call", 144, 24, 216, 24, o.arrow === "call" ? "info" : "dim", { width: o.arrow === "call" ? 3 : 1.4 }),
      arrow("result", 216, 46, 144, 46, o.arrow === "result" ? "info" : "dim", { width: o.arrow === "result" ? 3 : 1.4 }),
      text("ll", 10, 80, "The conversation (all that the model knows)", { at: "start", size: 11, tone: "dim" }),
      ...log.flatMap((m, i) => [
        text(`who${i}`, 72, 103 + i * 27, m.who, { at: "end", size: 11.5, bold: true, tone: m.who === "Tool" ? "info" : "plain" }),
        box(`msg${i}`, 80, 92 + i * 27, 270, 23, m.text, i === log.length - 1 && hot ? (m.tone ?? "mark") : "plain", { size: 11.5 }),
      ]),
    ];
    steps.push({ say, shapes });
  };
  const add = (who: string, value: string, tone?: Tone) => log.push({ who, text: value, tone });
  add("User", "Where's my order 1042?");
  show("A model alone can only write text. It can't look into your database. An **agent** is a model that may ask your code to do something, again and again, until the task is finished.", null);
  show("Round 1. The model gets the conversation and a list of tools: `get_order` and `track_parcel`. It thinks: \"I need to look at the order first.\"", "model");
  add("Model", "get_order(id: 1042)");
  show("It doesn't answer, but writes a **request**: the name of the tool and the details. Important: the model doesn't carry out anything. It only *asks* for it.", "model", { arrow: "call" });
  show("**Your code** checks: is there such a tool? Is this customer allowed to see this order? Only then does it run. This is where safety is decided, not in the prompt.", "code", { arrow: "call" });
  add("Tool", "shipped, parcel DE-77");
  show("The result is added to the conversation. The model has no memory of its own, so it gets the **whole** conversation again each time.", "code", { arrow: "result" });
  add("Model", "track_parcel(id: DE-77)");
  show("Round 2. Now it knows the parcel number and asks for the next tool. Nobody programmed this order: the model decided on it from the result.", "model", { arrow: "call" });
  add("Tool", "error: service not available", "bad");
  show("Something goes wrong. We don't crash, but also return the **error as a result**, so that the model can react.", "code", { arrow: "result" });
  add("Model", "track_parcel(id: DE-77)");
  add("Tool", "in Pune, arrives tomorrow");
  show("It tries once more, and this time it works.", "code", { arrow: "result" });
  add("Model", "It's in Pune and arrives tomorrow.", "done");
  show("Round 4. Now the model doesn't ask for a tool, but writes an answer. That's the sign for our loop: **finished**.", "done");
  show("The whole agent is a loop: ask the model → does it want a tool? → run it, add the result → again. Plus a **limit** (say 10 rounds), so that it can't go on for ever and cost money.", null);

  return {
    id: "agent-loop",
    group: "AI",
    title: "The agent loop and tool calling",
    idea: "The model says what it needs, your code does it and reports back. This repeats until the model has enough for an answer.",
    height: 316,
    steps,
    why: `Think of an expert **on the phone** who can't see your machine. "What does the display say?" You look and tell them. "Then press the red button." They think, you act.

In code, it's surprisingly short:

\`\`\`ts
for (let round = 0; round < 10; round++) {
  const reply = await model(messages, tools);
  messages.push(reply);
  if (!reply.toolCalls.length) return reply.text;        // finished
  for (const call of reply.toolCalls) {
    messages.push(await runSafely(call, user));          // check rights, catch errors
  }
}
throw new Error("Too many rounds");
\`\`\`

**When do you *not* need an agent?** If you know the steps beforehand, write them as normal code. It's faster, cheaper and easier to test. An agent pays off when the way depends on what it finds.

**What makes it good?** Few, clearly described tools, error messages that help the model, and a person who confirms anything that can't be undone.`,
    interview: `"An agent is a loop around a model. I send the conversation and the description of the tools. The model either answers or asks for a tool with arguments. It never runs anything itself: my code validates the arguments, checks permissions, executes, and adds the result to the conversation. Then the model is called again, until it answers without a tool call. I add a limit on steps and cost, return errors as results so that it can recover, and ask for human approval for actions that can't be undone. If the steps are known beforehand, I'd use a fixed workflow rather than an agent."`,
    mistakes: [
      "Trusting the arguments. The model may invent an ID, so check rights for each call **with the logged-in user**.",
      "No limit on the number of rounds: one agent going in circles can cost a lot overnight.",
      "Offering 60 tools. The choice gets worse with every one. Fewer and clearer is better.",
    ],
    questions: ["ai-018", "ai-004", "ai-030"],
  };
}

export const ai: Animation[] = [attention(), rag(), agentLoop()];
