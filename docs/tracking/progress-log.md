# Progress log

Newest first. One entry per working session: what changed, why, and what's next.

## 2026-12-14 (latest): Skill map released (T-154)

- **Built:** links from the map to existing content, a card grid per area, a chapter menu with a page per sub-topic (1,576 pages, 18 with short notes, the rest "Coming soon"), done circles, a new breadcrumb and the warm paper theme.
- **Coverage:** 342 of 786 concepts (capstones excluded) have a lesson on the site. Short notes and empty pages do not count.
- **Checks:** 262 tests, content validator, lint, build, all 167 outside links, independent review of the branch.
- **Next:** write the lesson text; search does not yet cover the short notes; the build output is large (about 350 MB) mostly because every page carries the chapter menu.

## 2026-12-14: Skill map redesign designed (T-154)

- **Asked:** bring the mastery checklist and the 13-project list onto the site as a one-stop redesign.
- **Decided:** map every concept first, then write lessons in batches, FDE first.
- **State:** design approved; build plan in `docs/superpowers/plans/2026-12-14-skill-map.md`.
- **Built (plan tasks 1-8):** skill map data (33 areas), `/map`, the 13-step ladder on `/projects` ("Build"), five-item menu, new home page, `/practise`, search, sitemap and offline support.
- **Linked so far (task 9):** web and frontend areas only; 72 of 268 concepts have a lesson. A concept counts only if every item it names is taught.
- **Next:** link the other areas (tasks 10-12), verify in a browser and check outside links (task 13), final whole-branch review.

## 2026-12-13: Answers for every follow-up, and animations (T-150 to T-153)

Aim: someone learning only from this site should understand each topic and be able to explain it.

- **Follow-ups:** all 788 now have an answer. Before, they were only questions.
- **Thin answers:** 40 senior and staff answers rewritten: plain idea, why, worked example, trade-off.
- **Animations:** 27 at `/animations`, linked from 62 questions, search, the menu and the home page. They're data in `src/lib/animations/`: the algorithm ones run the real algorithm at build time, and one small player shows them all.
- **Tests:** `src/lib/animations/animations.test.ts` checks that text fits its box, nothing leaves the picture, and linked questions exist.
- **Bug found while testing:** mock scoring overflowed on phones when a follow-up answer contained code. Fixed.
- **Not run:** the k6, Java and shell snippets in the new answers (read through only).

**Still open:** T-303 AI interviewer (deferred), custom domain.

## 2026-12-11 (later): Content gaps closed (T-142 to T-149)

| Gap | Now |
|---|---|
| Machine-coding questions had no worked solution | 25 tested solutions, a page each, tests run in CI |
| No guides for newer interview rounds | AI-assisted coding, take-home, code review, online assessment |
| GenAI topics missing | 50 -> 60 questions |
| Six case studies | Twelve |
| Engineering topics missing | 15 questions: frontend 48, backend 48, security 31, devops 56 |
| Thin career guides | Resume, negotiation, targeting and behavioural rewritten with examples and scripts |
| No diagrams | 22, in the case studies and labs |
| Real-interview tags | 226 -> 231 questions (37% of 617) |

- **Diagrams:** `beautiful-mermaid` only parses; its own renderer merged arrows, so layout uses `elkjs` and the SVG is ours.
- **Tags:** public posts for forward-deployed and DevOps interviews are still scarce. FDE stays at 7/26.
- **Not run:** Python versions of the new GenAI answers (checked for syntax only).

**Still open:** T-303 AI interviewer (deferred), custom domain.

## 2026-12-11 (earlier): Real-interview tags at 38% (T-141)

- **Result:** 226 of 592 questions now carry a `reported` tag, up from 116 (20% -> 38%, target one third). 110 questions tagged for the first time, 181 entries added, from 52 interview posts. No question or answer text changed.
- **Method:** every source is a LeetCode Discuss post where the candidate describes their own interview, opened and read (long ones up to the tagged questions). Each tag was then checked again against the saved post text. Where a post didn't clearly ask the question, the tag was dropped.

| Bank | Before | After | | Bank | Before | After |
|---|---|---|---|---|---|---|
| behavioral | 4 | 26/34 | | genai | 5 | 14/50 |
| project-deep-dive | 4 | 12/20 | | ml-fundamentals | 9 | 10/30 |
| fde | 7 | 7/26 | | cs-fundamentals | 8 | 9/32 |
| lld | 11 | 22/40 | | concurrency | 6 | 9/25 |
| dsa | 7 | 22/40 | | machine-coding | 6 | 9/25 |
| backend | 6 | 20/44 | | security | 7 | 8/30 |
| system-design | 6 | 17/40 | | sql | 6 | 7/32 |
| frontend | 6 | 16/44 | | python, devops | 7, 11 | unchanged |

