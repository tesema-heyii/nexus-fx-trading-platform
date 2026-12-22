-- Run with `npx supabase test db` after `npx supabase db reset`.
-- Catalog-level regression checks; authenticated two-user HTTP tests are in the runbook.
begin;
do $$
declare
  table_name text;
  protected_tables text[] := array[
    'profiles','roles','profile_roles','risk_settings','audit_logs','currency_pairs',
    'market_candles','market_snapshots','strategies','indicators','signals','signal_updates',
    'backtests','backtest_trades','trading_journal','watchlists','watchlist_items',
    'notifications','economic_events'
  ];
  owner_tables text[] := array[
    'profiles','profile_roles','risk_settings','backtests','backtest_trades',
    'trading_journal','watchlists','watchlist_items','notifications'
  ];
begin
  foreach table_name in array protected_tables loop
    if not exists (
      select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relname = table_name and c.relrowsecurity
    ) then raise exception 'RLS is not enabled on public.%', table_name; end if;
  end loop;

  foreach table_name in array owner_tables loop
    if not exists (
      select 1 from pg_policies p where p.schemaname = 'public' and p.tablename = table_name
      and (coalesce(p.qual, '') || ' ' || coalesce(p.with_check, '')) like '%auth.uid()%'
    ) then raise exception 'Owner policy missing auth.uid() on public.%', table_name; end if;
  end loop;

  if exists (
    select 1 from information_schema.role_table_grants
    where grantee in ('anon','authenticated') and privilege_type in ('INSERT','UPDATE','DELETE')
      and table_schema = 'public' and information_schema.role_table_grants.table_name in ('roles','profile_roles','audit_logs',
        'currency_pairs','market_candles','market_snapshots','strategies','indicators',
        'signals','signal_updates','economic_events','backtest_trades','notifications')
  ) then raise exception 'A client role has a forbidden privileged write grant'; end if;
end $$;
rollback;
