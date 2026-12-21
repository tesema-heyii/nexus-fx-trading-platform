# Trading engine design

## Deterministic pipeline

Validated chronological candles → freshness/completeness checks → indicator calculation → strategy evaluation → multi-timeframe filters → risk-level construction → signal validation and persistence. Strategies are pure functions over typed immutable inputs and return BUY/SELL/WAIT/DATA_UNAVAILABLE with reason codes. AI may explain these facts but cannot change direction or levels.

## Initial strategies

- Trend: EMA 20/50/200, RSI, ATR and higher-timeframe confirmation.
- Momentum: MACD, RSI, momentum confirmation and volatility filter.
- Range: Bollinger Bands, RSI, support/resistance and explicit range detection.

Each strategy has stable ID/version and documented parameter defaults. Missing warm-up candles, stale timestamps, invalid OHLC, excessive gaps or incompatible timeframes result in DATA_UNAVAILABLE. No stale or partial input silently produces a trade signal.

## Confidence and risk

Confidence is a bounded score derived from explicit agreement/quality criteria, not a profit probability. Record the method/version and inputs. Risk levels account for ATR/structure and specify entry zone, stop, targets, risk/reward, expiry and invalidation. Position sizing uses account equity, risk fraction, pip value and stop distance with instrument conversion supplied by validated metadata; round down to allowed increment.

## Backtesting integrity

Signals become eligible only after candle close; execution occurs at the next available tradable price. Stops and targets follow conservative intrabar ordering when both are touched. Include configurable spread, commission and slippage, gaps, position sizing, and explicit fill assumptions. Separate train/validation/test periods, provide walk-forward folds, freeze strategy version/config, and disclose data/provider coverage. Report only calculated metrics: win rate, profit factor, expectancy, max drawdown, return, average win/loss, trade count, risk/reward, pair and timeframe breakdown. Do not claim performance from absent data or tune on the test set.

No real-money execution is part of the initial product.
