-- Phase 2: identity, user settings, and audit foundations.
-- Apply with Supabase CLI or psql against a disposable local Supabase project.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (display_name is null or length(display_name) between 1 and 80),
  timezone text not null default 'UTC' check (length(timezone) between 1 and 64),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.roles (
  id smallint generated always as identity primary key,
  name text not null unique check (name in ('user', 'admin')),
  description text not null
);

insert into public.roles (name, description)
values ('user', 'Standard authenticated platform user'),
       ('admin', 'Privileged platform administrator');

create table public.profile_roles (
  profile_id uuid not null references public.profiles (id) on delete cascade,
  role_id smallint not null references public.roles (id) on delete restrict,
  granted_at timestamptz not null default now(),
  granted_by uuid references public.profiles (id) on delete set null,
  primary key (profile_id, role_id)
);

create table public.risk_settings (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  account_currency char(3) not null default 'USD' check (account_currency ~ '^[A-Z]{3}$'),
  risk_per_trade numeric(7, 5) not null default 0.01 check (risk_per_trade > 0 and risk_per_trade <= 0.05),
  max_open_risk numeric(7, 5) not null default 0.03 check (max_open_risk > 0 and max_open_risk <= 0.20),
  updated_at timestamptz not null default now(),
  check (risk_per_trade <= max_open_risk)
);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null check (length(action) between 1 and 100),
  object_type text not null check (length(object_type) between 1 and 80),
  object_id text check (object_id is null or length(object_id) <= 200),
  request_id text check (request_id is null or length(request_id) <= 128),
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default now()
);

create index profile_roles_role_id_idx on public.profile_roles (role_id, profile_id);
create index audit_logs_created_at_idx on public.audit_logs (created_at desc);
create index audit_logs_actor_created_idx on public.audit_logs (actor_id, created_at desc);

create function private.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_touch_updated_at
before update on public.profiles
for each row execute function private.touch_updated_at();

create trigger risk_settings_touch_updated_at
before update on public.risk_settings
for each row execute function private.touch_updated_at();

create function private.has_role(required_role text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profile_roles pr
    join public.roles r on r.id = pr.role_id
    where pr.profile_id = (select auth.uid())
      and r.name = required_role
  );
$$;

revoke all on function private.has_role(text) from public, anon;
grant execute on function private.has_role(text) to authenticated;

create function private.create_user_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  default_role_id smallint;
begin
  insert into public.profiles (id, display_name)
  values (new.id, left(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), 80));

  select id into strict default_role_id from public.roles where name = 'user';
  insert into public.profile_roles (profile_id, role_id) values (new.id, default_role_id);
  insert into public.risk_settings (user_id) values (new.id);
  return new;
end;
$$;

revoke all on function private.create_user_profile() from public, anon, authenticated;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function private.create_user_profile();

alter table public.profiles enable row level security;
alter table public.roles enable row level security;
alter table public.profile_roles enable row level security;
alter table public.risk_settings enable row level security;
alter table public.audit_logs enable row level security;

create policy profiles_select_own
on public.profiles for select to authenticated
using ((select auth.uid()) = id);

create policy profiles_update_own
on public.profiles for update to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy roles_read_authenticated
on public.roles for select to authenticated
using (true);

create policy profile_roles_read_own_or_admin
on public.profile_roles for select to authenticated
using ((select auth.uid()) = profile_id or (select private.has_role('admin')));

create policy risk_settings_read_own
on public.risk_settings for select to authenticated
using ((select auth.uid()) = user_id);

create policy risk_settings_insert_own
on public.risk_settings for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy risk_settings_update_own
on public.risk_settings for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy audit_logs_read_admin
on public.audit_logs for select to authenticated
using ((select private.has_role('admin')));

-- Explicit grants complement RLS; clients cannot assign roles or write audit events.
grant select, update on public.profiles to authenticated;
grant select on public.roles, public.profile_roles to authenticated;
grant select, insert, update on public.risk_settings to authenticated;
grant select on public.audit_logs to authenticated;
revoke insert, delete on public.profiles, public.roles, public.profile_roles,
  public.risk_settings, public.audit_logs from anon, authenticated;
grant insert, update on public.risk_settings to authenticated;

revoke all on all tables in schema private from public, anon, authenticated;
