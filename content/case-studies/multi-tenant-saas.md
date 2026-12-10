# Case study: multi-tenant SaaS

> Asked at B2B SaaS companies and in senior full-stack loops. The questions behind it: how do you isolate tenants, stop one tenant from hurting the others, and operate thousands of tenants with one small team?

## 1. Clarify

| Question | Assumption |
|---|---|
| Product? | A project-management SaaS: workspaces, projects, tasks, comments, files |
| Tenants? | 5,000 companies: most small, a few with 10,000+ users; one tenant generates ~30% of traffic |
| Enterprise needs? | SSO, audit logs, data residency (EU and US), custom data retention |
| Scale? | 2M users, 5,000 requests/s at peak |
| Compliance? | SOC 2; GDPR for EU tenants |

## 2. Requirements

- **Functional:** sign-up creates a tenant; users belong to one or more tenants; roles per tenant; billing by seat and usage; tenant admins manage users and SSO.
- **Non-functional:** no data leaks between tenants (the hard requirement); one tenant can't degrade others; per-tenant backup and restore; schema changes without downtime.

## 3. Tenancy models

| Model | Isolation | Cost per tenant | Operations | Fits |
|---|---|---|---|---|
| **Pool:** shared tables with `tenant_id` | Logical (must be enforced everywhere) | Lowest | One schema to migrate | Thousands of small tenants |
| **Bridge:** schema per tenant in a shared database | Stronger | Medium | Migrations run per schema | Hundreds of mid-size tenants |
| **Silo:** database (or stack) per tenant | Strongest | Highest | Fleet management | Large or regulated tenants |

A strong answer uses **pool by default with silo for the largest or regulated tenants**, behind one tenant-routing layer so the application code doesn't care which model a tenant is on.

## 4. Data model (pool)

```
tenants(id, name, plan, region, isolation: 'pool'|'silo', db_ref)
users(id, email)
memberships(tenant_id, user_id, role)
projects(id, tenant_id, ...)       -- every tenant-owned table has tenant_id
tasks(id, tenant_id, project_id, ...)
audit_log(tenant_id, actor_id, action, target, at)
```

Composite indexes lead with `tenant_id`. Unique constraints include it (e.g. `UNIQUE(tenant_id, slug)`).

## 5. High-level design

```
client ─► edge (TLS, WAF) ─► API gateway: auth → resolve tenant → per-tenant rate limit
                                   ▼
                       app services (stateless, tenant in request context)
                                   ▼
                    tenant router ─► pooled Postgres cluster (RLS on)
                                 └─► silo databases for large tenants
background jobs ─► per-tenant fair queues ─► workers
metering ─► usage events ─► billing
```

## 6. Deep dives

**Enforcing isolation in the pool:**

1. Resolve the tenant once, from the authenticated session (never from a client-supplied header alone), and put it in the request context.
2. Data access goes through a repository layer that always adds `tenant_id`.
3. **Postgres row-level security** as the safety net: set `app.tenant_id` per transaction and add policies `USING (tenant_id = current_setting('app.tenant_id')::uuid)`. A forgotten `WHERE` then returns nothing instead of another tenant's rows.
4. Tests that create two tenants and assert that every endpoint returns only the caller's data.

**Noisy neighbours:** per-tenant rate limits at the gateway (token buckets sized by plan), per-tenant concurrency limits on background queues (fair scheduling), query timeouts, and moving a tenant that keeps outgrowing the pool to a silo. Monitor by tenant: p95 latency and resource use broken down by `tenant_id`.

**Data residency:** each tenant has a home region. The tenant router sends requests to that region's stack; EU data never leaves EU infrastructure, including backups and logs.

**Migrations:** expand-and-contract (add column, backfill, switch reads, drop later) so old and new code run together. For silo tenants, a migration runner applies changes across the fleet in waves and reports stragglers.

**Backup and restore per tenant:** pooled data can't be restored with a whole-database snapshot without affecting everyone. Support per-tenant export (logical dump filtered by `tenant_id`) and point-in-time restore into a staging database, then copy that tenant's rows back.

**Enterprise features:** SAML/OIDC SSO per tenant, SCIM provisioning, audit logs that tenant admins can export, and customer-managed encryption keys for the top tier (silo).

**Billing:** emit usage events (seats, storage, API calls) to a metering pipeline; reconcile with the billing provider daily.

## 7. Failure modes

- Missing tenant filter → RLS blocks it; alert on RLS policy violations in tests and staging.
- The 30% tenant runs a huge import → per-tenant queue limits keep others responsive; consider moving them to a silo.
- Region outage → tenants in that region are down unless you offer cross-region failover (expensive; usually a top-tier feature).
- Bad migration → stop the wave, roll back by contract step, since every step was backward compatible.

## 8. How answers differ by level

- **Mid:** `tenant_id` everywhere, auth, roles, a sensible schema.
- **Senior:** tenancy models compared, RLS, noisy-neighbour controls, migrations, per-tenant observability.
- **Staff:** cost per tenant and pricing alignment, residency and compliance, operating a mixed pool/silo fleet, the path for moving tenants between models.

## Practise these follow-ups

1. A user belongs to three tenants. How does switching work, and how do you stop data mixing in caches?
2. How do you let a tenant delete all its data (GDPR) and prove it?
3. A tenant wants a dedicated instance. What does it cost you to support that?
4. How would you search across all of one tenant's data quickly?

Related banks: [system design questions](../questions/system-design.json), [backend questions](../questions/backend.json). Build it: [the multi-tenant SaaS lab](../projects/labs/fs-saas.md).