- **Where it stopped:** fde, devops, sql, python, security, genai and cs-fundamentals are still under a third. Public posts for forward-deployed and DevOps interviews are mostly prep-guide marketing, or list topics rather than questions. No report was found for ops-041..050, fe-041..044, sql-031/032 or cs-031/032.
- **Sources not used:** Glassdoor (blocks automated reading), Reddit (not searchable from here), question-list posts, second-hand compilations, and one interview site whose write-ups contained filler text.

## 2026-12-11 (later): Finish the site and fill coverage gaps

Audit: `docs/audits/2026-12-11-site-and-coverage-audit.md`.

**Site**
- New content is reachable: home "Ways to practise" grid; track pages list their labs and case studies; the 24-week plan links each week's lab, problem patterns, case study and a mock every other week.
- SEO: descriptions, canonical URLs, sitemap, robots, Open Graph image. Base URL from `NEXT_PUBLIC_SITE_URL` (set it when the custom domain is connected) or the Vercel production URL.
- 404, error and global error pages.
- Site-wide search (Cmd/Ctrl-K or `/`).
- Installable app with offline reading; "Save all pages for offline reading" in the footer.
- Performance: drill and mock no longer embed all questions (the home page was prefetching about 860 KB of them). Questions load from `/questions.json`, answers per bank from `/answers/<bank>` on reveal. Lighthouse (local production build, mobile): accessibility, best practices and SEO 100; performance 93-98.

**Content** (556 -> 592 questions)
- GenAI 50, DevOps 50, frontend 44, backend 44; staff questions added to behavioral, SQL and CS fundamentals. Code and SQL in new answers were run (Vitest, in-memory Postgres, Python).

**Still open:** T-141 real-interview tags (20% of questions, target one third; needs sourced research), T-303 AI interviewer (deferred).

## 2026-12-11: Markets, case studies, DSA list, labs and senior path

- **Market guides** (T-109) for India, US/remote and Europe/UK: who hires and how their loops differ, levels, how pay is structured, notice periods, visas, where to find openings and where to get pay data. No salary figures are quoted; the guides point to live sources instead. External links checked (a few job boards block automated checks but are live sites).
- **Six system design case studies** (T-103) with estimates worked out, design, deep dives, failure modes and what each level is expected to cover.
- **DSA problem list** (T-106): 150 free LeetCode problems in 20 patterns with a one-line key idea each. Slugs, numbers, titles, difficulty and free status checked against LeetCode's API. New `/problems` page with a difficulty filter and solved tracking (`solved` in `progress:v1`).
- **Labs for all 14 projects** (T-108), with Python versions for the GenAI labs (T-111). All code snippets were extracted and run: 10 TypeScript checks under strict mode and 6 Python snippets in a clean venv.
- **Strategy** (T-112): entry points by situation and an 8-week senior sprint.
- Guides now have Markets, Case studies and Labs groups (33 guides); every internal link in them was checked in the browser.
- Still open: the AI interviewer (T-303).

## 2026-12-10: Mock interview mode

- New page `/mock` (T-302). Pick a role, the level you're interviewing for and a format: phone screen (4 questions, 30 min), technical round (5, 45 min) or compressed onsite (7, 75 min).
- Questions are drawn from the role's banks at that level and the one below, one per slot type (concept, coding, design, debugging, scenario, behavioural), from different banks where possible. Take-home builds are left out.
- During the round: no answers on screen, a countdown that keeps running past zero, a per-question time guide, optional notes, and one random follow-up from the question's list.
- Scoring: tick key points covered and red flags hit, and rate the follow-up. Score = (key points + follow-up − red flags) / possible, floored at 0. Verdict bands: 75+ strong, 55+ passing, 35+ borderline.
- Report: overall score, time used, weakest topics, missed key points per question. Questions under 60 can be sent to the drill as due now. The last 50 mocks are kept in `progress:v1` (`mocks`) and exported with the rest of the progress.
- Track pages link to a mock for that role. Selection and scoring logic (`src/lib/mock.ts`) tested for all 4 roles × 4 levels × 3 formats; the full flow checked in the browser at desktop and mobile widths.

