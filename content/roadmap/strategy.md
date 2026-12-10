# The strategy: how to prepare so you clear the interview

> Read this first. The roadmap tells you *what* to learn; this tells you *how to win*.

## 1. Pick a primary role (the biggest decision)

This site covers four roles, but every company hires for **one** title. Pick one as primary and split your effort:

| Your primary | Effort split | Positioning line on your resume |
|---|---|---|
| **Full Stack** | 55% FS · 25% GenAI · 20% DevOps | "Full-stack engineer who ships AI features to production" |
| **GenAI / Agentic** | 45% GenAI · 40% FS · 15% DevOps | "AI engineer who builds production agents end to end" |
| **DevOps / Platform** | 55% DevOps · 25% FS · 20% GenAI | "Platform engineer who runs AI workloads reliably" |
| **Forward deployed (FDE)** | 40% FDE · 35% FS or GenAI · 25% DSA and design | "Engineer who ships AI into customers' real systems" |

**Recommendation for most people in 2026:** primary **Full Stack**, strong secondary **GenAI**. The "AI product engineer" profile has the most openings and pays at or near the top of the band; DevOps knowledge is the differentiator that makes you senior.

## Start here: pick your situation

| You are… | Start with | Then | Skip for now |
|---|---|---|---|
| **A student or fresher** | The Foundation timeline (36 weeks), [problem list](/problems) easy and medium, `fs-utils` and `ai-chat-cli` labs | One track's phases 1–3, one deployed project | Staff-level questions, case-study deep dives |
| **1–4 years, switching to a better company** | The Standard plan (24 weeks), mid-level questions in your track's banks, the [mock interview](/mock) every two weeks | `fs-saas` or `ai-rag-docs`, then two case studies a month | Foundation weeks you already know (test yourself with a drill first) |
| **5+ years, aiming for senior or staff** | The senior sprint below | Case studies, staff questions, leadership stories | Easy DSA problems after the first week |
| **Moving from services or support into product engineering** | Your target market's guide ([India](../interview/markets/india.md), [US/remote](../interview/markets/us-remote.md), [Europe/UK](../interview/markets/europe-uk.md)), then the Standard plan | Machine coding and one strong deployed project | Niche topics until the basics are solid |
| **Aiming for forward deployed roles** | The [FDE roadmap](fde.md) on top of the Full Stack or GenAI track | `fde-pilot` lab, customer-scenario questions | Deep DevOps until the pilot is done |

Not sure where you stand? Run one [mock interview](/mock) at your target level before planning. The report shows your weakest topics.

## Senior sprint (8 weeks, about 15 hours a week)

For engineers with 5+ years who need to prove senior or staff level. The level is decided by system design and behavioural rounds, so most of the time goes there.

| Weeks | Focus | Do |
|---|---|---|
| 1 | Baseline | One mock at senior level; 15 medium problems from the [problem list](/problems) to shake off rust; list gaps |
| 2–3 | System design | Two [case studies](../case-studies/url-shortener.md) a week out loud in 45 minutes, then compare with the write-up; senior and staff questions from the [design bank](../questions/system-design.json) |
| 3–4 | Your domain at depth | Senior and staff questions in your track's banks; one [lab](/projects) you can explain end to end, or your real work project written up like one |
| 5 | Leadership stories | 8–10 STAR stories at senior scope: influence without authority, a decision you reversed, an incident you led, mentoring, a cross-team project. See [behavioural answers](../interview/behavioral.md) |
| 6 | Coding speed | 2 timed problems a day (medium, a few hard); one [machine-coding](../questions/machine-coding.json) or LLD build |
| 7 | Mocks | Three full mocks (compressed onsite format), with a friend if possible; fix the weakest topic after each |
| 8 | Strike | Interviews close together; [negotiation](../interview/negotiation.md) prepared before the first offer |

Signals that separate senior from mid in every round: you ask about requirements and constraints before solving, you state trade-offs without being asked, you talk about operating the system (monitoring, failure, cost), and your stories show impact beyond your own tasks.

