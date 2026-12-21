# Implementation roadmap

## Phase 1 — foundation (reviewed; acceptance still open)

Architecture, requirements, API/database/security/test/deployment plans, repository structure, strict TS, lint/format configuration, environment template and basic error conventions. Acceptance: dependencies install, typecheck/lint pass, docs consistent.

## Phase 2 — secure data and identity (in progress)

Implemented in the initial Phase 2 slice: a versioned identity/settings/audit migration with owner-scoped RLS, safe signup provisioning, and initial database row types. Remaining acceptance work: install and lock Supabase SSR/client packages, configure request-scoped Auth SSR clients and session refresh, build profile/settings repositories and protected server access, run migrations and RLS tests against local Supabase, and verify clean install/typecheck/lint/build. No credentials or local Supabase runtime are configured in this workspace.

## Phase 3 — market data

Provider comparison with current limits/licensing, adapter contract, normalization, freshness/gap validation, ingestion and market/pair views.

## Phase 4 — quantitative analysis

Indicators, three versioned strategies, confidence explanation, risk calculator and comprehensive deterministic tests.

## Phase 5 — intelligence experience

Responsive dashboard, pair explorer/charts, signals, assistant with Ollama and fallback, calendar/sessions/volatility and notifications.

## Phase 6 — paper trading and evaluation

Backtests with realistic fills/costs and validation splits, strategy management, journal, watchlists and performance analytics.

## Phase 7 — hardening and release readiness

Admin tools, rate limits, observability, threat/dependency review, E2E/API tests, deployment, restore drill and production-readiness report.

Each phase reports scope, changed files, tests/results, limits, remaining work and acceptance status. Do not mark incomplete capabilities as done. Phase 2 begins only when requested.
