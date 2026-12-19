-- ============================================================================
-- SUPER MIND DUEL (مبارزة العباقرة) — Real-Time 2-Player Mental Math Duel
-- Migration: 20261219_supermind_duel.sql
-- ============================================================================

create table if not exists public.duel_matches (
  id uuid primary key default gen_random_uuid(),
  room_code text not null unique,
  status text not null default 'waiting'
    check (status in ('waiting', 'ready', 'in_progress', 'tiebreaker', 'completed', 'cancelled')),
  host_id uuid not null references public.profiles(id) on delete cascade,
  guest_id uuid references public.profiles(id) on delete set null,
  host_name text not null,
  host_avatar text,
  host_level text not null default 'المستوى التأسيسي',
  guest_name text,
  guest_avatar text,
  guest_level text,
  host_ready boolean not null default false,
  guest_ready boolean not null default false,
  settings jsonb not null,
  seed text not null,
  questions jsonb not null,
  current_round integer not null default 1,
  current_problem integer not null default 1,
  round_started_at timestamptz,
  host_score integer not null default 0,
  guest_score integer not null default 0,
  host_rounds_won integer not null default 0,
  guest_rounds_won integer not null default 0,
  winner_id uuid references public.profiles(id) on delete set null,
  is_tiebreaker boolean not null default false,
  host_last_seen timestamptz not null default now(),
  guest_last_seen timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.duel_answers (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.duel_matches(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  round_number integer not null,
  problem_index integer not null,
  submitted_answer numeric,
  is_correct boolean not null default false,
  response_time_ms integer not null default 0,
  base_points integer not null default 0,
  speed_bonus integer not null default 0,
  total_points integer not null default 0,
  created_at timestamptz not null default now(),
  constraint duel_answers_unique_submission unique (match_id, user_id, round_number, problem_index)
);

-- Indexes for fast lobby listing, room code lookup, and match grading
create index if not exists idx_duel_matches_status_created
  on public.duel_matches (status, created_at desc);

create index if not exists idx_duel_matches_host_id
  on public.duel_matches (host_id, created_at desc);

create index if not exists idx_duel_matches_guest_id
  on public.duel_matches (guest_id, created_at desc)
  where guest_id is not null;

create index if not exists idx_duel_answers_match_round
  on public.duel_answers (match_id, round_number, problem_index);

create index if not exists idx_duel_answers_user_id
  on public.duel_answers (user_id, created_at desc);

-- Enable Row-Level Security
alter table public.duel_matches enable row level security;
alter table public.duel_answers enable row level security;

-- Explicit grants for authenticated users (controlled by RLS below)
grant select, insert, update on public.duel_matches to authenticated;
grant select, insert on public.duel_answers to authenticated;

-- RLS Policies for duel_matches
drop policy if exists "duel_matches_select_authenticated" on public.duel_matches;
create policy "duel_matches_select_authenticated"
  on public.duel_matches
  for select
  to authenticated
  using (
    status = 'waiting'
    or (select auth.uid()) = host_id
    or (select auth.uid()) = guest_id
  );

drop policy if exists "duel_matches_insert_host" on public.duel_matches;
create policy "duel_matches_insert_host"
  on public.duel_matches
  for insert
  to authenticated
  with check ((select auth.uid()) = host_id);

drop policy if exists "duel_matches_update_participants" on public.duel_matches;
create policy "duel_matches_update_participants"
  on public.duel_matches
  for update
  to authenticated
  using (
    (select auth.uid()) = host_id
    or (select auth.uid()) = guest_id
    or (status = 'waiting' and guest_id is null)
  )
  with check (
    (select auth.uid()) = host_id
    or (select auth.uid()) = guest_id
  );

-- RLS Policies for duel_answers
drop policy if exists "duel_answers_select_participants" on public.duel_answers;
create policy "duel_answers_select_participants"
  on public.duel_answers
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.duel_matches m
      where m.id = duel_answers.match_id
        and ((select auth.uid()) = m.host_id or (select auth.uid()) = m.guest_id)
    )
  );

drop policy if exists "duel_answers_insert_own" on public.duel_answers;
create policy "duel_answers_insert_own"
  on public.duel_answers
  for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.duel_matches m
      where m.id = duel_answers.match_id
        and ((select auth.uid()) = m.host_id or (select auth.uid()) = m.guest_id)
    )
  );

-- Enable Realtime publication for live sync (idempotent)
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'duel_matches'
  ) then
    alter publication supabase_realtime add table public.duel_matches;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'duel_answers'
  ) then
    alter publication supabase_realtime add table public.duel_answers;
  end if;
end $$;