## 2. The six things you'll be graded on

| Round | What they test | How you train | Weight in plan |
|---|---|---|---|
| DSA / coding | Patterns, clean code, talking while coding | 1 problem/day, pattern-first ([problem list](/problems), [DSA bank](../questions/dsa.json)) | 20% |
| Machine coding | Build a working thing in 60–120 min | Weekly timed build (`projects/projects.json`, `machine` tag) | 15% |
| System design | Scale, trade-offs, communication | 1 design/week out loud ([case studies](../case-studies/url-shortener.md), [design bank](../questions/system-design.json)) | 20% |
| Domain depth | Internals of your stack | Question banks + reading | 20% |
| Projects deep-dive | Can you defend what you built? | 3–4 real projects with trade-off notes | 15% |
| Behavioral | Ownership, conflict, impact | 8 STAR stories (`interview/behavioral.md`) | 10% |

## 3. The learning loop (use it for every topic)

1. **Learn** (≤ 30% of time) — one good resource, not five.
2. **Build** (≥ 50%) — the topic inside a project; break it on purpose; fix it.
3. **Explain** (20%) — answer the related bank questions *out loud*, record yourself, grade against `keyPoints`.
4. **Review** — mark each question `new → learning → confident`; revisit learning ones every 3 days.

If you can't explain it in 2 minutes without notes, you don't know it yet.

## 4. Timeline options

| Plan | Hours/week | Duration | Who |
|---|---|---|---|
| **Sprint** | 25–30 | 12 weeks | Working dev, interviews scheduled |
| **Standard** (default) | 15–20 | 24 weeks | Working dev aiming to switch to top tier |
| **Foundation** | 15–20 | 36 weeks | Fresher / switcher — do Foundation weeks of each track first |

The 24-week plan is in [`weekly-plan.json`](weekly-plan.json). Sprint = do weeks 1–24 at 2×, skipping items marked `optional`.

## 5. A typical week (Standard, ~18 h)

| Day | Block (≈2.5 h) |
|---|---|
| Mon | DSA 1 h · Track topic learn 1.5 h |
| Tue | DSA 1 h · Build 1.5 h |
| Wed | DSA 1 h · Build 1.5 h |
| Thu | DSA 1 h · Question bank out loud 1.5 h |
| Fri | System design (1 problem, 45 min timed + review) |
| Sat | Project build 4 h (deep work) |
| Sun | Review + weekly check-in (`docs/tracking/learner-tracker.md`) · 1 [mock interview](/mock) every other week |

## 6. Phases of the job hunt

1. **Weeks 1–16: Build skill + proof.** Don't apply yet (except low-stakes practice interviews from week 10).
2. **Weeks 12–18: Warm up.** Apply to 5–8 "tier 3" companies you'd still accept, purely for reps.
3. **Weeks 18–24: Strike.** Apply to tier 1/2 in a tight 2–3 week window so offers land together → leverage for negotiation.
4. **Offer stage:** follow `interview/negotiation.md`. Never accept on the call.

## 7. Get interviews (most people fail here, not in the interview)

- **Referrals convert ~5–10× better** than cold applications. Aim for 60% of applications via referral.
- Resume: one page (≤ 6 yrs exp), impact bullets with numbers, link to deployed projects. See `interview/resume.md`.
- Public proof: GitHub with pinned, README-rich projects; 1 technical blog post per capstone.
- Recruiter DMs: short, specific, attach the one most relevant project.

## 8. Rules that prevent failure

- **Never skip system design** — it's the main leveling signal (mid vs senior = package difference).
- **Always talk while solving.** Silence is scored as "no signal".
- **Clarify before coding/design.** 2–5 minutes of questions is expected, not weak.
- **Know your projects cold**: every library choice, every failure, what you'd change.
- **Mock early.** Your first 3 interviews are always your worst — make them mocks.
- **Track everything.** What gets measured gets improved.

## 9. Readiness checklist

Use the gates in `docs/tracking/learner-tracker.md`. Most of them ✅ → start the strike phase.
