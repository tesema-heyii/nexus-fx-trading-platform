# Database design

PostgreSQL migrations define UUID primary keys, `timestamptz` UTC timestamps, foreign keys, check constraints and indexes. Use `numeric` for price, account and monetary quantities; never float for persisted financial values. Append-only market and audit records are retained under explicit retention policy.

| Table                        | Purpose / key relations                                                                             |
| ---------------------------- | --------------------------------------------------------------------------------------------------- |
| profiles                     | `id` references `auth.users`; preferences and profile metadata                                      |
| roles                        | controlled role catalog                                                                             |
| profile_roles                | profile/role mapping, unique pair                                                                   |
| currency_pairs               | canonical base/quote, precision, enabled state                                                      |
| market_candles               | pair, timeframe, OHLC, volume, provider, UTC interval; unique pair/timeframe/open time/provider     |
| market_snapshots             | latest provider quote and source timestamp                                                          |
| indicators                   | computed value keyed by pair/timeframe/candle/version/name                                          |
| strategies                   | strategy key, semantic version, config and enabled state                                            |
| signals                      | strategy, pair/timeframe, direction, levels, confidence method, data/create/expiry times and status |
| signal_updates               | append-only signal status/explanation changes                                                       |
| backtests                    | owner, strategy version, config, data range, costs, split and summary metrics                       |
| backtest_trades              | backtest, entry/exit, size, costs, outcome, timestamps                                              |
| trading_journal              | owner, paper trade notes and outcome                                                                |
| watchlists / watchlist_items | owner-scoped lists and pairs                                                                        |
| notifications                | owner, event, delivery state and dedupe key                                                         |
| risk_settings                | owner-scoped account/risk preferences                                                               |
| economic_events              | provider, currency, event time, impact and source metadata                                          |
| audit_logs                   | actor, action, object, request metadata; restricted read                                            |

Indexes cover candle lookup `(pair_id,timeframe,open_time DESC)`, signal feed `(status,created_at DESC)`, owner-scoped records `(user_id,created_at DESC)`, and event time. Add partial indexes only after query plans justify them.

RLS is enabled on all user data. Policies scope rows by authenticated owner; child rows inherit ownership via secure policy checks or a safe helper. Public reference data is read-only. Admin access uses server-verified role checks and separate RLS policies. Never expose service role credentials. Migration and seed scripts must contain no production secrets. Delete behavior is explicit; audit and market history are not cascaded casually.

The first Phase 2 migration creates profiles, roles/profile_roles, risk_settings and audit_logs with constraints, signup provisioning and RLS before application access. Role assignment and audit writes are unavailable to client roles. RLS policy tests must cover anonymous, owner, other user and admin contexts; these tests and a local Supabase run are still pending.
