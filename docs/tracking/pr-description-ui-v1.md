Add interview prep content, validation and web UI v1

## What this adds

**Content**
- 16 question banks (264 questions) registered in `content/questions/index.json` with controlled topics, ID prefixes, level targets and review cadence.
- Roadmaps for three tracks, a 24-week plan, 13 projects, 41 resources and interview playbooks (rounds, behavioural, resume, negotiation, company targeting).

**Validation**
- Ajv strict JSON Schemas for every content file type.
- `npm run validate` checks registry ↔ files, topics, `askedAt`, cross-references between tracks, projects, banks and resources, and freshness (`lastReviewed`). `-- --stats` prints gaps against each bank's target.

**Website (Next.js 16, Cache Components)**
- All 40 pages prerendered from `content/`.
- Drill: spaced-repetition sessions across chosen banks and levels; export and import progress.
- Bank pages with search and filters by level, topic and status.
- Tracks timeline, 24-week plan with week check-offs, projects with build status, guides, resources.
- Progress stored in `localStorage` (`progress:v1`).

**Docs**
- Vision, master plan, architecture, content guidelines, ADR-001 to ADR-003, initial audit, task tracking and progress log.

## Checks
- `npm run validate`, `npm run lint` and `npm run build` pass.
- Manually tried in the browser: drill flow (start, reveal, rate, saved to localStorage), bank page on mobile in light mode, home in dark mode; no console errors.

## Not in this PR
- Banks are below their size targets (tracked in T-117).
- No deployment yet.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
