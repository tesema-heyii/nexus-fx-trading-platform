# Deployment plan

Keep app hosting portable. Compare Cloudflare Workers with OpenNext against a Node-compatible host using actual App Router, SSR cookie, cron/worker, streaming, bundle and regional requirements. Never assume any free tier is unlimited or commercially sufficient. Record current plan limits, supported runtime, regions, data residency, observability and egress cost during deployment selection.

Supabase hosts PostgreSQL/Auth with separate development, staging and production projects. Apply reviewed migrations in CI/deployment, enforce backups/PITR requirements, and test restore. Secrets are configured in the host's secret store; `.env` files are local only. Ollama is a separate private service or local development dependency and is optional. Market providers are configured through adapters and monitored against licensed use and rate limits.

Release gates: CI green, migration/RLS review, threat review, provider license/rate-limit review, model and quantitative validation, monitoring/alerts, backup restore, incident contacts, and explicit paper-trading disclaimer. Roll back app and migrations using tested forward-compatible procedures; never rely on destructive rollback in production.

Phase 1 does not select a final production vendor or claim a deployed system.
