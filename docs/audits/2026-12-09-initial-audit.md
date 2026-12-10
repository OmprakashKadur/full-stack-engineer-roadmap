# Audit — 2026-12-09 — Phase 0 baseline

## Snapshot (`npm run validate -- --stats`)

| Metric | Value | Target | Status |
|---|---|---|---|
| Question banks | 7 | 7 | ✅ |
| Questions total | 76 | 280+ (40 × 7) | 🔴 27% |
| Smallest bank | dsa (8), behavioral (8) | 40 | 🔴 |
| Senior/staff questions with followUps | 100% (enforced by validator) | 100% | ✅ |
| Projects with objective acceptance criteria | 13/13 | 100% | ✅ |
| Resources with a "why" | 41/41 | 100% | ✅ |
| Weekly plan | 24 weeks | 24 | ✅ |
| Validator | pass | pass | ✅ |

| Bank | Total | junior | mid | senior | staff |
|---|---|---|---|---|---|
| frontend | 13 | 4 | 7 | 2 | 0 |
| backend | 12 | 1 | 8 | 3 | 0 |
| system-design | 10 | 0 | 4 | 5 | 1 |
| genai | 13 | 1 | 6 | 5 | 1 |
| devops | 12 | 1 | 8 | 3 | 0 |
| dsa | 8 | 1 | 7 | 0 | 0 |
| behavioral | 8 | 1 | 4 | 3 | 0 |

## Findings

| # | Severity | Area | Finding | Action |
|---|---|---|---|---|
| 1 | high | Questions | Every bank is far below 40; coverage is "core greatest hits" only | T-101..T-105 |
| 2 | high | DSA | 8 pattern exemplars, but no curated 150-problem list tagged by pattern | T-106 |
| 3 | med | Levels | Few junior questions (freshers persona underserved); almost no staff questions outside design/genai | Balance in T-101..T-105 |
| 4 | med | Machine coding | Prompts exist only inside `fs-machine-coding`; no rubric-scored bank incl. agent/API builds | T-107 |
| 5 | med | Projects | No step-by-step lab write-ups yet | T-108 |
| 6 | med | Platform | Content not yet rendered; learners must read raw files | T-201..T-206 |
| 7 | low | Freshness | GenAI files dated 2026-12-09; set monthly re-review | Next audit 2027-01 |
| 8 | low | Validator | Checks required fields/ids/cross-refs but not full JSON Schema | Add ajv if schemas grow (ADR-001) |

## Staleness check

- GenAI resources and tool names reviewed today; content teaches concepts (RAG, tool loops, evals, MCP) ahead of framework APIs to slow decay.
- No salary figures hard-coded (negotiation doc points to live data sources) — intentional.

## Next audit

2027-01-09, or at end of Phase 1, whichever comes first.
