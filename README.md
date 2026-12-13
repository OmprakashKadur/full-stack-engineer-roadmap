# Full Stack + Agentic/GenAI + DevOps — Interview Prep Platform

A complete preparation system for **Full Stack**, **Agentic / GenAI**, and **DevOps / Platform** engineering interviews: strategy, roadmap, hands-on projects, and interview Q&A with model answers, all stored as Markdown + JSON so a Next.js app can render them and track progress.

## Use the website

```bash
npm install
npm run dev        # http://localhost:3000
```

- **Drill:** spaced-repetition sessions across any banks and levels. Rate each card; missed cards return soon, known ones less often.
- **Mock interview:** a timed round for a role and level with a follow-up per question. Score yourself against the rubric, get a report, and send weak questions to the drill.
- **Questions:** 17 banks (617 questions, and 788 follow-ups with answers) with search and filters by level, topic and status.
- **Animations:** 27 ideas step by step, from the event loop to Raft and attention, each with a version you can say in an interview.
- **Problems:** 150 LeetCode problems grouped by pattern, with solved tracking.
- **Guides:** roadmaps, interview guides, market guides (India, US/remote, Europe/UK), twelve system design case studies and a step-by-step lab for every project, with architecture diagrams drawn at build time.
- **Solutions:** a tested reference build for every machine-coding question.
- **Site:** search (Cmd/Ctrl-K), installable with offline reading, sitemap and Open Graph previews. Set `NEXT_PUBLIC_SITE_URL` once a custom domain is connected.
- **24-week plan**, **tracks**, **projects** (with build status), **guides** and **resources**.
- Progress is stored in your browser (`localStorage`, key `progress:v1`). Export or import it on the Drill page.

Every page is prerendered from `content/` at build time, so editing a JSON or Markdown file and rebuilding is all it takes to update the site.

## Start here (reading the raw content)

1. **[Strategy](content/roadmap/strategy.md)**: pick your primary role, see how rounds are weighted, and learn the study loop.
2. **Track guides**: [Full Stack](content/roadmap/full-stack.md) · [GenAI / Agentic](content/roadmap/gen-ai-agentic.md) · [DevOps](content/roadmap/devops.md)
3. **[24-week plan](content/roadmap/weekly-plan.json)**: what to do each week.
4. **[Projects](content/projects/README.md)**: the portfolio you build, ending in a production AI SaaS capstone.
5. **Question banks** in [`content/questions/`](content/questions/), registered in [`index.json`](content/questions/index.json): answers, key points, follow-ups, red flags.
6. **[Interview playbooks](content/interview/)**: rounds, behavioral, resume, negotiation, company targeting.
7. Track yourself with [docs/tracking/learner-tracker.md](docs/tracking/learner-tracker.md).

## Repo layout

```
content/   learning material (md = prose, json = structured/trackable data)
docs/      planning, audits, task tracking, decisions (how we build the platform)
scripts/   validate-content.mjs, the content quality gate
src/       Next.js app: renders content/ and tracks progress in the browser
```

## Commands

```bash
npm run validate            # check all content (add -- --stats for counts)
npm run dev                 # Next.js dev server
npm run build               # prerender every page (also type-checks)
npm run lint
npm test                    # tests for the machine-coding solutions and animations
```

Project status and next steps: [docs/01-master-plan.md](docs/01-master-plan.md) · [docs/tracking/tasks.json](docs/tracking/tasks.json)
