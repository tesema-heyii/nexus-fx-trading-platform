# System architecture

## Boundaries

Next.js App Router serves the web client and authenticated route handlers/server actions. Feature modules call application services; services depend on domain interfaces, not provider SDKs. Supabase PostgreSQL/Auth provide persistence and identity. Market sources, Ollama, and notification delivery are adapters. Deterministic TypeScript/Python quantitative modules can run and be tested without external services.

```mermaid
flowchart LR
  Browser --> Next[Next.js App Router]
  Next --> Auth[Supabase Auth via SSR cookies]
  Next --> App[Application services]
  App --> Domain[Domain and validation]
  App --> DB[Supabase PostgreSQL + RLS]
  App --> Market[Market data adapter]
  Market --> TD[Twelve Data]
  Market --> AV[Alpha Vantage]
  App --> Quant[Deterministic quant engine]
  App --> AI[Ollama adapter + rule fallback]
  Jobs[Scheduled jobs / queue] --> App
  App --> Notify[Notification adapters]
```

## Frontend

App routes provide public, authenticated and admin layouts. `features/*` owns UI and use cases; shared primitives live in `components/ui`; no business calculations in presentational components. Lightweight Charts is loaded client-side only. Server Components are the default; Client Components are limited to interaction and charts.

## Backend and persistence

Route handlers are thin: authenticate, validate input, call a service, map typed errors to HTTP responses. Services enforce user/role scope and transact through repositories. Database migrations are the source of truth. Browser clients use public anon credentials with RLS; privileged keys remain server-only and are avoided where user-scoped access suffices.

## Authentication and authorization

Supabase Auth with `@supabase/ssr`, cookie-backed server session refresh, server-side session verification and role checks. Public roles are not trusted from client claims. RLS is defense in depth, with policies using `auth.uid()` and protected role membership. Service role access is restricted to narrowly scoped server jobs.

## Market data and jobs

A normalized `MarketDataProvider` adapter supports provider replacement. Ingestion validates schema, pair, timestamp ordering, candle consistency and freshness before persistence. Job workloads (refresh, expiry, notifications, backtests) are idempotent and bounded; start with scheduled HTTP invocation plus durable job state, and move to a queue/worker when volume requires it. No request path assumes a provider is unlimited.

## AI

Ollama is optional and accessed server-side. Inputs are curated market facts and user prompts, with no authority to create executable orders. A deterministic explanation template is available when local inference is unavailable. Model output is marked as generated and validated; quantitative signal facts always come from the rule engine.

## Deployment

Keep Next.js deployment portable (Cloudflare Workers/OpenNext or conventional Node host). Supabase is a managed database/auth boundary. Validate current platform compatibility, region, data residency, limits and pricing before choosing production hosting. Worker/background execution is separated from latency-sensitive web requests.
