# Product requirements

## Purpose and scope

Nexus FX is an analysis and paper-trading intelligence product. It summarizes market data, explains rule-based opportunities, quantifies risk, supports replay/backtesting and journaling, and provides a market assistant. It does not execute real-money trades and does not promise returns or signal accuracy.

## Users and primary journeys

- Traders inspect market state, pairs and timeframes, then review an explanation and risk levels.
- Traders calculate position size from account risk and a stop distance.
- Traders backtest versioned strategies, inspect assumptions and out-of-sample results, and record paper trades in a journal.
- Administrators inspect operational health and security/audit events.

## Product requirements

1. Clearly label provider, market-data timestamp, freshness, gaps, and unavailable status.
2. Expose BUY, SELL, WAIT and DATA UNAVAILABLE outcomes with rule-level explanations, version, invalidation, expiry and confidence methodology. Confidence is not probability of profit.
3. Keep the quantitative engine deterministic and independent of AI and paid services.
4. Provide pair/timeframe exploration, indicators, risk tools, sessions, volatility and calendar views.
5. Support paper trading, watchlists, journal, notifications and performance analytics.
6. Protect user-owned data with server authorization and PostgreSQL RLS; audit privileged operations.
7. Provide useful loading, empty, stale-data and provider-error states and accessible responsive layouts.

## Non-functional requirements

Security by default, UTC storage, traceable data lineage, explicit limitations, strict validation, observability, and graceful provider failure. Production launch requires an operational review, provider licensing review and independent financial-model validation.

## Release boundaries

Phase 1 establishes architecture and project foundation only. Later phases add modules sequentially. No real-money execution is in scope for initial release.
