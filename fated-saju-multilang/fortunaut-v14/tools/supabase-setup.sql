-- Fortunaut account data: one row per member, readable and writable only by that member.
-- Run once in Supabase → SQL Editor (project region: Northeast Asia (Seoul)).

create table if not exists public.user_data (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,   -- readings, stamps, visits; birth details only with the optional consent
  consents   jsonb not null default '{}'::jsonb,   -- {cons:{age,terms,priv,fortune,mkt}, consAt, mktAt, consVer}
  updated_at timestamptz not null default now()
);

alter table public.user_data enable row level security;

drop policy if exists "own row: read"   on public.user_data;
drop policy if exists "own row: insert" on public.user_data;
drop policy if exists "own row: update" on public.user_data;
drop policy if exists "own row: delete" on public.user_data;

create policy "own row: read"   on public.user_data for select using (auth.uid() = user_id);
create policy "own row: insert" on public.user_data for insert with check (auth.uid() = user_id);
create policy "own row: update" on public.user_data for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own row: delete" on public.user_data for delete using (auth.uid() = user_id);

-- Keep rows small: the app stores at most a few hundred readings; refuse anything absurd.
alter table public.user_data drop constraint if exists user_data_size;
alter table public.user_data add constraint user_data_size check (pg_column_size(data) < 512000);

-- Marketing list for the email tool: only members who opted in, with the date (Korea's Network Act asks to reconfirm every 2 years).
create or replace view public.marketing_optin with (security_invoker = on) as
  select u.email, (d.consents->>'mktAt')::timestamptz as opted_in_at
  from public.user_data d join auth.users u on u.id = d.user_id
  where coalesce((d.consents->'cons'->>'mkt')::boolean, false);
revoke all on public.marketing_optin from anon, authenticated;
