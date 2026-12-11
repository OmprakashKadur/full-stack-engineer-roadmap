# Take-home assignments

> You get a small project and a few days. Common at startups and mid-size companies, especially in Europe, and for AI roles ("build a small RAG app"). Almost always followed by a call where you defend your work, so **build only what you can explain.**

## Before you start

Ask the recruiter:

- How long should this take, and how long do people usually spend?
- What matters most: features, code quality, design, tests?
- May I use AI tools? Should I say where I did?
- What happens next? Is there a review call?

**Decide whether it's worth it.** Two to four hours is normal. More than a day unpaid is a lot: ask for a smaller version, a paid one, or a live session instead. Be wary of anything that looks like real work on the company's own product.

## How to spend four hours

| Time | Do |
|---|---|
| 0:00–0:20 | Read the brief twice. List what's required, what's optional and what's unclear. Email questions now, then carry on with a stated assumption. |
| 0:20–0:40 | Set up the project: one command to run it, one to test it. Commit. |
| 0:40–2:30 | Build the main path from end to end. Commit at each working step. |
| 2:30–3:10 | Error handling, and tests for the parts most likely to break. |
| 3:10–3:40 | README. |
| 3:40–4:00 | Clone it into a new folder and follow your own README. Fix what breaks. |

**When time runs out, stop and write down what's missing.** "I left out pagination; I'd add a cursor on `created_at`" scores better than half-working pagination.

## What reviewers check

1. **Does it run?** If it fails on their machine, many stop there.
2. **Does it do what was asked?** Every required item. Extras don't make up for a missing one.
3. **Can I follow the code?** Clear names, small functions, sensible folders.
4. **Are the tests useful?** A few on the tricky parts beat full coverage of the easy ones.
5. **Does it handle failure?** Bad input, empty data, a failed request.
6. **Is it the right size?** Microservices and Kubernetes for a to-do list show poor judgement.

## README template

````markdown
# <Project name>

One sentence: what it does.

## Run it

```bash
cp .env.example .env
docker compose up
```

Open http://localhost:3000. Run the tests with `npm test`.

## How it works

A short paragraph or a diagram: the parts and how a request moves through them.

## Decisions

- **SQLite, not Postgres:** nothing to install, and the data fits. I'd switch for concurrent writers.
- **Polling, not WebSockets:** updates every 10 s are enough here, and it's far simpler.

## What I left out

- Sign-in. I'd add it with <approach>.
- Rate limiting.

Time spent: about 4 hours. I used Claude for the test scaffolding; I reviewed and edited all of it.
````

## For AI take-homes

Most submissions are a thin wrapper around an API. Stand out by measuring:

- **Include an evaluation:** 10 to 20 test questions with expected answers, a script that scores them, and the score in the README.
- **Show what you tried:** "Splitting by headings raised retrieval from 6 of 10 to 9 of 10."
- **Handle the bad cases:** the answer isn't in the documents, the API times out, a document contains instructions.
- **State cost and speed** per request.
- Never commit an API key. Put a limit on spending.

The tested [RAG service solution](/solutions/mc-007) shows the size to aim for.

## The review call

Expect "why" about everything, and often a live change. Prepare:

- A two-minute tour: the problem, the main parts, the hardest decision.
- For each big choice: what else you considered, and when you'd choose differently.
- What breaks first with 100 times the users or data.
- What you'd fix given another day. Know your own weak spots before they point them out.
- Your editor open and the project running, ready to add a feature.

If you used AI, be ready to explain any line. "The AI wrote that" ends interviews.

## Common mistakes

- Spending 20 hours. The reviewer assumes it took four, and judges it as if it did.
- One commit called "done". Reviewers read the history.
- Perfect styling on a missing feature.
- No README, or one that only lists the tech stack.
- Secrets in the repository.
