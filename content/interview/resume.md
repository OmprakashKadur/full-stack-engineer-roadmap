# Resume, LinkedIn, GitHub

> A resume has one job: get you the first call. A recruiter skims it in seconds, so the best third of the page must answer "can this person do *this* job?"

## The rules

- **One page** up to about six years of experience; two at most after that.
- **One column, plain text, PDF.** Tables, icons and text boxes confuse the software that reads it. Test: copy everything into a plain text editor. If it comes out jumbled, so will theirs.
- **Order:** name and links → experience → projects → skills → education. New graduates put projects first.
- **Don't include:** a photo, date of birth, marital status, full address, references, skill bars, or "MS Word". (Some German employers still expect a photo; everywhere else, leave it out.)
- **Every claim must survive five minutes of questions.** Interviewers pick lines at random.

## Writing a bullet

**Action + what you built + how + what changed.**

| Before | After |
|---|---|
| Worked on the payments API | Rebuilt the payments API (Node, Postgres) with idempotency keys, ending duplicate charges and cutting p95 from 900 ms to 220 ms |
| Responsible for CI/CD | Cut CI from 38 to 9 minutes by caching Docker layers and running tests in parallel; the team went from two deploys a week to daily |
| Used React and Redux | Moved the dashboard from Redux to TanStack Query, deleting 4,000 lines and halving load time on slow phones |
| Built an AI chatbot | Shipped a support assistant (RAG over 12,000 articles) with 150 eval cases in CI; 31% of tickets now need no agent |
| Managed Kubernetes clusters | Reduced the AWS bill 27% by right-sizing 60 services from a month of real usage data, with no added incidents |

**Start with a verb:** built, led, cut, moved, designed, shipped, fixed, replaced. Not "responsible for", "helped with" or "worked on".

### "I don't have any numbers"

You probably do. Try:

- **How many?** Users, requests, servers, teams, tests, rows
- **How fast?** Before and after, even roughly
- **How often?** Incidents, deploys, bugs, support tickets per month
- **How long did it save?** "Two hours a week for six people" is a number

An honest estimate is fine ("about 40%") **if you can explain how you got it.** Don't invent one: "how did you measure that?" is the first follow-up. With truly no number, state what became possible: "first service in the company to deploy without downtime".

## A complete example

*Invented person and numbers. Copy the shape, not the content.*

```
PRIYA EXAMPLE
Bengaluru · priya@example.com · github.com/example · linkedin.com/in/example

Full-stack engineer, 3 years: TypeScript, React, Node, Postgres. Recently shipping LLM
features with evals.

EXPERIENCE

Software Engineer, Example Commerce                                  Jun 2024 – present
· Rebuilt checkout (Next.js, Node, Postgres) with idempotent payments; failed orders
  fell from 2.1% to 0.4% on 60,000 orders a day
· Designed the order-events pipeline (Kafka, outbox pattern) used by 5 teams, replacing
  a nightly job and making stock accurate within 2 seconds
· Led the move from REST polling to server-sent events; server load down 35%
· Mentored 2 new graduates; wrote the on-call guide the team still uses

Associate Engineer, Example Software                                 Jul 2022 – May 2024
· Built the reporting dashboard (React, TanStack Table) used daily by 400 clients
· Cut the slowest report from 14 s to 600 ms with a composite index and pre-aggregation
· Added Playwright tests for the 12 main flows; production bugs fell by about half

PROJECTS

Ask My Docs: answers questions over private documents, with citations    live · code
· Hybrid search and reranking (pgvector) raised correct retrieval from 71% to 93% on a
  60-question test set that runs in CI

SKILLS
Languages: TypeScript, Python, SQL      Frontend: React, Next.js
Backend: Node, Postgres, Redis, Kafka   Cloud: AWS, Docker, Terraform
AI: RAG, evals, tool calling

EDUCATION
B.Tech, Computer Science, Example University, 2022
```

**Why it works:** the newest job has the most detail; every bullet says what changed; AI skills are proved by a project; each skill listed appears in a bullet.

## Adjust it for the role

Keep one master document with every bullet you've ever written. For each application choose the best ten, **reorder so that the most relevant is first**, and use the job post's words where they're true ("event-driven" if that's what they call your Kafka work).

| Role | Put first | A bullet that fits |
|---|---|---|
| **Full stack** | Features shipped from screen to database | "Owned search from UI to index: 40% more clicks on the first result" |
| **GenAI** | Evals, cost, reliability. Not "used the OpenAI API" | "Cut the cost per answer 62% by routing easy questions to a small model, with no drop on 200 eval cases" |
| **DevOps / SRE** | Reliability, speed, cost, incidents | "Led a 14-service move to Kubernetes with no downtime; recovery time down from 50 to 12 minutes" |
| **Forward deployed** | Customers, messy data, short deadlines | "Took a customer from kickoff to production in five weeks, merging three incompatible data exports" |

## Awkward situations

- **A gap:** one honest line ("2025: career break, caring for family"). Add what you learned, if anything. Don't hide it with odd dates.
- **Switching fields:** put projects above experience, and describe old jobs by what carries over.
- **Services company, client project:** describe *your* work and the scale; say "for a European bank" if you can't name the client.
- **Many short jobs:** mark contracts as contracts.
- **Confidential numbers:** use percentages.

## GitHub

Assume someone spends 30 seconds there.

- **Pin four good projects**, not twenty tutorials.
- **Each README:** one sentence, a screenshot, a live link, how to run it, and *why* you made the main decisions.
- Tests passing in CI, and a history of real commits rather than one called "final".

## LinkedIn

- **Headline:** what you do, not just your title: "Full-stack engineer · TypeScript, React, Node · building LLM features".
- **About:** four sentences. What you build, your best result, what you want next.
- Turn on "Open to work" for **recruiters only**.
- List your skills in full: that's what recruiters search by.

## Before you send it

- [ ] Read aloud once, and checked by one engineer and one non-engineer
- [ ] Every link opens in a private window
- [ ] Copied as plain text, it still reads in order
- [ ] The file is called `Firstname-Lastname-Resume.pdf`
- [ ] You can talk for two minutes about any line
- [ ] The first third fits *this* job

**Is it working?** Out of 20 applications with referrals or a close match, expect a few calls. With none, it's the resume or the targeting: change one, and send 20 more.
