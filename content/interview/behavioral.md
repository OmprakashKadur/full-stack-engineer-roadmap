# Behavioral interviews: the story bank

## STAR+ format (2 minutes per story)

- **S**ituation (15 s) — context, stakes.
- **T**ask (10 s) — *your* responsibility.
- **A**ction (60 s) — what **you** did ("I", not "we"); decisions and why.
- **R**esult (20 s) — numbers: latency −40%, cost −$8k/mo, incidents 0 in 6 months.
- **+ Learning** (15 s) — what you'd do differently. This is the seniority signal.

## Build 8 stories that cover every question

| # | Theme | Answers questions like |
|---|---|---|
| 1 | Biggest technical achievement | "Proudest project", "most complex system" |
| 2 | Production incident you led | "Tell me about a failure", "pressure", "on-call" |
| 3 | Disagreement with a senior/peer | "Conflict", "pushed back", "disagree and commit" |
| 4 | Ambiguous problem you scoped | "Ambiguity", "no clear requirements" |
| 5 | Improved a process/tooling for the team | "Initiative", "beyond your role", "ownership" |
| 6 | Mentored or unblocked someone | "Leadership", "helping others" |
| 7 | Missed a deadline / made a mistake | "Weakness", "failure", "feedback received" |
| 8 | Trade-off under constraints (time vs quality) | "Prioritization", "tech debt", "customer impact" |

Use the worksheet in `questions/behavioral.json` — each question maps to a story number.

## Two answers, worked through

*Invented examples. Copy the shape.*

### "Tell me about a time you failed"

**Weak:** "We had a migration that went wrong because the requirements weren't clear. The team worked hard and fixed it, and it was a good learning experience."

No decision, no "I", somebody else's fault, and nothing learned.

**Strong:**

> **(Situation)** Last year I owned moving our orders table to a new schema: 80 million rows, used by checkout.
>
> **(Task)** I wrote the plan and ran it on the night.
>
> **(Action)** I tested it on a copy of production, and it took four minutes. What I didn't do was test it *with live traffic*. On the night, my migration waited for a lock, every query queued up behind it, and checkout went down. I saw it within two minutes from the error alert. My first instinct was to wait it out; instead I cancelled it, and checkout recovered. I told the support lead exactly what customers had seen, then wrote the postmortem the next morning.
>
> **(Result)** Checkout was down for eleven minutes. We lost about 300 orders; support won most of them back. Two weeks later I ran it again in small batches, with a lock timeout, and nobody noticed.
>
> **(Learning)** I'd tested whether it *worked*, not whether it was *safe*. Now every migration of mine has a lock timeout and a written "when do we stop" rule. I added a check to CI that rejects migrations without one, and it has caught four since, two of them mine.

Why it works: it's a real failure with a real cost; the mistake is specific and *theirs*; and the proof of learning is something that still runs today.

### "Tell me about a disagreement with a colleague"

**Weak:** "My manager wanted to use MongoDB, but I knew Postgres was better. I kept explaining until they agreed."

**Strong:**

> **(Situation)** Our tech lead wanted to split our app into six services before a big launch. I thought it would sink the launch date.
>
> **(Task)** I'd be building two of them, so I had to either raise it or go along.
>
> **(Action)** I asked why first. It turned out the real worry was that one team's deploys kept breaking another's. I hadn't known that; it was a fair point. So I spent a day trying something smaller: separate modules, with checks in CI so that they couldn't reach into each other. I showed both options with the time each would take, and said which risks I *couldn't* remove.
>
> **(Result)** We chose modules, plus one separate service for the part that really did need it, which was the lead's idea and better than mine. We launched on time. Breakages between teams fell from about three a month to none that quarter.
>
> **(Learning)** I nearly argued against the solution without understanding the problem. Now my first question is "what are you worried will happen?"

Why it works: the other person is reasonable, the candidate changes their mind about something, and nobody "wins".

**If the story ended with you losing,** that's often better: say what you argued, that you committed fully once it was decided, and whether you turned out to be right.

## When they dig deeper

Good interviewers ask three or four follow-ups. Prepare these for each story:

- *What exactly did **you** do?*
- *What else did you consider?*
- *How did you measure that?*
- *What would the other person say about it?*
- *What would you do differently?*

If you can't answer them, choose another story.

## When you don't have a story

- **"I've never led anyone":** leading a piece of work counts. So does being the person others ask.
- **"Nothing has gone wrong":** think of a missed estimate, a bug you shipped, or feedback that stung.
- **You really don't:** "I haven't faced exactly that. The closest is…", or say what you *would* do, and say that it's hypothetical. Don't invent one; the follow-ups will expose it.
- **New graduates:** group projects, internships, clubs and part-time jobs all work.

## Signals by level

- **Mid:** delivers reliably, asks for help well, owns their tasks end to end.
- **Senior:** owns outcomes across a team, handles ambiguity, influences without authority, raises the bar.
- **Staff:** shapes direction across teams, multiplies others, makes long-horizon technical bets.

## Red flags to avoid

- Blaming others or the company. Vague results ("it went well"). Only "we". No learning. Stories older than 3 years (unless exceptional).

## "Tell me about yourself" (90 seconds)

Present → past → why this role: "I'm a full-stack engineer at X, where I built Y used by Z. Before that... Recently I've gone deep on LLM agents — I built [capstone], which does [impact]. I'm looking for a role where I can ship AI features to real users at scale, which is why [company] excites me."

## Questions to ask them

- "What does success look like in the first 6 months?"
- "What's the biggest technical challenge the team faces this year?"
- "How are on-call and incidents handled?"
- "How do you evaluate the AI features you ship?" (for AI roles — signals maturity)
