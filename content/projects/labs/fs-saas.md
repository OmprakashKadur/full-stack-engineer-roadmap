# Lab: multi-tenant SaaS core

> About 45 hours, advanced. A team task-management SaaS with organisations, roles, projects and tasks. It becomes the backbone of the capstone, so build it to last. Read the [multi-tenant SaaS case study](../../case-studies/multi-tenant-saas.md) first.

```mermaid
flowchart TD
  Browser --> App[Next.js app and API]
  App --> Auth[Session, org and role check]
  Auth --> Data[Data layer: always filters by org]
  Data --> DB[(Postgres)]
  Data --> Cache[(Redis)]
  App --> Q[[Job queue]]
  Q --> W[Worker: emails and exports]
  W --> Data
```

## Setup

- Next.js (App Router) for the web app, a Node/TypeScript API (inside Next.js route handlers or a separate service), Postgres, Redis, and a queue (BullMQ on Redis, or SQS).
- `docker-compose.yml` with Postgres, Redis and the app, so `docker compose up` brings everything up.
- A migration tool (Prisma, Drizzle or plain SQL with a runner) and a seed script that creates two organisations with data.

## Milestones

1. **Schema and auth.** Tables: `organizations`, `users`, `memberships(org_id, user_id, role)`, `projects`, `tasks`, `audit_log`. Every tenant-owned table has `org_id`. Sessions (httpOnly, secure cookies) or short-lived access tokens with rotating refresh tokens. Org invites by email link with expiry.
2. **RBAC.** Roles owner, admin and member; one function `can(user, action, resource)` used by every endpoint. Test the permission matrix as a table-driven test.
3. **Tenant isolation.** Resolve the org from the session, never from a request field alone. Enforce `org_id` in the data layer, and add Postgres row-level security as a safety net:

   ```sql
   ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
   CREATE POLICY tenant_isolation ON tasks
     USING (org_id = current_setting('app.org_id')::uuid);
   -- per request, inside a transaction:
   -- SELECT set_config('app.org_id', $1, true);
   ```

   Write tests that log in as org A and try to read, update and delete org B's data through every endpoint. They must all fail.
4. **API quality.** Cursor pagination (`?cursor=<last id>&limit=`), consistent error format, and `Idempotency-Key` on create endpoints: store the key with the response and return the same response on retry.
5. **Caching.** Cache-aside in Redis for hot reads (project list, task counts), keyed with the org id, invalidated on writes.
6. **Background jobs.** Email notifications and CSV export through the queue, with retries, backoff and a dead-letter queue. Jobs carry the org id and re-check permissions.
7. **Audit log.** Record sensitive actions (role changes, deletions, exports) with actor, target and time.
8. **Tests and load.** Unit, integration (against a real Postgres in Docker) and a few Playwright end-to-end tests. Load test at 50 requests/s with k6 on seeded data and record p95 latency.

## Stretch

- Real-time task updates over server-sent events or WebSockets.
- The outbox pattern: write events to an `outbox` table in the same transaction, publish them from a worker.
- Usage-based billing with a payment provider's test mode.

## Common mistakes

- Taking the org id from a header or body and trusting it.
- Cache keys without the org id, so one tenant sees another's cached data.
- Offset pagination on a list that changes while users scroll.
- Background jobs that run with no tenant context.

## Prove it

- p95 API latency under 200 ms at 50 requests/s, with the load-test report in the repo.
- Cross-tenant tests pass.
- `docker compose up` starts the whole stack.
- README with an architecture diagram and a decisions log.

## In the interview

This project answers "how do you isolate tenants?", "how do you make an API retry-safe?" and "how do you keep a cache correct?". Know your RLS policy, your idempotency design and one bug you found with the cross-tenant tests.
