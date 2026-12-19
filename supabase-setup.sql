-- Paste this whole file into Supabase > SQL Editor > New query > Run. Run it once.

create table if not exists public.progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  attempts jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- Row Level Security: each signed-in user can only touch their own row.
alter table public.progress enable row level security;

create policy "read own progress" on public.progress
  for select to authenticated using (auth.uid() = user_id);

create policy "insert own progress" on public.progress
  for insert to authenticated with check (auth.uid() = user_id);

create policy "update own progress" on public.progress
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "delete own progress" on public.progress
  for delete to authenticated using (auth.uid() = user_id);
