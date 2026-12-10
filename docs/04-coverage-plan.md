# Coverage plan: finish the banks one at a time

**Goal:** take every bank from its current size to its registry target (`content/questions/index.json`), one bank per sprint, prioritising what real interviews asked in 2026.

**Rule for each sprint:** a bank is "done" when it meets its target total and level split, every new question passes `npm run validate`, and at least a third of the new questions are tagged as reported in real interviews (see step 0). Exception: if a focused search finds too few first-hand reports for a bank, don't invent sources. Tag what exists, note the shortfall in the progress log, and raise the quality bar instead (for example, run every answer's code or queries).

## Step 0 (before the first sprint): tag reported questions

Add an optional `reported` field to the question schema: a list of `{ company, year, round, source }` (source = public URL). It marks questions that candidates say they were actually asked. The site can then show "reported at Flipkart, 2026" and let the drill prioritise them. Only cite public posts; paraphrase them, never copy.

## What recent interview reports say (Dec 2026 research)

Public LinkedIn posts, LeetCode Discuss write-ups and 2026 prep guides agree on a few patterns:

- **Machine coding is a standard round at Indian product companies.** PhonePe, Flipkart and Meesho run 90–120 minute builds judged on clean, modular, extensible code; Flipkart gave SDE-2 candidates an extra feature to implement. One Flipkart SDE-2 (Feb 2026) take-home was a distributed task scheduler.
- **LLD decides SDE-2 loops.** Reported 2026 prompts: stock-brokerage allocation (Syfe), quick-commerce app like Blinkit (Meesho), payment options with eligibility rules (Fox). Interviewers increasingly ask for **API contracts and DB schema**, not just class diagrams, and one candidate was downleveled after a weak LLD round.
- **HLD favourites:** news feed / Twitter timeline (Meesho), YouTube-style feed (Fox, rejected for vague API contracts), airline ticket management (Flipkart).
- **SDE-2 depth:** token refresh logic, securing service-to-service calls, internals, edge cases and failure scenarios.
- **AI engineer loops:** live rounds are often *debugging* an agent (e.g. an agent stuck in a tool-call loop), wrapping a flaky model API with retries and a token budget, and take-homes graded on the **eval harness** as much as the app. Some rounds are proctored with AI tools off. RAG vs fine-tuning, agentic/multi-hop RAG, MCP vs function calling, agent eval, memory staleness and behaviour drift after model upgrades come up repeatedly.
- **DevOps/SRE:** CrashLoopBackOff first commands, Deployment vs StatefulSet, what happens on `kubectl apply`, Terraform state secrecy and drift handling, writing a module for an autoscaled 3-AZ service, error-budget burn policy.

Caveat: many "2026 questions" pages are prep-site marketing. First-hand reports (LeetCode Discuss, LinkedIn posts, Glassdoor) carry more weight; tag only those as `reported`.

## Sprint order

Ordered by interview weight for a 1–4 year full stack + GenAI engineer targeting product companies, then by gap size.

| # | Bank | Now → target | Why this position |
|---|---|---|---|
| 1 | machine-coding | ✔ 25/25 (done 2026-12-10) | A standard elimination round in India; biggest leverage |
| 2 | lld | ✔ 40/40 (done 2026-12-10) | Decides SDE-2 level; reports show it sinks loops |
| 3 | system-design | ✔ 40/40 (done 2026-12-10) | Every mid+ loop; needs API-contract depth |
| 4 | backend | ✔ 40/40 (done 2026-12-10) | Depth questions (auth, service-to-service, failures) |
| 5 | frontend | ✔ 40/40 (done 2026-12-10; moved up from 7 to finish full stack first) | Full stack loops still test React/JS internals |
| 6 | genai | ✔ 40/40 (done 2026-12-10) | Agent debugging, evals, MCP: current hot topics |
| 7 | dsa | ✔ 40/40 (done 2026-12-10) | Coding screens everywhere; add pattern coverage |
| 8 | sql | ✔ 30/30 (done 2026-12-10; reported rule waived, see progress log) | Live SQL rounds at data-heavy and fintech companies |
| 9 | project-deep-dive | ✔ 20/20 (done 2026-12-10) | Every loop has one; cheap to finish |
| 10 | behavioral | ✔ 30/30 (done 2026-12-10) | Hiring-manager rounds |
| 11 | devops | ✔ 40/40 (done 2026-12-10; reported rule waived, see progress log) | Supporting track |
| 12 | security | ✔ 30/30 (done 2026-12-10) | Fintech and senior loops |
| 13 | concurrency | ✔ 25/25 (done 2026-12-10) | Senior backend loops |
| 14 | python | ✔ 30/30 (done 2026-12-10) | AI roles |
| 15 | cs-fundamentals | ✔ 30/30 (done 2026-12-10) | Indian product companies and campus-style screens |
| 16 | ml-fundamentals | ✔ 30/30 (done 2026-12-10) | AI-lab roles only |

## Sprint backlogs

Candidate questions for each sprint. Trim or swap during the sprint; check levels against the target split.

### 1. machine-coding (+16)
- Distributed task scheduler with retries and priorities (reported: Flipkart 2026)
- Quick-commerce cart and inventory service with slot booking (reported: Meesho LLD/MC)
- Snake & ladder / board game engine with pluggable rules
- Splitwise-style expense service with balances API
- Rate-limited API client SDK with retries and a token budget (reported pattern: AI engineer screens)
- Debounced search box with cursor-based pagination (reported: LinkedIn-style frontend loop)
- Kanban board with drag-and-drop and optimistic updates
- Infinite-scroll feed with virtualised list
- Multi-step form wizard with validation and draft saving
- Pub-sub message broker (in-memory) with consumer groups
- Parking-lot service as a REST API with persistence
- Feature-flag service with percentage rollouts
- Fix a broken agent that loops on tool calls (debugging build, reported pattern)
- Streaming chat UI against a mock LLM endpoint with stop/retry
- Leaderboard service with real-time ranking
- Library/booking system with concurrency-safe reservations

