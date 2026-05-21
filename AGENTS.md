<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Stack

- **Next.js 16.2.6** / React 19.2.4 — App Router
- **Better Auth** (`lib/auth.ts`) with Drizzle adapter, plugins: `magicLink`, `twoFactor`, `organization`, `admin`
- **Drizzle ORM** + Neon PostgreSQL — schema at `db/schema.ts`, client at `db/index.ts`
- **Tailwind CSS v4** + shadcn/ui (Radix, Remixicon) — config in `components.json`
- **ESLint** — `npm run lint`

## Developer Commands

```
npm run dev       # start dev server (localhost:3000)
npm run build     # production build
npm run start     # start production server
npm run lint      # eslint
npx drizzle-kit   # DB migrations (schema: db/schema.ts, out: ./drizzle)
```

No test framework is configured. No CI, no pre-commit hooks.

## Architecture

### Routing (`proxy.ts`)
This project uses `proxy.ts` (not `middleware.ts`) for edge routing:
- Subdomain rewrites: `*.dispatch.com` or `*.localhost:3000` → `/(portal)/[agencySlug]`
- Auth guards: `/dashboard/*` requires session; authenticated users are redirected from `/login`/`/register` to `/dashboard`
- Role guard: `client` role blocked from `/dashboard/staff-only` → redirected to `/dashboard/client-portal`

### App Routes
- `app/(portal)/[agencySlug]/` — client-facing portal (subdomain-routed)
- `app/dashboard/` — internal staff dashboard (billing, milestones, settings, vault)
- `app/super-admin/` — root admin page
- `app/login/`, `app/register/`, `app/two-factor/` — auth flows
- `app/api/auth/` — Better Auth endpoints
- `app/api/invoices/`, `app/api/milestones/`, `app/api/vault/` — domain API routes

### Auth & Roles (`lib/auth.ts`, `lib/permissions.ts`)
Three organization roles: **admin** (full perms), **member** (limited), **client** (portal-only, no org management).
Users with `user.role === 'admin'` get super-admin dashboard access via the `adminPlugin()`.

### Database (`db/schema.ts`)
Tables: `user`, `session`, `account`, `verification`, `organization`, `member`, `invitation` (Better Auth core), plus app tables: `tenant_settings`, `vault_secrets`, `milestones`, `invoices`, `audit_logs`.
All app tables are org-scoped via `organization_id` FK with cascade delete.

## Environment (`.env.local`)

Required vars:
- `DATABASE_URL` — Neon PostgreSQL connection string
- `BETTER_AUTH_SECRET` — min 32 chars, random
- `BETTER_AUTH_URL` / `NEXT_PUBLIC_APP_URL` — base URL
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` — Gmail SMTP for magic links and invitations

`.env*` is gitignored. Do not commit secrets.

## Conventions

- Path alias: `@/*` → `./*` (tsconfig)
- UI components: `@/components/ui` (shadcn)
- Shared hooks: `@/hooks`
- All amounts stored as integer cents (e.g., `invoices.amount`)
- `proxy.ts` matcher excludes static assets, `_next`, and dotfiles — do not add auth logic to route handlers that bypasses it
