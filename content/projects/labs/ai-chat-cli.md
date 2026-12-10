# Lab: streaming LLM CLI with structured extraction

> About 8 hours, foundation. A terminal chat app that uses a model provider's API directly, with no framework, so you learn streaming, token budgets, structured output and cost tracking first-hand. Build it in TypeScript or Python; both versions of the tricky parts are below.

## Setup

- Get an API key from one model provider and put it in an environment variable, never in code.
- TypeScript: `npm i <provider SDK> zod`. Python: `pip install <provider SDK> pydantic`.
- Write a thin wrapper `complete(messages) → text` and `stream(messages) → chunks` around the SDK, so the rest of the code doesn't depend on one provider.

## Milestones

1. **Streaming chat loop.** Read a line, append it to the history, stream the reply to the terminal as chunks arrive, append the full reply. Measure **time to first token** (TTFT) and total time for each turn.
2. **Memory with a token budget.** Count tokens (the provider's tokenizer or a close estimate). When the history exceeds the budget, drop the oldest turns but keep the system prompt; later, replace dropped turns with a running summary.
3. **Extraction mode.** `/extract <text>` turns messy text into JSON that matches a schema (for example a contact: name, email, company, phone). Validate the output; on failure, send the validation error back to the model and retry, up to three attempts. Use the provider's structured-output or JSON mode where available, and still validate.
4. **Usage log.** For each turn log input tokens, output tokens, TTFT, total latency and cost (tokens × the price per million for that model). Print a session total on exit.
5. **Config.** Model, temperature and the token budget from flags or environment variables.

## The tricky parts

**Trim history to a token budget (TypeScript):**

```ts
type Msg = { role: "system" | "user" | "assistant"; content: string };

export function trimHistory(msgs: Msg[], budget: number, count: (s: string) => number): Msg[] {
  const [system, ...rest] = msgs;
  let total = count(system.content);
  const kept: Msg[] = [];
  for (let i = rest.length - 1; i >= 0; i--) {
    const cost = count(rest[i].content);
    if (total + cost > budget) break;
    kept.unshift(rest[i]);
    total += cost;
  }
  return [system, ...kept];
}
```

**Extraction with validation and retry (TypeScript, zod):**

```ts
import { z } from "zod";

export async function extract<T>(
  complete: (prompt: string) => Promise<string>,
  schema: z.ZodType<T>,
  text: string,
  attempts = 3,
): Promise<T> {
  let prompt = `Return only JSON for this text:\n${text}`;
  for (let i = 0; i < attempts; i++) {
    const raw = await complete(prompt);
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      prompt = `That was not valid JSON. Return only JSON for this text:\n${text}`;
      continue;
    }
    const result = schema.safeParse(parsed);
    if (result.success) return result.data;
    prompt = `Your JSON failed validation: ${result.error.message}. Fix it and return only JSON for:\n${text}`;
  }
  throw new Error(`extraction failed after ${attempts} attempts`);
}
```

## Python version

```python
import json
from pydantic import BaseModel, ValidationError


def trim_history(msgs, budget, count):
    system, rest = msgs[0], msgs[1:]
    total = count(system["content"])
    kept = []
    for m in reversed(rest):
        cost = count(m["content"])
        if total + cost > budget:
            break
        kept.insert(0, m)
        total += cost
    return [system, *kept]


def extract(complete, model: type[BaseModel], text: str, attempts: int = 3) -> BaseModel:
    prompt = f"Return only JSON for this text:\n{text}"
    for _ in range(attempts):
        raw = complete(prompt)
        try:
            return model.model_validate(json.loads(raw))
        except json.JSONDecodeError:
            prompt = f"That was not valid JSON. Return only JSON for this text:\n{text}"
        except ValidationError as e:
            prompt = f"Your JSON failed validation: {e}. Fix it and return only JSON for:\n{text}"
    raise ValueError(f"extraction failed after {attempts} attempts")


# Try it with a fake model that fails once, then succeeds:
class Contact(BaseModel):
    name: str
    email: str

replies = iter(['{"name": "Priya"}', '{"name": "Priya", "email": "priya@example.com"}'])
print(extract(lambda _prompt: next(replies), Contact, "Priya, priya@example.com"))
```

## Stretch

- Prompt caching for a long system prompt: measure cost and TTFT with and without it.
- One tool (a calculator) with the tool-call loop written by hand: model asks for a tool, you run it, send the result back, repeat until a final answer.

## Prove it

- 20 messy test inputs for extraction, with at least 95% producing schema-valid JSON.
- Your cost log within 5% of the provider dashboard for the same session.

## In the interview

You can now explain streaming, context windows, structured output and per-request cost from experience. Expect "how do you make LLM output reliable?" and "what does a request cost and how do you reduce it?". See the [GenAI question bank](../../questions/genai.json).
