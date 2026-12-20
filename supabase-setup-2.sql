-- Run this ONCE in Supabase > SQL Editor > New query (after supabase-setup.sql).
-- Adds the weekly leaderboard.

create table if not exists public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  nickname text not null check (nickname ~ '^[A-Za-z0-9_ ]{3,16}$'),
  xp integer not null default 0 check (xp >= 0),
  week_start date not null default current_date,
  week_xp integer not null default 0 check (week_xp >= 0 and week_xp <= 50000),
  show boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Anyone (even signed out) can read people who chose to appear on the board.
create policy "read public leaderboard" on public.profiles
  for select to anon, authenticated using (show = true or auth.uid() = user_id);

-- Only you can create, change or remove your own row.
create policy "insert own profile" on public.profiles
  for insert to authenticated with check (auth.uid() = user_id);
create policy "update own profile" on public.profiles
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "delete own profile" on public.profiles
  for delete to authenticated using (auth.uid() = user_id);