## 2026-12-10: Tracker audit and CI

- `tasks.json` was out of date after PR #3 merged. I checked each open task against the repo and marked 18 as done: all bank growth tasks (every bank is on its registry target), the web UI tasks (pages, filters, progress with export/import, weekly plan, drill scheduling), LLD and level balance.
- Still open: system design case studies (T-103), Python appendix for GenAI projects (T-111), the 150-problem DSA list (T-106), project lab write-ups (T-108), market guides (T-109), the senior path in the strategy (T-112), mock interview mode (T-302) and the AI interviewer (T-303).
- Added `.github/workflows/ci.yml`: validate, lint and build on pushes to `main` and on every pull request (T-207).

## 2026-12-10: Forward Deployed Engineer track added

- New track `fde` (5 phases, guide `content/roadmap/fde.md`, project `fde-pilot`), and the dsa, python, sql, machine-coding, system-design, genai, security, project-deep-dive and behavioral banks now also list it.
- New bank `fde`, 26 questions (6/11/7/2): decomposition and scoping, customer scenarios, learning and re-engineering rounds, data integration, deploying inside customer environments (in-tenancy, SSO/SCIM, security questionnaires), prototypes and demos, and running an FDE function.
- **Code tested:** container-event normalisation (TS + Python), a dependency resolver with parallel installs (TS + Python), the effective-ownership debugging exercise (buggy 0.2 vs correct 0.4; cycle case 2/3), CRM data cleaning, and a reconciliation query on SQLite.
- 7 of 26 tagged (Palantir FDSE intern 2019, new grad 2022, FDSE thread 2025; Teradata and Mastercard 2026). **Below the one-third rule:** first-hand FDE reports are scarce; most material online is prep guides. Look for more when new posts appear.
- Site: home page track grid now 2/4 columns; copy mentions FDE roles; process and company-targeting guides have FDE sections.
- Total: 556 questions in 17 banks.

## 2026-12-10: Interview-report tags verified and strengthened

- **Verified:** every Sprint 15 and 16 tag was checked against the full LeetCode post (read in Chrome, since LeetCode returns 403 to WebFetch). All 14 tags were supported by the posts. Each now has the interview year, round and level the post shows, and links to the post's canonical URL. Two fixes: the Amazon role is 'Applied data scientist' (not 'Applied scientist'), and the Google role is 'SWE III (ML)'.
- **Added from the same verified posts:** D. E. Shaw on cs-016 (ACID); Cars24 on cs-018; PayPay on cs-020; Dream11 on cs-029 (Postgres concurrency control); Kotak Mahindra on ml-012, ml-013, ml-014, ml-017 and ml-022; Expedia on ml-013 and ml-015.
- **SQL tags 1 → 6:** Media.net 2026 (sql-001, second-highest salary), Albertsons 2026 (sql-009, slow lookup and the index to add), PayPay 2026 (sql-024 indexes; sql-030 concurrent bookings), Dream11 2024 (sql-030 seat booking), Intuit 2023 (sql-026 SQL paging).
- **DevOps tags 2 → 11:** Media.net 2026 and WatchGuard 2025 (ops-001), Albertsons DevOps bar raiser Apr 2026 (ops-004 CrashLoopBackOff, ops-006 pipeline, ops-019 blue-green, ops-037 5x traffic), Intuit 2023 (ops-004, ops-031 probes), NetApp SRE Dec 2024 (ops-007 Terraform state, ops-032 StatefulSets), Dream11 2024 (ops-034 Prometheus-style monitoring).
- Totals: cs-fundamentals 8 tagged questions, ml-fundamentals 9, sql 6, devops 11. Intuit (2023) is older than the usual 2025–2026 window; it's kept because the questions are unchanged staples, and the year is shown.

## 2026-12-10: Sprint 16 done: ml-fundamentals 11 → 30 (coverage plan complete)

