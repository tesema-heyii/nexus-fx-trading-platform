-- Phase 3: normalized market, intelligence, paper trading and user data.
-- Apply after 202612210001_secure_identity.sql.

create table public.currency_pairs (
  id uuid primary key default gen_random_uuid(),
  symbol text not null unique check (symbol ~ '^[A-Z]{3}/[A-Z]{3}$'),
  base_currency char(3) not null check (base_currency ~ '^[A-Z]{3}$'),
  quote_currency char(3) not null check (quote_currency ~ '^[A-Z]{3}$'),
  price_precision smallint not null check (price_precision between 0 and 10),
  pip_precision smallint not null check (pip_precision between 0 and 10),
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  check (base_currency <> quote_currency),
  check (symbol = base_currency || '/' || quote_currency)
);

insert into public.currency_pairs (symbol, base_currency, quote_currency, price_precision, pip_precision)
values ('EUR/USD','EUR','USD',5,4), ('GBP/USD','GBP','USD',5,4), ('USD/JPY','USD','JPY',3,2),
       ('AUD/USD','AUD','USD',5,4), ('USD/CHF','USD','CHF',5,4), ('USD/CAD','USD','CAD',5,4),
       ('NZD/USD','NZD','USD',5,4)
on conflict (symbol) do nothing;

create table public.market_candles (
  id uuid primary key default gen_random_uuid(),
  pair_id uuid not null references public.currency_pairs(id) on delete restrict,
  timeframe text not null check (timeframe in ('1m','5m','15m','30m','1h','4h','1d','1w')),
  open_time timestamptz not null,
  close_time timestamptz not null check (close_time > open_time),
  open numeric(20,10) not null check (open > 0),
  high numeric(20,10) not null check (high > 0),
  low numeric(20,10) not null check (low > 0),
  close numeric(20,10) not null check (close > 0),
  volume numeric(28,10) check (volume is null or volume >= 0),
  provider text not null check (length(provider) between 1 and 80),
  received_at timestamptz not null default now(),
  check (high >= greatest(open, close, low)),
  check (low <= least(open, close, high)),
  unique(pair_id, timeframe, open_time, provider)
);

create table public.market_snapshots (
  id uuid primary key default gen_random_uuid(),
  pair_id uuid not null references public.currency_pairs(id) on delete restrict,
  bid numeric(20,10) check (bid is null or bid > 0),
  ask numeric(20,10) check (ask is null or ask > 0),
  mid numeric(20,10) not null check (mid > 0),
  provider text not null check (length(provider) between 1 and 80),
  source_time timestamptz not null,
  received_at timestamptz not null default now(),
  unique(pair_id, provider, source_time),
  check (bid is null or ask is null or ask >= bid)
);

create table public.strategies (
  id uuid primary key default gen_random_uuid(),
  strategy_key text not null check (strategy_key ~ '^[a-z0-9][a-z0-9_-]{1,79}$'),
  version text not null check (version ~ '^[0-9]+\.[0-9]+\.[0-9]+$'),
  name text not null check (length(name) between 1 and 120),
  description text not null default '' check (length(description) <= 4000),
  config_schema jsonb not null default '{}'::jsonb check (jsonb_typeof(config_schema) = 'object'),
  enabled boolean not null default false,
  created_at timestamptz not null default now(),
  unique(strategy_key, version)
);

create table public.indicators (
  id uuid primary key default gen_random_uuid(),
  pair_id uuid not null references public.currency_pairs(id) on delete restrict,
  timeframe text not null check (timeframe in ('1m','5m','15m','30m','1h','4h','1d','1w')),
  candle_time timestamptz not null,
  name text not null check (length(name) between 1 and 80),
  version text not null check (length(version) between 1 and 40),
  value numeric(30,12) not null,
  params jsonb not null default '{}'::jsonb check (jsonb_typeof(params) = 'object'),
  computed_at timestamptz not null default now(),
  unique(pair_id, timeframe, candle_time, name, version)
);

create table public.signals (
  id uuid primary key default gen_random_uuid(),
  strategy_id uuid not null references public.strategies(id) on delete restrict,
  pair_id uuid not null references public.currency_pairs(id) on delete restrict,
  timeframe text not null check (timeframe in ('1m','5m','15m','30m','1h','4h','1d','1w')),
  direction text not null check (direction in ('BUY','SELL','WAIT','DATA_UNAVAILABLE')),
  status text not null default 'active' check (status in ('active','expired','invalidated','superseded')),
  confidence numeric(5,2) check (confidence is null or confidence between 0 and 100),
  confidence_method text not null check (length(confidence_method) between 1 and 300),
  entry_low numeric(20,10),
  entry_high numeric(20,10),
  stop_loss numeric(20,10),
  take_profit numeric(20,10),
  rationale text not null check (length(rationale) between 1 and 6000),
  invalidation text check (invalidation is null or length(invalidation) <= 2000),
  data_time timestamptz not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz,
  check (expires_at is null or expires_at > created_at),
  check (entry_low is null or entry_high is null or entry_high >= entry_low),
  check (direction not in ('BUY','SELL') or stop_loss is not null)
);

