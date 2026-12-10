# Full Stack Engineer track

**Target stack (2026 default):** TypeScript · React 19 + Next.js (App Router, Server Components) · Node.js · PostgreSQL · Redis · REST + some GraphQL · Docker · a cloud (AWS or GCP) · Playwright/Vitest.

Learn the *concepts*; the frameworks change. Interviewers at good companies probe the layer **below** the framework.

---

## Phase 1 — Foundations (weeks 1–4)

**Web platform**
- HTTP/1.1 vs 2 vs 3, methods, status codes, headers, caching (`Cache-Control`, ETag), cookies (`HttpOnly`, `Secure`, `SameSite`), CORS.
- How a browser renders: DNS → TCP/TLS → HTML parse → DOM/CSSOM → layout → paint → composite. Critical rendering path.

**JavaScript / TypeScript deep**
- Event loop (call stack, microtasks vs macrotasks), closures, `this`, prototypes, promises/async, modules (ESM vs CJS).
- TS: generics, union/intersection, narrowing, `unknown` vs `any`, utility types, conditional & mapped types, `satisfies`.

**Git & tooling**: rebase vs merge, bisect, conventional commits, package managers, lint/format.

✅ **Milestone:** implement `debounce`, `throttle`, `Promise.all`, `deepClone`, an event emitter, and a typed `fetch` wrapper from memory, with tests.

## Phase 2 — Frontend engineering (weeks 5–9)

- **React mental model:** render vs commit, reconciliation & keys, state vs props, hooks rules, effects and their cleanup, memoization (`memo`, `useMemo`, `useCallback`) and when it's useless, the React Compiler.
- **React 19 / Next.js:** Server vs Client Components, Server Actions, streaming + Suspense, data fetching & caching, routing, metadata, image/font optimization. *(This repo uses Next.js 16.5 — read its bundled docs.)*
- **State:** local → lifted → context → server-state libs (TanStack Query) → global store (Zustand/Redux). Know when each is right.
- **CSS:** box model, flex/grid, stacking contexts, responsive, Tailwind; design systems.
- **Performance:** Core Web Vitals (LCP, INP, CLS), code splitting, lazy loading, virtualization, bundle analysis.
- **Accessibility:** semantic HTML, ARIA basics, focus management, keyboard nav.
- **Testing:** unit (Vitest), component (Testing Library), E2E (Playwright).

✅ **Milestone:** machine-coding set — autocomplete with debounce + keyboard nav, infinite scroll list (virtualized), multi-step form with validation, Kanban drag-and-drop. Each in ≤ 90 min.

## Phase 3 — Backend engineering (weeks 8–13)

- **Node.js internals:** event loop phases, libuv thread pool, streams & backpressure, worker threads, clustering.
- **API design:** REST resources, idempotency keys, pagination (cursor vs offset), versioning, error format, rate limiting; GraphQL N+1 & dataloader; gRPC basics; WebSockets/SSE.
- **AuthN/Z:** sessions vs JWT, refresh tokens, OAuth2/OIDC flows (auth code + PKCE), RBAC/ABAC, password hashing (argon2/bcrypt).
- **Databases:** SQL fluency (joins, window functions, CTEs), indexing (B-tree, composite, covering), `EXPLAIN`, transactions & isolation levels, locking, N+1, migrations, connection pooling. When NoSQL (document, KV, wide-column) is right.
- **Caching:** cache-aside, write-through, TTLs, invalidation, stampede protection, Redis data structures.
- **Async work:** queues (SQS/RabbitMQ/Kafka concepts), retries with backoff, idempotent consumers, outbox pattern.
- **Security:** OWASP Top 10 — injection, XSS, CSRF, SSRF, broken access control; secrets management.

✅ **Milestone:** project `fs-saas` core API with auth, Postgres, Redis cache, background jobs, tests > 70% coverage.

## Phase 4 — System design (weeks 10–20, continuous)

- Fundamentals: latency numbers, back-of-envelope estimation, load balancing, CDN, horizontal scaling, sharding & replication, CAP/PACELC, consistency models, consistent hashing, message queues, rate limiters.
- Frontend system design: designing a news feed UI, design system, offline-first app, real-time collaborative editor (CRDT/OT basics).
- Practice set: URL shortener, rate limiter, chat, notification system, news feed, file storage, search autocomplete, payment system, **RAG chatbot platform**.

✅ **Milestone:** 8 designs done out loud in 45 min each, with written one-page summaries.

## Phase 5 — Production & polish (weeks 14–24)

- Docker, CI/CD, deploy to cloud, observability (see DevOps track Phase 2–3).
- Capstone: `fs-saas` with an AI feature (see GenAI track), deployed, monitored, documented.

## Interview focus by level

| Level | Expect |
|---|---|
| Junior | JS fundamentals, React basics, simple CRUD API, SQL joins, 1 easy/medium DSA |
| Mid | Machine coding, React perf, DB indexing/transactions, API design, basic system design |
| Senior | Full system design, trade-offs, production incidents, mentoring/ownership stories |
| Staff | Cross-team architecture, migrations, build-vs-buy, technical strategy |