- 19 new questions (ml-012..ml-030): 5 junior, 7 mid, 6 senior, 1 staff. Bank now 8/12/8/2, on target.
- New areas: bias-variance, regularisation, BPE tokenisation, embeddings and contrastive training, softmax/cross-entropy, sampling and LLM non-determinism, encoder vs decoder attention and causal masks, positional encodings/RoPE and context limits, ROC vs PR and calibration, data leakage, optimisers and LR schedules, residuals and normalisation, statistically sound evals, mixture-of-experts, LLM serving (continuous batching, PagedAttention, speculative decoding), drift monitoring, training memory and parallelism, scaling laws, and an org-wide model upgrade process. Topics already in the GenAI bank (tokens and cost, temperature usage, RAG vs fine-tuning, LLM judges) were deepened, not repeated.
- **Code tested with numpy:** 12 code blocks, incl. ridge regression (held-out error 78 → 8 with λ = 5), BPE merges, InfoNCE, stable cross-entropy, sampling (top-k/top-p sets checked), causal attention (future rows unaffected), RoPE relative-position invariance, ROC-AUC against brute force, paired bootstrap, PSI, training-memory arithmetic (112 GB → 14 GB with ZeRO-3 on 8 GPUs; LoRA 16.8M params), and 6ND/Chinchilla numbers. Testing caught that the first ridge demo didn't actually overfit, and that the BPE text described the wrong merge order; both fixed.
- 7 reported tags: Amazon applied scientist, Bengaluru, May 2025 (bias-variance; sampling and stochasticity; QKV in BERT vs GPT and causal masking), Expedia ML scientist III (bias-variance, regularisation), Mastercard AI engineer (embeddings in RAG), Kotak Mahindra (context window), Google Gemini hiring-manager round (golden-set evaluation). (All verified against the full posts on 2026-12-10; see the tag-strengthening entry above.)
- **Coverage: 530/530 (100%). All 16 banks are on target; the coverage plan is complete.**
- **Next:** no sprint queued. Options: re-verify the Sprint 15–16 tags when LeetCode pages can be read, raise reported-tag counts in sql (1) and devops (2), or start the review cycle (`reviewEveryDays`).

## 2026-12-10: Sprint 15 done: cs-fundamentals 12 → 30

- 18 new questions (cs-013..cs-030): 5 junior, 9 mid, 4 senior. Bank now 10/14/6/0, on target.
- New areas: time-slicing and context switches, mutex vs semaphore, OSI/TCP-IP, ACID, keys and constraints, isolation levels and anomalies (with real Postgres/MySQL defaults), page replacement and Belady's anomaly, SQL vs NoSQL, the TCP lifecycle and TIME_WAIT, flow vs congestion control, the query planner and join algorithms, process memory layout, subnetting and IPv4 vs IPv6, JIT compilation in V8, WAL and crash recovery, I/O models (epoll, io_uring), Postgres MVCC and VACUUM, B+ trees vs LSM trees.
- **Code tested:** the page-replacement simulator reproduces the FIFO/LRU/OPT fault counts in the answer's table (Belady's anomaly: FIFO 9 → 10 faults going from 3 to 4 frames), and the subnet helpers were checked with `ipaddress`. The bandwidth-delay numbers were recomputed.
- 7 reported tags (meets the one-third rule): Media.net (single core and context switching), NetApp (mutex vs semaphore), WatchGuard (OSI), Cars24 and PayPay Feb 2026 (ACID), PayPay, Paytm and Dream11 (isolation levels), Microsoft intern core-CS round (page faults), D. E. Shaw (SQL vs NoSQL). (All verified against the full posts on 2026-12-10; see the tag-strengthening entry above.)
- Coverage: 511/530 overall (96%).
- **Next:** Sprint 16, ml-fundamentals 11 → 30 (T-135), the last bank.

## 2026-12-10: Sprint 14 done: python 11 → 30

