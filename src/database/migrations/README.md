# Database migrations

Versioned Supabase/PostgreSQL SQL migrations live here. The first migration creates profiles, the controlled role catalog and mappings, risk settings, audit log foundations, signup provisioning, and owner/admin RLS policies. Apply it to a disposable local Supabase project before adding application repositories. Role assignment and audit writes remain server-controlled.
