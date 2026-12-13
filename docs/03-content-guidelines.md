# Content guidelines

## The quality bar for a question

A question earns its place only if it has all of:

- **answer** — what you would *say* in the interview: 60–250 words, structured, starts with the direct answer, then the why, then an example. Markdown allowed (code fences, lists).
- **keyPoints** — 3–6 things the interviewer is listening for. This is the grading rubric.
- **followUps** — 2–4 "go deeper" questions, each as `{ question, answer }`. Senior/staff questions must have them, and every follow-up needs its answer.
- **redFlags** — common wrong or weak answers.
- **level** honestly set: `junior` (definitions), `mid` (trade-offs), `senior` (production experience, failure modes), `staff` (org-wide design, migration strategy).

IDs: `<prefix>-<NNN>` or `<prefix>-<NNNN>`, never reused. The prefix and the allowed `topic` values come from the bank's entry in `content/questions/index.json` (see ADR-003).

**Adding a bank:** add the registry entry first (id, prefix, order, topics, tracks, optional target), then create `content/questions/<id>.json`, then link it from a phase in `tracks.json`. Run `npm run validate -- --stats`.

**Build prompts** (`type: "build"`, machine-coding) need `timeLimitMin`; their `keyPoints` are the grading rubric.

## The quality bar for a project

- Solves a realistic problem, not a toy.
- **acceptance** criteria are objective ("p95 < 300 ms under 50 rps", "eval score ≥ 0.8 on 30-case set") — not "works well".
- Has **interviewTalkingPoints**: the trade-offs you'll be asked about.
- Must be deployable and observable (logs/metrics) at intermediate level and above.

## Resources

- Prefer official docs and long-lived canonical sources. Mark `cost: free | paid | freemium`.
- Every resource gets a `why` — one line on what it's uniquely good for. If we can't write one, drop it.

## Explaining so that it sticks

The reader should be able to explain it to somebody else afterwards.

1. **The plain idea first**, in one or two sentences without jargon. An everyday comparison helps if it really fits.
2. **Then the why:** which problem does it solve, and what goes wrong without it?
3. **Then one concrete example**, with real numbers or a few lines of code. Check the arithmetic and run the code.
4. **Then the trade-off:** what it costs, and when you wouldn't use it.

Introduce each technical term when it's needed, next to its plain meaning.

## Adding an animation

Animations live in `src/lib/animations/` (`web.ts`, `algorithms.ts`, `systems.ts`, `ai.ts`). Each one is data: a list of steps, each with a sentence (`say`) and the shapes to draw.

- Use the helpers in `scene.ts` (`box`, `arrow`, `text`, `rowLayout`, `cells`, and `conversation` for messages between parties). The picture is 360 units wide, so that it's readable on a phone.
- Keep a shape's `id` from step to step, and it moves smoothly to its new place.
- One change per step, and at most 60 words.
- For algorithms, run the real algorithm and record the steps. Don't type them in by hand.
- Fill in `why`, `interview` (an answer to say out loud), `mistakes` and `questions`. Those questions then link to it automatically.
- `npm test` checks the layout. Look at it in the browser as well, at 375 px and in dark mode.

## Freshness

- GenAI files carry `lastReviewed` and are re-audited monthly.
- Teach concepts (retrieval, tool-calling loops, evals) first; framework APIs second.

## Adding content

1. Edit/add the JSON or md in `content/`.
2. `node scripts/validate-content.mjs`
3. Log it in `docs/tracking/progress-log.md`.
