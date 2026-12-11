# Lab: Kubernetes deployment with GitOps

> About 25 hours, advanced. Run `fs-saas` on Kubernetes the way a platform team would: a Helm chart, tuned probes, measured resources, network policies and Argo CD. Start locally with kind or k3d; move to a managed cluster for the final run.

```mermaid
flowchart TD
  Dev[You] -- change the image tag --> Git[(Config repo)]
  Git --> Argo[Argo CD]
  Argo -- keeps in sync --> Dep[Deployment]
  User[Visitor] --> Ing[Ingress]
  Ing --> Svc[Service]
  Svc -- only ready pods --> Pods[App pods]
  Dep --> Pods
  HPA[Autoscaler] --> Dep
  Pods --> DB[(Database)]
```

## Setup

```bash
kind create cluster --name lab
helm create charts/app          # then strip it down to what you need
kubectl create namespace argocd
kubectl apply -n argocd -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml
```

Keep two repositories (or two folders): application code, and a config repo that Argo CD watches.

## Milestones

1. **Helm chart.** Deployment, Service, Ingress (or Gateway API), ConfigMap, Secret (synced from a secret manager with External Secrets, not committed), HorizontalPodAutoscaler and PodDisruptionBudget.
2. **Probes.** A **startup** probe for slow boots, a **readiness** probe that fails while dependencies are unavailable (so traffic stops), and a **liveness** probe that only checks the process itself (so a database outage doesn't restart every pod).
3. **Requests and limits from measurements.** Run a load test, read actual CPU and memory (`kubectl top pods` or Prometheus), set requests near typical use and memory limits with headroom. Note why you did or didn't set a CPU limit.
4. **NetworkPolicies.** Default deny in the namespace; allow ingress → app, app → database, and DNS. Prove a random pod can't reach the database.
5. **GitOps.** An Argo CD Application pointing at the config repo; deploys happen by changing the image tag in Git, never with `kubectl apply` by hand.
6. **Zero-downtime deploys.** `maxUnavailable: 0`, readiness gates, and a `preStop` sleep plus graceful shutdown so in-flight requests finish. Run k6 at 50 requests/s during a rollout and confirm no failed requests.
7. **Autoscaling.** Drive load until the HPA scales out, stop it and watch it scale back in.

## Break-and-fix drills

Cause each one on purpose, then write a short note: symptoms, the commands you used, the cause and the fix.

| Drill | How to cause it | Where to look |
|---|---|---|
| OOMKilled | Set a memory limit far below real use | `kubectl describe pod`, last state and exit code 137 |
| CrashLoopBackOff | Remove a required environment variable | `kubectl logs --previous` |
| DNS failure | Block egress to kube-dns in a NetworkPolicy | `kubectl exec` + `nslookup`, CoreDNS logs |

## Stretch

Canary releases with Argo Rollouts and automated analysis on error rate and latency from Prometheus.

## Common mistakes

- A liveness probe that checks the database, so a database blip restarts everything.
- No `preStop` delay, so pods are killed while the load balancer still sends them traffic.
- Secrets committed to the config repo.
- Requests copied from a tutorial instead of measured.

## Prove it

- No failed requests during a deploy at 50 requests/s.
- The HPA scaling out and back in during a load test.
- Write-ups for the three drills.

## In the interview

Expect "a pod is in CrashLoopBackOff, what do you do?", "how do you deploy without downtime?" and "what's the difference between readiness and liveness?". Your drill notes are ready-made answers.
