# Technology decisions

| Decision      | Choice                                                          | Reason / boundary                                                                                      |
| ------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Web           | Next.js App Router + React + TypeScript                         | Server/client boundary and integrated route handlers; current docs require Node >=20.9                 |
| Styling       | Tailwind CSS 4                                                  | Utility styling with CSS-first PostCSS integration                                                     |
| Validation    | Zod                                                             | Typed validation at trust boundaries; core interfaces remain provider-agnostic                         |
| Database/Auth | Supabase PostgreSQL + Auth, `@supabase/ssr` when added          | PostgreSQL/RLS and cookie-based App Router sessions                                                    |
| Charts        | TradingView Lightweight Charts, client-only                     | Candlestick rendering; verify version/license/API at integration time                                  |
| Market data   | Interchangeable adapter; evaluate Twelve Data and Alpha Vantage | Provider choice awaits current forex/history/limits/licensing review; no provider is assumed unlimited |
| AI            | Optional local Ollama plus deterministic fallback               | Core analysis works without paid AI or a running model                                                 |
| Quant         | TypeScript domain engine; Python only if measured need warrants | Fewer runtime boundaries initially; Python can be isolated for compute later                           |
| Tests         | Vitest, Playwright, API integration                             | Unit, browser and persistence coverage                                                                 |
| Deployment    | Portable Next.js; evaluate Cloudflare OpenNext and Node hosts   | Compatibility and current limits must be verified before commitment                                    |

Versions are pinned for framework packages and recorded in the npm lockfile when installation is available. Framework version selected from current official Next.js documentation (v16.1 line at foundation time); validate the current release/Node compatibility before upgrades. No provider SDK or paid service is a core dependency.
