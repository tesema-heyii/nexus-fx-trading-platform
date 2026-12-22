# Technology decisions

| Decision      | Choice                                                          | Reason / boundary                                                                                      |
| ------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Web           | Next.js App Router + React + TypeScript                         | Server/client boundary and integrated route handlers; current docs require Node >=20.9                 |
| Styling       | Tailwind CSS 4                                                  | Utility styling with CSS-first PostCSS integration                                                     |
| Validation    | Zod                                                             | Typed validation at trust boundaries; core interfaces remain provider-agnostic                         |
| Database/Auth | Supabase PostgreSQL + Auth, `@supabase/ssr`                     | PostgreSQL/RLS and cookie-based App Router sessions                                                    |
| Charts        | TradingView Lightweight Charts, client-only                     | Candlestick rendering; no provider price data is bundled                                               |
| Market data   | Interchangeable adapter; evaluate Twelve Data and Alpha Vantage | Provider choice awaits current forex/history/limits/licensing review; no provider is assumed unlimited |
| AI            | Optional local Ollama plus deterministic fallback               | Core analysis works without paid AI or a running model                                                 |
| Quant         | TypeScript domain engine; Python only if measured need warrants | Fewer runtime boundaries initially; Python can be isolated for compute later                           |
| Tests         | Vitest, Playwright, API integration                             | Unit, browser and persistence coverage                                                                 |
| Deployment    | Portable Next.js; evaluate Cloudflare OpenNext and Node hosts   | Compatibility and current limits must be verified before commitment                                    |

Resolved dependency versions are recorded in `package-lock.json`. The installed application uses Next.js and `eslint-config-next` 16.5.3, React 19.2.3, TypeScript 5.9, Tailwind 4, Zod 4.6.7, and Supabase JS/SSR packages. These are free/open-source packages; Supabase hosted usage and local Docker remain subject to their service terms and capacity. No provider SDK or paid AI service is a core dependency. Recheck upstream security advisories before deployment and upgrades.
