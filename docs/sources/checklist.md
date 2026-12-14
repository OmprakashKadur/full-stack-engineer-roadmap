# Full-Stack + AI + FDE Mastery Checklist

> Tick `[x]` as you go. Level 1 = main topic (heading), Level 2 = subtopic, Level 3 = concepts/skills to know.
> Order roughly follows a sensible learning path, but jump around based on what you're building.

---

## Table of Contents
1. Computer Science Fundamentals
2. How the Internet & Web Work
3. Developer Tooling & Workflow
4. HTML
5. CSS
6. JavaScript (Core → Advanced)
7. TypeScript
8. Frontend Frameworks & Ecosystem
9. Frontend Performance, Accessibility & SEO
10. Mobile & Cross-Platform
11. Backend Fundamentals
12. APIs
13. Authentication & Authorization
14. Databases — Relational (SQL)
15. Databases — NoSQL & Specialized
16. Caching, Queues & Messaging
17. Testing & Quality
18. Security (AppSec)
19. DevOps, Containers & CI/CD
20. Cloud & Infrastructure
21. Observability & Reliability (SRE)
22. System Design & Architecture
23. Data Engineering & Analytics
24. Math for AI/ML
25. Machine Learning Fundamentals
26. Deep Learning
27. LLMs & Generative AI Engineering
28. AI Agents & Tooling
29. MLOps / LLMOps
30. Forward Deployed Engineering (FDE)
31. Product, SaaS & Business Skills
32. Soft Skills & Career
33. Capstone Projects (Proof of Mastery)

---

## 1. Computer Science Fundamentals

- [ ] **Programming Basics**
  - [ ] Variables, types, operators, control flow
  - [ ] Functions, scope, recursion
  - [ ] Pass by value vs reference
  - [ ] Memory: stack vs heap, garbage collection, memory leaks
  - [ ] Compiled vs interpreted vs JIT
  - [ ] Static vs dynamic typing, strong vs weak typing
- [ ] **Programming Paradigms**
  - [ ] Procedural
  - [ ] Object-Oriented (classes, objects, inheritance, polymorphism, encapsulation, abstraction)
  - [ ] Functional (pure functions, immutability, higher-order functions, currying, composition)
  - [ ] Event-driven & reactive programming
  - [ ] Declarative vs imperative
- [ ] **Data Structures**
  - [ ] Arrays, dynamic arrays
  - [ ] Strings & string manipulation
  - [ ] Linked lists (singly, doubly, circular)
  - [ ] Stacks, queues, deques
  - [ ] Hash tables / hash maps / sets (collisions, load factor)
  - [ ] Trees (binary, BST, AVL, red-black, B-trees, B+ trees)
  - [ ] Heaps / priority queues
  - [ ] Tries
  - [ ] Graphs (adjacency list/matrix, directed/undirected, weighted)
  - [ ] Union-Find (disjoint set)
  - [ ] Segment trees / Fenwick trees (bonus)
  - [ ] Bloom filters, LRU cache
- [ ] **Algorithms**
  - [ ] Big-O, Big-Θ, Big-Ω; time & space complexity
  - [ ] Sorting (bubble, insertion, selection, merge, quick, heap, counting, radix)
  - [ ] Searching (linear, binary search & variants)
  - [ ] Two pointers, sliding window, prefix sums
  - [ ] Recursion & backtracking
  - [ ] Divide and conquer
  - [ ] Greedy algorithms
  - [ ] Dynamic programming (memoization, tabulation, classic patterns)
  - [ ] Graph algorithms (BFS, DFS, Dijkstra, Bellman-Ford, A*, Floyd-Warshall, topological sort, MST: Kruskal/Prim)
  - [ ] Bit manipulation
  - [ ] String algorithms (KMP, Rabin-Karp basics)
- [ ] **Operating Systems**
  - [ ] Processes vs threads
  - [ ] Concurrency vs parallelism
  - [ ] Scheduling basics
  - [ ] Race conditions, deadlocks, mutexes, semaphores
  - [ ] Virtual memory, paging
  - [ ] File systems, file descriptors, I/O
  - [ ] Signals, system calls
- [ ] **Computer Networks**
  - [ ] OSI & TCP/IP models
  - [ ] IP addressing, subnets, CIDR, NAT
  - [ ] TCP vs UDP, 3-way handshake, congestion control basics
  - [ ] Ports & sockets
  - [ ] DNS, DHCP, ARP
  - [ ] Routing basics, load balancing (L4 vs L7)
- [ ] **Computer Architecture (light)**
  - [ ] CPU, cores, caches (L1/L2/L3), RAM, disk
  - [ ] Binary, hex, two's complement, floating point (IEEE 754)
  - [ ] Character encoding (ASCII, Unicode, UTF-8)
- [ ] **Design Principles**
  - [ ] SOLID
  - [ ] DRY, KISS, YAGNI
  - [ ] Separation of concerns, coupling & cohesion
  - [ ] Composition over inheritance
  - [ ] Design patterns: Singleton, Factory, Builder, Adapter, Decorator, Facade, Proxy, Observer, Strategy, Command, Pub/Sub, Dependency Injection, Repository, MVC/MVVM
  - [ ] Clean code & refactoring
  - [ ] Code smells & technical debt

---

## 2. How the Internet & Web Work

- [ ] **The Web Request Lifecycle**
  - [ ] What happens when you type a URL (DNS → TCP → TLS → HTTP → render)
  - [ ] Client-server model
  - [ ] Browsers, rendering engines, JS engines (V8, SpiderMonkey, JavaScriptCore)
- [ ] **HTTP**
  - [ ] Methods (GET, POST, PUT, PATCH, DELETE, OPTIONS, HEAD)
  - [ ] Status codes (1xx–5xx, know the common ones)
  - [ ] Headers (Content-Type, Authorization, Cache-Control, ETag, CORS headers, Cookies)
  - [ ] HTTP/1.1 vs HTTP/2 vs HTTP/3 (QUIC)
  - [ ] Keep-alive, multiplexing
  - [ ] Idempotency & safe methods
- [ ] **HTTPS & TLS**
  - [ ] Certificates, CAs, chain of trust
  - [ ] TLS handshake
  - [ ] Symmetric vs asymmetric encryption
- [ ] **Domains & Hosting**
  - [ ] Domain registration, DNS records (A, AAAA, CNAME, MX, TXT, NS)
  - [ ] Hosting types (shared, VPS, PaaS, serverless, static/edge)
  - [ ] CDNs & edge networks
- [ ] **Browser Internals**
  - [ ] Critical rendering path (DOM, CSSOM, render tree, layout, paint, composite)
  - [ ] Reflow vs repaint
  - [ ] Event loop in the browser
  - [ ] Same-origin policy, CORS
  - [ ] Storage: cookies, localStorage, sessionStorage, IndexedDB, Cache API