create table public.signal_updates (
  id uuid primary key default gen_random_uuid(),
  signal_id uuid not null references public.signals(id) on delete restrict,
  status text not null check (status in ('active','expired','invalidated','superseded')),
  explanation text not null check (length(explanation) between 1 and 4000),
  created_at timestamptz not null default now()
);

create table public.backtests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  strategy_id uuid not null references public.strategies(id) on delete restrict,
  pair_id uuid not null references public.currency_pairs(id) on delete restrict,
  timeframe text not null check (timeframe in ('1m','5m','15m','30m','1h','4h','1d','1w')),
  status text not null default 'queued' check (status in ('queued','running','completed','failed','cancelled')),
  config jsonb not null default '{}'::jsonb check (jsonb_typeof(config) = 'object'),
  range_start timestamptz not null,
  range_end timestamptz not null check (range_end > range_start),
  costs jsonb not null default '{}'::jsonb check (jsonb_typeof(costs) = 'object'),
  metrics jsonb not null default '{}'::jsonb check (jsonb_typeof(metrics) = 'object'),
  error_code text check (error_code is null or length(error_code) <= 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.backtest_trades (
  id uuid primary key default gen_random_uuid(),
  backtest_id uuid not null references public.backtests(id) on delete cascade,
  direction text not null check (direction in ('BUY','SELL')),
  entry_time timestamptz not null,
  exit_time timestamptz check (exit_time is null or exit_time >= entry_time),
  entry_price numeric(20,10) not null check (entry_price > 0),
  exit_price numeric(20,10) check (exit_price is null or exit_price > 0),
  quantity numeric(28,10) not null check (quantity > 0),
  costs numeric(20,8) not null default 0 check (costs >= 0),
  pnl numeric(20,8),
  created_at timestamptz not null default now()
);

create table public.trading_journal (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  pair_id uuid references public.currency_pairs(id) on delete restrict,
  direction text check (direction is null or direction in ('BUY','SELL')),
  entry_time timestamptz,
  exit_time timestamptz check (exit_time is null or entry_time is null or exit_time >= entry_time),
  entry_price numeric(20,10) check (entry_price is null or entry_price > 0),
  exit_price numeric(20,10) check (exit_price is null or exit_price > 0),
  quantity numeric(28,10) check (quantity is null or quantity > 0),
  pnl numeric(20,8),
  notes text not null default '' check (length(notes) <= 12000),
  tags text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.watchlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null check (length(name) between 1 and 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, name)
);
create table public.watchlist_items (
  watchlist_id uuid not null references public.watchlists(id) on delete cascade,
  pair_id uuid not null references public.currency_pairs(id) on delete restrict,
  position smallint not null default 0 check (position >= 0),
  created_at timestamptz not null default now(),
  primary key(watchlist_id, pair_id)
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  event_type text not null check (length(event_type) between 1 and 80),
  title text not null check (length(title) between 1 and 160),
  body text not null default '' check (length(body) <= 4000),
  read_at timestamptz,
  dedupe_key text,
  created_at timestamptz not null default now(),
  unique(user_id, dedupe_key)
);

create table public.economic_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null check (length(provider) between 1 and 80),
  external_id text not null check (length(external_id) between 1 and 200),
  currency char(3) not null check (currency ~ '^[A-Z]{3}$'),
  event_name text not null check (length(event_name) between 1 and 240),
  impact text not null check (impact in ('low','medium','high','unknown')),
  event_time timestamptz not null,
  actual text,
  forecast text,
  previous text,
  source_url text check (source_url is null or length(source_url) <= 2000),
  received_at timestamptz not null default now(),
  unique(provider, external_id)
);

create index market_candles_pair_time_idx on public.market_candles(pair_id, timeframe, open_time desc);
create index market_snapshots_latest_idx on public.market_snapshots(pair_id, source_time desc);
create index indicators_lookup_idx on public.indicators(pair_id, timeframe, name, candle_time desc);
create index signals_feed_idx on public.signals(status, created_at desc);
create index signals_pair_feed_idx on public.signals(pair_id, timeframe, created_at desc);
create index signal_updates_signal_idx on public.signal_updates(signal_id, created_at desc);
create index backtests_owner_idx on public.backtests(user_id, created_at desc);
create index backtest_trades_parent_idx on public.backtest_trades(backtest_id, entry_time);
create index journal_owner_idx on public.trading_journal(user_id, created_at desc);
create index watchlists_owner_idx on public.watchlists(user_id, created_at desc);
create index watchlist_items_pair_idx on public.watchlist_items(pair_id);
create index notifications_owner_idx on public.notifications(user_id, created_at desc);
create index economic_events_time_idx on public.economic_events(event_time);

