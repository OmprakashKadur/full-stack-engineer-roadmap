# Skill map: status (T-154)

One page to check where this work stands. Updated after each step.

**Last updated:** 2026-12-14
**Overall:** released to `main` on 2026-12-14. Lesson text is still to be written.

Design: [2026-12-14-skill-map-design.md](../superpowers/specs/2026-12-14-skill-map-design.md) · Plan: [2026-12-14-skill-map.md](../superpowers/plans/2026-12-14-skill-map.md)

## Steps

| # | Step | State |
|---|---|---|
| 1 | Turn the checklist into data (33 areas, 801 concepts) | Done, reviewed |
| 2 | Skill map logic (roles, totals, status) | Done, reviewed |
| 3 | Save ticks, ladder status and role in the browser | Done, reviewed |
| 4 | 13-step build ladder data | Done, reviewed |
| 5 | `/map` and area pages | Done, reviewed |
| 6 | Ladder on `/projects` ("Build") | Done, reviewed |
| 7 | Five-item menu, new home page, `/practise` | Done, reviewed |
| 8 | Search, sitemap, offline support | Done, reviewed |
| 9 | Link lessons: web and frontend areas | Done, reviewed |
| 10 | Link lessons: backend, databases, testing, security | Done, reviewed |
| 11 | Link lessons: DevOps, cloud, system design, data, ML | Done, reviewed |
| 12 | Link lessons: LLM, agents, FDE, product, soft skills, capstones | Done, reviewed |
| 13 | Browser check (desktop and phone), outside-link check, docs | Done |
| 14 | Lesson pages (one per sub-topic): Programming Basics, 18 short notes | Done, reviewed |
| 15 | Area pages redrawn as a card grid | Done, reviewed |
| 16 | New "warm paper" theme: colours, serif headings, app icon (light and dark) | Done, reviewed |
| 17 | Computer Science Fundamentals: menu of all 9 chapters and a page for each sub-topic (188 pages, 18 with short notes, the rest "Coming soon") | Done, reviewed |
| 18 | The same menu and sub-topic pages for the other 31 areas (1,388 pages, all "Coming soon") | Done, reviewed |
| — | Done circles for sub-topics, rows and chapters | Done |
| — | Final review of the whole branch, fix what it finds | Done |
| — | Merge into `main` and push (goes live) | Done (as one squashed commit) |

## Where the code is

- **Local `main`:** steps 1–9, merged on 2026-12-14. It still has 3 weak lesson links that were removed afterwards on the branch.
- **Branch `feat/skill-map`:** everything, including newer work.
- **GitHub / live site:** none of this yet.

Push rule (agreed 2026-12-14): push `main` after everything above is done. If a final check fails and cannot be fixed, say so before pushing.

## Lesson coverage

A concept counts as covered only if a question, animation or guide on the site teaches **every item it names**. A mention is not enough. Everything else shows "No lesson yet" and has one outside link per topic.

| Area | Concepts | With a lesson | Linking |
|---|---|---|---|
| cs-fundamentals | 57 | 25 | Done |
| web | 24 | 15 | Done |
| javascript | 38 | 11 | Done |
| frontend-frameworks | 35 | 6 | Done |
| frontend-quality | 20 | 6 | Done |
| css | 25 | 5 | Done |
| tooling | 30 | 3 | Done |
| html | 14 | 1 | Done |
| typescript | 15 | 0 | Done |
| mobile | 10 | 0 | Done |
| **Web and frontend total** | **268** | **72** | |
| backend | 23 | 13 | Done |
| apis | 20 | 8 | Done |
| auth | 14 | 10 | Done |
| sql | 41 | 20 | Done |
| nosql | 18 | 5 | Done |
| messaging | 13 | 10 | Done |
| testing | 19 | 4 | Done |
| security | 33 | 19 | Done |
| **Backend and database total** | **181** | **89** | |
| devops | 23 | 16 | Done |
| cloud | 21 | 6 | Done |
| observability | 14 | 7 | Done |
| system-design | 39 | 34 | Done |
| data-engineering | 16 | 3 | Done |
| ml-math | 14 | 1 | Done |
| ml | 23 | 6 | Done |
| deep-learning | 17 | 7 | Done |
| **Ops, system design and ML total** | **167** | **80** | |
| llm | 57 | 36 | Done |
| agents | 25 | 16 | Done |
| mlops | 14 | 9 | Done |
| fde | 32 | 25 | Done |
| product | 23 | 2 | Done |
| soft-skills | 19 | 13 | Done |
| **AI, FDE and product total** | **170** | **101** | |
| capstones (link to ladder steps) | 15 | — | Done |
| **All areas, without capstones** | **786** | **342** | |

Lesson writing comes after this work, in this order: FDE first, then LLM and agents, then frontend, JavaScript and TypeScript, then product and soft skills, then the rest.

## Lesson pages

Design: [2026-12-14-lesson-pages-design.md](../superpowers/specs/2026-12-14-lesson-pages-design.md). One file per row in `content/lessons/`; each `##` heading is a page. The notes are 1-2 lines for now and do not count as lesson coverage. Computer Science Fundamentals has all its sub-topic pages. Every other area with a page now has its sub-topic pages too. Next: write the text.

Try it: open `/map/cs-fundamentals` and click a row in Programming Basics.

## Small issues found in review, not fixed yet

The final review decides which to fix before the push.

- Area page: checkboxes can be clicked before saved ticks load.
- Area page: a single lesson link needs a clearer screen-reader label; long links should wrap.
- Area page: the area header count ignores the role filter, the overview cards follow it.
- Area page: outside links do not say they open a new tab.
- Home page: every group row opens `/map`, not that group; the intro does not mention the map.
- Build page: flat heading levels; collapsed cards show no "Details" cue.
- Search: typing "projects" ranks a Python question above the Build page.
- Resources: the OWASP Top 10 link redirects; gdpr.eu is not an official source; the languages topic link does not help with Go, Java, Rust or C#.
- Some AI and FDE links are weak passes (tracing agent runs); a few capstone-to-ladder links only partly fit; a few topic links fit loosely (integration patterns, Write the Docs, OpenAI docs home, Freelancers Union, a dated MCP address).
- Easy lesson additions for later: Memcached, test pyramid vs trophy, dot and Euclidean similarity, IVF indexes, direct prompt injection.
- Resources: the computer-networks link is a socket programming guide; the advanced TypeScript link is only the handbook intro.
- Tests and validator: a few gaps (duplicate ladder step id not checked, loaders not tested).

## Decisions made while building

- One personal sentence in step 13 of the project list was left off the site.
- Items given as examples in brackets count as covered when the category is taught.

## How to check it yourself

```bash
npm run dev
```

Then open `/`, `/map`, `/map/javascript`, `/projects` and `/practise`. Tick a concept, reload, and confirm it stays. Also try search and a narrow (phone) window.

All automatic checks:

```bash
npm run validate && npm test && npm run lint && npm run build
```
