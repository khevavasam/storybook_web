create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  summary text not null default '',
  prompt text not null,
  genres text[] not null default '{}',
  length_minutes integer not null default 3,
  content jsonb not null,
  image_url text,
  created_at timestamptz not null default now()
);

alter table public.stories enable row level security;

create policy "Users can view their own stories"
  on public.stories
  for select
  using (auth.uid() = user_id);

create policy "Users can insert their own stories"
  on public.stories
  for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own stories"
  on public.stories
  for delete
  using (auth.uid() = user_id);
