# Full Stack + FDE project list

These 13 projects together cover what about 175 Naukri postings for Full Stack and Forward Deployed Engineer (FDE) roles ask for, with overlapping projects merged. Build them smallest first. Most projects extend the same code base, so each one adds new concepts instead of starting over.

| # | Project | Size | Full Stack | FDE |
| --- | --- | --- | --- | --- |
| 1 | Auth + API starter | 2–3 days | Core | Core |
| 2 | Job tracker SaaS, shipped to production | 2 weeks | Core | Core |
| 3 | Orders, payments and webhooks | 1–2 weeks | Core | Useful |
| 4 | Real-time team dashboard | 1 week | Core | Useful |
| 5 | Streaming AI assistant with structured outputs | 1 week | Rising | Core |
| 6 | Document Q&A with citations (RAG) | 1–2 weeks | Rising | Core |
| 7 | Evals and tracing harness | 1 week | Useful | Core |
| 8 | Tool-using agent with human approval | 2 weeks | Useful | Core |
| 9 | MCP connector with SSO and permissions | 2 weeks | Useful | Core |
| 10 | Data migration and reconciliation tool | 2 weeks | Useful | Core (data FDE) |
| 11 | Voice agent | 1–2 weeks | Optional | Core (voice FDE) |
| 12 | Ops agent on Kubernetes | 2 weeks | Optional | Core (infra FDE) |
| 13 | Real customer pilot (capstone) | 3–4 weeks | Strong plus | Core |

**Fastest route to both roles:** 1 → 2 → 5 → 6 → 7 → 8 → 9 → 13. Add 3, 4, 10, 11 or 12 depending on which postings you're targeting.

## Core builds (1–4)

### 1. Auth + API starter (2–3 days)

**Build:** a FastAPI (or NestJS) API with sign-up, login and roles, plus a small React login screen and a typed API client.

**Concepts:**

- Password hashing, JWT access + refresh tokens, role-based access
- REST basics: resources, status codes, error format
- TypeScript types shared between front end and API; Zod/Pydantic validation
- Unit tests with pytest or Jest

* [ ] Done when: protected routes reject expired tokens and the wrong role, and tests prove it

### 2. Job tracker SaaS, shipped to production (2 weeks)

**Build:** extend project 1 into a Next.js + PostgreSQL app where users track job applications through stages, then deploy it with CI/CD.

**Concepts:**

- React: hooks, forms, TanStack Query, component design
- PostgreSQL: schema design, joins, indexes, transactions, migrations
- Pagination, filtering, search
- Docker, GitHub Actions, AWS (EC2/ECS, RDS, S3, IAM), secrets
- Logging, health checks, error tracking (Sentry)
- System design basics: caching, scaling reads, monolith vs microservices

* [ ] Done when: every push to main deploys automatically, and you can explain the architecture in 5 minutes

### 3. Orders, payments and webhooks (1–2 weeks)

**Build:** add a small store to the app: products, cart, orders, Razorpay or Stripe test-mode payments, order emails and an admin view.

**Concepts:**

- Webhooks: signature checks, idempotency keys, retries
- Background jobs and queues (BullMQ or Celery); Redis caching and rate limiting
- Third-party integrations: timeouts, retries, circuit breakers
- Order state machine and transactional consistency

* [ ] Done when: replaying the same webhook twice never double-charges or double-ships

### 4. Real-time team dashboard (1 week)

**Build:** a live board where several users see updates instantly.

**Concepts:**

- WebSockets vs Server-Sent Events
- GraphQL with Apollo: schema, resolvers, subscriptions, the N+1 problem
- Redux Toolkit vs server-state libraries; optimistic updates
- Front-end performance (code splitting, memoisation, Core Web Vitals); Storybook components

* [ ] Done when: two browser windows stay in sync, and the README reports a Lighthouse score above 90

## AI builds (5–8)

### 5. Streaming AI assistant with structured outputs (1 week)

**Build:** add an assistant to the job tracker that answers questions about the user's pipeline, pulls details out of pasted job descriptions as structured JSON, and drafts follow-up emails, streamed token by token.

**Concepts:**

- LLM APIs (OpenAI, Claude, Gemini): system prompts, context windows, temperature
- Streaming over SSE; Vercel AI SDK; stop and retry in the UI
- Structured outputs with Pydantic or Zod; repairing invalid JSON
- Prompt engineering and comparing prompts side by side
- Retries with backoff, timeouts, rate limits, falling back to another model; cost and token tracking
- Human review before any AI action is saved

* [ ] Done when: bad model output never crashes the app, and each request's cost is logged

### 6. Document Q&A with citations, built on RAG (1–2 weeks)

**Build:** users upload PDFs and web pages, ask questions, and get answers that cite the source passage. Each user sees only their own documents.

**Concepts:**

- Parsing and cleaning PDF and HTML; chunking with overlap; metadata
- Embeddings; pgvector first, then Pinecone or ChromaDB
- Hybrid search (keyword + vector), reranking, top-k tuning
- Cited answers and "I don't know" handling
- Permission-aware, multi-tenant retrieval; Graph RAG at concept level

