# Design: skill map as the centre of the site

Date: 2026-12-14. Status: **approved 2026-12-14**.

## Intent

Make the site the one place to learn, practise and track everything needed for full stack, GenAI/agentic, DevOps and FDE roles. It should show everything there is to know, what you have learned, and where to go for each item.

Sources: the owner's two files, `Full-Stack-AI-FDE-Mastery-Checklist.md` (33 areas, 180 topics, 801 concepts) and `Full Stack & FDE skills reference.md` (13 projects).

## Goals

- Every checklist concept appears on the site and can be ticked.
- Each concept links to what already teaches or tests it: questions, animations, guides, projects.
- Gaps are labelled "No lesson yet" and point to one good outside source.
- The 13 projects appear as an ordered ladder with sizes, role fit and "done when".
- The home page and menu are rebuilt around: map, practise, build, plan.

## Not in this release

- Writing new lessons for the gaps (later batches, below).
- Accounts, a database, the AI interviewer, a new domain.
- A new visual style. Colours, type and dark mode stay. (My call: the change you asked for is structure.)

## Must not happen

- A concept shown as covered when the linked page only mentions the word.
- Any existing page URL, question, lab or saved progress lost.
- The owner's name or personal notes from the source files published on the site.

## Approaches

**Depth of the first release** (owner chose):

| Option | Trade-off | |
|---|---|---|
| Map first, then fill | Usable early; some items say "No lesson yet" | **Chosen** |
| Write every lesson first | Complete, but nothing new visible for a long time | |
| Checklist only | Quick, but not one-stop | |

**How concepts get their links** (my call):

| Option | Trade-off | |
|---|---|---|
| Links written by hand in JSON, checked by the validator | More work once; links are accurate | **Chosen** |
| Keyword matching at build time | No upkeep, but wrong links and false "covered" labels | |
| Tags added to 617 questions and 27 animations | Accurate, but edits every bank and says nothing about guides | |

## What the visitor sees

Menu, down from nine links to five:

```
Map   Practise   Build   Plan   Guides          [search]
```

Home:

```
I'm preparing for:  [All] [Full stack] [GenAI] [DevOps] [FDE]

Today: 12 cards due   [Start a drill]   [This week's plan]

Skill map (numbers are examples)             212 of 786 learned
  CS fundamentals      ▓▓▓▓▓░░░░░  48%   Started
  Frontend             ▓▓░░░░░░░░  19%   Started
  ...
Build ladder           next: 2. Job tracker SaaS
```

One area page (`/map/javascript`):

```
JavaScript                      18 of 38 learned · 32 with a lesson here

Functions
  [x] Closures              animation · 3 questions
  [ ] `this` binding rules  2 questions
  [ ] IIFE, currying        No lesson yet · MDN ↗
```

## Pages

| Route | Change |
|---|---|
| `/` | Rebuilt as above. Question-bank meters move to `/practise` |
| `/map`, `/map/[area]` | New |
| `/practise` | New hub: drill, mock, questions, animations, DSA list |
| `/projects` | Menu calls it "Build": the 13-step ladder, then the existing projects and labs |
| `/plan`, `/tracks/*`, `/guides/*`, `/resources`, and all others | URLs unchanged. Plan links to the tracks; Guides links to resources |

## Data

`content/map/index.json`: groups, areas, and which roles each area belongs to.
`content/map/<area>.json`:

```json
{
  "id": "javascript",
  "topics": [{
    "id": "javascript.functions",
    "title": "Functions",
    "resource": { "title": "MDN: Functions", "url": "https://..." },
    "concepts": [{
      "id": "javascript.functions.closures",
      "title": "Closures",
      "links": { "questions": ["..."], "animations": ["..."], "guides": [], "ladder": [] }
    }]
  }]
}
```

- Concept titles are copied from the checklist. A link is added only after reading the target and confirming it teaches or tests that concept.
- Ids are written out and never derived from titles, so rewording keeps ticks.
- A concept "has a lesson" if it links to a question, animation or guide that explains it. A project link alone doesn't count.
- The outside link is **per topic**, not per concept: 180 links can be checked, 801 can't be kept accurate.
- Groups follow the checklist's progress tracker: CS fundamentals, Frontend, Backend & APIs, Databases, DevOps & cloud, Security, System design, ML & deep learning, LLM & agents, FDE, Product & business. Soft skills sit under the last one; the capstone area shows under Build.
- Roles are set per area, with per-topic overrides. Areas in no role (mobile, product) show under "All".

`content/projects/ladder.json`: the 13 steps (size, full stack and FDE fit, what to build, concepts, done when, related existing lab ids). No existing project is removed or renamed. Steps without a lab say "Lab coming".

## Progress

Add `skills: { [conceptId]: timestamp }` and `ladder: { [stepId]: "doing" | "done" }` to `progress:v1`; old data and old export files still load. The chosen role is remembered in the browser. Area status is worked out from ticks: Started (any), Comfortable (50%), Mastered (90%). A tick is your own claim; linked question progress is shown beside it.

## Checks

- Validator: schema, unique ids, every link resolves, every topic with a concept lacking a lesson has an outside link.
- A test that the map holds all 33 areas, 180 topics and 801 concepts. The checklist is copied to `docs/sources/` so this can be traced.
- Tests for new progress fields and for importing an old export.
- Every outside link opened once. Pages checked in the browser on desktop and phone width.
- Search finds concepts.

## Later batches (each planned separately)

1. FDE and product discovery
2. AI agents and LLM gaps
3. Frontend frameworks, JavaScript, TypeScript
4. Product, business and soft skills
5. Everything else

## Left to the builder

Component layout, id spelling, which outside source per topic, and which areas each role includes.