- [ ] **Real-time Web**
  - [ ] Polling, long polling
  - [ ] WebSockets
  - [ ] Server-Sent Events (SSE)
  - [ ] WebRTC basics

---

## 3. Developer Tooling & Workflow

- [ ] **Terminal & Shell**
  - [ ] Navigation, file ops, permissions (chmod/chown)
  - [ ] Pipes, redirection, grep, sed, awk, find, xargs
  - [ ] Environment variables, PATH
  - [ ] Bash scripting basics
  - [ ] SSH, SSH keys, scp/rsync
  - [ ] Process management (ps, top/htop, kill)
- [ ] **Git & Version Control**
  - [ ] init, add, commit, push, pull, fetch, clone
  - [ ] Branching, merging, rebasing (and when to use which)
  - [ ] Resolving merge conflicts
  - [ ] Stash, cherry-pick, reset (soft/mixed/hard), revert
  - [ ] reflog, bisect
  - [ ] .gitignore, tags, releases
  - [ ] Branching strategies (Git Flow, trunk-based, GitHub Flow)
  - [ ] Conventional commits, semantic versioning
- [ ] **GitHub / GitLab**
  - [ ] Pull requests, code review etiquette
  - [ ] Issues, projects, milestones
  - [ ] GitHub Actions basics
  - [ ] Open-source contribution flow (fork → PR)
- [ ] **Editors & Productivity**
  - [ ] VS Code / Cursor mastery (shortcuts, debugger, extensions)
  - [ ] AI coding assistants (Claude Code, Copilot, etc.) — prompting, reviewing AI code
  - [ ] Linters & formatters (ESLint, Prettier, Biome, Ruff, Black)
  - [ ] Debugging (breakpoints, watch, call stack, DevTools)
- [ ] **Package Management**
  - [ ] npm, pnpm, yarn, bun
  - [ ] pip, uv, poetry, virtualenvs
  - [ ] Lockfiles, semver ranges, dependency hell
  - [ ] Monorepos (Turborepo, Nx, pnpm workspaces)
- [ ] **Documentation**
  - [ ] Writing good READMEs
  - [ ] Markdown, Mermaid diagrams
  - [ ] ADRs (Architecture Decision Records)
  - [ ] API docs (OpenAPI/Swagger)

---

## 4. HTML

- [ ] **Core HTML**
  - [ ] Document structure, doctype, head vs body
  - [ ] Meta tags (charset, viewport, description, Open Graph, Twitter cards)
  - [ ] Text elements, lists, links, images
  - [ ] Tables
  - [ ] Semantic HTML (header, nav, main, article, section, aside, footer)
- [ ] **Forms**
  - [ ] Input types, labels, fieldsets
  - [ ] Built-in validation attributes
  - [ ] Form submission, enctype, file uploads
- [ ] **Media & Embeds**
  - [ ] img (srcset, sizes, loading="lazy"), picture
  - [ ] audio, video, iframe
  - [ ] SVG basics, canvas basics
- [ ] **Accessibility in HTML**
  - [ ] Alt text, landmarks, heading hierarchy
  - [ ] ARIA roles & attributes (and when NOT to use them)
- [ ] **Web Components (awareness)**
  - [ ] Custom elements, Shadow DOM, templates & slots

---

## 5. CSS

- [ ] **Fundamentals**
  - [ ] Selectors, specificity, cascade, inheritance
  - [ ] Box model, box-sizing
  - [ ] Units (px, em, rem, %, vw/vh, dvh, ch, fr)
  - [ ] Colors (hex, rgb, hsl, oklch), opacity
  - [ ] Typography (font loading, line-height, web fonts)
  - [ ] Display, position (static, relative, absolute, fixed, sticky), z-index & stacking context
- [ ] **Layout**
  - [ ] Flexbox (fully)
  - [ ] CSS Grid (fully, including areas & auto-fit/minmax)
  - [ ] Responsive design, media queries, mobile-first
  - [ ] Container queries
- [ ] **Modern CSS**
  - [ ] Custom properties (CSS variables)
  - [ ] :has(), :is(), :where(), nesting
  - [ ] clamp(), min(), max(), calc()
  - [ ] Logical properties
  - [ ] Cascade layers (@layer)
- [ ] **Motion & Effects**
  - [ ] Transitions, transforms, keyframe animations
  - [ ] View Transitions API
  - [ ] prefers-reduced-motion, prefers-color-scheme (dark mode)
- [ ] **CSS Architecture & Tools**
  - [ ] BEM / naming conventions
  - [ ] CSS Modules
  - [ ] Tailwind CSS (deeply)
  - [ ] Sass/SCSS (awareness)
  - [ ] CSS-in-JS (styled-components, Emotion — awareness)
  - [ ] Component libraries: shadcn/ui, Radix, MUI, Chakra
  - [ ] Design tokens & design systems

---

## 6. JavaScript (Core → Advanced)

- [ ] **Basics**
  - [ ] var / let / const, hoisting, TDZ
  - [ ] Primitive types vs objects
  - [ ] Type coercion, == vs ===, truthy/falsy
  - [ ] Operators, optional chaining (?.), nullish coalescing (??)
  - [ ] Template literals, destructuring, spread/rest
- [ ] **Functions**
  - [ ] Declarations vs expressions vs arrow functions
  - [ ] `this` binding rules, call/apply/bind
  - [ ] Closures
  - [ ] Higher-order functions, callbacks
  - [ ] IIFE, currying, debounce, throttle
- [ ] **Objects & Arrays**
  - [ ] Object methods (keys, values, entries, assign, freeze)
  - [ ] Array methods (map, filter, reduce, find, some, every, flat, sort, toSorted)
  - [ ] Shallow vs deep copy, structuredClone
  - [ ] Map, Set, WeakMap, WeakSet
