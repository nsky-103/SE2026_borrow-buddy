# Borrow Buddy – Development Rules

How Scrum is applied (roles, events, artifacts): [docs/scrum/README.md](docs/scrum/README.md).

## 1. Issues and tasks
- The Product Owner keeps the backlog in [`docs/scrum/backlog.json`](docs/scrum/backlog.json) and regenerates [`product-backlog.md`](docs/scrum/product-backlog.md) with `npm run backlog:md`.
- Each user story is a GitHub issue. Title it `US-XX: <short title>` and add the `user-story` label.
  The first time, create them all with `node scripts/backlog.mjs issues --repo <owner/repo>`.
- A story may enter a sprint only if it meets the [Definition of Ready](docs/scrum/definition-of-ready.md).
- During sprint planning, split each story into smaller tasks (sub-issues). Title them `US-XX: <Area> - <what>` (Area: DB, API, UI, or Test).
- Set story points on stories only, not on tasks.
- Assign each task to only one person.

## 2. Board workflow (Status)
| Status | Meaning |
|---|---|
| Todo | Planned for this sprint, not started yet |
| In progress | Someone is actively working on it |
| In Review | Pull request is open and waiting for review |
| Done | PR is merged and meets the Definition of Done |

- Move your own cards on the board.
- Update your card status before the daily scrum.

## 3. Branches
- Keep `main` ready to deploy at all times. Never push directly to `main`.
- Always create a new branch from the latest `main` for each task:
  `feature/US-XX-short-description` (Example: `feature/US-01-register-api`)
- For bug fixes, use: `fix/US-XX-short-description`
- Sprint 0 / tooling work with no story: `chore/short-description`, commits start with `Sprint N:`.
- Delete your branch after it is merged.

## 4. Commits
- Start every commit message with the story ID: `US-01: add duplicate email check`
- Keep commits small. Focus on one change per commit.

## 5. Pull requests (PRs)
- Create one PR per task whenever possible.
- Title: `US-XX: <what this PR does>`
- In the PR description, include:
  - `Closes #<task issue number>`
  - What you changed and how to test it
  - Screenshots (if you changed the UI)
- Get at least 1 approval from a teammate before merging (protect `main` on GitHub: require a PR, 1 approval and the CI check).
- After getting approval, the PR author merges the code (Merge method: squash merge, so `main` has one `US-XX:` commit per task).
- CI (`.github/workflows/ci.yml`) runs lint, type check, unit tests and build on every PR and checks that commit messages start with `US-XX:`.
- Test the Vercel preview link to make sure it works before asking for a review.

## 6. Definition of Done
A story is "Done" when:
- All code is reviewed and merged into `main`.
- All acceptance criteria are met and their test cases in [`docs/qa/test-cases.md`](docs/qa/test-cases.md) pass.
- Business rules (validation, status transitions) have unit tests; CI is green.
- There are no known critical bugs left.
- The feature works properly on the Vercel preview.
- The Product Owner accepts it during the sprint review.

## 7. Sprints
- Sprint length: 3 days. Plan, log and review each sprint in `docs/scrum/sprints/sprint-0N.md` (create it with `node scripts/backlog.mjs sprint N`).
- Sprint planning: [TBD: day/time]
- Daily scrum: [TBD: time and channel]
- Sprint review & retrospective: [TBD: day/time]
- Move any unfinished stories back to the backlog to plan them again later.
- At the sprint review, tag the accepted increment on `main`: `git tag sprint-N && git push origin sprint-N`.

## 8. Roles
- Product Owner: [TBD]
- Scrum Master: [TBD]
- QA (writes test cases from acceptance criteria): [TBD]
