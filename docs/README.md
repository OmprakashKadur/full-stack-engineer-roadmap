# docs/ — planning, audits, and tracking

This folder is the **operating manual** for the platform. Learning content lives in `content/`; everything about *how we build and run the platform* lives here.

| File | Purpose | Update when |
|---|---|---|
| [00-vision.md](00-vision.md) | Who this is for, what "success" means, non-goals | Rarely — only if the mission changes |
| [01-master-plan.md](01-master-plan.md) | Phased build plan for content + platform, with exit criteria | End of each phase |
| [02-platform-architecture.md](02-platform-architecture.md) | How the Next.js app reads `content/` and tracks learner progress | When architecture changes |
| [03-content-guidelines.md](03-content-guidelines.md) | Quality bar, schemas, how to add a question/project | When the bar changes |
| [04-coverage-plan.md](04-coverage-plan.md) | Bank-by-bank sprint order and backlogs from recent interview reports | After each bank sprint |
| [tracking/tasks.json](tracking/tasks.json) | Single source of truth for build tasks (machine-readable) | Every working session |
| [tracking/progress-log.md](tracking/progress-log.md) | Dated log of what changed and why | Every working session |
| [tracking/learner-tracker.md](tracking/learner-tracker.md) | Template a learner copies to track *their own* prep | Learner-owned |
| [audits/](audits/) | Dated content/platform audits (`YYYY-MM-DD-<topic>.md`) | Monthly + before each release |
| [decisions/](decisions/) | Architecture Decision Records (`ADR-NNN-<slug>.md`) | Any non-obvious decision |

## Working rhythm

1. Start a session → open `tracking/tasks.json`, pick the highest-priority `todo`, set it to `doing`.
2. Do the work.
3. Run `node scripts/validate-content.mjs` — it must pass.
4. Set the task to `done`, add a line to `tracking/progress-log.md`.
5. Monthly → write an audit in `audits/` using the template in [audits/AUDIT-TEMPLATE.md](audits/AUDIT-TEMPLATE.md).
