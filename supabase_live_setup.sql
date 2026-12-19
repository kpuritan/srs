-- ============================================================================
-- Southwestern Reformed Seminary (SRS) - Live Video Classroom & Whiteboard
-- Covers:
--   1. courses.live_room_url (Daily.co / live room embed URL per course)
--   2. public.live_attendance (records when students join live sessions)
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

-- 2. Add live_room_url column to courses
alter table public.courses
  add column if not exists live_room_url text not null default '';

-- 3. Live Attendance Table
create table if not exists public.live_attendance (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  joined_at timestamptz not null default now()
);

create index if not exists idx_live_attendance_course
  on public.live_attendance (course_id, joined_at desc);

alter table public.live_attendance enable row level security;

drop policy if exists "Users read own live attendance or staff read all" on public.live_attendance;
create policy "Users read own live attendance or staff read all"
  on public.live_attendance
  for select
  using ((public.is_approved_user() and user_id = auth.uid()) or public.is_approved_staff());

drop policy if exists "Approved users insert own live attendance" on public.live_attendance;
create policy "Approved users insert own live attendance"
  on public.live_attendance
  for insert
  with check (public.is_approved_user() and user_id = auth.uid());
