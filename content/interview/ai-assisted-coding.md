# AI-assisted coding rounds

> Some companies now give you an AI assistant in the interview and watch how you use it. Many still ban AI completely. **Never assume: ask the recruiter which tools are allowed in each round, and get it in writing.**

## Who does this

Policies change every few months, so treat any list as a starting point and confirm with your recruiter.

- **Meta** runs a round in a shared editor with a built-in assistant that candidates are expected to use. It usually replaces one of two coding rounds; the other stays AI-free.
- **Canva** expects candidates to bring tools such as Copilot, Cursor or Claude.
- **Google** has been reported to be piloting a round with Gemini, plus a code-comprehension round.
- **Plenty of others forbid it**, including some that sell AI coding tools. Using AI secretly where it's banned is grounds for rejection, and screen-sharing and proctoring tools look for it.

Sources: [Interview Cake's guide to AI-assisted rounds](https://www.interviewcake.com/ai-assisted-coding-interview), [a sourced company list, November 2026](https://dev.to/extrabrain/which-companies-allow-ai-in-coding-interviews-a-sourced-list-november-2026-432l).

## What the round looks like

About 60 minutes on a small project with several files, not one blank function. Typical parts:

1. Read the code and explain what it does.
2. Find and fix a bug (often a failing test).
3. Add a feature.
4. Make it faster, or handle an awkward edge case.

Your prompts and the assistant's replies are usually visible to the interviewer.

## What's being graded

The assistant can write the code, so the round grades everything else:

| Signal | Looks good | Looks bad |
|---|---|---|
| **Understanding** | Reads the code and states a plan before prompting | Pastes the task into the assistant and hopes |
| **Direction** | Small, specific requests with constraints | "Fix it", "still broken, fix it" |
| **Verification** | Reads every change, runs tests, adds a case | Accepts 200 lines without looking |
| **Judgement** | Rejects or corrects bad suggestions, and says why | Defends code they can't explain |
| **Communication** | Talks while the assistant works | Types in silence, then pastes |

The most common failure is getting working code you can't explain. If you wouldn't approve it in a code review, don't keep it.

## A 60-minute script

| Minutes | Do |
|---|---|
| 0–8 | Read the code yourself. Say what each file does. Run the tests so you know what already fails. |
| 8–12 | Restate the task and list the edge cases **before** prompting. |
| 12–40 | One small step at a time: say what you want, prompt, read the change aloud, run the tests. |
| 40–52 | Attack the result: empty input, duplicates, large input, errors. Ask for tests, then check the tests would really fail without the fix. |
| 52–60 | Complexity, trade-offs, what you'd do next. |

## Prompts that work

**Ask for options before code:**

> I need to remove duplicates from a stream of events by id, keeping the latest. Memory matters: there can be 10 million ids. Give me two approaches with their trade-offs. No code yet.

**Give constraints:**

> Implement the second approach in `dedupe.ts`. Keep the existing function signature, add no dependencies, and don't touch other files.

**Use it as a reviewer:**

> Here is my function. List inputs that would break it. Don't fix anything.

**When it goes wrong, don't argue with it.** Find the cause yourself, then tell it: "The bug is that `index` isn't reset on line 40. Change only that."

## When to write it yourself

- The change is a few lines. Prompting is slower.
- It's the core logic the interviewer cares about. Writing it shows you can.
- The assistant has been wrong twice. Stop and think.

## Mistakes to watch for in generated code

- Functions or options that don't exist in the installed version
- Errors swallowed by an empty `catch`
- Off-by-one mistakes at page or range boundaries
- Tests that repeat the implementation, so they can't fail
- Changes to files you didn't ask about
- Quadratic loops hidden behind `.includes()` or `.find()` inside `.map()`

## Questions you may be asked

- *How do you decide what to hand to an AI tool?* Boilerplate, tests and unfamiliar syntax, yes. Security-sensitive code and anything I couldn't review properly, no.
- *Tell me about a time AI-generated code was wrong.* Have a real story: what it got wrong, how you caught it, what you changed afterwards.
- *How does your team keep quality up when much of the code is generated?* Small changes, tests in CI, human review, and an owner who can explain every line.

## Practise

1. Take any prompt from the [machine-coding bank](../questions/machine-coding.json). Build it with an assistant in 60 minutes while recording your screen.
2. Watch the recording. Count how many changes you accepted without reading.
3. Next day, explain the code from memory. If you can't, you delegated too much.
4. Once a week, do one without AI. Most rounds still work that way.
