# How each interview round works — and how to win it

## Typical loop at a strong product company

1. Recruiter screen (20–30 min) → 2. Technical screen (45–60 min, DSA or practical) → 3. Onsite/virtual loop (4–6 rounds): DSA ×1–2, machine coding / practical, system design, domain deep-dive / project, behavioral / hiring manager → 4. Debrief & leveling → 5. Offer.

AI-focused roles often swap one DSA round for an **LLM take-home or live build** (RAG/agent) and add an **AI system design** round. DevOps roles add a **live troubleshooting** round (broken VM/container/cluster). Forward deployed engineer (FDE) loops add **decomposition**, **learning** and **re-engineering** rounds and often a customer role-play (see the FDE section below).

---

Some rounds have their own guide: [online assessments](online-assessment.md), [AI-assisted coding](ai-assisted-coding.md), [take-homes](take-home.md) and [code review](code-review.md).

## DSA round — the 45-minute script

| Min | Do |
|---|---|
| 0–5 | Restate problem, ask about input size, edge cases, duplicates, negatives, empty input. Write 2 examples. |
| 5–10 | Brute force out loud + complexity. Then the better approach + complexity. Get a nod. |
| 10–30 | Code cleanly, narrate. Good names. Helper functions. |
| 30–38 | Dry-run with your example; then edge cases. Fix bugs calmly. |
| 38–45 | Complexity, trade-offs, follow-ups. |

Scored on: problem solving, code quality, communication, verification. **Getting the optimal answer silently scores lower than a well-communicated near-optimal one.**

## Machine coding round (60–120 min)

- Clarify scope; agree on the must-haves; write them as a checklist at the top of the file.
- Get something **working end-to-end** in the first 40%, then iterate (features → edge cases → polish → tests).
- Structure code as if it's production: components/modules, types, no giant function.
- Say what you'd do with more time (a11y, tests, error states, perf).

## System design round (45–60 min)

| Min | Step |
|---|---|
| 0–7 | **Requirements**: functional (3–5 core features), non-functional (scale, latency, availability, consistency), out of scope. |
| 7–12 | **Estimates**: QPS (read/write), storage/year, bandwidth. Round numbers. |
| 12–20 | **API + data model**. |
| 20–35 | **High-level design** (boxes: client, LB, services, DB, cache, queue, storage), walk a request end-to-end. |
| 35–50 | **Deep dive** on 1–2 hard parts the interviewer cares about (hot keys, fan-out, consistency, failure). |
| 50–60 | Bottlenecks, failure modes, monitoring, what you'd do next. |

Always state trade-offs: "I chose X over Y because Z; the cost is W."

**AI system design adds:** model choice & cost per request, retrieval design, eval plan, guardrails/injection, latency budget (TTFT), fallbacks, human escalation.

## Domain / project deep-dive

Prepare a one-page sheet per project: problem → architecture diagram → 3 key decisions with alternatives → hardest bug → metrics/impact → what you'd change. Expect "why not X?" on every choice.

## Live troubleshooting (DevOps)

Think out loud with a method: **observe** (what's the symptom, since when, what changed?) → **hypothesize** → **test with the cheapest command** → narrow down. Start from outside in (DNS → network → LB → service → process → logs → resources).

## Forward deployed engineer rounds

- **Decomposition (45–60 min):** a vague real-world problem. Ask questions before solving, break it into parts, commit to a practical first version with a data model, then extend it and name a success metric. Large unchecked assumptions and jumping straight to a clever solution are the usual failures.
- **Learning (60 min):** documentation for something new plus staged tasks. Skim for core concepts, run tiny experiments, think aloud, ask specific questions, and finish tasks cleanly rather than starting all of them.
- **Re-engineering / debugging:** someone else's code with a bug. Build a minimal example with a known answer, find the root cause, fix it minimally, add a test.
- **Customer role-play:** the interviewer is an unhappy or vague stakeholder. Understand the need, don't promise in the room, offer options, follow up in writing.

Practise with the [FDE question bank](../questions/fde.json) and the [FDE roadmap](../roadmap/fde.md).

## Behavioral / hiring manager

See [behavioral.md](behavioral.md). The HM round decides your **level** as much as the system design round does.

## Day-of checklist

- Quiet room, good mic, IDE + whiteboard tool tested, water.
- Have your project one-pagers and STAR list open (for you, not to read).
- Ask the interviewer 1–2 genuine questions at the end (team, on-call, how success is measured).
- After each round: write a 5-line debrief in your tracker within an hour.
