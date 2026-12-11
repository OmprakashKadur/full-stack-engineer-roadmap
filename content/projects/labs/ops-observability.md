# Lab: observability and SLOs for the capstone

> About 15 hours, advanced. Make the capstone debuggable at 3 a.m.: traces across every hop, metrics that match how users feel, logs you can join to traces, SLO alerts that page for real problems only, and a practised incident.

```mermaid
flowchart TD
  Web[Web app] --> Col[OpenTelemetry Collector]
  API --> Col
  Col -- metrics --> Prom[(Prometheus)]
  Col -- traces --> Tempo[(Tempo)]
  Col -- logs --> Loki[(Loki)]
  Prom --> Graf[Grafana]
  Tempo --> Graf
  Loki --> Graf
  Prom -- SLO burning --> Page[Page whoever is on call]
```

## Setup

- OpenTelemetry SDKs in the web app and API, an OpenTelemetry Collector, Prometheus, Grafana, a trace backend (Tempo or Jaeger) and Loki for logs. Run them in Docker Compose or Helm.

## Milestones

1. **Distributed traces.** Auto-instrument HTTP, database and Redis clients; add a manual span around each LLM call with attributes for model, input tokens, output tokens and cost. Propagate context from the browser to the API (the `traceparent` header) so one trace covers a whole user action.
2. **RED metrics per service.** Rate, errors and duration (histograms, so you can compute p95). LLM metrics per model: tokens, cost, time to first token, error rate.
3. **Structured logs with trace ids.** JSON logs that include `trace_id` and `span_id`, so Grafana can jump from a log line to its trace and back.
4. **Two SLOs with burn-rate alerts.** For example: 99.5% of API requests succeed over 30 days; 95% of assistant answers start streaming within 2 s. Alert on multi-window burn rates (a fast window catches sudden outages, a slow window catches steady burns):

   | Alert | Long window | Short window | Burn rate |
   |---|---|---|---|
   | Page | 1 hour | 5 minutes | 14.4 |
   | Page | 6 hours | 30 minutes | 6 |
   | Ticket | 3 days | 6 hours | 1 |

   A burn rate of 14.4 for one hour uses 2% of a 30-day error budget. Every alert links to a runbook.
5. **Chaos test and postmortem.** Inject two failures (stop the database; add 5 s of latency to the LLM call), watch the alerts fire, follow the runbook, and write a blameless postmortem: timeline, impact, root cause, what went well, action items.

## Stretch

- Synthetic monitoring: a scheduled check that signs in and asks the assistant a question.
- A cost-anomaly alert when LLM spend per hour jumps above its normal range.

## Common mistakes

- Averages instead of percentiles for latency.
- Alerting on causes (CPU high) instead of symptoms users feel.
- High-cardinality labels (user ids) on metrics, which explode storage; put those in traces and logs.
- Runbooks that say "investigate".

## Prove it

- An alert fired during the chaos test and linked to its runbook.
- The postmortem in the repo.

## In the interview

You can explain SLIs, SLOs and error budgets with your own numbers, and tell a real incident story with a timeline. That covers the observability questions in the [DevOps bank](../../questions/devops.json) and the "tell me about an incident" behavioural question.
