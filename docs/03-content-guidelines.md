# Content guidelines

## The quality bar for a question

A question earns its place only if it has all of:

- **answer** — what you would *say* in the interview: 60–250 words, structured, starts with the direct answer, then the why, then an example. Markdown allowed (code fences, lists).
- **keyPoints** — 3–6 things the interviewer is listening for. This is the grading rubric.
- **followUps** — 2–4 "go deeper" questions. Senior/staff questions must have them.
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

## Freshness

- GenAI files carry `lastReviewed` and are re-audited monthly.
- Teach concepts (retrieval, tool-calling loops, evals) first; framework APIs second.

## Adding content

1. Edit/add the JSON or md in `content/`.
2. `node scripts/validate-content.mjs`
3. Log it in `docs/tracking/progress-log.md`.
