# Borrow Buddy – Development Rules (Draft)

## 1. Issues and tasks
- Each user story is a GitHub issue. Title it `US-XX: <short title>` and add the `user-story` label.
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
- Get at least [TBD: 1] approval from a teammate before merging.
- After getting approval, the PR author merges the code (Merge method: [TBD: squash merge]).
- Test the Vercel preview link to make sure it works before asking for a review.

## 6. Definition of Done
A story is "Done" when:
- All code is reviewed and merged into `main`.
- All acceptance criteria are met and tested.
- There are no known critical bugs left.
- The feature works properly on the Vercel preview.
- The Product Owner accepts it during the sprint review.

## 7. Sprints
- Sprint length: 3 days
- Sprint planning: Everyone agrees on stories and tasks to be completed in every 3 days.
- Daily scrum: Short daily reports where everyone mentions what they have done and what is their current problem.
- Sprint review & retrospective: At the end of every sprint completed stories are examined by the team and reviewed against the acceptance criteria. After the review, team discusses what went well, what could be improved and what to do next.
- Move any unfinished stories back to the backlog to plan them again later.

## 8. Roles
- Product Owner: Maintains and prioritize the product backlog, review completed user stories and accepting completed works after sprint review
- Scrum Master: Guide the meetings, help team follow the agreed development process, identifying and helping remove blockers, keeping everything organized
- QA (writes test cases from acceptance criteria): Writing test cases for the acceptance criteria, testing new functionality, checking edge cases and validation, testing fixes for reported bugs and verifying completed stories that they meet the definition of done.
- Developers: Implement assigned tasks, writing maintainable and readable code, keeping issues and board status updated, reviewing teammates pull requests, following the branch and commit conventions
- User Tester: Testing application features based on user acceptance criteria, checking whether the application is easy to understand and navigate, identifying usability issues and bugs, testing common scenarios and edge cases, reporting bugs, providing overall feedback on the user experience

## 9. Code quality and testing
- Before opening a pull request, developers should run:
```bash
npm run lint
npm run build
```
- Developers should also manually test the affected functionality locally and, where applicable, on the Vercel preview deployment.

## 10. Enviroment and Security
- Never commit .env.local or other files containing secrets.
- Use .env.example to document required environment variables without exposing their values.
- Supabase credentials and other sensitive configuration must be shared through a secure method rather than through GitHub.
- Do not commit generated files, dependencies, or personal configuration unless required by the project.