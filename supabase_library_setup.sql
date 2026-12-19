-- ============================================================================
-- Southwestern Reformed Seminary (SRS) - Digital Theological Library Setup
-- Covers:
--   1. public.library_books table (PDF e-books, Puritan classics, journals)
--   2. Supabase Storage bucket 'library-books' (public read, staff upload/delete)
--   3. RLS policies for approved users (read) and faculty/admin (manage)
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

-- 2. Library Books Table
create table if not exists public.library_books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text not null default '',
  category text not null default '청교도 원전',
  description text not null default '',
  pdf_url text not null,
  thumbnail_url text not null default '',
  uploaded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_library_books_category
  on public.library_books (category);

create index if not exists idx_library_books_created_at
  on public.library_books (created_at desc);

alter table public.library_books enable row level security;

drop policy if exists "Approved users can view library books" on public.library_books;
create policy "Approved users can view library books"
  on public.library_books
  for select
  using (public.is_approved_user());

drop policy if exists "Staff can manage library books" on public.library_books;
create policy "Staff can manage library books"
  on public.library_books
  for all
  using (public.is_approved_staff())
  with check (public.is_approved_staff());

-- 3. Supabase Storage Bucket for Library PDFs & Thumbnails
insert into storage.buckets (id, name, public)
values ('library-books', 'library-books', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read library storage" on storage.objects;
create policy "Public read library storage"
  on storage.objects
  for select
  using (bucket_id = 'library-books');

drop policy if exists "Staff can upload library storage" on storage.objects;
create policy "Staff can upload library storage"
  on storage.objects
  for insert
  with check (bucket_id = 'library-books' and public.is_approved_staff());

drop policy if exists "Staff can delete library storage" on storage.objects;
create policy "Staff can delete library storage"
  on storage.objects
  for delete
  using (bucket_id = 'library-books' and public.is_approved_staff());
