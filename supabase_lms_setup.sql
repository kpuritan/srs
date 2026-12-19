-- ============================================================================
-- Southwestern Reformed Seminary (SRS) - LMS Courses & Lectures Setup
-- Includes Course Categories + 46 Official SRS Courses from academics.srs.education
-- Run this SQL in Supabase Dashboard -> SQL Editor.
-- ============================================================================

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text default '',
  category text not null default '조직신학',
  sort_order int not null default 0,
  created_at timestamptz default now()
);

alter table public.courses
  add column if not exists category text not null default '조직신학';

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

-- Insert all 46 official SRS courses (skips any title that already exists)
insert into public.courses (title, description, category, sort_order)
select v.title, v.description, v.category, v.sort_order
from (
  values
    ('[ST521] 신론', '김홍만 교수 · 전공필수 · 3학점', '조직신학', 1),
    ('[ST522] 인간론', '김홍만 교수 · 전공필수 · 3학점', '조직신학', 2),
    ('[ST523] 기독론', '김홍만 교수 · 전공필수 · 3학점', '조직신학', 3),
    ('[ST525] 교회론', '김홍만 교수 · 전공필수 · 3학점', '조직신학', 4),
    ('[ST711] 언약신학', '김홍만 교수 · 전공필수 · 3학점', '조직신학', 5),
    ('[PR600] 청교도신학 서론', '김홍만 교수 · 전공필수 · 3학점', '청교도신학', 6),
    ('[PR601] 청교도신학 신론', '김홍만 교수 · 전공필수 · 3학점', '청교도신학', 7),
    ('[PR604] 청교도 구원론', '김홍만 교수 · 전공필수 · 3학점', '청교도신학', 8),
    ('[PP715] 제레마이어 버로우즈의 호세아 강해', '김홍만 교수 · 전공필수 · 3학점', '청교도신학', 9),
    ('[PP809] 윌리엄 퍼킨스의 설교학', '김홍만 교수 · 전공필수 · 3학점', '청교도신학', 10),
    ('[PP811] 폴 베인즈의 에베소서 강해', '김홍만 교수 · 전공필수 · 3학점', '청교도신학', 11),
    ('[PP813] 존 오웬의 히브리서 강해', '김홍만 교수 · 전공필수 · 3학점', '청교도신학', 12),
    ('[PP817] 토마스 카트라이트의 골로새서 강해', '김홍만 교수 · 전공필수 · 3학점', '청교도신학', 13),
    ('[PP913] 토마스 맨톤의 야고보서 강해', '김홍만 교수 · 전공필수 · 3학점', '청교도신학', 14),
    ('[HT521] 초대교회사', '김홍만 교수 · 전공필수 · 3학점', '역사신학', 15),
    ('[HT522] 중세교회사', '김홍만 교수 · 전공필수 · 3학점', '역사신학', 16),
    ('[HT523] 종교개혁사', '김홍만 교수 · 전공필수 · 3학점', '역사신학', 17),
    ('[HT528] 장로교회사', '김홍만 교수 · 전공필수 · 3학점', '역사신학', 18),
    ('[HT717] 벨직 신앙고백서의 신학', '김홍만 교수 · 전공필수 · 3학점', '역사신학', 19),
    ('[HT721] 청교도 영적 전쟁론', '김홍만 교수 · 전공필수 · 3학점', '역사신학', 20),
    ('[HT725] 부흥신학과 역사', '김홍만 교수 · 전공필수 · 3학점', '역사신학', 21),
    ('[HT812] 존 오웬 신학', '김홍만 교수 · 전공필수 · 3학점', '역사신학', 22),
    ('[HT813] 웨스트민스터 신앙고백서의 신학', '김홍만 교수 · 전공필수 · 3학점', '역사신학', 23),
    ('[HT821] 조나단 에드워즈의 구속사', '김홍만 교수 · 전공필수 · 3학점', '역사신학', 24),
    ('[HT909] 윌리엄 세드의 인간론', '김홍만 교수 · 전공필수 · 3학점', '역사신학', 25),
    ('[OT511] 모세오경', '김홍만 교수 · 전공필수 · 3학점', '성경신학', 26),
    ('[OT512] 역사서', '김홍만 교수 · 전공필수 · 3학점', '성경신학', 27),
    ('[OT513] 시편', '김홍만 교수 · 전공필수 · 3학점', '성경신학', 28),
    ('[OT516] 대선지서', '김홍만 교수 · 전공필수 · 3학점', '성경신학', 29),
    ('[OT517] 소선지서', '김홍만 교수 · 전공필수 · 3학점', '성경신학', 30),
    ('[NT511] 복음서', '김홍만 교수 · 전공필수 · 3학점', '성경신학', 31),
    ('[NT513] 목회서신서', '김홍만 교수 · 전공필수 · 3학점', '성경신학', 32),
    ('[NT514] 요한계시록', '김홍만 교수 · 전공필수 · 3학점', '성경신학', 33),
    ('[NT515] 사도행전', '김홍만 교수 · 전공필수 · 3학점', '성경신학', 34),
    ('[NT522] 요한복음', '김홍만 교수 · 전공필수 · 3학점', '성경신학', 35),
    ('[BT612] 성경해석학', '김홍만 교수 · 전공필수 · 3학점', '성경신학', 36),
    ('[MS508] 선교학', '김홍만 교수 · 전공필수 · 3학점', '선교학', 37),
    ('[MS710] 구약성경 선교신학', '김홍만 교수 · 전공필수 · 3학점', '선교학', 38),
    ('[MS912] 조나단 에드워즈의 선교 원리', '김홍만 교수 · 전공필수 · 3학점', '선교학', 39),
    ('[PT501] 설교학', '김홍만 교수 · 전공필수 · 3학점', '실천·논문', 40),
    ('[PT504] 전도신학', '김홍만 교수 · 전공필수 · 3학점', '실천·논문', 41),
    ('[PT507] 제자도', '김홍만 교수 · 전공필수 · 3학점', '실천·논문', 42),
    ('[DM901] 그리스도중심설교론', '김홍만 교수 · 전공필수 · 3학점', '실천·논문', 43),
    ('[DM910] 전도설교론', '김홍만 교수 · 전공필수 · 3학점', '실천·논문', 44),
    ('[TD920] 리서치 방법론', '김홍만 교수 · 전공필수 · 3학점', '실천·논문', 45),
    ('[TD921] 논문', '김홍만 교수 · 전공필수 · 9학점', '실천·논문', 46)
) as v(title, description, category, sort_order)
where not exists (
  select 1 from public.courses c where c.title = v.title
);