- [ ] **Prototypes & Classes**
  - [ ] Prototype chain, prototypal inheritance
  - [ ] ES6 classes, getters/setters, static, private fields (#)
- [ ] **Asynchronous JS**
  - [ ] Event loop, call stack, task queue, microtask queue
  - [ ] Callbacks → Promises → async/await
  - [ ] Promise.all, allSettled, race, any
  - [ ] Error handling in async code
  - [ ] AbortController, timeouts, retries
- [ ] **Modules**
  - [ ] ES Modules vs CommonJS
  - [ ] Dynamic imports, tree shaking
- [ ] **Browser APIs / DOM**
  - [ ] DOM selection & manipulation
  - [ ] Events, bubbling, capturing, delegation
  - [ ] Fetch API, FormData, URL/URLSearchParams
  - [ ] Web Storage, IndexedDB
  - [ ] IntersectionObserver, MutationObserver, ResizeObserver
  - [ ] Web Workers, Service Workers
  - [ ] Clipboard, Notifications, Geolocation, File APIs
  - [ ] Chrome Extension APIs (manifest v3, content scripts, background service workers, messaging, storage)
- [ ] **Advanced**
  - [ ] Iterators & generators
  - [ ] Symbols, Proxy, Reflect
  - [ ] Memory management & leaks in JS
  - [ ] Regular expressions
  - [ ] Error types, custom errors
  - [ ] Immutability patterns
  - [ ] Functional programming in JS

---

## 7. TypeScript

- [ ] **Basics**
  - [ ] Primitive types, arrays, tuples, enums
  - [ ] Interfaces vs type aliases
  - [ ] Union, intersection, literal types
  - [ ] any vs unknown vs never vs void
  - [ ] Type inference, type assertions
- [ ] **Intermediate**
  - [ ] Generics (functions, classes, constraints)
  - [ ] Type narrowing & type guards, discriminated unions
  - [ ] Utility types (Partial, Required, Pick, Omit, Record, ReturnType, Awaited, etc.)
  - [ ] keyof, typeof, indexed access types
- [ ] **Advanced**
  - [ ] Conditional types, infer
  - [ ] Mapped types, template literal types
  - [ ] Declaration files (.d.ts), module augmentation
  - [ ] tsconfig options (strict mode etc.)
- [ ] **Runtime Validation**
  - [ ] Zod / Valibot / ArkType
  - [ ] Type-safe end-to-end (tRPC, schema-first APIs)

---

## 8. Frontend Frameworks & Ecosystem

- [ ] **React (deep)**
  - [ ] JSX, components, props, children
  - [ ] State, useState, useReducer
  - [ ] useEffect (and when you DON'T need it)
  - [ ] useRef, useMemo, useCallback, useContext, useId, useTransition, useDeferredValue
  - [ ] Custom hooks
  - [ ] Controlled vs uncontrolled components
  - [ ] Lists & keys, reconciliation, virtual DOM
  - [ ] Context API, prop drilling
  - [ ] Error boundaries, Suspense
  - [ ] Portals, forwardRef / ref as prop
  - [ ] React Server Components, Server Actions
  - [ ] React Compiler (awareness)
- [ ] **Meta-Frameworks**
  - [ ] Next.js (App Router, layouts, routing, server/client components, data fetching, caching, middleware/proxy, route handlers, ISR/SSG/SSR)
  - [ ] Remix / React Router v7 (awareness)
  - [ ] Astro (content sites)
  - [ ] Other ecosystems (awareness): Vue/Nuxt, Svelte/SvelteKit, Angular, Solid
- [ ] **Rendering Strategies**
  - [ ] CSR, SSR, SSG, ISR, streaming, partial prerendering
  - [ ] Hydration, islands architecture
  - [ ] Edge rendering
- [ ] **State Management**
  - [ ] Local vs global vs server state
  - [ ] Zustand, Redux Toolkit, Jotai (awareness of tradeoffs)
  - [ ] TanStack Query / SWR (server state, caching, invalidation)
  - [ ] URL as state
- [ ] **Forms**
  - [ ] React Hook Form + Zod
  - [ ] Validation UX, optimistic updates
- [ ] **Routing**
  - [ ] Client-side routing, nested routes, dynamic routes, protected routes
- [ ] **Build Tools & Bundlers**
  - [ ] Vite, Webpack (awareness), Turbopack, esbuild, Rollup
  - [ ] Babel/SWC transpilation
  - [ ] Code splitting, lazy loading, tree shaking
  - [ ] Environment variables in frontend
- [ ] **Data Visualization**
  - [ ] Recharts / Chart.js / D3 basics
- [ ] **Animations**
  - [ ] Framer Motion / Motion, GSAP (awareness)
- [ ] **AI UX on the Frontend**
  - [ ] Streaming text UIs (chat interfaces)
  - [ ] Vercel AI SDK UI hooks (useChat etc.)
  - [ ] Generative UI patterns, loading/thinking states

---

## 9. Frontend Performance, Accessibility & SEO

- [ ] **Performance**
  - [ ] Core Web Vitals (LCP, INP, CLS)
  - [ ] Lighthouse, PageSpeed, WebPageTest
  - [ ] Image optimization (formats: WebP/AVIF, responsive images)
  - [ ] Font optimization
  - [ ] Bundle analysis, reducing JS
  - [ ] Caching strategies (HTTP cache, service worker)
  - [ ] Prefetch, preload, preconnect
  - [ ] Avoiding unnecessary re-renders, virtualization of long lists
- [ ] **Accessibility (a11y)**
  - [ ] WCAG 2.1/2.2 AA principles (POUR)
  - [ ] Keyboard navigation, focus management
  - [ ] Color contrast
  - [ ] Screen reader testing (VoiceOver/NVDA)
  - [ ] Accessible forms & error messages
- [ ] **SEO**
  - [ ] Meta tags, titles, descriptions, canonical URLs
  - [ ] Sitemaps, robots.txt
  - [ ] Structured data (schema.org / JSON-LD)
  - [ ] SSR/SSG for SEO
  - [ ] AI search visibility (llms.txt, crawlable content)
- [ ] **PWA**
  - [ ] Web app manifest, service workers, offline support, installability
- [ ] **Internationalization (i18n)**
  - [ ] Locales, translations, date/number/currency formatting, RTL

---

## 10. Mobile & Cross-Platform

- [ ] **React Native / Expo**
  - [ ] Core components, styling, navigation (Expo Router)
  - [ ] Native modules, permissions
  - [ ] Push notifications
  - [ ] Offline storage
  - [ ] EAS build & submit, OTA updates
- [ ] **Flutter (awareness or alternative)**
  - [ ] Dart basics, widgets, state management
- [ ] **Native (awareness)**
  - [ ] Swift/SwiftUI basics, Kotlin/Jetpack Compose basics
- [ ] **App Store Process**
  - [ ] App Store & Play Store guidelines, review, release management
  - [ ] In-app purchases & subscriptions
- [ ] **Desktop Apps (awareness)**
  - [ ] Electron, Tauri

---

## 11. Backend Fundamentals

- [ ] **Languages (master 1–2, know others)**
  - [ ] Node.js (event loop, streams, buffers, fs, worker threads, cluster)
  - [ ] Python (async, typing, packaging) — essential for AI
  - [ ] Go / Java / Rust / C# (at least awareness of one compiled language)
- [ ] **Frameworks**
  - [ ] Express / Fastify / Hono / NestJS (Node)
  - [ ] FastAPI / Django / Flask (Python)
  - [ ] Middleware concept, request/response lifecycle
- [ ] **Server Concepts**
  - [ ] Routing, controllers, services, repositories (layered architecture)
  - [ ] Input validation & sanitization
  - [ ] Error handling & standardized error responses
  - [ ] Logging
  - [ ] Configuration & environment management (12-factor app)
  - [ ] File uploads & object storage (S3, R2, presigned URLs)
  - [ ] Background jobs & cron / schedulers
  - [ ] Email sending (transactional email, SPF/DKIM/DMARC)
  - [ ] Payments integration (Stripe, Razorpay — webhooks, idempotency)
  - [ ] Webhooks (sending & receiving, signature verification, retries)
  - [ ] Rate limiting & throttling
  - [ ] Pagination (offset vs cursor)
  - [ ] Concurrency, async I/O, connection pooling
  - [ ] Multi-tenancy patterns
- [ ] **Web Servers & Proxies**
  - [ ] Nginx / Caddy, reverse proxy, load balancing
  - [ ] Serverless functions (Vercel, AWS Lambda, Cloudflare Workers)
  - [ ] Edge runtimes vs Node runtimes

---

## 12. APIs

- [ ] **REST**
  - [ ] Resource naming, HTTP verbs, status codes
  - [ ] Versioning strategies
  - [ ] Filtering, sorting, pagination
  - [ ] HATEOAS (awareness)
  - [ ] OpenAPI / Swagger
- [ ] **GraphQL**
  - [ ] Schema, queries, mutations, subscriptions
  - [ ] Resolvers, N+1 problem, DataLoader
  - [ ] Apollo / urql (awareness)
- [ ] **Other API Styles**
  - [ ] gRPC & Protocol Buffers
  - [ ] tRPC
  - [ ] WebSockets / Socket.io APIs
  - [ ] SOAP (legacy awareness — common in enterprise/FDE)
- [ ] **API Design Quality**
  - [ ] Idempotency keys
  - [ ] Consistent error formats
  - [ ] Backward compatibility, deprecation
  - [ ] API gateways
  - [ ] SDK design for your API
- [ ] **Consuming APIs**
  - [ ] Reading third-party docs fast
  - [ ] Handling rate limits, retries with exponential backoff
  - [ ] Postman / Insomnia / curl / HTTPie

---

## 13. Authentication & Authorization

- [ ] **Authentication**
  - [ ] Password hashing (bcrypt, argon2), salting
  - [ ] Sessions & cookies (HttpOnly, Secure, SameSite)
  - [ ] JWT (structure, signing, expiry, refresh tokens, pitfalls)
  - [ ] OAuth 2.0 flows (Authorization Code + PKCE, Client Credentials)
  - [ ] OpenID Connect (OIDC)
  - [ ] SSO, SAML (enterprise — key for FDE)
  - [ ] Magic links, OTP, passkeys/WebAuthn
  - [ ] MFA / 2FA (TOTP)
  - [ ] Auth providers (Clerk, Auth0, Supabase Auth, Firebase Auth, Better Auth)
- [ ] **Authorization**
  - [ ] RBAC (role-based access control)
  - [ ] ABAC / ReBAC (attribute / relationship-based)
  - [ ] Row-level security (Postgres RLS)
  - [ ] API keys & scopes
  - [ ] Principle of least privilege

---

## 14. Databases — Relational (SQL)

- [ ] **SQL Basics**
  - [ ] SELECT, WHERE, ORDER BY, LIMIT
  - [ ] INSERT, UPDATE, DELETE
  - [ ] JOINs (inner, left, right, full, self, cross)
  - [ ] GROUP BY, HAVING, aggregate functions
  - [ ] Subqueries, CTEs (WITH), recursive CTEs
  - [ ] Window functions (ROW_NUMBER, RANK, LAG/LEAD, running totals)
  - [ ] UNION, INTERSECT, EXCEPT
  - [ ] CASE, COALESCE, NULL handling
- [ ] **Data Modeling**
  - [ ] ER diagrams
  - [ ] Primary keys, foreign keys, constraints
  - [ ] Normalization (1NF, 2NF, 3NF, BCNF) & when to denormalize
  - [ ] One-to-one, one-to-many, many-to-many
  - [ ] UUID vs auto-increment IDs
  - [ ] Soft deletes, audit columns, timestamps
- [ ] **Transactions & Concurrency**
  - [ ] ACID
  - [ ] Isolation levels (read uncommitted → serializable), anomalies
  - [ ] Locking (row/table), optimistic vs pessimistic locking
  - [ ] Deadlocks
- [ ] **Performance**
  - [ ] Indexes (B-tree, hash, GIN, GiST, composite, partial, covering)
  - [ ] EXPLAIN / EXPLAIN ANALYZE, query plans
  - [ ] N+1 queries
  - [ ] Connection pooling (PgBouncer)
  - [ ] Partitioning
- [ ] **PostgreSQL (deep)**
  - [ ] JSONB, arrays, enums
  - [ ] Full-text search
  - [ ] Extensions (pgvector, PostGIS, pg_trgm)
  - [ ] Views, materialized views
  - [ ] Stored procedures, functions, triggers
  - [ ] Row-level security
- [ ] **Other SQL DBs (awareness)**
  - [ ] MySQL / MariaDB
  - [ ] SQLite (& libSQL/Turso)
  - [ ] SQL Server, Oracle (enterprise — FDE relevance)
- [ ] **ORMs & Query Builders**
  - [ ] Prisma, Drizzle, TypeORM, Kysely (Node)
  - [ ] SQLAlchemy, Django ORM (Python)
  - [ ] Migrations & schema versioning
  - [ ] When to drop to raw SQL
- [ ] **Operations**
  - [ ] Backups & point-in-time recovery
  - [ ] Replication (primary/replica), read replicas
  - [ ] Sharding
  - [ ] Zero-downtime migrations
  - [ ] Managed DBs (Supabase, Neon, RDS, PlanetScale)

---

## 15. Databases — NoSQL & Specialized

- [ ] **Concepts**
  - [ ] CAP theorem, PACELC
  - [ ] BASE vs ACID
  - [ ] Eventual consistency
  - [ ] When to choose SQL vs NoSQL
- [ ] **Document DBs**
  - [ ] MongoDB (schema design, aggregation pipeline, indexes)
  - [ ] Firestore / DynamoDB (single-table design, partition keys)
- [ ] **Key-Value**
  - [ ] Redis (strings, hashes, lists, sets, sorted sets, streams, TTL, pub/sub)
- [ ] **Wide-Column**
  - [ ] Cassandra / ScyllaDB (awareness)
- [ ] **Graph DBs**
  - [ ] Neo4j, Cypher basics
- [ ] **Search Engines**
  - [ ] Elasticsearch / OpenSearch, Meilisearch, Typesense
  - [ ] Inverted index, BM25, relevance tuning
- [ ] **Vector Databases (AI-critical)**
  - [ ] Embeddings storage & similarity search (cosine, dot, euclidean)
  - [ ] ANN indexes (HNSW, IVF)
  - [ ] pgvector, Pinecone, Weaviate, Qdrant, Chroma, Milvus
  - [ ] Hybrid search (vector + keyword), metadata filtering
- [ ] **Time-Series & Analytical**
  - [ ] TimescaleDB, InfluxDB
  - [ ] Columnar: ClickHouse, DuckDB, BigQuery, Snowflake
  - [ ] OLTP vs OLAP

---

## 16. Caching, Queues & Messaging

- [ ] **Caching**
  - [ ] Cache layers (browser, CDN, app, DB)
  - [ ] Cache-aside, write-through, write-back
  - [ ] Eviction policies (LRU, LFU, TTL)
  - [ ] Cache invalidation & stampede prevention
  - [ ] Redis/Memcached as cache
- [ ] **Message Queues & Streams**
  - [ ] Why async processing
  - [ ] RabbitMQ, SQS, BullMQ, Celery
  - [ ] Kafka (topics, partitions, consumer groups, offsets)
  - [ ] Pub/Sub patterns
  - [ ] At-least-once vs exactly-once, idempotent consumers
  - [ ] Dead letter queues, retries
- [ ] **Workflow Orchestration**
  - [ ] Durable workflows (Temporal, Inngest, Vercel Workflow)
  - [ ] Sagas for distributed transactions

---

## 17. Testing & Quality

- [ ] **Testing Concepts**
  - [ ] Testing pyramid / trophy
  - [ ] Unit, integration, end-to-end, contract tests
  - [ ] Mocks, stubs, spies, fakes
  - [ ] TDD & BDD
  - [ ] Code coverage (and its limits)
- [ ] **Tools**
  - [ ] Jest / Vitest
  - [ ] React Testing Library
  - [ ] Playwright / Cypress (E2E)
  - [ ] Pytest
  - [ ] Supertest / API testing
  - [ ] MSW (mock service worker)
- [ ] **Other Testing**
  - [ ] Load & performance testing (k6, Locust, Artillery)
  - [ ] Visual regression testing
  - [ ] Accessibility testing (axe)
  - [ ] Snapshot testing
  - [ ] Testing LLM outputs (evals — see AI section)
- [ ] **Code Quality**
  - [ ] Code review practice
  - [ ] Static analysis, type checking
  - [ ] Pre-commit hooks (Husky, lint-staged)

---

## 18. Security (AppSec)

- [ ] **OWASP Top 10**
  - [ ] Broken access control
  - [ ] Cryptographic failures
  - [ ] Injection (SQL, NoSQL, command)
  - [ ] Insecure design
  - [ ] Security misconfiguration
  - [ ] Vulnerable & outdated components
  - [ ] Identification & authentication failures
  - [ ] Software & data integrity failures
  - [ ] Logging & monitoring failures
  - [ ] SSRF
- [ ] **Web Attacks & Defenses**
  - [ ] XSS (stored, reflected, DOM) & output encoding
  - [ ] CSRF & tokens / SameSite cookies
  - [ ] Clickjacking
  - [ ] CORS misconfiguration
  - [ ] Open redirects
  - [ ] IDOR
  - [ ] Content Security Policy (CSP)
  - [ ] Security headers (HSTS, X-Frame-Options, etc.)
- [ ] **Secrets & Data Protection**
  - [ ] Secret management (env vars, Vault, cloud secret managers)
  - [ ] Encryption at rest & in transit
  - [ ] Hashing vs encryption vs encoding
  - [ ] PII handling, data minimization
- [ ] **Supply Chain**
  - [ ] Dependency scanning (npm audit, Dependabot, Snyk)
  - [ ] Lockfile integrity, SBOMs
- [ ] **AI-Specific Security**
  - [ ] Prompt injection (direct & indirect)
  - [ ] Data exfiltration via LLM tools
  - [ ] Jailbreaks, output validation
  - [ ] OWASP Top 10 for LLM Applications
- [ ] **Compliance (key for FDE/enterprise)**
  - [ ] GDPR, India DPDP Act
  - [ ] SOC 2, ISO 27001 basics
  - [ ] HIPAA, PCI-DSS (awareness)
- [ ] **Offensive Basics (ethical hacking)**
  - [ ] Burp Suite, recon, basic pentesting methodology
  - [ ] Bug bounty workflow

---

## 19. DevOps, Containers & CI/CD

- [ ] **Linux Server Admin**
  - [ ] Users, groups, permissions
  - [ ] systemd services, logs (journalctl)
  - [ ] Firewalls (ufw/iptables), SSH hardening
  - [ ] Package management (apt/yum)
- [ ] **Docker**
  - [ ] Images, containers, layers
  - [ ] Dockerfile best practices, multi-stage builds
  - [ ] Volumes, networks
  - [ ] Docker Compose
  - [ ] Image size & security scanning
- [ ] **Kubernetes**
  - [ ] Pods, Deployments, Services, Ingress
  - [ ] ConfigMaps, Secrets
  - [ ] Scaling (HPA), rolling updates
  - [ ] Helm charts
  - [ ] kubectl fluency
- [ ] **CI/CD**
  - [ ] GitHub Actions / GitLab CI pipelines
  - [ ] Build → test → lint → deploy stages
  - [ ] Preview deployments
  - [ ] Deployment strategies (blue-green, canary, rolling)
  - [ ] Rollbacks
  - [ ] Feature flags
- [ ] **Infrastructure as Code**
  - [ ] Terraform / OpenTofu
  - [ ] Pulumi / AWS CDK (awareness)
  - [ ] Ansible (awareness)

---

## 20. Cloud & Infrastructure

- [ ] **Cloud Concepts**
  - [ ] IaaS, PaaS, SaaS, FaaS
  - [ ] Regions, availability zones
  - [ ] Shared responsibility model
  - [ ] Cost management & FinOps basics
- [ ] **AWS (most common) — or Azure/GCP equivalent**
  - [ ] IAM (users, roles, policies)
  - [ ] EC2, Lambda, ECS/Fargate, EKS
  - [ ] S3, CloudFront
  - [ ] RDS, DynamoDB, ElastiCache
  - [ ] VPC, subnets, security groups, NAT gateways
  - [ ] SQS, SNS, EventBridge
  - [ ] Route 53, ACM
  - [ ] CloudWatch
  - [ ] Bedrock / SageMaker (AI)
- [ ] **Azure & GCP (awareness — enterprise clients use them)**
  - [ ] Azure OpenAI, Azure AD/Entra ID
  - [ ] GCP Vertex AI, Cloud Run, BigQuery
- [ ] **Developer Platforms**
  - [ ] Vercel, Netlify, Cloudflare (Workers, R2, D1, KV)
  - [ ] Railway, Render, Fly.io
  - [ ] Supabase, Firebase
- [ ] **Networking in Cloud**
  - [ ] Load balancers, API gateways
  - [ ] Private networking, VPNs, peering
  - [ ] DNS & certificates management

---

## 21. Observability & Reliability (SRE)

- [ ] **Three Pillars**
  - [ ] Logs (structured logging, log levels, aggregation)
  - [ ] Metrics (counters, gauges, histograms; RED & USE methods)
  - [ ] Traces (distributed tracing, OpenTelemetry)
- [ ] **Tools**
  - [ ] Sentry (error tracking)
  - [ ] Prometheus + Grafana
  - [ ] Datadog / New Relic (awareness)
  - [ ] ELK / Loki
  - [ ] Uptime monitoring
- [ ] **Reliability**
  - [ ] SLIs, SLOs, SLAs, error budgets
  - [ ] Alerting without alert fatigue
  - [ ] Incident response, on-call, runbooks
  - [ ] Blameless postmortems
  - [ ] Disaster recovery, RTO/RPO
  - [ ] Chaos engineering (awareness)

---

## 22. System Design & Architecture

- [ ] **Core Concepts**
  - [ ] Scalability: vertical vs horizontal
  - [ ] Latency vs throughput
  - [ ] Availability, redundancy, failover
  - [ ] Consistency models
  - [ ] Stateless services
  - [ ] Back-of-the-envelope estimation
- [ ] **Building Blocks**
  - [ ] Load balancers
  - [ ] Caches, CDNs
  - [ ] Databases: replication, sharding, partitioning
  - [ ] Message queues
  - [ ] Object storage
  - [ ] Consistent hashing
  - [ ] Rate limiters
  - [ ] Unique ID generation
- [ ] **Architecture Styles**
  - [ ] Monolith vs modular monolith vs microservices
  - [ ] Event-driven architecture
  - [ ] Serverless architecture
  - [ ] CQRS & event sourcing
  - [ ] Hexagonal / clean / onion architecture
  - [ ] Domain-Driven Design (bounded contexts, aggregates)
  - [ ] Service mesh (awareness)
- [ ] **Distributed Systems**
  - [ ] Consensus (Raft/Paxos — conceptual)
  - [ ] Leader election
  - [ ] Distributed transactions, 2PC, sagas
  - [ ] Circuit breakers, bulkheads, retries, timeouts
  - [ ] Idempotency
- [ ] **Classic Design Problems (practice)**
  - [ ] URL shortener
  - [ ] Rate limiter
  - [ ] Chat app (WhatsApp)
  - [ ] News feed (Twitter/X)
  - [ ] Notification system
  - [ ] File storage (Dropbox)
  - [ ] Video streaming (YouTube)
  - [ ] Ride sharing (Uber)
  - [ ] Search autocomplete
  - [ ] Payment system
  - [ ] RAG / LLM-powered system at scale
- [ ] **Low-Level Design (LLD)**
  - [ ] Class design, UML basics
  - [ ] Parking lot, elevator, library system, etc.

---

## 23. Data Engineering & Analytics

- [ ] **Data Pipelines**
  - [ ] ETL vs ELT
  - [ ] Batch vs streaming
  - [ ] Airflow / Dagster / Prefect
  - [ ] dbt
- [ ] **Data Storage**
  - [ ] Data warehouses vs data lakes vs lakehouses
  - [ ] Parquet, Avro, Iceberg, Delta Lake
- [ ] **Data Processing**
  - [ ] Pandas / Polars
  - [ ] Spark (awareness)
  - [ ] SQL for analytics
- [ ] **Product Analytics**
  - [ ] Event tracking (PostHog, Mixpanel, GA4)
  - [ ] Funnels, cohorts, retention
  - [ ] A/B testing basics & statistical significance
  - [ ] BI tools (Metabase, Looker, Power BI)
- [ ] **Data Integration (FDE-critical)**
  - [ ] Connecting to messy enterprise data sources
  - [ ] CSV/Excel wrangling, data cleaning
  - [ ] Data quality checks, schema mapping

---

## 24. Math for AI/ML

- [ ] **Linear Algebra**
  - [ ] Vectors, matrices, operations
  - [ ] Dot product, matrix multiplication
  - [ ] Norms, distance metrics
  - [ ] Eigenvalues/eigenvectors, SVD (conceptual)
- [ ] **Calculus**
  - [ ] Derivatives, partial derivatives
  - [ ] Chain rule (for backprop)
  - [ ] Gradients, gradient descent
- [ ] **Probability & Statistics**
  - [ ] Probability rules, Bayes' theorem
  - [ ] Distributions (normal, binomial, Poisson, etc.)
  - [ ] Mean, variance, standard deviation
  - [ ] Hypothesis testing, p-values, confidence intervals
  - [ ] Correlation vs causation
  - [ ] Maximum likelihood (conceptual)
- [ ] **Information Theory (light)**
  - [ ] Entropy, cross-entropy, KL divergence

---

## 25. Machine Learning Fundamentals

- [ ] **Core Concepts**
  - [ ] Supervised, unsupervised, self-supervised, reinforcement learning
  - [ ] Features, labels, training/validation/test splits
  - [ ] Overfitting vs underfitting, bias-variance tradeoff
  - [ ] Regularization (L1, L2, dropout)
  - [ ] Cross-validation
  - [ ] Feature engineering & scaling
  - [ ] Data leakage
- [ ] **Algorithms**
  - [ ] Linear & logistic regression
  - [ ] Decision trees, random forests
  - [ ] Gradient boosting (XGBoost, LightGBM, CatBoost)
  - [ ] SVMs
  - [ ] k-NN
  - [ ] k-means, DBSCAN, hierarchical clustering
  - [ ] PCA, t-SNE, UMAP
  - [ ] Naive Bayes
- [ ] **Evaluation**
  - [ ] Accuracy, precision, recall, F1
  - [ ] ROC-AUC, PR curves
  - [ ] Confusion matrix
  - [ ] MSE, MAE, R²
  - [ ] Ranking metrics (NDCG, MRR) — useful for search/RAG
- [ ] **Tools**
  - [ ] NumPy, Pandas, scikit-learn
  - [ ] Matplotlib / Seaborn / Plotly
  - [ ] Jupyter notebooks

---

## 26. Deep Learning

- [ ] **Neural Network Basics**
  - [ ] Perceptron, layers, activation functions (ReLU, GELU, sigmoid, softmax)
  - [ ] Forward pass, loss functions, backpropagation
  - [ ] Optimizers (SGD, Adam, AdamW), learning rate schedules
  - [ ] Batch norm, layer norm
  - [ ] Initialization, vanishing/exploding gradients
- [ ] **Architectures**
  - [ ] CNNs (vision)
  - [ ] RNNs, LSTMs, GRUs (historical context)
  - [ ] Attention mechanism
  - [ ] Transformers (self-attention, multi-head, positional encoding, encoder/decoder)
  - [ ] Diffusion models (conceptual)
  - [ ] Mixture of Experts (conceptual)
- [ ] **Frameworks**
  - [ ] PyTorch (tensors, autograd, nn.Module, training loop, DataLoader)
  - [ ] Hugging Face Transformers, Datasets
  - [ ] TensorFlow/Keras, JAX (awareness)
- [ ] **Training Practicalities**
  - [ ] GPUs, CUDA basics, mixed precision
  - [ ] Transfer learning
  - [ ] Distributed training (awareness)

---

## 27. LLMs & Generative AI Engineering

- [ ] **How LLMs Work**
  - [ ] Tokenization (BPE), tokens & context windows
  - [ ] Pretraining, instruction tuning, RLHF/RLAIF/DPO
  - [ ] Sampling: temperature, top-p, top-k
  - [ ] Hallucinations & why they happen
  - [ ] Reasoning / extended-thinking models
  - [ ] Multimodal models (vision, audio)
  - [ ] Model landscape: Claude, GPT, Gemini, Llama, Mistral, Qwen, DeepSeek — strengths, pricing, licenses
- [ ] **Using LLM APIs**
  - [ ] Anthropic / OpenAI / Gemini SDKs
  - [ ] Messages format, system prompts
  - [ ] Streaming responses
  - [ ] Structured outputs / JSON mode
  - [ ] Tool use / function calling
  - [ ] Vision & file inputs
  - [ ] Prompt caching, batching
  - [ ] Token counting & cost estimation
  - [ ] Rate limits, retries, fallbacks across providers
  - [ ] AI gateways (Vercel AI Gateway, OpenRouter, LiteLLM)
  - [ ] Vercel AI SDK / LangChain / LlamaIndex (know when to use vs raw SDK)
- [ ] **Prompt Engineering**
  - [ ] Clear instructions, roles, context
  - [ ] Few-shot examples
  - [ ] Chain-of-thought
  - [ ] XML tags / structured prompts
  - [ ] Output formatting & constraints
  - [ ] Prompt templates & versioning
  - [ ] Context engineering (what goes in the window and why)
- [ ] **Embeddings**
  - [ ] What embeddings are, embedding models
  - [ ] Semantic search, clustering, classification with embeddings
  - [ ] Dimensionality, normalization
- [ ] **RAG (Retrieval-Augmented Generation)**
  - [ ] Document loading & parsing (PDF, HTML, docs, tables)
  - [ ] Chunking strategies (fixed, semantic, recursive, by structure)
  - [ ] Indexing into vector DBs
  - [ ] Retrieval: dense, sparse (BM25), hybrid
  - [ ] Reranking (cross-encoders, Cohere rerank)
  - [ ] Query rewriting, HyDE, multi-query
  - [ ] Contextual retrieval
  - [ ] Citations & grounding
  - [ ] GraphRAG (awareness)
  - [ ] RAG evaluation (faithfulness, relevance, recall)
- [ ] **Fine-tuning**
  - [ ] When to fine-tune vs prompt vs RAG
  - [ ] Full fine-tuning vs PEFT (LoRA, QLoRA)
  - [ ] Dataset preparation
  - [ ] Distillation
- [ ] **Open-Source / Local Models**
  - [ ] Ollama, llama.cpp, vLLM, TGI
  - [ ] Quantization (GGUF, 4-bit/8-bit)
  - [ ] Self-hosting tradeoffs (cost, latency, privacy)
- [ ] **Evals (critical)**
  - [ ] Building eval datasets
  - [ ] Automated metrics vs human review
  - [ ] LLM-as-judge
  - [ ] Regression testing prompts
  - [ ] Tools: promptfoo, Braintrust, LangSmith, Langfuse
- [ ] **Other GenAI Modalities**
  - [ ] Image generation (diffusion APIs)
  - [ ] Speech-to-text (Whisper), text-to-speech
  - [ ] Voice agents (realtime APIs)
  - [ ] OCR & document AI
- [ ] **Responsible AI**
  - [ ] Bias, fairness, safety
  - [ ] Guardrails & content moderation
  - [ ] Privacy & data retention with AI vendors

---

## 28. AI Agents & Tooling

- [ ] **Agent Fundamentals**
  - [ ] What makes an agent (LLM + tools + loop + memory)
  - [ ] ReAct pattern
  - [ ] Workflows vs agents (when to use each)
  - [ ] Planning, reflection, self-correction
  - [ ] Agent memory (short-term, long-term, vector memory)
- [ ] **Agent Patterns**
  - [ ] Prompt chaining
  - [ ] Routing
  - [ ] Parallelization
  - [ ] Orchestrator-worker
  - [ ] Evaluator-optimizer
  - [ ] Multi-agent systems
  - [ ] Human-in-the-loop approvals
- [ ] **Protocols & Frameworks**
  - [ ] Model Context Protocol (MCP) — build servers & clients
  - [ ] Claude Agent SDK, OpenAI Agents SDK
  - [ ] LangGraph, CrewAI, AutoGen (awareness)
  - [ ] Agent-to-Agent protocols (awareness)
- [ ] **Agent Capabilities**
  - [ ] Code execution sandboxes
  - [ ] Browser/computer use
  - [ ] Web search tools
  - [ ] Durable / long-running agents
- [ ] **Agent Reliability**
  - [ ] Tool design (clear names, schemas, error messages)
  - [ ] Cost & latency control
  - [ ] Tracing agent runs
  - [ ] Agent evals & failure analysis
  - [ ] Security of tool access (least privilege, prompt injection defense)

---

## 29. MLOps / LLMOps

- [ ] **Model Lifecycle**
  - [ ] Experiment tracking (MLflow, Weights & Biases)
  - [ ] Model registry & versioning
  - [ ] Data versioning (DVC)
- [ ] **Deployment & Serving**
  - [ ] Model serving (FastAPI, BentoML, Triton, vLLM)
  - [ ] Batch vs real-time inference
  - [ ] GPU infrastructure (Modal, Replicate, RunPod, cloud GPUs)
  - [ ] Autoscaling inference
- [ ] **Production LLM Apps**
  - [ ] Prompt management & versioning
  - [ ] Observability (Langfuse, LangSmith, Helicone)
  - [ ] Cost tracking per user/feature
  - [ ] Caching LLM responses (exact & semantic)
  - [ ] Fallbacks & graceful degradation
  - [ ] Monitoring drift & quality over time
  - [ ] Feedback loops (thumbs up/down → evals)

---

## 30. Forward Deployed Engineering (FDE)

> FDE = an engineer embedded with customers who builds, integrates and deploys the product (often AI) into their real environment. It's part engineer, part consultant, part product manager.

- [ ] **Customer Discovery**
  - [ ] Running discovery calls & stakeholder interviews
  - [ ] Identifying the real problem behind the stated request
  - [ ] Mapping workflows & pain points
  - [ ] Defining success metrics with the customer
  - [ ] Scoping: MVP vs full solution
- [ ] **Rapid Prototyping**
  - [ ] Building demos/POCs in days, not weeks
  - [ ] Using AI coding tools to move fast
  - [ ] Internal tools (Retool, Streamlit, Gradio)
  - [ ] Turning a POC into production safely
- [ ] **Enterprise Integration**
  - [ ] Integrating with CRMs/ERPs (Salesforce, SAP, HubSpot, NetSuite)
  - [ ] Enterprise data sources (SQL Server, Oracle, Snowflake, SharePoint, Google Drive)
  - [ ] Legacy systems, SOAP, file drops, SFTP
  - [ ] SSO/SAML/SCIM provisioning
  - [ ] On-prem, VPC, and air-gapped deployments
  - [ ] Working within client security reviews & procurement
- [ ] **Deploying AI for Customers**
  - [ ] Building custom RAG over customer data
  - [ ] Custom agents for customer workflows
  - [ ] Evals tailored to customer use cases
  - [ ] Data privacy, residency & governance
  - [ ] Change management & user adoption
- [ ] **Communication**
  - [ ] Explaining technical concepts to non-technical people
  - [ ] Writing clear status updates, proposals, SOWs
  - [ ] Demos & presentations
  - [ ] Managing expectations, saying no gracefully
  - [ ] Handling difficult stakeholders
- [ ] **Feedback Loop to Product**
  - [ ] Capturing field insights
  - [ ] Turning one-off solutions into reusable product features
  - [ ] Writing internal docs & playbooks
- [ ] **Delivery Management**
  - [ ] Project planning, milestones
  - [ ] Risk identification
  - [ ] Juggling multiple customers
  - [ ] Debugging in unfamiliar environments under pressure

---

## 31. Product, SaaS & Business Skills

- [ ] **Product Thinking**
  - [ ] Problem validation, user interviews
  - [ ] Jobs-to-be-done
  - [ ] MVP scoping, prioritization (RICE, MoSCoW)
  - [ ] Writing PRDs / specs
  - [ ] UX basics, wireframing (Figma)
  - [ ] Onboarding & activation design
- [ ] **SaaS Fundamentals**
  - [ ] Pricing models (freemium, tiers, usage-based, seats)
  - [ ] Subscriptions & billing (Stripe Billing, Paddle, Lemon Squeezy, Razorpay)
  - [ ] Metrics: MRR, ARR, churn, LTV, CAC, conversion, retention
  - [ ] Multi-tenancy, team accounts, roles
  - [ ] Admin dashboards
  - [ ] Legal pages: Terms, Privacy Policy, refund policy
- [ ] **Go-to-Market**
  - [ ] Positioning & messaging
  - [ ] Landing pages that convert
  - [ ] SEO & content marketing
  - [ ] Social / build-in-public marketing (X, LinkedIn)
  - [ ] Cold outreach & sales basics
  - [ ] Product launches (Product Hunt, communities)
  - [ ] Email marketing & lifecycle emails
  - [ ] Customer support & feedback loops
- [ ] **Freelancing / Consulting**
  - [ ] Finding clients, proposals, pricing your work
  - [ ] Contracts, scope creep, milestones, invoicing
  - [ ] Client communication

---

## 32. Soft Skills & Career

- [ ] **Communication**
  - [ ] Clear technical writing
  - [ ] Asking good questions
  - [ ] Giving & receiving feedback
  - [ ] Presenting & demoing
- [ ] **Work Habits**
  - [ ] Estimation & planning
  - [ ] Breaking down large problems
  - [ ] Reading other people's code / large codebases
  - [ ] Learning new tech quickly (docs-first)
  - [ ] Time management, deep work
- [ ] **Collaboration**
  - [ ] Agile, Scrum, Kanban
  - [ ] Working with designers, PMs, sales
  - [ ] Mentoring
- [ ] **Career**
  - [ ] Portfolio & GitHub presence
  - [ ] Resume & LinkedIn/Naukri optimization
  - [ ] DSA interview prep (LeetCode patterns)
  - [ ] System design interview prep
  - [ ] Behavioral interviews (STAR method)
  - [ ] Salary negotiation
  - [ ] Building in public & personal brand

---

## 33. Capstone Projects (Proof of Mastery)

- [ ] **Frontend**
  - [ ] Responsive, accessible marketing site with 95+ Lighthouse scores
  - [ ] Complex dashboard with charts, filters, URL state, dark mode
- [ ] **Full-Stack**
  - [ ] SaaS with auth, teams/roles, Stripe subscriptions, emails, admin panel
  - [ ] Real-time collaborative app (chat or whiteboard) with WebSockets
- [ ] **Backend / Systems**
  - [ ] Public REST/GraphQL API with docs, rate limiting, API keys
  - [ ] Background job system with queues, retries, DLQ
  - [ ] Dockerized app deployed with CI/CD, IaC, monitoring & alerts
- [ ] **Data**
  - [ ] Data pipeline + analytics dashboard
- [ ] **AI**
  - [ ] RAG chatbot over real documents with citations + eval suite
  - [ ] AI agent with tools (MCP server) that automates a real workflow
  - [ ] Fine-tuned small model for a narrow task, compared vs prompting
  - [ ] Voice or multimodal AI app
- [ ] **FDE Simulation**
  - [ ] Pick a real business (or friend's company), run discovery, build & deploy an AI solution on their data, measure impact, write a case study
- [ ] **Mobile**
  - [ ] Cross-platform app published to Play Store / App Store
- [ ] **Browser Extension**
  - [ ] Published Chrome extension with paid subscription

---

### Progress Tracker

| Area | Started | Comfortable | Mastered |
|---|---|---|---|
| CS Fundamentals | [ ] | [ ] | [ ] |
| Frontend | [ ] | [ ] | [ ] |
| Backend & APIs | [ ] | [ ] | [ ] |
| Databases | [ ] | [ ] | [ ] |
| DevOps & Cloud | [ ] | [ ] | [ ] |
| Security | [ ] | [ ] | [ ] |
| System Design | [ ] | [ ] | [ ] |
| ML / DL | [ ] | [ ] | [ ] |
| LLM & Agents | [ ] | [ ] | [ ] |
| FDE Skills | [ ] | [ ] | [ ] |
| Product & Business | [ ] | [ ] | [ ] |
