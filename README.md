# Borrow Buddy

A neighbourhood item-lending platform: lenders list items, borrowers request them for a date range, lenders approve and mark them as returned.

Software Engineering Project 2026 (Agile Scrum).
Backlog and sprints: [GitHub Project](https://github.com/users/nsky-103/projects/1)
Development rules: [CONTRIBUTING.md](CONTRIBUTING.md)

## Tech stack
- [Next.js](https://nextjs.org) 16 (App Router) + TypeScript + Tailwind CSS
- [Supabase](https://supabase.com): database (Postgres), authentication, photo storage
- [Vercel](https://vercel.com): hosting and preview deployments

## Getting started

### 1. Supabase project (one person, once)
1. Create a project on Supabase (free plan).
2. Open **SQL Editor** and run these files in order:
   - `supabase/migrations/20261130000000_init.sql`
   - `supabase/migrations/20261130000100_storage.sql`
3. Share the project URL and publishable key with the team (not in the repository).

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
  lib/supabase/
    client.ts          Supabase client for Client Components
    server.ts          Supabase client for Server Components / Server Functions
    proxy.ts           Session refresh, used by src/proxy.ts
  proxy.ts             Runs on every request (Next.js 16 name for middleware)
  types/database.ts    Types for the database tables
supabase/migrations/   SQL for tables, security rules and storage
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
- Row Level Security: anyone can browse items; only owners can edit or delete their items; requests are visible to the borrower and the lender.
- Item photos go to the `item-photos` storage bucket under `<user id>/<file name>`.

## Scripts
| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Production build (run before opening a PR) |
| `npm run lint` | Lint the code |