create trigger backtests_touch_updated_at before update on public.backtests
for each row execute function private.touch_updated_at();
create trigger journal_touch_updated_at before update on public.trading_journal
for each row execute function private.touch_updated_at();
create trigger watchlists_touch_updated_at before update on public.watchlists
for each row execute function private.touch_updated_at();

-- Public reference and provider data are readable; writes use trusted ingestion only.
alter table public.currency_pairs enable row level security;
alter table public.market_candles enable row level security;
alter table public.market_snapshots enable row level security;
alter table public.indicators enable row level security;
alter table public.strategies enable row level security;
alter table public.signals enable row level security;
alter table public.signal_updates enable row level security;
alter table public.backtests enable row level security;
alter table public.backtest_trades enable row level security;
alter table public.trading_journal enable row level security;
alter table public.watchlists enable row level security;
alter table public.watchlist_items enable row level security;
alter table public.notifications enable row level security;
alter table public.economic_events enable row level security;

create policy currency_pairs_read on public.currency_pairs for select to anon, authenticated using (enabled);
create policy candles_read_authenticated on public.market_candles for select to authenticated using (true);
create policy snapshots_read on public.market_snapshots for select to anon, authenticated using (true);
create policy indicators_read_authenticated on public.indicators for select to authenticated using (true);
create policy strategies_read_authenticated on public.strategies for select to authenticated using (enabled);
create policy signals_read_authenticated on public.signals for select to authenticated using (true);
create policy signal_updates_read_authenticated on public.signal_updates for select to authenticated using (true);

create policy backtests_select_own on public.backtests for select to authenticated
using ((select auth.uid()) = user_id);
create policy backtests_insert_own on public.backtests for insert to authenticated
with check ((select auth.uid()) = user_id and status = 'queued');
create policy backtests_update_own on public.backtests for update to authenticated
using ((select auth.uid()) = user_id and status = 'queued')
with check ((select auth.uid()) = user_id and status = 'cancelled');
create policy backtest_trades_select_own on public.backtest_trades for select to authenticated
using (exists(select 1 from public.backtests b where b.id = backtest_id and b.user_id = (select auth.uid())));

create policy journal_select_own on public.trading_journal for select to authenticated
using ((select auth.uid()) = user_id);
create policy journal_insert_own on public.trading_journal for insert to authenticated
with check ((select auth.uid()) = user_id);
create policy journal_update_own on public.trading_journal for update to authenticated
using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy journal_delete_own on public.trading_journal for delete to authenticated
using ((select auth.uid()) = user_id);

create policy watchlists_select_own on public.watchlists for select to authenticated
using ((select auth.uid()) = user_id);
create policy watchlists_insert_own on public.watchlists for insert to authenticated
with check ((select auth.uid()) = user_id);
create policy watchlists_update_own on public.watchlists for update to authenticated
using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy watchlists_delete_own on public.watchlists for delete to authenticated
using ((select auth.uid()) = user_id);
create policy watchlist_items_select_own on public.watchlist_items for select to authenticated
using (exists(select 1 from public.watchlists w where w.id = watchlist_id and w.user_id = (select auth.uid())));
create policy watchlist_items_insert_own on public.watchlist_items for insert to authenticated
with check (exists(select 1 from public.watchlists w where w.id = watchlist_id and w.user_id = (select auth.uid())));
create policy watchlist_items_delete_own on public.watchlist_items for delete to authenticated
using (exists(select 1 from public.watchlists w where w.id = watchlist_id and w.user_id = (select auth.uid())));

create policy notifications_select_own on public.notifications for select to authenticated
using ((select auth.uid()) = user_id);
create policy notifications_update_own on public.notifications for update to authenticated
using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy economic_events_read on public.economic_events for select to anon, authenticated using (true);

grant select on public.currency_pairs, public.market_snapshots, public.economic_events to anon, authenticated;
grant select on public.market_candles, public.indicators, public.strategies,
  public.signals, public.signal_updates to authenticated;
grant select, insert on public.backtests to authenticated;
grant update(status) on public.backtests to authenticated;
grant select on public.backtest_trades to authenticated;
grant select, insert, update, delete on public.trading_journal, public.watchlists to authenticated;
grant select, insert, delete on public.watchlist_items to authenticated;
grant select on public.notifications to authenticated;
grant update(read_at) on public.notifications to authenticated;
revoke insert, update, delete on public.currency_pairs, public.market_candles,
  public.market_snapshots, public.indicators, public.strategies, public.signals,
  public.signal_updates, public.economic_events from anon, authenticated;
revoke insert, update, delete on public.backtest_trades, public.notifications from anon, authenticated;

