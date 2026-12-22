# Database migrations

The canonical Supabase CLI migrations live in [`supabase/migrations`](../../../supabase/migrations). Run them with `npx supabase start` and `npx supabase db reset`. Phase 2 creates identities, roles, risk settings, audit logs, signup provisioning, and RLS. Phase 3 adds market data and user-owned trading intelligence tables with row-level policies. Never apply an unreviewed migration to production.
