# Borrow Buddy – Development Rules

This course is about the software process, so we follow these rules for every change.
The GitHub history and the sprint records in [`docs/sprints/`](docs/sprints/) are our evidence.

## 1. Roles
| Role | Member | Responsibilities |
|---|---|---|
| Product Owner | Tejaswini | Manages the product backlog, prioritises requirements, accepts completed stories |
| Scrum Master | Sora Ninomiya | Organises Scrum events, monitors progress, helps remove blockers |
| Backend Developer | Unmona Das | Database, APIs, authentication, borrowing workflows |
| Frontend Developer | Tejaswini | User interface, pages, responsive design |
| Full-Stack Developer | Meryem Çiftci | Integrates frontend and backend functionality |
| QA / DevOps | Keito Tsubaki | Testing, bug tracking, GitHub management, deployment |

## 2. Issues and tasks
- Each user story is a GitHub issue titled `US-XX: <short title>` with the `user-story` label.
- Every story has a **User story** and **Acceptance criteria** section in its description. The reviewer and the PO test against these.
- Stories are split into tasks (sub-issues) titled `US-XX: <Area> - <what>` (Area: DB, API, UI, or Test).
- Story points go on stories only, not on tasks.

## 3. Board workflow (Status)
| Status | Meaning |
|---|---|
| Todo | Planned for this sprint, not started yet |
| In progress | The developer is working on it |
| In Review | Pull request is open, or merged and waiting for PO acceptance |
| Done | The PO accepted the story at the sprint review |

- Move your own cards. Update your card status before the daily scrum.

## 4. Sprint workflow
### 4.1 Planning (start of sprint, in chat)
- The Scrum Master posts the stories for the sprint.
- Each story gets **1 developer and 1 reviewer** (a different person). Assign yourself on the board.
- The Scrum Master copies the plan into `docs/sprints/sprint-NN.md` (see the [template](docs/sprints/sprint-template.md)).

### 4.2 Development (developer)
- Branch from the latest `main`: `feature/US-XX-short-name` (bug fixes: `fix/US-XX-short-name`).
- Move your card to **In progress**.
- Commit messages start with the story ID: `US-01: add duplicate email check`. Keep commits small.
- Never push directly to `main`.

### 4.3 Pull request (developer)
- Fill in the PR template. In "Related issue", close only the task issues and mention the story,
  e.g. `Part of #1. Closes #22, closes #23`.
- Title: `US-XX: <what this PR does>`.
- Request a review from your reviewer and move your card to **In Review**.

### 4.4 Review (reviewer)
- Check that CI is green.
- Open the story issue (US-XX) linked in the PR and read its acceptance criteria.
- Open the Vercel preview link in the PR and test each acceptance criterion.
- All OK: **Approve**. Something wrong: **Request changes** and write what is wrong.
- The developer fixes it and asks again.

### 4.5 Merge (developer)
- Merge after approval (at least 1 approval), then delete the branch.
- Keep the story card in **In Review**. It is not Done until the PO accepts it.

### 4.6 Sprint review (end of sprint)
- The Scrum Master posts which stories are done, with planned vs. done points.
- The PO checks the done stories on the live site. Accepted: the PO closes the story issue (card moves to Done).
  Not accepted: the story goes back to the backlog.

### 4.7 Retrospective (end of sprint)
- Everyone posts 1 line each: what went well / what was a problem / what to change next sprint.
- The Scrum Master copies the review and retro into the sprint record.

## 5. Definition of Done
A story is "Done" when:
- All code is reviewed and merged into `main`.
- All acceptance criteria are met and tested on the Vercel preview.
- There are no known critical bugs left.
- The Product Owner accepts it during the sprint review.

## 6. Sprints
- Sprint length: 3 days
- Sprint planning: [TBD: day/time]
- Daily scrum: [TBD: time and channel]
- Sprint review & retrospective: [TBD: day/time]
- Unfinished stories go back to the backlog to be planned again.
- Merge method: [TBD: squash / merge commit]
