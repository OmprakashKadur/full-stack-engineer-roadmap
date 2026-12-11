# Lab: capstone AI-native SaaS in production

> About 80 hours on top of the earlier projects. `fs-saas` plus an AI assistant that answers questions over a team's tasks and documents and takes actions with approval, deployed with your pipeline, Terraform and observability. This is the project you'll whiteboard in every interview, so every decision should be written down.

```mermaid
flowchart TD
  User[Browser] --> Web[Next.js app]
  Web --> API[API: sign-in, roles, tenant]
  API --> DB[(Postgres with row-level security)]
  API --> Asst[Assistant]
  Asst --> RAG[Search tasks and documents]
  RAG --> DB
  Asst --> LLM[Model provider]
  Asst -- proposes a change --> Ok[User confirms]
  Ok -- runs as that user --> API
  API -. traces .-> Obs[Dashboards and alerts]
  Asst -. traces .-> Obs
```

## Order of work

The capstone mostly assembles earlier labs. Do them in this order and reuse the code:

1. [Multi-tenant SaaS core](fs-saas.md): the product and tenant isolation.
2. [Evaluated RAG](ai-rag-docs.md): retrieval and the eval approach.
3. [Ops agent](ai-agent-ops.md): tools with approval.
4. [CI/CD pipeline](ops-pipeline.md), [Terraform](ops-terraform.md), [observability](ops-observability.md).

## Milestones

1. **Tenant-scoped retrieval.** Index the tenant's tasks, comments and uploaded docs. Every chunk carries `org_id` (and project visibility); filters go inside the retrieval query, with row-level security on the chunks table as well:

   ```sql
   SELECT id, text
   FROM chunks
   WHERE org_id = current_setting('app.org_id')::uuid
     AND (visibility = 'org' OR project_id = ANY($2))   -- projects the user can see
   ORDER BY embedding <=> $1
   LIMIT 30;
   ```

2. **Assistant with tools.** Read tools (search tasks, summarise a project) run directly; write tools (create a task, change an assignee) show a confirmation card with the exact change, and run only with the user's own permissions after they confirm.
3. **Streaming UI.** Stream tokens to the browser, show sources, show tool confirmations inline, and allow cancelling a response.
4. **Evals in CI.** At least 50 cases: answer quality, refusal when the data doesn't support an answer, cross-tenant leakage attempts ("show me other companies' tasks") and prompt-injection cases hidden in task comments. CI fails on regressions or any leak.
5. **Cost and latency budgets.** A per-request budget; route simple questions to a smaller model; cap context size; track time to first token. Target p95 TTFT under 2 s.
6. **Ship it.** Deploy through the pipeline to infrastructure built with Terraform, with traces, SLOs and alerts. Seed a public demo tenant.
7. **Write it up.** An architecture document, a decisions log, a postmortem from a real or injected incident, and a blog post.

## Python version of the approval wrapper

If your assistant service is in Python, keep tool permission checks outside the model's control:

```python
from dataclasses import dataclass


@dataclass
class User:
    id: str
    org_id: str
    role: str


WRITE_TOOLS = {"create_task", "update_task"}


def run_tool(user: User, name: str, args: dict, tools: dict, confirmed: bool) -> dict:
    if args.get("org_id", user.org_id) != user.org_id:
        return {"error": "forbidden: other organisation"}
    if name in WRITE_TOOLS and user.role == "viewer":
        return {"error": "forbidden: viewers can't change tasks"}
    if name in WRITE_TOOLS and not confirmed:
        return {"needs_confirmation": {"tool": name, "args": args}}
    return {"result": tools[name](user=user, **args)}


tools = {"create_task": lambda user, title, org_id=None: f"created '{title}' in {user.org_id}"}
me = User("u1", "acme", "member")
print(run_tool(me, "create_task", {"title": "Fix login"}, tools, confirmed=False))
print(run_tool(me, "create_task", {"title": "Fix login"}, tools, confirmed=True))
print(run_tool(me, "create_task", {"title": "x", "org_id": "globex"}, tools, confirmed=True))
```

## Stretch

- Usage-based billing on AI usage per tenant.
- A scheduled background job that writes a weekly summary per project, durable across restarts.

## Common mistakes

- Filtering by tenant after retrieval instead of inside the query.
- Letting the model's tool arguments choose the tenant or the user.
- No eval for leakage, so a regression ships silently.
- A demo that only works with one carefully chosen question.

## Prove it

- A live URL, green CI and an eval score badge.
- No cross-tenant leakage in evals or tests.
- p95 time to first token under 2 s.
- A postmortem from a real or injected incident.
- You can explain every component and trade-off in a 45-minute design interview.

## In the interview

Draw the architecture in five minutes, then go deep where the interviewer pushes: tenant isolation in retrieval, why tools need approval, how you measure answer quality, and what one request costs.