* [ ] Done when: 20 test questions return the right source at least 80% of the time

### 7. Evals and tracing harness (1 week)

**Build:** a test bench for projects 5 and 6: a fixed question set, automatic scoring, and a dashboard that compares prompts and models.

**Concepts:**

- Golden datasets; regression tests for prompts
- Metrics: accuracy, faithfulness/hallucination, relevance, latency, cost
- LLM-as-judge and its limits; human spot checks
- Tracing with Langfuse or OpenTelemetry; prompt versioning
- Evals in CI, so a prompt change that worsens quality fails the build

* [ ] Done when: a pull request that worsens answer quality is flagged automatically

### 8. Tool-using agent with human approval (2 weeks)

**Build:** a job-hunt agent that searches saved postings, drafts tailored cover notes, schedules follow-ups in Google Calendar and updates the tracker. Every write waits for approval.

**Concepts:**

- Tool/function calling: schemas, argument validation, returning errors to the model
- LangGraph state graphs first, then Claude Agent SDK or OpenAI Agents SDK; CrewAI at concept level
- Short-term state vs long-term memory
- Human-in-the-loop steps; guarding against prompt injection from tool results
- Multi-agent patterns (planner/worker, supervisor) and when not to use them
- Automating workflows with n8n as a no-code comparison

* [ ] Done when: the agent completes a 5-step task end to end, and every write waits for a click

## Client-style builds (9–13)

### 9. MCP connector with SSO and permissions (2 weeks)

**Build:** an MCP server that brings Jira (or GitHub Issues) and Google Drive into the project 6 search and the project 8 agent. Each user sees only what the source system allows them to see.

**Concepts:**

- MCP: tools, resources, transports; connecting it to Claude or another client
- OAuth 2.0 / OIDC flows; SAML and Entra/Azure AD at concept level; least-privilege scopes
- Token storage and refresh; keeping secrets and personal data out of logs
- API reliability: pagination, bounded retries, rate limits, incremental sync, webhooks
- Integration, security and performance tests; audit logs; a one-page security review

* [ ] Done when: a test proves that a user without access to a document never sees it in an answer

### 10. Data migration and reconciliation tool (2 weeks)

**Build:** move a workspace (CSV or Notion export) into another tool's API, with field mapping, a dry run, resumable runs and a reconciliation report.

**Concepts:**

- Source inventory, sampling, mapping fields, users and permissions
- Idempotent, resumable loads; checkpointing; handling partial failure
- ETL with Python, Pandas and SQL; data-quality checks
- Reconciliation with counts, checksums and a diff report
- Snowflake or Databricks basics (free tiers); scheduling with cron or Airflow

* [ ] Done when: re-running a half-finished migration creates no duplicates, and the report proves 100% of records moved

### 11. Voice agent (1–2 weeks)

**Build:** a phone or browser voice agent that books appointments in English and Hindi.

**Concepts:**

- Speech-to-text and text-to-speech (Deepgram, ElevenLabs, OpenAI)
- Real-time media with LiveKit or WebRTC; latency budgets; handling interruptions (barge-in)
- Telephony basics: SIP; Twilio, Plivo or Exotel sandbox numbers
- Multilingual prompt and conversation design; measuring call success

* [ ] Done when: replies start in under 1.5 seconds, and a full booking works on a real call

### 12. Ops agent on Kubernetes (2 weeks)

**Build:** deploy the project 8 agent to Kubernetes with Terraform, then add an agent that reads alerts and logs, suggests a root cause and opens a ticket after approval.

**Concepts:**

- Kubernetes: deployments, services, config, secrets, autoscaling
- Terraform: providers, state, modules
- Observability with Prometheus, Grafana and OpenTelemetry; alert design
- LLMOps and governance: guardrails, access control, audit logs, cost limits
- Advanced, optional: serving a model with vLLM; LoRA fine-tuning when prompting isn't enough

* [ ] Done when: one command builds the whole environment, and the agent's root cause is right on 3 test incidents

### 13. Real customer pilot, the capstone (3–4 weeks)

**Build:** find one real small business (a clinic, coaching centre, shop or CA firm). Run discovery and scope a pilot, then build a WhatsApp or web assistant over their data using pieces from projects 5–9. Connect it to their CRM or to n8n, deploy it, measure use for 2 weeks, and hand it over.

**Concepts:**

- Discovery: stakeholder interviews, mapping the current process, success metrics
- A one-page solution design and a pilot scope with risks
- WhatsApp Cloud API or web chat; CRM integration (HubSpot or Zoho free tier)
- Deployment on a cloud AI platform (AWS Bedrock or Azure OpenAI); monitoring and alerts
- A 10-minute demo, handling objections, explaining limits without jargon
- Handover: runbook, documentation, feedback for version 2

* [ ] Done when: the business has used it for 2 weeks, and a case study with before/after numbers is published
