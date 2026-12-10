# Case study: CI system

> Popular with platform and DevOps loops. It's a scheduling and isolation problem: run untrusted code fast, fairly and securely, stream logs, and keep costs down.

## 1. Clarify

| Question | Assumption |
|---|---|
| Who uses it? | One company, 2,000 engineers, monorepo plus a few hundred smaller repos |
| What runs? | Pipelines defined in YAML in the repo: jobs with dependencies (a DAG) |
| Scale? | 10 pushes per engineer a day, about 20 jobs per pipeline, 5 minutes per job on average |
| Environments? | Linux containers mostly; some macOS and GPU jobs |
| Secrets? | Deploy keys and cloud credentials for some jobs |

## 2. Requirements

- **Functional:** trigger on push and PR; run the job DAG; stream logs live; store artifacts and test reports; report status to the code host; retry and cancel.
- **Non-functional:** a job starts within 30 s of being ready; untrusted code can't reach secrets or other jobs; fair share between teams; cost-efficient at night and on weekends.

## 3. Estimates

- Pipelines: 2,000 × 10 = **20,000 a day**; jobs: × 20 = **400,000 a day** ≈ 4.6/s average, about 25/s at peak.
- Concurrency (Little's law: concurrent = arrival rate × duration): 25 jobs/s × 300 s ≈ **7,500 jobs running at peak**. With 4 jobs per runner VM, that's ~1,900 VMs at peak and far fewer at night, so autoscaling pays for itself.
- Logs: 400,000 jobs × ~1 MB = **400 GB a day**; keep 30–90 days in object storage.
- Artifacts and caches dominate storage; set retention per type.

## 4. API and events

```
webhook from code host ─► POST /events/push
GET  /pipelines/{id}                 status and DAG
GET  /jobs/{id}/logs?follow=true     streamed (SSE or WebSocket)
POST /jobs/{id}/retry | /cancel
runner ⇄ control plane: lease job, heartbeat, upload logs/artifacts, report result
```

## 5. Data model

```
pipelines(id, repo, commit_sha, ref, trigger, status, created_at)
jobs(id, pipeline_id, name, needs[], status, runner_id, attempt, lease_expires_at, started_at, finished_at)
job_logs: object storage, chunked by job and offset
artifacts: object storage with metadata rows (job_id, path, size, expires_at)
```

## 6. High-level design

```
code host ─► webhook ─► pipeline service (parse YAML, build DAG) ─► jobs table
                                                         │
scheduler (ready jobs, fair-share queues per team/label) ◄┘
      ▼
runner pools (Linux / macOS / GPU, autoscaled) ─► ephemeral VM or container per job
      │                 └─► cache (dependencies, build outputs) ─► object storage
      └─► logs streamed ─► log service ─► live viewers + object storage
status ─► code host commit checks
```

## 7. Deep dives

**Scheduling:** when a job's dependencies succeed it becomes ready. Runners **pull** work: they ask for a job matching their labels and get a **lease** with an expiry, renewed by heartbeats. If a runner dies, the lease expires and the job is requeued (or marked failed after N attempts). Pull keeps the scheduler simple and runners can live in any network.

**Fairness:** a queue per team or repo with weighted fair sharing, so one team's 500-job pipeline doesn't block everyone. Priorities for the main branch and release pipelines.

**Isolation:** run each job in a fresh, short-lived VM or a sandboxed container (gVisor, Firecracker microVMs). Never reuse a machine between untrusted jobs. Network egress rules prevent jobs from reaching internal services they don't need.

**Secrets:** jobs from forks or untrusted branches get no secrets. Prefer short-lived credentials over stored keys: the runner gets an OIDC token for the job, and the cloud provider exchanges it for temporary credentials scoped to that repo and branch. Mask secrets in logs.

**Speed:** dependency and build caches keyed by lockfile hashes; test splitting across parallel jobs using historical timings; only run what changed in the monorepo (build graph analysis); warm runner pools ahead of the morning peak.

**Logs:** runners stream log chunks to the log service, which fans out to live viewers and appends to object storage. Viewers resume with a byte offset after reconnecting.

## 8. Failure modes

- Scheduler down → runners finish current jobs and retry leasing; scheduler state is in the database, so it restarts cleanly.
- Webhook missed → periodic reconciliation polls the code host for unprocessed commits.
- Flaky tests → automatic retry once, flake tracking and quarantine, so trust in CI stays high.
- Cache poisoning → caches scoped by branch trust level; untrusted branches can read but not write shared caches.

## 9. How answers differ by level

- **Mid:** DAG of jobs, queue, workers, logs to storage, status checks.
- **Senior:** leases and heartbeats, fair share, isolation, secrets via OIDC, caching strategy, estimates with Little's law.
- **Staff:** cost model and autoscaling policy, supply-chain security (signed artifacts, provenance), migration from an existing CI, developer-experience metrics (time to green).

## Practise these follow-ups

1. How would you support "merge queues" that test PRs in order before merging?
2. A job is stuck for six hours. What did your design do about it?
3. How do you run jobs that need a GPU efficiently?
4. How would you prove which commit and pipeline built a given container image?

Related banks: [DevOps questions](../questions/devops.json), [system design questions](../questions/system-design.json). Build it small: [the CI/CD pipeline lab](../projects/labs/ops-pipeline.md).
