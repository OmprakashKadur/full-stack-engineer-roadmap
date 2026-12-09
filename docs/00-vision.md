# Vision

## Mission

Take a developer from "I can build things" to **offers at top product companies** for three overlapping roles:

1. **Full Stack Engineer** (React/Next.js + Node/TypeScript + SQL + system design)
2. **Agentic / GenAI Engineer** (LLM apps, RAG, tool-calling agents, evals, LLMOps)
3. **DevOps / Platform Engineer** (Linux, containers, Kubernetes, CI/CD, IaC, observability, SRE)

The market in 2026 rewards the **T-shaped "AI product engineer"**: someone who can ship a full-stack feature, put an LLM inside it safely, and run it in production. This platform trains exactly that profile, while letting a learner go deep on any single role.

## Who it is for

| Persona | Starting point | Target |
|---|---|---|
| Career switcher / fresher | Basic programming | Junior full-stack in 9–12 months |
| Working dev (1–4 yrs) | Ships features, weak on design/infra/AI | Mid/Senior + AI skills in 6 months |
| Senior dev (5+ yrs) | Strong in one area | Staff-level breadth, AI/agent depth, 3–4 months |

**Scope decisions (ADR-002):** all three personas, tuned first to the owner's level. Markets: generic core plus India, US/remote and Europe/UK overlays. Progress is browser-only first. AI examples in TypeScript with Python equivalents.

## What "clear any interview" actually requires

Interviews at strong companies test six things. Every piece of content maps to one of them:

1. **Coding / DSA** — solve medium problems in 25–35 min, talk while coding.
2. **Practical / machine coding** — build a working feature in 60–120 min (UI component, API, CLI, agent).
3. **System design** — design a scalable system and defend trade-offs (incl. LLM systems).
4. **Domain depth** — frontend internals, backend/DB internals, LLM internals, Linux/K8s internals.
5. **Proof of work** — 3–4 deployed, observable, tested projects you can whiteboard.
6. **Behavioral + negotiation** — STAR stories, ownership signals, and getting the best package.

## Success metrics (platform)

- A learner who completes the core plan can answer ≥ 80% of each question bank unaided (self-scored).
- Every track has ≥ 1 capstone project with objective acceptance criteria.
- Every question has a model answer, key points, follow-ups, and red flags.
- Content validated by `scripts/validate-content.mjs` on every change.

## Non-goals

- Not a video course. We link to the best free/paid resources rather than reproducing them.
- Not a LeetCode clone. We curate patterns + lists and point to judges for practice.
- No promises of a guaranteed job; we promise a plan that removes every *preventable* failure.
