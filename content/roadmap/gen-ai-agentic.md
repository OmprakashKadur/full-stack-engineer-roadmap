# Agentic / GenAI Engineer track

> lastReviewed: 2026-12-09 — this field moves fastest; re-audit monthly.

The job is **not** training models. It's building reliable products on top of them: retrieval, tool-calling agents, evaluation, guardrails, cost/latency control, and running it all in production. Strong software engineering is the base — weak engineers build flaky demos.

**Typical stack:** Python *and/or* TypeScript · a frontier model API (Anthropic, OpenAI, Google) plus one open-weight model · an SDK (Vercel AI SDK, provider SDKs, LangGraph, or similar) · Postgres + pgvector (or a vector DB) · an eval/tracing tool (e.g. Langfuse) · MCP for tool integration.

---

## Phase 1 — LLM fundamentals (weeks 1–3)

- How LLMs work at the level an engineer needs: tokens & tokenization, embeddings, transformer & attention (intuition), context windows, next-token sampling (temperature, top-p), why hallucination happens.
- Model landscape: frontier vs small vs open-weight; reasoning/"thinking" models; multimodal; pricing per input/output token; latency (TTFT, tokens/s).
- **Prompt engineering:** system prompts, role & context, few-shot, structured output (JSON schema), chain-of-thought vs extended thinking, prompt injection basics.
- API mechanics: messages, streaming, tool/function calling, structured outputs, prompt caching, batch APIs, rate limits & retries.

✅ **Milestone:** CLI chat app with streaming, conversation memory, a JSON-schema extraction mode, token/cost logging.

## Phase 2 — RAG done properly (weeks 4–7)

- Pipeline: ingest → parse (PDF/HTML) → chunk (fixed, recursive, semantic; overlap) → embed → index → retrieve → (rerank) → generate with citations.
- Retrieval: dense vs sparse (BM25) vs **hybrid**; metadata filtering; HNSW basics; reranking (cross-encoders); query rewriting / HyDE; parent-document & contextual retrieval.
- Failure modes: wrong chunk size, missing metadata, stale index, lost-in-the-middle, answering without evidence.
- **Evaluation for RAG:** retrieval metrics (recall@k, MRR), answer faithfulness/groundedness, answer relevance; golden datasets; LLM-as-judge with calibration.

✅ **Milestone:** project `ai-rag-docs` with an eval set of ≥ 30 questions and reported recall@5 + faithfulness before/after one improvement.

## Phase 3 — Agents & tools (weeks 8–12)

- The agent loop: model → tool call → execute → observe → repeat, with a stop condition. Know when you **don't** need an agent (a fixed workflow/chain is cheaper and more reliable).
- Patterns: ReAct, plan-and-execute, router, orchestrator–workers, evaluator–optimizer, multi-agent handoffs; human-in-the-loop approval.
- Tool design: clear names/descriptions, typed inputs, idempotent and safe tools, good error messages back to the model, limiting blast radius.
- **MCP (Model Context Protocol):** servers expose tools/resources/prompts; clients connect them to models. Build one server.
- State & memory: short-term (conversation), long-term (vector/profile store), checkpointing, durable execution for long-running agents.
- Computer/browser use and code execution in sandboxes; why isolation matters.

✅ **Milestone:** project `ai-agent-ops` — an agent with 4+ tools, an MCP server, approval step for destructive actions, traces for every run.

## Phase 4 — Production LLMOps (weeks 12–18)

- **Evals as CI:** offline eval suites on every prompt/model change; regression gates; online metrics (thumbs, task success, escalation rate).
- **Observability:** traces per request (prompt, tool calls, tokens, latency, cost), dashboards, sampling transcripts for review.
- **Guardrails & safety:** input/output validation, prompt-injection defenses (treat tool output as untrusted data, least-privilege tools, allowlists), PII handling, content policies, jailbreak testing.
- **Cost/latency:** model routing (small model first, escalate), prompt caching, shorter contexts, batching, streaming UX, semantic caching (carefully).
- Reliability: retries with backoff, fallbacks across providers/models, timeouts, idempotency for tool side-effects.
- Fine-tuning vs RAG vs prompting decision; LoRA basics; when distillation pays off.
- Serving open models: vLLM/llama.cpp concepts, quantization, GPU memory math (params × bytes + KV cache).

✅ **Milestone:** eval suite in CI that blocks a PR when score drops; cost dashboard; documented injection tests.

## Phase 5 — AI system design (weeks 16–24)

Practice designing: enterprise RAG search, customer-support agent with escalation, coding assistant, document-processing pipeline, multi-tenant LLM gateway, AI interviewer (this platform's Phase 3!).

For each: requirements → data flow → model choice → retrieval → tools → evals → guardrails → cost estimate → failure modes.

## What interviewers probe

| Level | Expect |
|---|---|
| Mid | Build a RAG/agent in a take-home; explain embeddings, chunking, tool calling, structured output |
| Senior | Eval strategy, injection defense, cost/latency trade-offs, production incidents, AI system design |
| Staff | Platform for many teams: gateway, eval infra, governance, build-vs-buy, model strategy |
