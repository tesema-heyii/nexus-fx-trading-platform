# Phase 3 setup and verification

## Supabase configuration required

Copy `.env.example` to `.env.local` and set:

- `NEXT_PUBLIC_APP_URL`: the exact origin of the Next.js app, with no trailing path.
- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`: values from the Supabase project API settings. These are public client configuration values; RLS remains mandatory.
- `SUPABASE_SERVICE_ROLE_KEY`: server-only key for authorized market ingestion and audit writes. Keep it out of browser variables, source control, logs, and support tickets.

Configure the Supabase Auth site URL and redirect allowlist to include `{NEXT_PUBLIC_APP_URL}/auth/callback`. Configure email delivery and templates for signup confirmation and password recovery. For production, use HTTPS and a managed secret store.

## Local database

The CLI config is in `supabase/config.toml`; ordered migrations are canonical in `supabase/migrations`.

```sh
npx supabase start
npx supabase status -o env
npx supabase db reset
npx supabase test db
npm run dev
```

Local auth confirmation is disabled in `supabase/config.toml`; production confirmation and SMTP settings must be configured in Supabase Auth. Create two disposable local users, run Next.js, then provide their credentials for the API and two-user RLS smoke checks:

```sh
SUPABASE_TEST_USER_A_EMAIL=first@example.test \
SUPABASE_TEST_USER_A_PASSWORD='...' \
SUPABASE_TEST_USER_B_EMAIL=second@example.test \
SUPABASE_TEST_USER_B_PASSWORD='...' \
npm run verify:backend
```

The script refuses remote database writes unless `BACKEND_TEST_ALLOW_REMOTE=yes` is explicitly set. This workspace currently cannot access `/var/run/docker.sock`, so local Supabase startup, migration execution, Auth integration, and database RLS tests could not be run here.

The runtime dependency graph was updated to Next.js 16.5.3 and Zod 4.6.7, with `eslint-config-next` aligned to Next.js 16.5.3. `npm audit` and `npm audit --omit=dev` both reported zero known vulnerabilities after this update. Re-run these checks before deployment because advisories change over time.

## Initial administrator

Signup only assigns the standard user role. Promote a reviewed account through the Supabase SQL editor as a trusted operator; never expose this as a user API:

```sql
insert into public.profile_roles (profile_id, role_id)
select '<verified-auth-user-uuid>'::uuid, id
from public.roles where name = 'admin'
on conflict (profile_id, role_id) do nothing;
```

Run this only after verifying the target account. Keep role changes in the database audit trail when promoting administrators operationally.

## Implemented HTTP API

All API JSON responses use `{ data, requestId }` or `{ error: { code, message, requestId } }` and send `X-Request-Id`. Mutations require a same-origin `Origin`. Protected routes use server-verified Supabase users; admin ingestion checks the database role before loading a server-only service-role client.

- `POST /api/v1/auth/register`, `/login`, `/logout`, `/password/recovery`, `/password/update`
- `GET /api/v1/markets`, `GET /api/v1/markets/EUR-USD/candles`
- `GET /api/v1/signals`
- `GET|POST /api/v1/watchlists`, `PATCH|DELETE /api/v1/watchlists/{id}`
- `GET|POST /api/v1/journal`, `PATCH|DELETE /api/v1/journal/{id}`
- `GET|PUT /api/v1/risk-settings`, `GET|PATCH /api/v1/settings`
- `GET|PATCH /api/v1/notifications`
- `GET|POST /api/v1/backtests`, `GET /api/v1/backtests/{id}`
- `GET /api/v1/admin/health`, `POST /api/v1/admin/market/candles`

The in-process limiter is a development safeguard. Multi-instance production needs a shared atomic limiter and a trusted ingress that normalizes client IP headers. Backtest rows are queued but no worker is configured. Market candles are available only after an authorized ingestion/provider integration; no data is fabricated.
