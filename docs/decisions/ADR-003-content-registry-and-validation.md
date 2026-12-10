# ADR-003: Bank registry, controlled vocabulary and schema validation

- **Status:** accepted
- **Date:** 2026-12-09

## Context

With 8 banks and ~180 questions, topics had drifted ("Stack" vs "Stack & monotonic stack"), prefixes lived only in prose, and the validator hand-checked a few fields. We were about to add 8 more banks; without structure, every new bank multiplies drift.

## Decision

1. **`content/questions/index.json` is the bank registry.** Each bank declares `id`, `prefix`, `order`, `title`, `description`, `tracks`, its allowed **`topics`**, and optional `target` / `reviewEveryDays`. A bank file must exist for every registry entry and vice versa.
2. **Controlled vocabulary.** A question's `topic` must be one of its bank's registry topics; `askedAt` values must be in the registry's list.
3. **Real JSON Schema validation** (Ajv, draft 2020-12, strict, `additionalProperties: false`) for every content file type: questions, registry, tracks, projects, resources, weekly plan.
4. **IDs** are `<prefix>-NNN` or `<prefix>-NNNN` (room for 10k per bank), never reused.
5. **Freshness.** Every bank has `lastReviewed`; the validator warns when older than `reviewEveryDays` (365 by default, 90 for genai, 180 for ml-fundamentals).
6. **Build prompts** (`type: "build"`) must declare `timeLimitMin`.

## Consequences

- Adding a bank = add a registry entry first, then the file; the validator tells you what's missing.
- The UI reads the registry for navigation and ordering, so no UI change is needed for new banks.
- Adding a topic is a deliberate registry edit, which keeps filters meaningful.
