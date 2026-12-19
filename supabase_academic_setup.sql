-- ============================================================================
-- Southwestern Reformed Seminary (SRS) - Academic Information System Setup
-- Covers: Notices, Calendar, Resources/Fellowship/Q&A, Enrollments, Grades,
--         Academic Records & In-Site Admin Student Approval
-- Run this SQL in Supabase Dashboard -> SQL Editor (after supabase_setup.sql
-- and supabase_lms_setup.sql).
-- ============================================================================

-- 1. Extend profiles table with academic record columns
alter table public.profiles add column if not exists student_id text default '';
alter table public.profiles add column if not exists program text default 'M.Div.';
alter table public.profiles add column if not exists department text default '신학대학원';
alter table public.profiles add column if not exists academic_status text default '재학';
alter table public.profiles add column if not exists admission_term text default '2026-2학기';

-- 2. Security-definer helper functions (prevents RLS infinite recursion)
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

create or replace function public.is_approved_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and status = 'approved' and role = 'admin'
  );
$$;

-- Allow faculty/admin to view all profiles, and admin to manage student approvals & records
drop policy if exists "Staff can view all profiles" on public.profiles;
create policy "Staff can view all profiles"
  on public.profiles
  for select
  using (public.is_approved_staff());

drop policy if exists "Admins can update all profiles" on public.profiles;
create policy "Admins can update all profiles"
  on public.profiles
  for update
  using (public.is_approved_admin())
  with check (public.is_approved_admin());

-- 3. Unified Portal Posts Table (Notice, Calendar, Resource, Fellowship, Q&A)
create table if not exists public.portal_posts (
  id uuid primary key default gen_random_uuid(),
  board_type text not null check (board_type in ('notice', 'calendar', 'resource', 'fellowship', 'qna')),
  title text not null,
  content text not null default '',
  event_date text default '',
  attachment_url text default '',
  author_id uuid references auth.users(id) on delete set null,
  author_name text not null default '',
  created_at timestamptz default now()
);

alter table public.portal_posts enable row level security;

drop policy if exists "Approved users can view portal posts" on public.portal_posts;
create policy "Approved users can view portal posts"
  on public.portal_posts
  for select
  using (public.is_approved_user());

drop policy if exists "Staff can manage all portal posts" on public.portal_posts;
create policy "Staff can manage all portal posts"
  on public.portal_posts
  for all
  using (public.is_approved_staff())
  with check (public.is_approved_staff());

drop policy if exists "Approved students can create community posts" on public.portal_posts;
create policy "Approved students can create community posts"
  on public.portal_posts
  for insert
  with check (
    public.is_approved_user()
    and author_id = auth.uid()
    and board_type in ('fellowship', 'qna')
  );

drop policy if exists "Approved students can delete own community posts" on public.portal_posts;
create policy "Approved students can delete own community posts"
  on public.portal_posts
  for delete
  using (
    public.is_approved_user()
    and author_id = auth.uid()
    and board_type in ('fellowship', 'qna')
  );

-- 4. Enrollments & Grades Table (Courses, Credits, Grades, Thesis Notes)
create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  term text not null default '2026-2학기',
  credits int not null default 3,
  grade text not null default '수강중',
  note text default '',
  created_at timestamptz default now(),
  unique (user_id, course_id, term)
);

alter table public.enrollments enable row level security;

drop policy if exists "Users view own enrollments or staff view all" on public.enrollments;
create policy "Users view own enrollments or staff view all"
  on public.enrollments
  for select
  using (
    (public.is_approved_user() and user_id = auth.uid())
    or public.is_approved_staff()
  );

drop policy if exists "Approved students can enroll themselves" on public.enrollments;
create policy "Approved students can enroll themselves"
  on public.enrollments
  for insert
  with check (
    (public.is_approved_user() and user_id = auth.uid() and grade = '수강중')
    or public.is_approved_staff()
  );

drop policy if exists "Staff can update enrollments and grades" on public.enrollments;
create policy "Staff can update enrollments and grades"
  on public.enrollments
  for update
  using (public.is_approved_staff())
  with check (public.is_approved_staff());

drop policy if exists "Students drop active courses or staff delete any" on public.enrollments;
create policy "Students drop active courses or staff delete any"
  on public.enrollments
  for delete
  using (
    (public.is_approved_user() and user_id = auth.uid() and grade = '수강중')
    or public.is_approved_staff()
  );

-- 5. Seed initial sample notices, calendar items, and resources (only if empty)
insert into public.portal_posts (board_type, title, content, event_date, author_name)
select v.board_type, v.title, v.content, v.event_date, v.author_name
from (
  values
    ('notice', '2026학년도 2학기 개강 및 수강신청 안내', '2026학년도 2학기 온라인/하이브리드 강의가 개강합니다. 학사정보 시스템 [수업 · 수강] 탭에서 원하시는 과목을 신청하신 뒤 LMS 온라인 강의실에서 수강해 주시기 바랍니다.', '', '교무처'),
    ('notice', '청강신청 및 학사 서식 이용 안내', '청강신청서 및 각종 학사 서식은 [자료실 · 원우 · Q&A] 탭의 학사자료실에서 확인하실 수 있습니다. 문의사항은 admissions@srs.education으로 연락 주세요.', '', '관리자'),
    ('calendar', '2026년 가을학기 수강신청 기간', '재학생 및 신입생 온라인 수강신청 및 정정 기간입니다.', '2026-08-24 ~ 2026-09-04', '교무처'),
    ('calendar', '2026년 가을학기 개강', '모든 온라인 및 집중강의 과목이 순차적으로 오픈됩니다.', '2026-09-07', '교무처'),
    ('calendar', '중간 과제 및 리서치 프로포절 제출', '각 과목별 중간 리포트 및 논문 계획서 제출 마감일입니다.', '2026-10-26 ~ 2026-10-30', '교무처'),
    ('calendar', '기말고사 및 종강', '학기말 평가 및 성적 입력 기간입니다.', '2026-12-14 ~ 2026-12-18', '교무처'),
    ('resource', '청강신청서 및 수강변경 신청 안내', '청강 또는 수강변경을 희망하시는 분은 과목코드와 성명을 기재하여 admin@srs.education으로 제출해 주세요.', '', '관리자'),
    ('fellowship', '원우게시판 오픈을 환영합니다', '전 세계 선교지와 목회 현장에서 함께 수학하는 원우님들의 기도제목과 은혜를 나누는 공간입니다.', '', '원우회'),
    ('qna', '온라인 강의 수강 및 과제 제출 문의 방법', '수강 중 궁금한 점은 이 Q&A 게시판에 글을 남겨주시면 교무처에서 확인 후 답변드립니다.', '', '학생지원처')
) as v(board_type, title, content, event_date, author_name)
where not exists (select 1 from public.portal_posts);
