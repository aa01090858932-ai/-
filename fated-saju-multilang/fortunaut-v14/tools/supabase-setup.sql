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

-- Referrals (2026-12-08): a friend who joins through an invite link (?ref=<first 12 hex digits of the inviter's id>),
-- signs in and does a fortune is recorded once; the inviter's app collects new rows as bonus readings.
-- No direct table access: the app only calls the two functions below.
create table if not exists public.referrals (
  invitee    uuid primary key references auth.users (id) on delete cascade,   -- one inviter per friend
  inviter    uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  claimed    boolean not null default false,
  check (invitee <> inviter)
);
alter table public.referrals enable row level security;
revoke all on public.referrals from anon, authenticated;
create index if not exists referrals_inviter on public.referrals (inviter) where not claimed;

-- called by the friend's app after their first fortune while signed in; true when a new pair was recorded
create or replace function public.referral_use(code text) returns boolean
language plpgsql security definer set search_path = public as $$
declare inv uuid; n int;
begin
  if auth.uid() is null or code !~ '^[0-9a-f]{12}$' then return false; end if;
  select id into inv from auth.users where left(replace(id::text, '-', ''), 12) = code limit 1;
  if inv is null or inv = auth.uid() then return false; end if;
  -- only friends whose account is new (created after the inviter's) count, so two old accounts cannot swap bonuses
  if (select created_at from auth.users where id = auth.uid()) < (select created_at from auth.users where id = inv) then return false; end if;
  insert into public.referrals (invitee, inviter) values (auth.uid(), inv) on conflict (invitee) do nothing;
  get diagnostics n = row_count;
  return n > 0;
end $$;

-- called by the inviter's app; returns how many new friends to turn into bonus readings and marks them collected
create or replace function public.referral_claim() returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if auth.uid() is null then return 0; end if;
  update public.referrals set claimed = true where inviter = auth.uid() and not claimed;
  get diagnostics n = row_count;
  return n;
end $$;

revoke all on function public.referral_use(text), public.referral_claim() from public, anon;
grant execute on function public.referral_use(text), public.referral_claim() to authenticated;
