# Forward Deployed Engineer track

> lastReviewed: 2026-12-10. The role is changing fast as AI companies hire FDEs; re-check loops before each interview.

A forward deployed engineer (FDE) is a software engineer who works **with specific customers** to make the product deliver results in their real environment: understanding the problem, integrating their data and systems, building what's missing, and feeding lessons back to the product team. Palantir made the title well known; AI labs and AI-application startups now hire FDEs to turn model capabilities into working deployments.

**This track sits on top of a base track.** FDE loops still include coding and system design rounds, so follow the Full Stack or GenAI track for fundamentals and use this track for what's different. Start with the table of round types below, then practise with the [FDE question bank](../questions/fde.json).

**Typical stack:** Python and TypeScript · SQL · an LLM API with structured output · Postgres · Docker and one cloud · whatever the customer runs (an ERP, SharePoint, an identity provider).

---

## What FDE interviews test

Loops vary by company, but these round types recur:

| Round | What happens | Prepare with |
|---|---|---|
| Coding (1–2) | Medium problems, often graphs, parsing or multi-part tasks that build on each other | `dsa`, `python`, `machine-coding` banks |
| **Decomposition** | A vague real-world problem; you clarify, break it down, choose a first version and sometimes code its core | `fde` bank: Decomposition & scoping |
| **Learning** | Learn an unfamiliar library or concept from docs during the interview and build on it in stages | `fde` bank: Learning & unfamiliar code |
| **Re-engineering / debugging** | Find and fix bugs in someone else's code | `fde` bank: Learning & unfamiliar code |
| Customer role-play | The interviewer plays a vague, unhappy or demanding stakeholder | `fde` bank: Customer scenarios |
| Take-home + defence | Build a prototype for a customer use case in a few hours, then demo and defend it | `fde` bank: Prototyping & demos |
| System / AI system design | Often framed around a customer's data and constraints | `system-design`, `genai` banks |
| Hiring manager | Motivation ('why FDE?'), travel, ambiguity, ownership; can be decisive | `behavioral`, `project-deep-dive` banks |

---

## Phase 1: Role and coding fluency (weeks 1–3)

- Understand the role and its downsides (travel or on-site time, context switching, customer pressure). Prepare a 'why FDE?' answer with two concrete stories.
- Coding speed in one language, readable code, talking while you code. FDE coding rounds favour graphs, parsing and multi-stage problems.
- SQL fluency for on-the-spot data questions: joins, aggregates, window functions.

✅ **Milestone:** two medium problems in 45 minutes each, and a recorded 'why FDE?' answer.

## Phase 2: Decomposition and scoping (weeks 3–6)

- The sequence: **clarify** (users, current process, data, constraints, success metric) → **decompose** into parts → choose a practical **v0** with a data model and data flow → extend and optimise → name risks and a metric.
- Practise on open problems: hospital bed allocation, container tracking from many partner feeds, automating a support queue, fraud review for a small bank.
- Write one-page scope documents (problem, metric, out of scope, dependencies, risks).

✅ **Milestone:** three recorded 45-minute decomposition sessions, each ending with a v0, a data model and one metric.

## Phase 3: Data integration and unfamiliar code (weeks 5–9)

- Messy data: dates, phones, encodings, duplicates; **report problems, never silently drop rows**.
- Reconciliation between systems with full outer joins; idempotent upserts; checkpoints; legacy and rate-limited APIs.
- Learning rounds: read docs for a library or language you've never used and build something small in an hour; practise reading unfamiliar open-source code and fixing bugs.

✅ **Milestone:** project `fde-pilot` data stage: two messy sources cleaned and reconciled with a data-quality report; one learning exercise in a new language.

## Phase 4: Shipping AI into customer environments (weeks 8–12)

- RAG and agents over customer data with **permission-aware retrieval** and tools acting with the user's own permissions.
- Deployment inside the customer's cloud: signed containers, Helm or Terraform, models in their tenancy or self-hosted, support without inbound access.
- SSO (SAML/OIDC) and SCIM provisioning; security questionnaires, especially the LLM data-handling section.

✅ **Milestone:** `fde-pilot` AI step behind SSO with an evaluation set, plus written answers to an LLM security questionnaire.

## Phase 5: Customer craft and loop prep (weeks 11–14)

- Role-play difficult conversations: a pilot 'showing nothing', out-of-scope requests from executives, requests that break data rules, incidents blamed on you.
- Explain trade-offs to non-engineers; run a 10-minute demo with a backup plan.
- Full mock loops with a friend playing the customer.

✅ **Milestone:** two full mock FDE loops with written feedback.

## What interviewers probe

| Level | Expect |
|---|---|
| Junior | Clean coding, structured thinking in decomposition, clear communication, learning quickly with hints |
| Mid | Owns a workstream at a customer: scoping, data integration, shipping, handling stakeholders day to day |
| Senior | Leads deployments: integration architecture, security reviews, incidents, pushing product changes with evidence |
| Staff | Builds the FDE function: playbooks, productising repeated work, business cases, working with sales and product |
