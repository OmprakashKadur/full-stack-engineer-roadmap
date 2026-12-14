# content/ — the learning material

Start here → **[roadmap/strategy.md](roadmap/strategy.md)**

| Path | What | Format |
|---|---|---|
| `roadmap/strategy.md` | How to prepare and win: role choice, round weights, learning loop, timelines, job-hunt phases | md |
| `roadmap/full-stack.md`, `gen-ai-agentic.md`, `devops.md` | Deep track guides, phase by phase | md |
| `roadmap/tracks.json` | Tracks → phases → topics, milestones, linked projects & question banks | json |
| `roadmap/weekly-plan.json` | 24-week schedule (DSA pattern, tasks, deliverable, design problem per week) | json |
| `map/index.json`, `map/<area>.json` | Skill map: 11 groups, 33 areas → topics → concepts, copied from `docs/sources/checklist.md`; links added by hand | json |
| `lessons/<area>/<row>.md` | Lesson pages for one map row: each `##` heading is a page, with a note and a `Q:` and `A:` line. Short notes do not count as lesson coverage | md |
| `questions/*.json` | Interview Q&A banks: model answer, key points, follow-ups, red flags | json |
| `projects/projects.json` | Hands-on projects with objective acceptance criteria | json |
| `resources/resources.json` | Curated resources, each with a one-line "why" | json |
| `solutions/<question-id>/` | Tested reference build for each machine-coding question, shown at `/solutions/<id>` | code + tests |
| `case-studies/*.md` | Twelve system design walkthroughs | md |
| `interview/*.md` | Round-by-round playbook (including AI-assisted, take-home, code review and online assessment rounds), behavioral, resume, negotiation, company targeting | md |
| `schemas/*.schema.json` | Contracts for the JSON files | json |

**Rule of thumb:** prose → markdown; anything the app filters, counts, or tracks → JSON. See `docs/decisions/ADR-001-content-as-md-json.md`.

**Diagrams:** put a ` ```mermaid ` block (`flowchart TD` or `stateDiagram-v2`) in any guide and it is drawn at build time. The validator fails on arrows it cannot read.

Validate after any change:

```bash
node scripts/validate-content.mjs --stats
npm test    # if you changed anything in solutions/
```
