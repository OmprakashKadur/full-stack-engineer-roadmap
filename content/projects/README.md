# Hands-on projects

Projects are defined in [`projects.json`](projects.json) (requirements, stretch goals, objective acceptance criteria, interview talking points). Each project has a step-by-step lab in `labs/<project-id>.md` (milestones, tested code for the tricky parts, common mistakes and how to prove it's done). The GenAI labs include Python versions.

## The portfolio you'll end with

```
fs-utils ─┐
fs-machine-coding ─┐
                   ├─► fs-saas ───────────────┐
ai-chat-cli ─► ai-rag-docs ─► ai-agent-ops ───┼─► capstone-ai-saas  (the one you whiteboard)
                         ai-eval-gateway ─────┤
ops-vm-nginx ─► ops-pipeline ─► ops-k8s ──────┤
                      ops-terraform ──────────┤
                      ops-observability ──────┘
```

Pin on GitHub: **capstone-ai-saas**, **ai-rag-docs** or **ai-agent-ops**, **fs-machine-coding**, and one DevOps repo.

## Rules for every project

1. **Write the README first** (goal, scope, acceptance) — then build.
2. Keep a `DECISIONS.md`: each decision, alternatives considered, why. This is your interview script.
3. Measure: latency, cost, eval scores. Numbers go on your resume.
4. Break it deliberately once and write what you learned.
5. Deploy it. An undeployed project is half a project.

## One-page project sheet (fill before interviews)

| | |
|---|---|
| Problem & users | |
| Architecture (diagram link) | |
| 3 key decisions + alternatives | |
| Hardest bug | |
| Metrics / impact | |
| What I'd change | |
