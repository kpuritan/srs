-- ============================================================================
-- Southwestern Reformed Seminary (SRS) - LMS Courses & Lectures Setup
-- Run this SQL in Supabase Dashboard -> SQL Editor.
-- ============================================================================

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text default '',
  sort_order int not null default 0,
  created_at timestamptz default now()
);

create table if not exists public.lectures (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  embed_url text not null,
  sort_order int not null default 0,
  created_at timestamptz default now()
);

alter table public.courses enable row level security;
alter table public.lectures enable row level security;

-- Helper check: approved user (student / faculty / admin)
drop policy if exists "Approved users can view courses" on public.courses;
create policy "Approved users can view courses"
  on public.courses
  for select
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.status = 'approved'
    )
  );

drop policy if exists "Faculty and admins can manage courses" on public.courses;
create policy "Faculty and admins can manage courses"
  on public.courses
  for all
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.status = 'approved' and p.role in ('faculty', 'admin')
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.status = 'approved' and p.role in ('faculty', 'admin')
    )
  );

drop policy if exists "Approved users can view lectures" on public.lectures;
create policy "Approved users can view lectures"
  on public.lectures
  for select
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.status = 'approved'
    )
  );

drop policy if exists "Faculty and admins can manage lectures" on public.lectures;
create policy "Faculty and admins can manage lectures"
  on public.lectures
  for all
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.status = 'approved' and p.role in ('faculty', 'admin')
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.status = 'approved' and p.role in ('faculty', 'admin')
    )
  );

-- Insert default seminary course folders if empty
insert into public.courses (title, description, sort_order)
select v.title, v.description, v.sort_order
from (
  values
    ('조직신학 (Systematic Theology)', '개혁주의 교의학 및 웨스트민스터 신앙고백 강해', 1),
    ('청교도 신학 (Puritan Theology)', '존 오웬과 17세기 청교도 거장들의 경건과 신학', 2),
    ('선교학 (Missiology)', '사도행전적 타문화 선교와 교회 개척', 3)
) as v(title, description, sort_order)
where not exists (select 1 from public.courses);
