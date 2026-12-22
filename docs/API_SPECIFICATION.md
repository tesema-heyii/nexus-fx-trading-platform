# API specification

All JSON endpoints use versioned `/api/v1` routes, validated input/output schemas, UTC ISO-8601 timestamps, request IDs and consistent errors: `{ error: { code, message, requestId } }`. Authentication is required by default; public routes are explicitly allowlisted. Apply per-user and per-IP rate limits where appropriate.

| Method / route                       | Purpose                                            | Access                                |
| ------------------------------------ | -------------------------------------------------- | ------------------------------------- |
| GET `/api/v1/markets`                | supported pairs, latest snapshot and freshness     | public or authenticated, rate limited |
| GET `/api/v1/markets/{pair}/candles` | bounded timeframe/range candles                    | authenticated                         |
| GET `/api/v1/signals`                | filtered signal feed                               | authenticated                         |
| POST `/api/v1/analysis`              | validate request and return deterministic analysis | authenticated, rate limited           |
| POST `/api/v1/risk/position-size`    | calculate risk-based size                          | authenticated                         |
| POST `/api/v1/backtests`             | enqueue bounded backtest                           | authenticated, quota limited          |
| GET `/api/v1/backtests/{id}`         | status/results owned by caller                     | authenticated                         |
| POST `/api/v1/journal`               | create/update paper journal record                 | authenticated                         |
| POST `/api/v1/assistant/messages`    | assistant response with deterministic fallback     | authenticated, rate limited           |
| GET/POST `/api/v1/watchlists`        | list/manage own watchlists                         | authenticated                         |
| GET `/api/v1/admin/health`           | operational health summary                         | admin                                 |

Inputs are Zod validated at boundaries. Price, pair, timeframe, date range, pagination and text sizes are bounded. Do not return provider secrets, raw privileged errors, another user's records or unvalidated model output. Provider failures map to `503` with a safe code; malformed requests `400`, unauthenticated `401`, unauthorized `403`, missing resources `404`, and rate-limited `429`. Mutations that may be retried use idempotency keys.

This document includes the wider product contract. The implemented Phase 3 route subset, request ownership rules, and unavailable integrations are tracked in `docs/PHASE3_SETUP.md`. Unimplemented routes in the table remain planned and must not be treated as available.
