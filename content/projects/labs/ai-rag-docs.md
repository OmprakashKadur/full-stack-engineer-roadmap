# Lab: evaluated RAG over technical docs

> About 25 hours, intermediate. Question answering over a real documentation set, with citations and a measured improvement loop. The eval report is what makes this project stand out. Read the [RAG platform case study](../../case-studies/rag-platform.md) for the full-scale version.

```mermaid
flowchart TD
  Docs[Markdown docs] --> Split[Split by heading]
  Split --> DB[(Postgres with pgvector)]
  Q[Question] --> Vec[Vector search]
  Q --> Text[Full-text search]
  DB --> Vec
  DB --> Text
  Vec --> RRF[Merge rankings]
  Text --> RRF
  RRF --> Rank[Rerank, keep best 5]
  Rank --> Ans[Answer with citations]
  Gold[(Golden questions)] -. scores every step .-> Ans
```

## Setup

- Pick docs you know well and that are openly licensed (a framework's docs repo works well: Markdown files with headings).
- Postgres with the `pgvector` extension (Docker image `pgvector/pgvector`), an embedding model, a reranker (a hosted rerank API or a small cross-encoder), and a chat model.
- A tracing tool (Langfuse or similar) from day one, so you can see every retrieval and prompt.

## Milestones

1. **Ingestion.** Parse Markdown, split by headings into chunks of roughly 300–800 tokens, and store each chunk with its heading path (`Guide > Routing > Dynamic routes`), source URL and a content hash. Re-index only files whose hash changed.
2. **Baseline retrieval.** Embed the question, take the top 5 chunks by cosine distance, answer with citations. Record this as **v0**.
3. **Golden eval set.** Write at least 30 real questions with the document(s) that answer them. Include a few questions the docs can't answer. Measure recall@5 and MRR for retrieval.
4. **Hybrid retrieval.** Add Postgres full-text search, merge both result lists with reciprocal rank fusion (below), measure again.
5. **Reranking.** Rerank the top 30 merged results, keep the best 5–8, measure again.
6. **Grounded answers.** Prompt: answer only from the sources, cite chunk ids, say "not found in the docs" otherwise. Check every citation refers to a provided chunk.
7. **Answer quality.** Use an LLM judge for faithfulness (is every claim supported by the cited chunks?) and relevance. Label 10 answers yourself and check the judge agrees with you before trusting it.
8. **Report.** A table of v0 → hybrid → hybrid + rerank on all metrics, plus latency and cost per question.

## Key pieces

**Reciprocal rank fusion (TypeScript):**

```ts
export function rrf(rankings: string[][], k = 60): string[] {
  const scores = new Map<string, number>();
  for (const ranking of rankings)
    ranking.forEach((id, rank) => scores.set(id, (scores.get(id) ?? 0) + 1 / (k + rank + 1)));
  return [...scores.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id);
}
```

**Hybrid query in Postgres (vector and keyword, each top 30):**

```sql
-- vector
SELECT id FROM chunks ORDER BY embedding <=> $1 LIMIT 30;
-- keyword
SELECT id FROM chunks, plainto_tsquery('english', $2) q
WHERE tsv @@ q ORDER BY ts_rank(tsv, q) DESC LIMIT 30;
```

## Python version

```python
from collections import defaultdict


def rrf(rankings: list[list[str]], k: int = 60) -> list[str]:
    scores: dict[str, float] = defaultdict(float)
    for ranking in rankings:
        for rank, doc_id in enumerate(ranking):
            scores[doc_id] += 1 / (k + rank + 1)
    return sorted(scores, key=scores.get, reverse=True)


def recall_at_k(retrieved: list[str], relevant: set[str], k: int = 5) -> float:
    if not relevant:
        return 1.0
    return len(set(retrieved[:k]) & relevant) / len(relevant)


def chunk_markdown(text: str) -> list[dict]:
    """Split on headings and keep the heading path with each chunk."""
    chunks, path, buf = [], [], []

    def flush():
        body = "\n".join(buf).strip()
        if body:
            chunks.append({"path": " > ".join(path), "text": body})
        buf.clear()

    for line in text.splitlines():
        if line.startswith("#"):
            flush()
            level = len(line) - len(line.lstrip("#"))
            path[:] = path[: level - 1] + [line.lstrip("#").strip()]
        else:
            buf.append(line)
    flush()
    return chunks


vector = ["a", "b", "c", "d"]
keyword = ["c", "a", "e"]
print(rrf([vector, keyword])[:3])                      # ['a', 'c', 'b']
print(recall_at_k(rrf([vector, keyword]), {"c", "e"}))  # 1.0
print(chunk_markdown("# Guide\nintro\n## Routing\nroutes here"))
```

## Stretch

- Rewrite follow-up questions into standalone questions before retrieval.
- Contextual chunk headers: prepend the document title and heading path to each chunk before embedding.
- Per-user document permissions, filtered inside the retrieval query.

## Common mistakes

- Judging quality by trying a few questions by hand instead of a fixed eval set.
- Chunks that cut tables or code blocks in half.
- Trusting an LLM judge you haven't checked against your own labels.
- Citations the model invented: always check them against the provided chunk ids.

## Prove it

- An eval report with baseline and improved numbers.
- Faithfulness at least 0.85 on the golden set.
- Every answer has at least one valid citation or an explicit "not found".

## In the interview

Lead with the numbers: "Hybrid search raised recall@5 from X to Y; reranking took faithfulness from A to B." Expect questions on chunking choices, why hybrid search helps, and how you'd stop permission leaks.
