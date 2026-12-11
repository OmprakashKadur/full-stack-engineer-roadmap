# Case study: RAG platform

> The AI system design question you're most likely to get in 2026. Interviewers look for ingestion done properly, permission-aware retrieval, evaluation, and cost and latency control, not just "embed and ask the LLM".

## 1. Clarify

| Question | Assumption |
|---|---|
| Who uses it? | Employees of many customer companies (multi-tenant SaaS) |
| Sources? | Uploaded files (PDF, DOCX), plus connectors to Confluence, Google Drive and SharePoint |
| Scale? | 500 tenants, 10 million chunks in total, 50 queries/s at peak |
| Permissions? | Users must only see answers from documents they can open in the source system |
| Answer style? | Cited answers; "I don't know" when sources don't support an answer |
| Latency? | First token within 2 s at p95 |

## 2. Requirements

- **Functional:** ingest and keep sources in sync; ask questions with citations; feedback (thumbs up/down); admins see usage.
- **Non-functional:** no cross-tenant or cross-permission leakage (the hard requirement); p95 time to first token under 2 s; measurable answer quality; predictable cost per tenant.

## 3. Estimates

- Chunks: 10M × ~500 tokens = **5 billion tokens** to embed once, plus changes. Embedding cost = tokens × the provider's price per million tokens: do the multiplication with today's price in the interview.
- Vector storage: 10M × 1,024 dimensions × 4 bytes ≈ **41 GB** of float32 vectors before index overhead. Fits in Postgres with pgvector or a managed vector DB; quantisation can cut it 4× or more.
- Queries: 50/s peak × (retrieval + rerank + one LLM call of ~3,000 input and ~300 output tokens). LLM cost per query dominates; caching and a smaller model for simple questions matter more than vector DB tuning.

## 4. API

```
POST /sources                  { type, config }                → connector registered
POST /ask   { question, conversationId? }                      → SSE stream of tokens, then citations
POST /answers/{id}/feedback    { rating, comment? }
```

## 5. Data model

```
documents(id, tenant_id, source_id, external_id, title, acl_principals[], version, updated_at)
chunks(id, tenant_id, document_id, ordinal, text, embedding VECTOR, acl_principals[], tsv TSVECTOR)
answers(id, tenant_id, user_id, question, answer, chunk_ids[], model, latency_ms, cost, rating)
```

`acl_principals` holds the users and groups allowed to read the document, copied from the source system and kept in sync.

## 6. High-level design

```mermaid
flowchart TD
  Src[Connectors] --> Ing[Parse, clean, chunk, embed]
  Ing --> Store[(Chunks: vectors and full text)]
  ACL[Permission sync] --> Store
  User --> API[API: sign-in, tenant, groups]
  API --> Ret[Rewrite query, then hybrid search]
  Store -- filtered by tenant and permission --> Ret
  Ret --> Rank[Rerank]
  Rank --> LLM[LLM writes the answer]
  LLM --> Cite[Check citations]
  Cite --> Out[Answer streamed to the user]
  Cite --> Logs[(Traces, cost, evals)]
```

## 7. Deep dives

**Ingestion:** parse with layout awareness (headings and tables matter), chunk by structure (sections, ~300–800 tokens with small overlap), store heading paths with each chunk for better retrieval and citations. Re-ingest only changed documents (compare versions or hashes). Deletions in the source must delete chunks quickly.

**Permission-aware retrieval:** filter by `tenant_id` and by `acl_principals ∩ user's groups` **inside the retrieval query**, never after generation. Post-filtering is too late: the model may already have seen the content. For strict isolation, large tenants can get their own index or schema.

**Hybrid search:** combine vector similarity with keyword search (BM25 / Postgres full-text) and merge with reciprocal rank fusion. Keyword search catches exact terms (error codes, product names) that embeddings miss. Then rerank the top ~50 with a cross-encoder and keep 5–8 for the prompt.

**Generation:** instruct the model to answer only from the provided sources, cite chunk IDs, and say when the sources don't answer the question. Verify that every citation refers to a provided chunk before showing it.

**Evaluation:** a labelled set per tenant type (questions, expected sources, reference answers). Measure retrieval (recall@k, MRR), answer faithfulness and relevance (LLM-as-judge calibrated against human labels), refusal correctness, latency and cost. Run it in CI on every prompt, model or chunking change; block regressions.

**Cost and latency:** stream tokens; cache embeddings of frequent questions and final answers keyed by (tenant, normalised question, permission set); route simple questions to a smaller model; cap context size; set per-tenant budgets and rate limits.

**Security:** treat retrieved text as untrusted (prompt injection inside documents): no tool access from this assistant, or tools that act only with the user's own permissions and need confirmation. Log access for audits.

## 8. Failure modes

- Stale ACLs → a user who lost access still sees content: sync ACL changes quickly and recheck at query time for sensitive sources.
- Connector rate limits or outages → back off, keep the last good index, show source freshness.
- LLM provider outage or slowness → fallback model, timeouts, and a clear error, never a fabricated answer.
- Quality drift after a model upgrade → caught by the eval set before rollout.

## 9. How answers differ by level

- **Mid:** chunking, embeddings, vector search, prompt with citations, streaming.
- **Senior:** permission-aware hybrid retrieval, reranking, eval in CI, cost controls, injection risk.
- **Staff:** tenancy isolation options and their cost, connector strategy, quality metrics tied to business outcomes, rollout process for model changes, compliance (data residency, retention).

## Practise these follow-ups

1. How do you handle a question that needs information from 30 documents?
2. A tenant reports a wrong answer. Walk through how you debug it.
3. How would you add agentic actions (create a ticket) safely?
4. How do you price this product per tenant?

Related banks: [GenAI questions](../questions/genai.json), [system design questions](../questions/system-design.json). Build it: [the RAG project lab](../projects/labs/ai-rag-docs.md).
