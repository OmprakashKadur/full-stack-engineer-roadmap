# Audit — 2026-12-11 — site completeness and content coverage

## Snapshot

| Metric | Value | Target |
|---|---|---|
| Question banks on registry target | 17/17 (556 questions) | all |
| Banks with no staff-level questions | behavioral, sql, cs-fundamentals (dsa and machine-coding don't need them) | 0 where it matters |
| Questions tagged from real interview reports | 116/556 (21%) | one third |
| Topics with fewer than 3 questions | genai 6, devops 11, frontend 6, backend 4, behavioral 12 (behavioral has 15 small topics by design) | ≥ 3 in core topics |
| Guides | 33 (roadmaps, interview, markets, case studies, labs) | — |
| Validator / CI | pass | pass |

## Findings

| # | Severity | Area | Finding | Task |
|---|---|---|---|---|
| 1 | high | Site | New content is hard to find: the home page doesn't link mock interviews, the problem list, case studies, labs or market guides; track pages don't list their labs or case studies | T-208 |
| 2 | high | Content | The 24-week plan predates labs, case studies, the problem list and mock mode, so the plan never sends learners to them | T-209 |
| 3 | med | Site | No page descriptions, sitemap, robots file, Open Graph image or canonical base URL | T-210 |
| 4 | med | Site | Default 404 and error pages | T-211 |
| 5 | med | Site | Search exists only inside one question bank | T-212 |
| 6 | low | Site | Not installable and no offline reading on phones | T-213 |
| 7 | med | Site | No Lighthouse or accessibility check on the deployed site | T-214 |
| 8 | high | Content | GenAI topics tool calling and serving have 1 question each; cost and latency, safety and model adaptation have 2 | T-138 |
| 9 | med | Content | DevOps topics deployments, AWS and incidents have 1 question each | T-139 |
| 10 | med | Content | No staff-level behavioral, SQL or CS-fundamentals questions | T-137 |
| 11 | low | Content | Frontend CSS and testing, backend caching and performance have 1 question each | T-140 |
| 12 | low | Content | Reported-tag share is 21%, below the one-third rule for new content | T-141 |

## Staleness check

- GenAI bank review cycle is 90 days; next review due March 2027.
- Market guides quote no salary figures by design; immigration links point to official pages.

## Decisions & follow-ups

- The user deployed the site and will connect a custom domain later; `metadataBase` waits for it (or uses the Vercel production URL meanwhile).
- The AI interviewer (T-303) is deferred by the user.
- Suggested order: T-208, T-209 (make existing content reachable), then T-210, T-211, T-214, T-212, then content T-138, T-137, T-139.

## Outcome (same day)

All findings except #12 were fixed on branch `feat/finish-site`: T-208 to T-214 and T-137 to T-140 are done (see `docs/tracking/progress-log.md`). Questions went from 556 to 592. T-141 (real-interview tags) stays open because each tag needs a first-hand source.
