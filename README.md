# Next.js CRUD starter (Todos)

A small but complete CRUD example on **Next.js 16** (App Router, Cache Components),
**Drizzle ORM**, **SQLite (libSQL)**, **Zod** and **Tailwind CSS 4**. No auth.

## Getting started

```bash
npm install
cp .env.example .env      # DATABASE_URL=file:local.db
npm run db:setup          # apply migrations + seed
npm run dev               # http://localhost:3000 → /todos
```

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` / `build` / `start` | Next.js |
| `npm run lint` | ESLint |
| `npm run typecheck` | Generate route types, then `tsc --noEmit` |
| `npm run db:generate` | Create a SQL migration from `lib/db/schema.ts` changes |
| `npm run db:migrate` | Apply migrations in `drizzle/` |
| `npm run db:push` | Push the schema directly (quick prototyping, no migration file) |
| `npm run db:seed` | Reset the todos table with sample data |
| `npm run db:setup` | `db:migrate` + `db:seed` |
| `npm run db:studio` | Open Drizzle Studio |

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
drizzle/                     # generated SQL migrations (commit these)
```

## How data flows

- **Reads**: Server Components call `lib/todos/queries.ts`. Each query uses
  `'use cache'`, `cacheTag("todos")` and `cacheLife("minutes")`.
- **Writes**: Client forms call Server Actions in `lib/todos/actions.ts` via
  `useActionState` (create/edit, with field errors) or `useOptimistic` +
  transitions (toggle/delete/clear). Every action validates its input with Zod
  and calls `updateTag("todos")`, so the UI shows the change immediately.
- **Search / filter** live in the URL (`/todos?filter=active&q=foo`) and are
  parsed with Zod, so bad input falls back to defaults.

> Changes made outside the app (Drizzle Studio, `db:seed`) are not seen by the
> cache until it expires (a few minutes) or the dev server restarts.

## Adding another resource

1. Add a table to `lib/db/schema.ts`, then `npm run db:generate && npm run db:migrate`.
2. Copy `lib/todos/` → `lib/<resource>/` and adjust schema, queries, actions, cache tag.
3. Copy `components/todos/` and `app/(main)/todos/` and rename.

## Moving to Postgres / Supabase later

Switch `dialect` in `drizzle.config.ts` to `postgresql`, rewrite `lib/db/schema.ts`
with `pgTable` types, swap the driver in `lib/db/client.ts`, and regenerate the
migrations. Queries and actions stay mostly the same.

## Adding auth later

Server Actions are public POST endpoints. When you add auth, check the session
**inside every action** in `lib/todos/actions.ts`, and scope queries by user id.
