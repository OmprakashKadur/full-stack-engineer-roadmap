# Master plan

Two streams run in parallel: **Content** (what learners study) and **Platform** (the Next.js app that serves it and tracks progress). Content is the product; the platform is the delivery.

## Phase 0 — Foundation ✅ (2026-12-09)

- [x] Folder structure: `content/` (data), `docs/` (operations), `scripts/` (tooling)
- [x] JSON schemas for questions, tracks, projects
- [x] Master strategy + 24-week plan
- [x] Track guides: full stack, GenAI/agentic, DevOps
- [x] Question banks v1 (7 domains)
- [x] Projects v1 + resources v1 + interview playbooks
- [x] Content validator script
- [x] Initial audit

**Exit criteria:** validator passes, every track phase links to ≥ 1 project and ≥ 1 question bank.

## Phase 1 — Content depth (weeks 1–4)

> Status 2026-12-11: done. All 17 banks on target (617 questions), 12 case studies, tested solutions for all 25 machine-coding questions, a 150-problem DSA list, labs for all 14 projects, and market guides. Real-interview tags at 37% (231/617, T-141 and T-149).

- Grow each question bank to **40+** questions (currently ~12–15 each), balanced junior → staff.
- Add **machine-coding prompts** bank (UI, API, agent) with rubrics.
- Add **system design case studies** as long-form md (URL shortener, chat, feed, RAG platform, CI system, multi-tenant SaaS).
- Add DSA pattern guide with 150 curated problems tagged by pattern.
- **Exit:** audit shows no domain below 40 questions; every senior+ question has follow-ups.

## Phase 2 — Platform MVP (weeks 3–6)

> Status 2026-12-10: pages, filters, progress and CI done. Open: deployment and the Lighthouse check.

- Next.js App Router pages: Home, Tracks, Track detail, Question bank (flashcard + list), Projects, Resources, Plan.
- Content loaded at build time from `content/` (static, no DB needed).
- Progress stored in `localStorage` first (per question: `new | learning | confident`; per project: `todo | doing | done`).
- Search across questions (client-side, e.g. a simple index).
- **Exit:** deployed preview; Lighthouse ≥ 95; all content reachable in ≤ 2 clicks.

## Phase 3 — Practice engine (weeks 6–10)

> Status 2026-12-10: spaced repetition (drill) and the timed mock mode with a scored report are done. Open: the AI interviewer.

- Spaced repetition for questions (SM-2 style scheduling).
- Mock interview mode: timed random set per role, self-grade against key points.
- Optional AI interviewer: LLM asks a question, scores the spoken/typed answer against `keyPoints` + `redFlags` (eat our own GenAI dog food — this is itself a portfolio project).
- Accounts + server-side progress sync (auth + Postgres) — only once localStorage proves insufficient.
- **Exit:** a learner can run a 45-minute mock and get a scored report.

## Phase 4 — Community & freshness (ongoing)

- Contribution guide + PR template for new questions.
- Monthly audit: stale resources, outdated APIs (esp. GenAI tooling, which changes fastest), broken links.
- "Interview reports" content type: anonymized real interview loops.

## Risks

| Risk | Mitigation |
|---|---|
| GenAI content goes stale in months | Teach concepts over SDK APIs; date every GenAI file; monthly audit |
| Breadth overwhelms learners | Strategy doc enforces one primary role + two supporting; weekly plan caps hours |
| Answers are memorized, not understood | Every answer has follow-ups; mock mode asks follow-ups; projects require explaining trade-offs |
