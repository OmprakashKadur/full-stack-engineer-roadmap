# Lab: LLM gateway with routing, fallbacks and eval CI

> About 25 hours, advanced. A small internal-style gateway in front of two or more model providers, plus an eval suite that blocks prompt or model changes that make answers worse. This is what platform teams build for AI products.

```mermaid
flowchart TD
  App[Your apps] -- ask for fast or smart --> GW[Gateway]
  GW --> Limit[Rate limit and budget]
  Limit --> Route[Choose a model]
  Route --> A[Provider A]
  Route -. if A fails .-> B[Provider B]
  GW --> Met[(Metrics)]
  PR[Pull request] --> Eval[Eval suite in CI]
  Eval -- passes --> GW
```

## Setup

- A Node or Python HTTP service, Redis (rate limits and budgets), Prometheus and Grafana (Docker Compose), GitHub Actions.
- API keys for two providers, or one provider plus a local model, so you can demonstrate fallback.

## Milestones

1. **Unified streaming endpoint.** One request format in, one streaming format out (server-sent events), translated to each provider's API.
2. **Aliases and routing.** Clients ask for `fast` or `smart`; config maps aliases to an ordered list of models. Fall back to the next model on errors, rate limits or a timeout before the first token.
3. **Rate limits and budgets.** Per API key: tokens per minute (a token bucket in Redis) and a monthly spend budget. Reject with a clear error when exceeded.
4. **Metrics.** Per model: requests, input and output tokens, cost, time to first token, error rate. A Grafana dashboard for all of them.
5. **Eval suite in CI.** A fixed set of prompts with checks (exact match, JSON schema validity, or an LLM judge with a rubric). A pull request that changes a prompt or model config runs the suite and fails if the score drops by more than 3 points against `main`.

## Key pieces

**Fallback across providers (TypeScript):**

```ts
type Provider = { name: string; call: (req: string, signal: AbortSignal) => Promise<string> };

export async function withFallback(providers: Provider[], req: string, timeoutMs: number) {
  const errors: string[] = [];
  for (const p of providers) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const out = await p.call(req, ctrl.signal);
      return { provider: p.name, out, errors };
    } catch (e) {
      errors.push(`${p.name}: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error(`all providers failed: ${errors.join("; ")}`);
}
```

**The CI gate:** fail when the candidate score is more than 3 points below the baseline.

```ts
export function gate(baseline: number, candidate: number, maxDrop = 3): { pass: boolean; message: string } {
  const drop = baseline - candidate;
  return drop > maxDrop
    ? { pass: false, message: `Eval score dropped ${drop.toFixed(1)} points (${baseline} → ${candidate})` }
    : { pass: true, message: `Eval score ${candidate} (baseline ${baseline})` };
}
```

## Python version

```python
import time


class RateLimited(Exception):
    pass


def with_fallback(providers, request, timeout_s):
    """providers: list of (name, call) where call(request, timeout_s) returns text or raises."""
    errors = []
    for name, call in providers:
        try:
            return name, call(request, timeout_s), errors
        except Exception as e:  # timeouts, rate limits, 5xx
            errors.append(f"{name}: {e}")
    raise RuntimeError("all providers failed: " + "; ".join(errors))


class TokenBucket:
    def __init__(self, capacity: int, refill_per_s: float):
        self.capacity, self.refill = capacity, refill_per_s
        self.tokens, self.at = float(capacity), time.monotonic()

    def take(self, n: int) -> bool:
        now = time.monotonic()
        self.tokens = min(self.capacity, self.tokens + (now - self.at) * self.refill)
        self.at = now
        if self.tokens >= n:
            self.tokens -= n
            return True
        return False


def gate(baseline: float, candidate: float, max_drop: float = 3) -> bool:
    return baseline - candidate <= max_drop


def down(request, timeout_s):
    raise RateLimited("429 from provider A")

print(with_fallback([("a", down), ("b", lambda r, t: f"answer to {r}")], "hi", 5))
bucket = TokenBucket(capacity=1000, refill_per_s=10)
print(bucket.take(800), bucket.take(800))  # True False
print(gate(82.0, 80.5), gate(82.0, 78.0))  # True False
```

## Stretch

- Exact-match response cache with a TTL (and a cache-hit metric).
- PII redaction middleware before requests leave your network.

## Common mistakes

- Falling back after the stream has started, which sends the client two half-answers. Only fall back before the first token.
- Budgets checked after the call instead of reserving an estimate before it.
- An eval suite too small or too easy to catch regressions.

## Prove it

- Fallback demonstrated by killing a provider mid-test.
- CI blocks a deliberately worse prompt.
- A dashboard screenshot in the README.

## In the interview

This covers "how do you run LLMs reliably in production?": routing, fallbacks, cost controls and evals as a release gate. Bring the dashboard and the blocked pull request.
