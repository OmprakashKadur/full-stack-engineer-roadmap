# content/ — the learning material

Start here → **[roadmap/strategy.md](roadmap/strategy.md)**

| Path | What | Format |
|---|---|---|
| `roadmap/strategy.md` | How to prepare and win: role choice, round weights, learning loop, timelines, job-hunt phases | md |
| `roadmap/full-stack.md`, `gen-ai-agentic.md`, `devops.md` | Deep track guides, phase by phase | md |
| `roadmap/tracks.json` | Tracks → phases → topics, milestones, linked projects & question banks | json |
| `roadmap/weekly-plan.json` | 24-week schedule (DSA pattern, tasks, deliverable, design problem per week) | json |
| `questions/*.json` | Interview Q&A banks: model answer, key points, follow-ups, red flags | json |
| `projects/projects.json` | Hands-on projects with objective acceptance criteria | json |
| `resources/resources.json` | Curated resources, each with a one-line "why" | json |
| `interview/*.md` | Round-by-round playbook, behavioral, resume, negotiation, company targeting | md |
| `schemas/*.schema.json` | Contracts for the JSON files | json |

**Rule of thumb:** prose → markdown; anything the app filters, counts, or tracks → JSON. See `docs/decisions/ADR-001-content-as-md-json.md`.

Validate after any change:

```bash
node scripts/validate-content.mjs --stats
```
