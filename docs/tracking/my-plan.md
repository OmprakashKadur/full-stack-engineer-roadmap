# My plan: working developer, 1–4 years

**Goal:** move up one level, from SDE-1/mid to SDE-2/senior-track, at a top product company or AI-native company, as a **Full Stack engineer with strong GenAI skills and DevOps depth**.
**Path:** Standard, 24 weeks, about 18 h/week alongside your job. Base schedule: [`content/roadmap/weekly-plan.json`](../../content/roadmap/weekly-plan.json).
**Started:** 2026-12-09. **Target:** start applying around week 18 (mid-April 2027) and have offers by the end of May 2027.

> Stack not yet confirmed. Fill in the self-assessment below, and the "Adjust" column tells you which weeks to skip or speed up.

---

## 1. What changes at your level

At 1–4 years, interviewers already assume you can build CRUD apps. What decides **SDE-2 vs SDE-1** (and roughly a 30–60% pay difference) is:

| Signal | Why it matters at your level | Where in the plan |
|---|---|---|
| **System design (HLD)** | The main leveling round. A weak design round keeps you at your current level even if you ace coding | 1 design per week from week 4 |
| **Low-level design (LLD) / machine coding** | Very common in Indian SDE-2 loops (class design: parking lot, splitwise, rate limiter); frontend machine coding everywhere | Week 9 onward + task T-114 |
| **DSA at medium speed** | Still a filter at Big Tech and most product companies | Daily, 1 h |
| **Production ownership stories** | Incidents, trade-offs, mentoring. These separate "did tasks" from "owned outcomes" | Story bank by week 17 |
| **GenAI shipped, not just tried** | The 2026 differentiator. Most candidates only have tutorials | ai-rag-docs → capstone |

## 2. Self-assessment (week 0, about 2 hours)

Rate each area 0–3. **0** = never used. **1** = followed tutorials. **2** = used at work. **3** = can teach it and explain the internals.

| Area | Quick test | Score | Adjust |
|---|---|---|---|
| JS/TS fundamentals | Write `debounce` + `Promise.all` from memory in 20 min | | ≥2 → do weeks 1–3 in 1 week |
| React / Next.js | Answer fe-004, fe-005, fe-006 out loud and grade against keyPoints | | ≥2 → skip weeks 5–6 learning, keep the machine coding |
| Backend / SQL | Answer be-003, be-004, be-006 | | ≥2 → compress weeks 9–11 |
| System design | Do sd-001 in 45 min on a whiteboard | | <2 → add a 2nd design per week |
| DSA | Solve 3 mediums (sliding window, graph, DP) with a 30 min timer each | | <2 of 3 → add 30 min/day for weeks 1–8 |
| GenAI | Answer ai-002, ai-003 | | 0–1 → follow the GenAI track exactly |
| Docker / CI / K8s | Explain ops-002 and ops-004 | | 0–1 → follow the DevOps track exactly |
| Cloud (AWS) | Draw ops-010 | | 0–1 → keep weeks 14–15 |

Use the time you save on the weakest area. Don't finish early.

## 3. Your 24 weeks at a glance

| Weeks | Focus | Must-have output |
|---|---|---|
| 0 | Self-assessment, setup, learner tracker | Scores above, tracker copied |
| 1–4 | Fundamentals (compressed if strong) + DSA arrays/windows + LLM basics | `fs-utils`, `ai-chat-cli` |
| 5–9 | React/Next.js depth + machine coding + RAG | `fs-machine-coding`, `ai-rag-docs` with eval report |
| 9–13 | Backend depth, **LLD**, agents + MCP, K8s basics | `fs-saas` core, `ai-agent-ops` |
| 14–16 | Cloud/Terraform, LLMOps, observability | `ops-terraform`, `ai-eval-gateway` |
| 17–19 | **Capstone** + story bank + resume v2 | `capstone-ai-saas` live |
| 18–20 | Warm-up interviews (tier 3) + 2 full mock loops | Mock reports, fixes |
| 21–24 | Interview loops at tier 1/2 within a tight window, then negotiate | Offers |

## 4. Weekly rhythm (around a job)

| Day | Time | Do |
|---|---|---|
| Mon–Thu | 1 h morning | DSA: 1 problem from the week's pattern (redo it after 3 days if you failed) |
| Mon–Thu | 1.5 h evening | Mon learn · Tue/Wed build · Thu answer bank questions out loud (record yourself) |
| Fri | 1 h | One system design in 45 min, then compare with a reference |
| Sat | 4 h | Deep project work |
| Sun | 1.5 h | Review, weekly check-in in `learner-tracker.md`, a mock every other week |

## 5. Use your current job (an advantage freshers don't have)

- **Mine it for stories now.** List incidents, migrations, performance wins and disagreements from the last 2 years. Each becomes a STAR story with numbers. Pull the numbers from dashboards while you still have access.
- **Ship one AI or infra improvement at work** if possible: a small internal RAG tool, CI speed-up or alert cleanup. A real production story beats any side project.
- Pick up an on-call or incident role if you can. It's the best source of senior-level stories.

## 6. Done means

The readiness gates in [`learner-tracker.md`](learner-tracker.md), plus for this level:
- [ ] 8 HLD + 4 LLD problems done out loud under time
- [ ] Capstone deployed, with eval score, dashboards and a postmortem
- [ ] 8 STAR stories, at least 4 with numbers from your current job
- [ ] Resume bullets rewritten as impact statements (`content/interview/resume.md`)
