# How we use Scrum on Borrow Buddy

This folder is the team's Scrum handbook. The course grades the **process**, so every
Scrum role, event and artifact below points at the place in the repository (or GitHub
Project) where the evidence lives.

## Roles (accountabilities)
| Role | Who | Responsibilities in this project |
|---|---|---|
| Product Owner | [TBD] | Owns and orders `backlog.json` / the GitHub Project backlog, writes acceptance criteria, accepts or rejects stories at the sprint review. |
| Scrum Master | [TBD] | Runs the events and keeps them in their timebox, removes impediments, checks the board is up to date, keeps the burndown. |
| Developers (everyone, incl. PO/SM when coding) | whole team | Split stories into tasks, estimate, build, review each other's PRs, meet the Definition of Done. |
| QA (a developer hat, not a separate team) | [TBD] | Turns acceptance criteria into test cases in [`../qa/test-cases.md`](../qa/test-cases.md) before the story is started. |

## Events (3-day sprints)
| Event | Timebox | Output / evidence |
|---|---|---|
| Backlog refinement | 30 min, during the sprint | Stories meet the [Definition of Ready](definition-of-ready.md); estimates in `backlog.json`. |
| Sprint planning | 45 min, day 1 | Sprint goal + selected stories + tasks, written in `sprints/sprint-0N.md`; issues moved to *Todo*. |
| Daily scrum | 15 min, every day | One row per person in the sprint file's daily log; board updated **before** the meeting. |
| Sprint review | 30 min, last day | Demo of each story on the Vercel preview using its acceptance criteria; PO accepts/rejects. |
| Sprint retrospective | 30 min, after review | Start/Stop/Continue + max. 2 action items carried into the next sprint plan. |

## Artifacts and their commitments
| Artifact | Where | Commitment |
|---|---|---|
| Product Backlog | [`backlog.json`](backlog.json) → [`product-backlog.md`](product-backlog.md) → GitHub issues | Product goal (below) |
| Sprint Backlog | `sprints/sprint-0N.md` + board filtered by `sprint-N` label | Sprint goal |
| Increment | `main` branch, tagged `sprint-N` at the review, deployed on Vercel | [Definition of Done](../../CONTRIBUTING.md#6-definition-of-done) |

**Product goal:** neighbours in one area can lend and borrow everyday items through a
single, trustworthy request → approve → return flow.

## Workflow from story to Done
1. PO adds/edits a story in `backlog.json`, runs `node scripts/backlog.mjs md`.
2. Refinement: team checks the Definition of Ready, estimates with [planning poker](estimation.md).
3. Planning: story becomes an issue (`node scripts/backlog.mjs issues --repo <owner/repo>` the first time), tasks become sub-issues titled `US-XX: <Area> - <what>`.
4. Developer moves a task to *In progress*, branches `feature/US-XX-...` from `main`.
5. Commits start with `US-XX:`; PR uses the template; CI (lint, type check, unit tests, build) must be green.
6. One teammate reviews and approves; author squash-merges; task → *Done*.
7. When all tasks of a story are done and its test cases pass on the preview, the story goes to the review.
8. PO accepts at the review → story *Done*. Unfinished stories go back to the backlog (never "90 % done").

## Files
- [Product vision](product-vision.md)
- [Product backlog](product-backlog.md) (generated) and its source [`backlog.json`](backlog.json)
- [Release plan, velocity and burndown](release-plan.md)
- [Definition of Ready](definition-of-ready.md) · [Definition of Done](../../CONTRIBUTING.md#6-definition-of-done)
- [Estimation guide](estimation.md)
- Sprints: [1](sprints/sprint-01.md) · [2](sprints/sprint-02.md) · [3](sprints/sprint-03.md)
- Templates: [daily scrum](templates/daily-scrum.md) · [sprint review](templates/sprint-review.md) · [retrospective](templates/retrospective.md)
- QA: [test cases](../qa/test-cases.md)
