# ADR-001: Content stored as Markdown + JSON in the repo

- **Status:** Accepted
- **Date:** 2026-12-09

## Context

We need content that is easy to author, reviewable in PRs, queryable by the app (filter by level/topic, track progress by id), and cheap to host.

## Decision

- Long-form prose → Markdown under `content/`.
- Structured, queryable items → JSON under `content/`, each type described by a JSON Schema in `content/schemas/`.
- A dependency-free Node script (`scripts/validate-content.mjs`) is the gate: JSON parses, required fields exist, ids are unique and well-formed, and cross-references (track → project ids, track → question banks, track → guide paths) resolve.

## Consequences

- ✅ Zero infra; static build; contributions via PR.
- ✅ The same data feeds the website, flashcards, mock interviews, and an AI grader.
- ⚠️ Answers inside JSON are markdown strings — slightly awkward to edit for long answers. If this hurts, move answers to `content/questions/<domain>/<id>.md` and keep JSON as the index (would be ADR-002).
- ⚠️ No full JSON-Schema engine yet (keeps zero deps). Add `ajv` if schemas grow complex.
