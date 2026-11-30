# Borrow Buddy

A neighbourhood item-lending platform: lenders list items, borrowers request them for a date range, lenders approve and mark them as returned.

Software Engineering Project 2026 (Agile Scrum).
Backlog and sprints: [GitHub Project](https://github.com/users/nsky-103/projects/1)
Development rules: [CONTRIBUTING.md](CONTRIBUTING.md)

## How we work (Scrum)
The course is about the process, so the process is in the repository:

| Scrum element | Where |
|---|---|
| Handbook: roles, events, artifacts, story → Done flow | [docs/scrum/README.md](docs/scrum/README.md) |
| Product vision and personas | [docs/scrum/product-vision.md](docs/scrum/product-vision.md) |
| Product backlog (25 stories, source of truth: `backlog.json`) | [docs/scrum/product-backlog.md](docs/scrum/product-backlog.md) |
| Definition of Ready / Done | [docs/scrum/definition-of-ready.md](docs/scrum/definition-of-ready.md) · [CONTRIBUTING.md](CONTRIBUTING.md#6-definition-of-done) |
| Estimation (planning poker, reference stories) | [docs/scrum/estimation.md](docs/scrum/estimation.md) |
| Release plan, velocity, burndown, scope changes | [docs/scrum/release-plan.md](docs/scrum/release-plan.md) |
| Sprint backlogs 1–3 (goal, tasks, burndown, daily/review/retro) | [docs/scrum/sprints/](docs/scrum/sprints/) |
| QA test cases, one per acceptance criterion | [docs/qa/test-cases.md](docs/qa/test-cases.md) |

`git log --oneline` shows the work task by task: every commit is one squash-merged
`feature/US-XX-...` branch and starts with its story ID.

### Delivered increment
| Sprint | Goal | Stories |
|---|---|---|
| 1 | Register, list an item, others can find it | US-01, 02, 04, 05, 08, 11 |
| 2 | Request dates, approve/reject, no double booking (MVP) | US-12, 13, 14, 16, 15 |
| 3 | Returns, manage and find listings | US-17, 03, 06, 07, 09, 10 |
| next | Candidates from stakeholder feedback, not yet estimated | US-18 – US-25 |

## Tech stack
- [Next.js](https://nextjs.org) 16 (App Router) + TypeScript + Tailwind CSS
- [Supabase](https://supabase.com): database (Postgres), authentication, photo storage
- [Vercel](https://vercel.com): hosting and preview deployments

## Getting started

### 1. Supabase project (one person, once)
1. Create a project on Supabase (free plan).
2. Open **SQL Editor** and run every file in `supabase/migrations/` in name order:
   - `20261130000000_init.sql` – tables, constraints, RLS
   - `20261130000100_storage.sql` – `item-photos` bucket
   - `20261201000000_request_insert_rules.sql` – no requests for own/unavailable items (US-12)
   - `20261201000100_request_status_rules.sql` – who may approve/reject/cancel/return (US-14, 15, 17)
3. **Authentication → URL Configuration:** set *Site URL* to your Vercel URL and add
   `http://localhost:3000/**` and `https://*.vercel.app/**` to *Redirect URLs* (email confirmation
   links go to `/auth/callback`). For quick demos you can turn off *Confirm email*.
4. Share the project URL and publishable key with the team (not in the repository).

### 2. Local setup (everyone)
Requires Node.js 22 or later (see `.nvmrc`; with nvm, run `nvm use`).
```bash
git clone https://github.com/nsky-103/SE2026_borrow-buddy.git
cd SE2026_borrow-buddy
npm install
cp .env.example .env.local   # then fill in the Supabase values
npm run dev
```
Open http://localhost:3000.

### 3. Vercel (one person, once)
Import the repository on Vercel and add the same two environment variables from `.env.example`.
Every pull request then gets its own preview URL.

## Project structure
```
src/
  app/                 Pages and layouts (App Router)
    (auth)/            Sign up, log in, log out (US-01, 02, 04)
    items/             List, view, edit items, request form (US-05 to 07, 11, 12)
    my-items/          The lender's own listings (US-06, 07)
    requests/          Incoming and outgoing requests (US-13 to 17)
    profile/           Edit profile (US-03)
  components/          Shared UI
  lib/domain/          Business rules as pure functions + unit tests
  lib/data/            Database queries (server only)
  lib/auth.ts          getUser() / requireUser()
  lib/supabase/
    client.ts          Supabase client for Client Components
    server.ts          Supabase client for Server Components / Server Functions
    proxy.ts           Session refresh, used by src/proxy.ts
  proxy.ts             Runs on every request (Next.js 16 name for middleware)
  types/database.ts    Types for the database tables
supabase/migrations/   SQL for tables, security rules and storage
supabase/tests/        SQL tests (run by scripts/test-db.sh on plain PostgreSQL)
docs/scrum/, docs/qa/  Scrum artifacts and test cases
scripts/               Backlog tooling and the database test runner
```

## Database overview
| Table | Purpose | Stories |
|---|---|---|
| `profiles` | Public profile for each user, created automatically on sign-up | US-01, US-03 |
| `categories` | Fixed list of item categories | US-05, US-10 |
| `items` | Items listed by lenders | US-05 to US-11 |
| `borrow_requests` | Requests with dates and status (`pending`, `approved`, `rejected`, `cancelled`, `returned`) | US-12 to US-17 |

- The database rejects requests whose end date is not after the start date (US-12).
- The database rejects two **approved** requests for the same item with overlapping dates (US-16).
- Triggers reject requests for your own or an unavailable item (US-12) and enforce the status workflow:
  `pending → approved/rejected` (lender), `pending → cancelled` (borrower), `approved → returned` (lender).
  The same rules live in `src/lib/domain/requests.ts` for the UI.
- Row Level Security: anyone can browse items; only owners can edit or delete their items; requests are visible to the borrower and the lender.
- Item photos go to the `item-photos` storage bucket under `<user id>/<file name>`.

## Scripts
| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Production build (run before opening a PR) |
| `npm run lint` | Lint the code |
| `npm run typecheck` | Generate route types and type-check |
| `npm test` | Unit tests for the business rules (`src/lib/domain/*.test.ts`) |
| `npm run test:db` | Apply the migrations to a scratch PostgreSQL and run `supabase/tests/*.test.sql` (needs `DATABASE_URL`) |
| `npm run backlog:md` | Regenerate the product backlog from `docs/scrum/backlog.json` |
| `node scripts/backlog.mjs testcases` | Regenerate the QA test cases from the acceptance criteria |
| `node scripts/backlog.mjs sprint N` | Create the plan file for sprint N |
| `node scripts/backlog.mjs issues --repo owner/name` | Create all stories and tasks as GitHub issues (once) |

CI (`.github/workflows/ci.yml`) runs lint, type check, unit tests, build and the database tests on every PR.
