-- ============================================================================
-- Southwestern Reformed Seminary (SRS) - Lecture Progress & Attendance Setup
-- Covers: Per-lecture watch progress (%), resume position (이어듣기),
--         automatic attendance completion (>= 80% or ended), and
--         faculty/admin attendance monitoring.
-- Run this SQL in Supabase Dashboard -> SQL Editor.
-- ============================================================================

-- 1. Ensure security-definer helper functions exist (idempotent)
create or replace function public.is_approved_user()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and status = 'approved'
  );
$$;

create or replace function public.is_approved_staff()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and status = 'approved' and role in ('faculty', 'admin')
  );
$$;

-- 2. Lecture Progress Table (one row per student + lecture)
create table if not exists public.lecture_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lecture_id uuid not null references public.lectures(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  last_position_sec numeric not null default 0,
  duration_sec numeric not null default 0,
  progress_percent int not null default 0 check (progress_percent >= 0 and progress_percent <= 100),
  completed boolean not null default false,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (user_id, lecture_id)
);

-- Indexes for fast lookups in LMS and Admin Attendance tab
create index if not exists idx_lecture_progress_user_course
  on public.lecture_progress (user_id, course_id);

create index if not exists idx_lecture_progress_lecture
  on public.lecture_progress (lecture_id);

create index if not exists idx_lecture_progress_updated_at
  on public.lecture_progress (updated_at desc);

-- 3. Row Level Security (RLS)
alter table public.lecture_progress enable row level security;

drop policy if exists "Users read own progress or staff read all" on public.lecture_progress;
create policy "Users read own progress or staff read all"
  on public.lecture_progress
  for select
  using ((public.is_approved_user() and user_id = auth.uid()) or public.is_approved_staff());

drop policy if exists "Approved users insert own progress" on public.lecture_progress;
create policy "Approved users insert own progress"
  on public.lecture_progress
  for insert
  with check (public.is_approved_user() and user_id = auth.uid());

drop policy if exists "Approved users update own progress" on public.lecture_progress;
create policy "Approved users update own progress"
  on public.lecture_progress
  for update
  using (public.is_approved_user() and user_id = auth.uid())
  with check (public.is_approved_user() and user_id = auth.uid());

drop policy if exists "Staff can delete progress records" on public.lecture_progress;
create policy "Staff can delete progress records"
  on public.lecture_progress
  for delete
  using (public.is_approved_staff());
