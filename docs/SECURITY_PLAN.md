# Security plan

- Use Supabase Auth SSR cookie sessions; verify sessions and roles on the server for every protected operation.
- Enable RLS on every user-owned table; least-privilege policies and tests for cross-user access.
- Keep service-role, provider, cron and AI configuration server-only. Only explicitly public settings use `NEXT_PUBLIC_`.
- Parse external data and all request inputs with schemas; bound payloads, ranges, pagination and model prompts.
- Rate-limit login-adjacent, analysis, assistant, provider and expensive backtest routes. Use durable quotas for background work.
- Protect mutations against CSRF as appropriate to cookie-authenticated routes; enforce same-site cookies and origin checks.
- Use parameterized database operations, secure headers, strict output encoding and dependency review.
- Redact secrets and personal data from logs. Audit role changes, admin actions and security-sensitive mutations.
- Establish key rotation, backup/restore, incident response, retention and deletion processes before production.
- Threat model SSRF in Ollama/provider URLs; allowlist configured hosts and block user-controlled internal destinations.
- Add dependency audit and secret scanning to CI. Do not log raw provider/model error payloads.

Security controls require operational verification and are not claimed complete by the Phase 1 scaffold.
