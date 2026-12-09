# Progress log

Newest first. One entry per working session: what changed, why, and what's next.

## 2026-12-09: Structure hardened, 8 new banks (180 → 264)

- Bank registry `content/questions/index.json` with controlled topics, prefixes, per-bank targets and review cadence (ADR-003).
- Ajv strict schemas for every content file; validator checks registry ↔ files, topics, askedAt, cross-references, freshness.
- New banks: cs-fundamentals 12, python 11, ml-fundamentals 11, security 11, sql 10, concurrency 10, project-deep-dive 10, machine-coding 9 (timed builds with rubrics). Linked into track phases.
- Web UI v1 (T-118): home with today's summary, drill (Leitner spaced repetition, export/import), bank browser with filters, tracks timeline, 24-week plan with week check-offs, projects with status, guides, resources. All 40 pages prerendered; progress in localStorage `progress:v1`.
- **Next:** grow new banks toward targets (T-117), deploy the site, mock interview mode.

## 2026-12-09: Question banks expanded (76 → 180)

- New `lld.json` low-level design bank (15 questions; 5 with Python code), linked to the full-stack backend phase.
- Banks now: frontend 27, genai 27, backend 25, devops 25, system-design 23, dsa 20, behavioral 18, lld 15.
- Prioritised level gaps: added junior basics and staff-level questions to every technical bank.
- Schema: optional `codePython` and `market` fields; validator checks them and `--stats` now prints gaps against the 40 = 8/15/10/4 target.
- Known inconsistency: dsa-018 and dsa-019 show Python inside `answer` (TS primary per ADR-002); swap when touching them next.
- **Next:** finish every bank to 40 (largest gaps: lld −25, behavioral −22, dsa −20), system-design long-form case studies (T-103).

## 2026-12-09: Personal plan

- Owner level: 1–4 years. Wrote `docs/tracking/my-plan.md`: SDE-2 leveling focus, week-0 self-assessment that compresses weeks, weekly rhythm around a job.
- Gap found: no low-level design (LLD) content, which Indian SDE-2 loops ask for often. Added T-114 (P0).

## 2026-12-09: Scope decisions

- ADR-002 accepted: all personas (owner first), generic core + India/US/EU overlays, browser-only progress, TypeScript + Python for AI.
- Added T-109..T-113. T-113 is blocked until the owner shares their experience level.

## 2026-12-09 — Phase 0 foundation

- Created `content/` (data) and `docs/` (operations) structure; ADR-001 records why md + json.
- Added JSON schemas: question, track, project.
- Wrote strategy, 24-week plan (`weekly-plan.json`), three track guides, `tracks.json`.
- Question banks v1: frontend, backend, system-design, genai, devops, dsa, behavioral.
- Projects v1 (`projects.json`), resources v1, interview playbooks (process, behavioral/STAR, resume, negotiation, company targeting).
- Added `scripts/validate-content.mjs`; initial audit in `audits/2026-12-09-initial-audit.md`.
- **Next:** Phase 1 (T-101..T-108) and Phase 2 platform MVP (T-201..) can run in parallel.
