# Implementation roadmap

## Phase 1 — foundation

Architecture, requirements, API/database/security/test/deployment plans, repository structure, strict TypeScript, lint/format configuration, environment template, and baseline error conventions.

## Phase 2 — frontend foundation

Responsive dark workspace, landing/auth screens, dashboard route family, unavailable-data states, Lightweight Charts and initial controls are present. This phase is not accepted yet: shadcn/ui is not integrated, named reusable dashboard components and browser responsive/accessibility tests are incomplete, and several watchlist/journal/assistant/strategy controls are local previews rather than persisted features. No live provider or trading engine is configured. See `docs/PHASES_1_3_AUDIT.md`.

## Phase 3 — backend, database, identity, and security

Implemented in this slice: Supabase SSR/browser/admin clients; auth register/login/logout/recovery; cookie refresh and protected dashboard/admin routes; canonical Supabase migrations for reference/market and user-owned tables; owner RLS; validated, request-scoped APIs; admin-only ingestion with audit writes; same-origin mutation checks and an in-process rate limiter.

Acceptance is still pending: Supabase credentials and email configuration, Docker access to execute migrations and integration tests, two-user RLS verification, shared production rate limiting, and a completed post-update check suite. See `docs/PHASE3_SETUP.md` and `docs/PHASES_1_3_AUDIT.md`. Do not treat this phase as production-ready until those checks pass.

## Phase 4 — market data

Provider comparison and licensing, adapter contract, normalization, freshness/gap validation, ingestion workers, and live pair views.

## Phase 5 — quantitative analysis

Deterministic indicators, versioned strategies, signal explanations, risk calculations, and comprehensive model tests.

## Phase 6 — intelligence experience

Live pair charts, signals, assistant fallback, economic calendar, sessions, volatility, and notification delivery.

## Phase 7 — paper trading and evaluation

Backtests with realistic fills/costs and validation splits, strategy management, journal, watchlists, and performance analytics.

## Phase 8 — hardening and release readiness

Shared rate limits, observability, dependency/secret review, API and browser security tests, deployment, restore drill, and production-readiness report.

Each phase reports scope, changed files, test results, limits, remaining work, and acceptance status. Do not claim incomplete capabilities are complete.
