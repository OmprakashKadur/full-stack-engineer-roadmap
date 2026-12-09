# Platform architecture

## Principle: content is data, the app is a renderer

```
content/                    ← source of truth (md + json), versioned in git
  roadmap/*.md, tracks.json, weekly-plan.json
  questions/*.json
  projects/projects.json, labs/*.md
  resources/resources.json
  interview/*.md
  schemas/*.schema.json     ← contracts the app and validator rely on
scripts/validate-content.mjs ← CI gate: parse, schema-check, cross-reference ids
src/app/                     ← Next.js App Router (renders content)
```

## Why md + json (see ADR-001)

- **Markdown** for long-form explanation (guides, strategy, playbooks) — easy to write, diff, and review.
- **JSON** for anything the app must query, filter, count, or track (questions, tracks, projects, resources, tasks).
- No CMS, no DB for content → zero infra, free hosting, PR-based contributions.

## Planned routes (Phase 2)

| Route | Source | Rendering |
|---|---|---|
| `/` | tracks.json | static |
| `/strategy` | roadmap/strategy.md | static |
| `/tracks/[id]` | tracks.json + guide md | static (generateStaticParams) |
| `/questions/[domain]` | questions/[domain].json | static; client filters |
| `/practice` | all question banks | client (spaced repetition, localStorage) |
| `/projects` + `/projects/[id]` | projects.json + labs md | static |
| `/plan` | weekly-plan.json | client (checkbox progress) |
| `/resources` | resources.json | static |

> Before writing app code: this repo is on **Next.js 16.5** — read `node_modules/next/dist/docs/` first (see AGENTS.md). APIs differ from older versions.

## Progress model (client, Phase 2)

```ts
type Progress = {
  questions: Record<string /* question id */, { status: "new" | "learning" | "confident"; nextReview?: string; ease?: number }>;
  projects: Record<string, "todo" | "doing" | "done">;
  weeks: Record<number, { done: boolean; notes?: string }>;
};
```

Stored under one `localStorage` key, versioned (`progress:v1`) so we can migrate later. Export/import as JSON so learners don't lose data.

## Phase 3 additions

- Auth + Postgres for synced progress.
- AI interviewer endpoint: streams a question, accepts an answer, grades with an LLM using the question's `keyPoints`/`redFlags` as the rubric; returns structured JSON score. Rate-limited, with eval set in `content/evals/` to keep grading consistent.
