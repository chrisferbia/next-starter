# Next.js CRUD starter (Todos)

A small but complete CRUD example on **Next.js 16** (App Router, Cache Components),
**Drizzle ORM**, **Postgres (Supabase-ready)**, **Zod** and **Tailwind CSS 4**. No auth.

## Getting started

Local Postgres runs in Docker, so install and open
[Docker Desktop](https://www.docker.com/products/docker-desktop/) first.

```bash
npm install
cp .env.example .env
npm run db:start          # Postgres 17 on port 5433, in the background
npm run db:setup          # first time only: apply migrations + seed
npm run dev               # http://localhost:3000 → /todos
```

The database starts again whenever Docker Desktop does, unless you stopped it
with `npm run db:stop`. Data is kept in a Docker volume.

To delete all local data and start over:

```bash
docker compose down -v
npm run db:start
npm run db:setup
```

## Scripts

| Script                            | What it does                                                        |
| --------------------------------- | ------------------------------------------------------------------- |
| `npm run dev` / `build` / `start` | Next.js                                                             |
| `npm run lint`                    | ESLint                                                              |
| `npm run format`                  | Format all files with Prettier                                      |
| `npm run typecheck`               | Generate route types, then `tsc --noEmit`                           |
| `npm test`                        | Unit tests (Vitest); `npm run test:watch` re-runs on save           |
| `npm run test:e2e`                | Browser tests (Playwright) against a production build               |
| `npm run check`                   | Formatting, typecheck, lint and all tests; run it before you commit |
| `npm run db:start`                | Start local Postgres in Docker (port 5433)                          |
| `npm run db:stop`                 | Stop local Postgres, keeping its data                               |
| `npm run db:generate`             | Create a SQL migration from `lib/db/schema.ts` changes              |
| `npm run db:migrate`              | Apply migrations in `drizzle/`                                      |
| `npm run db:push`                 | Push the schema directly (quick prototyping, no migration file)     |
| `npm run db:seed`                 | Reset the todos table with sample data (local database only)        |
| `npm run db:setup`                | `db:migrate` + `db:seed`                                            |
| `npm run db:studio`               | Open Drizzle Studio                                                 |

## Project layout

```
app/
  layout.tsx                 # root layout, fonts, metadata
  not-found.tsx              # global 404
  (main)/                    # route group: shared app shell (header)
    layout.tsx
    todos/
      page.tsx               # list + create; reads searchParams inside <Suspense>
      error.tsx              # route error boundary
      [id]/edit/page.tsx     # edit form; notFound() for missing ids
components/
  ui/                        # generic primitives (Button, Input, ...)
  todos/                     # feature components (forms, list, toolbar, skeleton)
lib/
  env.ts                     # validates environment variables
  db/
    schema.ts                # Drizzle tables
    client.ts                # createDb() — usable from scripts
    index.ts                 # `db` singleton (server-only)
    seed.ts
  todos/
    validation.ts            # Zod schemas (forms, ids, search params)
    queries.ts               # cached reads ('use cache' + cacheTag)
    actions.ts               # Server Actions ('use server') + updateTag
    types.ts
e2e/                         # Playwright browser tests
tests/                       # shared test setup and test databases
drizzle/                     # generated SQL migrations (commit these)
```

## Environment variables

`lib/env.ts` lists every setting the app needs and checks them when the app
starts, builds or migrates. If one is missing or wrong, the error names it. To
add a setting, put it in `lib/env.ts` and `.env.example`, then read it with
`getEnv()` instead of `process.env`.

## Testing

Both suites need the local database (`npm run db:start`). They create and use
their own databases, `next_starter_unit_test` and `next_starter_e2e_test`, so
your development data is never touched.

```bash
npm test
npx playwright install chromium   # first time only: download the test browser
npm run test:e2e
```

- **Unit tests** sit next to the code as `lib/**/*.test.ts`. Queries and actions
  run against real Postgres; only the Next.js cache and redirect are mocked.
- **Browser tests** live in `e2e/` and cover the pages, forms and cache together.
  They start their own server on port 3100.

GitHub Actions runs the same steps as `npm run check` on every push to `main` and
on pull requests (`.github/workflows/ci.yml`). If a browser test fails there, the
run's **playwright-report** download shows what happened.

## How data flows

- **Reads**: Server Components call `lib/todos/queries.ts`. Each query uses
  `'use cache'`, `cacheTag("todos")` and `cacheLife("minutes")`.
- **Writes**: Client forms call Server Actions in `lib/todos/actions.ts` via
  `useActionState` (create/edit, with field errors) or `useOptimistic` +
  transitions (toggle/delete/clear). Every action validates its input with Zod
  and calls `updateTag("todos")`, so the UI shows the change immediately.
- **Search, filter and page** live in the URL (`/todos?q=foo&page=2`) and are
  parsed with Zod, so bad input falls back to defaults.

> Changes made outside the app (Drizzle Studio, `db:seed`) are not seen by the
> cache until it expires (a few minutes) or the dev server restarts.

## Adding another resource

1. Add a table to `lib/db/schema.ts`, then `npm run db:generate && npm run db:migrate`.
2. Add the new table to the cleanup in `tests/test-db.ts` and `tests/vitest-setup.ts`.
3. Copy `lib/todos/` → `lib/<resource>/` and adjust schema, queries, actions, cache tag.
4. Copy `components/todos/` and `app/(main)/todos/` and rename.

## Connecting to Supabase

1. Create a Supabase project and open **Connect** to find the connection strings.
2. In `.env`, set `DATABASE_URL` to the **transaction pooler** string (port 6543)
   and `DIRECT_URL` to the **session pooler** string (port 5432).
3. Run `npm run db:migrate`. Don't run `db:setup`: its seed step refuses to run
   on a remote database, because it deletes all todos first.

No code changes are needed. When deploying, set `DATABASE_URL` on the host too.

`todos` has Row Level Security enabled with no policies. That blocks Supabase's
auto-generated API, while the app still works because it connects as the table
owner. Add `.enableRLS()` to every new table.

## Adding auth later

Server Actions are public POST endpoints. When you add auth, check the session
**inside every action** in `lib/todos/actions.ts`, and scope queries by user id.
