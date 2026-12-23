-- BVAULT cloud sync schema.
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.

create table if not exists public.workspace_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  saved_ids text[] not null default '{}',
  collections jsonb not null default '[]'::jsonb,
  preferences jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default current_timestamp
);

alter table public.workspace_state enable row level security;

grant select, insert, update, delete
on public.workspace_state to authenticated;

drop policy if exists "Users manage own workspace"
on public.workspace_state;

create policy "Users manage own workspace"
on public.workspace_state
for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
