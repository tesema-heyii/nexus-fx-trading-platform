# Implementation roadmap

## Phase 1 — foundation (current)

Architecture, requirements, API/database/security/test/deployment plans, repository structure, strict TS, lint/format configuration, environment template and basic error conventions. Acceptance: dependencies install, typecheck/lint pass, docs consistent.

## Phase 2 — secure data and identity

Supabase migrations, RLS, Auth SSR, profile/settings, typed repositories, audit foundations and integration tests.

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
