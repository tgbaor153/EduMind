create table if not exists public.student_progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  progress jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.student_progress enable row level security;
revoke all on table public.student_progress from anon, authenticated;
grant select, insert, update on table public.student_progress to authenticated;

drop policy if exists "Learners can read only their progress" on public.student_progress;
create policy "Learners can read only their progress"
  on public.student_progress
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Learners can create only their progress" on public.student_progress;
create policy "Learners can create only their progress"
  on public.student_progress
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Learners can update only their progress" on public.student_progress;
create policy "Learners can update only their progress"
  on public.student_progress
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
