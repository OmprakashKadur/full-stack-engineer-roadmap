# DevOps / Platform / SRE track

The goal is to be the engineer who can take code from laptop to production **safely, repeatably, observably** — and fix it at 3 a.m.

**Typical stack:** Linux · Bash · Git · Docker · Kubernetes · Terraform (or OpenTofu) · GitHub Actions · AWS (default) · Prometheus + Grafana · OpenTelemetry · Helm/Argo CD.

---

## Phase 1 — Linux, networking, scripting (weeks 1–4)

- Linux: processes & signals, systemd, file permissions, users/groups, `/proc`, package managers, disk & memory (`df`, `du`, `free`, `vmstat`, `iostat`), logs (`journalctl`).
- Debugging toolkit: `ps`, `top/htop`, `lsof`, `ss/netstat`, `strace`, `tcpdump`, `dig`, `curl -v`.
- Networking: OSI vs TCP/IP, TCP handshake, DNS resolution, TLS, subnets/CIDR, NAT, load balancers (L4 vs L7), reverse proxies (Nginx).
- Bash + one of Python/Go for automation.

✅ **Milestone:** provision a VM by hand, harden SSH, run an app behind Nginx with TLS, write a Bash health-check + log-rotation script.

## Phase 2 — Containers & CI/CD (weeks 5–8)

- Docker: images vs containers, layers & cache, multi-stage builds, small/secure images (distroless, non-root), volumes, networking, Compose.
- What a container *is*: namespaces + cgroups + union FS.
- CI/CD: pipelines, caching, matrix builds, artifacts, environments, secrets, OIDC to cloud (no long-lived keys), trunk-based dev, feature flags.
- Deployment strategies: rolling, blue/green, canary, rollback.
- Supply chain: dependency scanning, image scanning, SBOM, signed images.

✅ **Milestone:** GitHub Actions pipeline: lint → test → build image → scan → push → deploy to staging → manual approval → prod.

## Phase 3 — Kubernetes (weeks 9–13)

- Architecture: API server, etcd, scheduler, controller manager, kubelet, kube-proxy; the reconciliation loop.
- Objects: Pod, Deployment, ReplicaSet, Service (ClusterIP/NodePort/LoadBalancer), Ingress/Gateway API, ConfigMap, Secret, StatefulSet, DaemonSet, Job/CronJob, PV/PVC.
- Scheduling: requests/limits, QoS classes, probes (liveness/readiness/startup), HPA/VPA, affinity, taints/tolerations, PDBs.
- Security: RBAC, service accounts, NetworkPolicies, Pod Security Standards.
- Packaging & GitOps: Helm, Kustomize, Argo CD/Flux.
- Debugging: `CrashLoopBackOff`, `ImagePullBackOff`, `OOMKilled`, pending pods, DNS issues.

✅ **Milestone:** run the full-stack app on a local cluster (kind/k3d) and a managed cluster (EKS/GKE) via Helm + Argo CD, with HPA and zero-downtime deploys.

## Phase 4 — Cloud & Infrastructure as Code (weeks 12–17)

- AWS core: IAM (least privilege, roles), VPC (subnets, route tables, IGW/NAT, security groups), EC2, ECS/EKS, S3, RDS, ElastiCache, ALB, Route 53, CloudFront, Lambda, SQS/SNS.
- Terraform: providers, resources, state (remote + locking), modules, workspaces/environments, plan/apply in CI, drift, `import`.
- Cost awareness: right-sizing, spot, savings plans, tagging, budgets.

✅ **Milestone:** Terraform for VPC + EKS/ECS + RDS + Redis, remote state, applied from CI with plan-on-PR.

## Phase 5 — Observability & SRE (weeks 16–22)

- Three pillars: metrics (Prometheus, RED/USE methods), logs (structured, centralized), traces (OpenTelemetry).
- SLIs, SLOs, error budgets; alerting on symptoms not causes; on-call, runbooks, blameless postmortems.
- Reliability patterns: timeouts, retries with jitter, circuit breakers, bulkheads, graceful degradation.
- Incident practice: chaos experiments, game days.
- **AI workloads:** GPU nodes, model serving autoscaling, LLM gateway metrics (tokens, cost, latency per model).

✅ **Milestone:** dashboards + SLO alert for the capstone; one written postmortem from an injected failure.

## Interview focus

| Level | Expect |
|---|---|
| Junior/Mid | Linux troubleshooting, Docker, CI pipelines, K8s objects, basic AWS & Terraform |
| Senior | K8s debugging scenarios, networking deep dives, IaC at scale, SLOs, incident leadership, design a deploy platform |
| Staff | Multi-region, platform strategy, developer experience, cost governance, org-wide reliability |
