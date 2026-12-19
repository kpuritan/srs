-- ============================================================================
-- Southwestern Reformed Seminary (SRS) - Supabase Auth Profiles & Approval Setup
-- Run this SQL in Supabase Dashboard -> SQL Editor.
-- ============================================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'student' check (role in ('student', 'faculty', 'admin')),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz default now()
);

-- Ensure status column exists if table was created earlier
alter table public.profiles
  add column if not exists status text not null default 'pending';

alter table public.profiles enable row level security;

drop policy if exists "Users can view their own profile" on public.profiles;
drop policy if exists "Users can update their own profile name only" on public.profiles;

-- Users can read only their own profile
create policy "Users can view their own profile"
  on public.profiles
  for select
  using (auth.uid() = id);

-- Users can update only their own full_name, never their role or approval status
create policy "Users can update their own profile name only"
  on public.profiles
  for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select p.role from public.profiles p where p.id = auth.uid())
    and status = (select p.status from public.profiles p where p.id = auth.uid())
  );

-- Automatically create a pending student profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role, status)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    'student',
    'pending'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute procedure public.handle_new_user();

-- Backfill profiles for any already-registered auth users
insert into public.profiles (id, email, full_name, role, status)
select
  u.id,
  u.email,
  coalesce(u.raw_user_meta_data->>'full_name', split_part(u.email, '@', 1)),
  'student',
  'pending'
from auth.users u
on conflict (id) do nothing;

-- ============================================================================
-- Admin Commands (Run in SQL Editor or use Table Editor -> profiles)
-- ============================================================================
-- Approve a student:
-- update public.profiles set status = 'approved' where email = 'student@srs.education';
--
-- Approve and promote to faculty/admin:
-- update public.profiles set status = 'approved', role = 'faculty' where email = 'professor@srs.education';
-- update public.profiles set status = 'approved', role = 'admin'   where email = 'admin@srs.education';