- 19 new questions (py-012..py-030): 5 junior, 8 mid, 5 senior, 1 staff. Bank now 8/14/7/1, on target.
- New areas: writing decorators, shallow vs deep copy, exceptions and chaining, project structure and lockfiles, Counter/defaultdict, decorators with arguments and stacking order, the iterator protocol, memory management and leaks, the asyncio event loop and blocking calls, typed decorators and generics, Pydantic validation of LLM output, where to patch mocks, TTL caches, metaclasses/descriptors/__init_subclass__, streaming LLM tokens over SSE, processing a 20 GB CSV, debugging a blocked event loop, production process models, and Python vs Go/Rust standards for an org.
- **Code tested on Python 3.14:** 16 code blocks, incl. Pydantic retry-with-errors, starlette streaming (FastAPI's StreamingResponse) with upstream close, 200k-row gzipped CSV aggregation at ~0.6 MB peak memory, asyncio debug mode catching a blocking handler, and a demo that patching the defining module misses a from-import. Two bugs were caught and fixed: the leak demo used `b"x" * 1000`, which the compiler folds into one shared constant (so nothing grew); and a test fixture import. FastAPI itself isn't installed, so routes were tested through starlette.
- 7 reported tags (meets the one-third rule): EPAM India Jan 2026 (parameterized decorators, iterators, event loop), EPAM (stacked decorator order), Fynd (shallow/deep copy; memory management), CloudSEK (writing a decorator), D. E. Shaw (decorators vs metaclasses).
- Coverage: 493/530 overall (93%).
- **Next:** Sprint 15, cs-fundamentals 12 → 30 (T-134).

## 2026-12-10: Sprint 13 done: concurrency 10 → 25

- 15 new questions (conc-011..conc-025): 2 junior, 7 mid, 5 senior, 1 staff. Bank now 5/10/8/2, on target.
- New areas: processes vs threads and pools, Promise combinators, thread-safe singleton, atomics vs locks vs immutability, concurrency-limited map, retries with backoff and jitter, building a thread pool, deadlock/livelock/starvation, the Node event loop, a thread-safe parking lot, concurrent inventory reservation, single-flight against cache stampedes, memory models, cancellation and structured concurrency, and scaling an ordered ledger consumer.
- **All code tested:** Python with real threads and asyncio (singleton under 50 threads, counter, pool with failures and shutdown, opposite-direction transfers without deadlock, the parking lot under 8 concurrent gates with invariant checks, 25 concurrent orders against 10 buns in sqlite, single-flight with 20 threads, TaskGroup timeouts) and TypeScript in strict mode (dashboard timing, mapLimit peak concurrency and early stop, retry, single-flight incl. errors not cached, AbortSignal deadline and client abort). The event-loop puzzle was run in Node; the answer notes that ES modules print a different order than CommonJS.
- 6 reported tags (meets the one-third rule): Rubrik 2026 (parking lot), Nykaa 2026 (singleton; concurrent ingredient stock), Safe Security 2026 (processes vs threads), MakeMyTrip (thread-safe builder, atomics expected), Databricks (thread pool).
- Coverage: 474/530 overall (89%).
- **Next:** Sprint 14, python 11 → 30 (T-133).

## 2026-12-10: Sprint 12 done: security 11 → 30

- 19 new questions (sec-012..sec-030): 4 junior, 8 mid, 5 senior, 2 staff. Bank now 6/12/9/3, on target.
- New areas: authentication vs authorization and token flows, JWT structure, token storage in the browser, SQL injection, XSS and CSP, CSRF and cookie flags, a login-page security review, credential stuffing, refresh-token rotation and logout, IDOR/BOLA, CORS, TLS and mTLS, prompt injection in an email agent, multi-tenant isolation with Postgres RLS, field-level encryption and key management, AWS IAM least privilege, webhook signature verification, a secure development lifecycle at scale, and breach response with regulatory timelines (CERT-In, DPDP, GDPR, SEC).
- **Code tested:** webhook verification (Python and TypeScript, strict mode) against valid, tampered, wrong-secret, replayed and malformed inputs; the SQL-injection fix with sqlite; the RLS policy on Postgres 16. The RLS test found that on a pooled connection that previously ran `SET LOCAL`, the setting comes back as an empty string rather than NULL, so the policy now uses `NULLIF(…, '')` and the answer explains why.
- 7 reported tags (meets the one-third rule): JPMorgan 2026 (authN vs authZ, token architecture), Zscaler 2026 (security practices), Meta product security screen (login review, and rate limiting), Meta new-grad security screen (CSRF, cookies), HashedIn 2024 (JWT), Livspace (token and password storage). No 2026 report focused on security specifically; these come from general SDE and security-engineer loops.
- Coverage: 459/530 overall (87%).
- **Next:** Sprint 13, concurrency 10 → 25 (T-132).

## 2026-12-10: Sprint 11 done: devops 25 → 40

- 15 new questions (ops-026..ops-040): 4 junior, 5 mid, 4 senior, 2 staff. Bank now 9/17/10/4, on target.
- New areas: images vs containers, undoing a pushed commit and leaked secrets, TCP vs UDP and reading connection errors, full disks and busy ports, what `ls -l` does under the hood, probes and graceful shutdown, StatefulSets and headless Services, Terraform drift and import, metrics/logs/traces and Prometheus cardinality, a live troubleshooting round (Kubernetes DNS 5-second delays), supply-chain security, autoscaling for a flash sale, disaster recovery with RPO/RTO, GitOps for a 30-cluster fleet, and a shared GPU platform.
- **Reported-rule shortfall:** 2 of 15 tagged. Apple SRE 2024 phone screen (Linux internals, likely first-hand; the rest of the post is paywalled) on ops-030, and a Google SRE-SE troubleshooting round (undated LeetCode post) on ops-035. Searches mostly returned prep-site guides. A Cognizant DevOps post was skipped because an instructor relays a student's interview (second-hand), though its topics (kube-proxy, probes, Terraform drift/import) match the new questions.
- Coverage: 440/530 overall (83%).
- **Next:** Sprint 12, security 11 → 30 (T-131).

## 2026-12-10: Sprint 10 done: behavioral 18 → 30

- 12 new questions (beh-019..beh-030): 4 junior, 4 mid, 4 senior. Bank now 8/12/10/0, on target (beh-030 set to mid to balance levels).
- New areas: building a story bank for principle-based loops, missed deadlines, asking for help, questions for the interviewer, using GenAI to improve a workflow, catching wrong AI-generated code, digging into data, disagree and commit, fast decisions with partial data, leading a project end to end, cutting scope, delivering bad news.
- 4 reported tags, all from 2026 Amazon SDE-2 posts on LeetCode Discuss: Leadership Principles in every round (beh-019), GenAI workflow question (beh-023), wrong AI-generated code (beh-024), Have Backbone / Disagree and Commit (beh-026). 4 of 12 meets the one-third rule. Glassdoor and aggregator tallies were not cited.
- Trend worth noting: 2026 loops now ask how candidates use AI tools and how they catch AI mistakes.
- Coverage: 425/530 overall (80%).
- **Next:** Sprint 11, devops 25 → 40 (T-130).

## 2026-12-10: Sprint 9 done: project-deep-dive 10 → 20

- 10 new questions (proj-011..proj-020): 2 junior, 4 mid, 3 senior, 1 staff. Bank now 4/8/6/2, on target.
- New areas: draw and trace one request, defending every resume keyword, tool internals behind your usage (Kafka/Redis), incident stories, schema and hot-path query, talking about scale without real traffic, AI/RAG project deep dive, handling challenges to your decisions, running cost and health, long-lived system evolution and tech debt.
- 4 reported tags: PeopleStrong 2026 (Kafka/Redis deep dive) and EPAM (RAG project) on new questions; Paytm 2026 ('why MySQL') on proj-003 and Oracle 2026 ('what would you change') on proj-008. Two of the ten new questions are tagged, just under the one-third rule; aggregator-only reports (Zomato, Amazon new grad) were not used.
- Coverage: 413/530 overall (78%).
- **Next:** Sprint 10, behavioral 18 → 30 (T-129).

## 2026-12-10: Sprint 8 done: sql 10 → 30

- 20 new problems (sql-011..sql-030): 5 junior, 10 mid, 5 senior. Bank now 8/15/7/0, on target.
- Covers anti-joins and the NOT IN NULL trap, LEFT JOIN counting, self-joins, conditional aggregation, CTEs, dedupe with ROW_NUMBER, sessionization, cohort retention, week-over-week growth, date spines, percentiles, mutual follows, first/second order, composite index design, upserts, keyset pagination, ledger reconciliation, SCD type 2, SKIP LOCKED job queues and exclusion constraints.
- **Every new query ran on Postgres 16 against sample data, and its output matched the expected rows (22 tests).** The test database was a throwaway instance in the scratchpad; the owner's own Postgres server wasn't touched.
- **Reported-rule shortfall:** searches found almost no first-hand SQL-round reports from 2026 (results were prep-site guides). Only one tag was added: Walmart GROUP BY/HAVING on the existing sql-002 (undated). The coverage plan now records this exception instead of inventing sources.
- Coverage: 403/530 overall (76%).
- **Next:** Sprint 9, project-deep-dive 10 → 20 (T-128).

## 2026-12-10: Sprint 7 done: dsa 20 → 40

- 20 new problems (dsa-021..dsa-040): 5 junior, 8 mid, 7 senior. Bank now 10/20/10/0, on target; 32 of 40 have Python solutions.
- Patterns now covered that were missing: tries, bit manipulation, greedy, union-find, prefix sums, binary search on boundaries, 2D DP, topological sort with edge cases, two-pointer invariants.
- Every new TypeScript and Python solution was run against test cases before merging.
- 7 tagged from reports: Navi 2026 (Jump Game II, K Closest), Amazon 2026 (undirected cycle + streaming edges), AWS Dublin (Next Greater Element II), Upstox and Flipkart 2026 (Trie), Roblox (union-find), Amazon SDE-2 compiled list 2025 (job scheduling).
- Coverage: 383/530 overall (72%).
- **Next:** Sprint 8, sql 10 → 30 (T-127).

## 2026-12-10: Sprint 6 done: genai 27 → 40

- 13 new questions (ai-028..ai-040): 3 junior, 5 mid, 3 senior, 2 staff. Bank now 8/16/12/4, on target.
- New areas: how LLMs are trained, hybrid search and reranking for exact IDs, function calling vs MCP, resilient LLM endpoint (TS + FastAPI), retrieve-rerank-generate with citations, RAG eval split by retrieval and generation, agent tool loops, safe model upgrades, multi-hop and Graph RAG, long-running research agents, securing MCP servers, agent platform, measuring AI feature impact.
- 5 questions tagged from 2026 reports (EPAM senior AI engineer, Harvey agents engineer). First-hand AI loop reports are still scarce; most search results are prep guides, which are not used as sources.
- Coverage: 363/530 overall (68%). All full stack banks and genai complete.
- **Next:** Sprint 7, dsa 20 → 40 (T-126).

## 2026-12-10: Sprint 5 done: frontend 27 → 40 (moved up)

- At the owner's request, frontend moved up from sprint 7 so full stack coverage finishes first; genai is now sprint 6 and dsa sprint 7.
- 13 new questions (fe-028..fe-040): 2 junior, 5 mid, 4 senior, 2 staff. Bank now 10/16/10/4, on target.
- New areas: output-prediction (event loop, closures), critical rendering path, React optimization, million-row tables, useLocalStorage with useSyncExternalStore, Next.js caching and Server Actions, TypeScript unions, chat and org-tree frontend design, accessible dialogs, INP in the field, rendering strategy per product, third-party scripts and CSP.
- 6 questions tagged from interview reports (BlackBuck, Quince, UiPath, MoEngage on fe-004). These posts are undated in search results, so no year is recorded.
- Coverage: 350/530 overall (66%). Full stack banks (frontend, backend, system-design, lld, machine-coding) all complete.
- **Next:** Sprint 6, genai 27 → 40 (T-124).

## 2026-12-10: Sprint 4 done: backend 25 → 40

- 15 new questions (be-026..be-040): 4 junior, 6 mid, 4 senior, 1 staff. Bank now 8/17/11/4, on target.
- New areas: Kafka internals, debugging and exactly-once limits; optimistic vs pessimistic locking; OAuth/OIDC with PKCE and service-to-service auth; blocked Node.js event loop; observability and SLO alerts; read-replica lag; sagas; multi-region strategy.
- 6 questions tagged from 2026 reports (PeopleStrong, PayPay, PayU, Tekion, Microsoft on be-002).
- Coverage: 337/530 overall (64%). First five sprint banks: 172/185 (93%); only genai left.
- **Next:** Sprint 5, genai 27 → 40 (T-124).

## 2026-12-10: Sprint 3 done: system-design 23 → 40

- 17 new questions (sd-024..sd-040): 4 junior, 8 mid, 4 senior, 1 staff. Bank now 8/16/12/4, on target.
- Added interview structure and API-contract questions, since 2026 reports show candidates losing marks for vague APIs and missed non-functional requirements.
- 6 tagged as reported: Amazon (chat support, Battleship, HLD timing), Fox (API contracts, feed design), PayPay (booking concurrency).
- Coverage now 322/530 overall (61%). First five sprint banks: 157/185 (85%); backend and genai still open.
- **Next:** Sprint 4, backend 25 → 40 (T-123).

## 2026-12-10: Sprint 2 done: lld 15 → 40

- 25 new questions (lld-016..lld-040): 6 junior, 8 mid, 8 senior, 3 staff. Bank now 9/16/11/4, on target.
- Classic problems now give APIs and DB schema alongside classes, matching what 2026 SDE-2 interviewers asked for.
- 11 questions tagged as reported, all but two from 2026 LeetCode Discuss posts: Syfe brokerage allocation, Fox payment options, Amazon inventory, rate limiter, return resolution and bus booking, Nykaa quick-commerce delivery and multi-outlet stock, Flipkart airline tickets, PayPay ticket booking, LinkedIn vending machine.
- Note: LeetCode blocks automated page reads, so report details come from search-result summaries; each tag links to the post for checking.
- **Next:** Sprint 3, system-design 23 → 40 (T-122).

## 2026-12-10: Sprint 1 done: machine-coding 9 → 25

- New optional `reported` field (company, year, round, level, source URL) for questions seen in real interviews; shown on the site as "Asked at …" with links, plus a reported-only filter in bank pages and the drill.
- 16 new timed builds (mc-010..mc-025): 3 junior, 7 mid, 6 senior. Bank now 4/13/8, on target.
- 6 tagged as reported from first-hand posts: Flipkart payment app with cashback and 2026 distributed task scheduler, PhonePe flight booking, Setu Splitwise clone, Meesho 2026 quick-commerce ordering, LinkedIn debounced search with cursor pagination. Three reports come from an undated multi-company LeetCode post, so they have no year.
- **Next:** Sprint 2, lld 15 → 40 (T-121).

## 2026-12-10: Coverage plan from recent interview reports

- Researched 2026 interview reports (LeetCode Discuss, public LinkedIn posts, AI-engineer and DevOps guides). Patterns: machine coding as an elimination round, LLD with API + schema decides SDE-2, agent debugging and eval harnesses in AI loops.
- Wrote `docs/04-coverage-plan.md`: 16 sprints, one bank at a time, starting with machine-coding, lld, system-design; backlogs with reported questions and sources.
- **Next:** T-119 (`reported` field), then Sprint 1 (machine-coding).

## 2026-12-09: Structure hardened, 8 new banks (180 → 264)

- Bank registry `content/questions/index.json` with controlled topics, prefixes, per-bank targets and review cadence (ADR-003).
- Ajv strict schemas for every content file; validator checks registry ↔ files, topics, askedAt, cross-references, freshness.
- New banks: cs-fundamentals 12, python 11, ml-fundamentals 11, security 11, sql 10, concurrency 10, project-deep-dive 10, machine-coding 9 (timed builds with rubrics). Linked into track phases.
- Web UI v1 (T-118): home with today's summary, drill (Leitner spaced repetition, export/import), bank browser with filters, tracks timeline, 24-week plan with week check-offs, projects with status, guides, resources. All 40 pages prerendered; progress in localStorage `progress:v1`.
- **Next:** grow new banks toward targets (T-117), deploy the site, mock interview mode.

## 2026-12-09: Question banks expanded (76 → 180)

- New `lld.json` low-level design bank (15 questions; 5 with Python code), linked to the full-stack backend phase.
- Banks now: frontend 27, genai 27, backend 25, devops 25, system-design 23, dsa 20, behavioral 18, lld 15.
- Prioritised level gaps: added junior basics and staff-level questions to every technical bank.
- Schema: optional `codePython` and `market` fields; validator checks them and `--stats` now prints gaps against the 40 = 8/15/10/4 target.
- Known inconsistency: dsa-018 and dsa-019 show Python inside `answer` (TS primary per ADR-002); swap when touching them next.
- **Next:** finish every bank to 40 (largest gaps: lld −25, behavioral −22, dsa −20), system-design long-form case studies (T-103).

## 2026-12-09: Personal plan

- Owner level: 1–4 years. Wrote `docs/tracking/my-plan.md`: SDE-2 leveling focus, week-0 self-assessment that compresses weeks, weekly rhythm around a job.
- Gap found: no low-level design (LLD) content, which Indian SDE-2 loops ask for often. Added T-114 (P0).

## 2026-12-09: Scope decisions

- ADR-002 accepted: all personas (owner first), generic core + India/US/EU overlays, browser-only progress, TypeScript + Python for AI.
- Added T-109..T-113. T-113 is blocked until the owner shares their experience level.

## 2026-12-09 — Phase 0 foundation

- Created `content/` (data) and `docs/` (operations) structure; ADR-001 records why md + json.
- Added JSON schemas: question, track, project.
- Wrote strategy, 24-week plan (`weekly-plan.json`), three track guides, `tracks.json`.
- Question banks v1: frontend, backend, system-design, genai, devops, dsa, behavioral.
- Projects v1 (`projects.json`), resources v1, interview playbooks (process, behavioral/STAR, resume, negotiation, company targeting).
- Added `scripts/validate-content.mjs`; initial audit in `audits/2026-12-09-initial-audit.md`.
- **Next:** Phase 1 (T-101..T-108) and Phase 2 platform MVP (T-201..) can run in parallel.
