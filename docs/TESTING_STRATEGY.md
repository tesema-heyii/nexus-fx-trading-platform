# Testing strategy

- Unit: Vitest for validation, indicators, strategy rules, confidence, risk sizing, provider normalization, date/time and metric calculations.
- Integration: API route/service tests against isolated Supabase/Postgres migrations; verify auth, RLS, constraints, idempotency and provider failure mapping.
- Contract: fixtures for provider response schemas and Ollama output; reject invalid and stale data.
- End-to-end: Playwright for auth flows, dashboard empty/error states, signal inspection, risk calculator, journal and responsive layouts.
- Quant validation: hand-calculated fixtures, candle boundary tests, look-ahead assertions, spread/slippage cases, stop/target collisions, out-of-sample and walk-forward checks.
- CI: install from lockfile, format check, ESLint, `tsc --noEmit`, unit/integration suites, production build, dependency and secret scans.

Tests use deterministic fixtures explicitly labeled as fixtures. Never describe them as live prices or performance. This phase runs typecheck/lint/build after dependency installation; later phases add requested domain-specific suites.