### 2. lld (+25)
- Stock brokerage order allocation (reported: Syfe 2026)
- Payment options service with eligibility rules (reported: Fox 2026)
- Quick-commerce (Blinkit-like) ordering and dark-store assignment (reported: Meesho 2026)
- Bus/train booking with seat holds; give APIs and schema too (reported: Amazon)
- Elevator system revisit with API + schema emphasis
- Vending machine with state pattern (reported: LinkedIn-style loop)
- Snake & ladder, chess (move validation), tic-tac-toe at junior level
- Food delivery order lifecycle (state machine)
- Notification service with channels, templates and preferences
- Hotel booking, meeting-room scheduler, library management
- Coupon/discount engine with stacking rules
- File system (in-memory) with paths and permissions
- Ride-hailing matching (LLD slice)
- Inventory management with reservations
- Undo/redo editor (command pattern)
- Strategy vs State vs Command: when to use each (concept)
- How to present APIs and schema alongside class design (concept)
- Design for testability and dependency injection (concept)
- Rule engine, workflow engine (staff-level extensibility)

### 3. system-design (+17)
- YouTube-style home feed with concrete API contracts (reported: Fox 2026)
- Airline ticket management (reported: Flipkart 2026)
- Quick-commerce delivery platform (Blinkit/Zepto scale)
- Payments system / UPI-style transfer flow
- Ride-hailing (location updates, matching)
- Distributed cache, distributed message queue
- Metrics/monitoring system, logging pipeline
- Ad click aggregation, top-K trending
- Collaborative editor backend, Google Docs-style
- Multi-tenant SaaS with per-tenant limits
- LLM chat product at scale (streaming, history, rate limits)
- Agentic workflow platform with durable execution
- API design deep dive: versioning, pagination, error contracts (concept)

### 4–16
Fill from the same sources at the start of each sprint: search LeetCode Discuss and LinkedIn posts for "<bank topic> interview experience 2026", add 5–8 reported questions, then fill level gaps from the topic list. Seed ideas already found:
- **backend:** token refresh and rotation edge cases; securing service-to-service calls (mTLS, workload identity); failure-scenario walkthroughs.
- **genai:** debug an agent stuck in a tool loop; flaky-API wrapper with token budget; agentic vs classic RAG; multi-hop retrieval; MCP vs function calling; memory staleness; behaviour drift after a model upgrade; eval harness for a take-home.
- **devops:** what happens on `kubectl apply`; Deployment vs StatefulSet; Terraform drift; 3-AZ autoscaled module; error budget burned in two weeks.
- **dsa:** rotated-array minimum, course schedule (topological sort), coin change: map to missing patterns.

## Workflow per sprint

1. Research: 30 minutes of first-hand reports for the bank; record sources in the sprint's progress-log entry.
2. Draft questions in a scratch file, then merge with the merge script; run `npm run validate -- --stats`.
3. Review the level split against the target; tag `reported` where sourced.
4. Update `docs/tracking/tasks.json` and the progress log; open a PR per bank.

## Sources (Dec 2026 research)

- LeetCode Discuss: [Syfe SDE-2](https://leetcode.com/discuss/post/8511389/syfe-sde-2-backend-engineer-india-aug-20-i24k/), [Meesho SDE-2](https://leetcode.com/discuss/post/8635313/meesho-sde-2-interview-experience-backen-oroj/), [Flipkart SDE-2](https://leetcode.com/discuss/post/7591327/), [Amazon SDE-2](https://leetcode.com/discuss/post/7202678/amazon-sde-2-india-interview-experience-7fu7t/), [Microsoft SDE-2](https://leetcode.com/discuss/post/6186125/microsoft-sde2-india-post-interview/)
- LinkedIn posts: [PhonePe machine coding](https://www.linkedin.com/posts/doradlaharikrishna_softwareengineering-phonepe-interviewexperience-activity-7071721313324740608-AZZt), [Flipkart machine coding](https://www.linkedin.com/posts/sanskar-gubreley-09941b171_interviewexperience-coding-sde-activity-7132313840280604672-XWEk), [Amazon SDE-2](https://www.linkedin.com/posts/ashishps1_my-amazon-interview-experience-for-sde2-role-activity-7073889635508092928-zhlc)
- Compilation: [LinkedIn fullstack loop](https://github.com/sumitsingh4411/interview-rounds/blob/main/content/interviews/linkedin-1.md)
- AI engineer loops: [techinterview.org](https://www.techinterview.org/post/3233476824/ai-engineer-interview-rag-agents-evals/), [techinterview.coach](https://techinterview.coach/blog/ai-engineer-interview), [aitechconnect.in](https://aitechconnect.in/tips/ai-engineer-interview-2026-live-coding-ai-assisted-rounds), [awesome-ai-engineer-interview](https://github.com/keshav-07/awesome-ai-engineer-interview)
- DevOps/SRE: [KORE1 SRE](https://www.kore1.com/sre-interview-questions/), [Cognizant DevOps experience](https://arvindverma021.substack.com/p/cognizant-devops-interview-experience), [cv-by-jd DevOps](https://www.cv-by-jd.com/interview-questions/devops-engineer)
