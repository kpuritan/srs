-- ============================================================================
-- Southwestern Reformed Seminary (SRS) - Per-Lecture 10Q Quiz & Summary PDF
-- Covers:
--   1. lectures.summary_pdf_url (PDF study guide viewer)
--   2. public.lecture_quizzes (10-question quizzes per lecture)
--   3. public.quiz_attempts (student quiz scores & pass/fail tracking)
--   4. Auto-seed for Acts 1:1-3 lecture (PDF + 10 questions)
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

-- 2. Add Summary PDF URL column to lectures
alter table public.lectures
  add column if not exists summary_pdf_url text not null default '';

-- 3. Per-Lecture Quiz Table (JSONB array of questions)
-- Question item shape:
-- { "question": "...", "options": ["...", "...", "...", "..."], "answer": 0, "explanation": "..." }
create table if not exists public.lecture_quizzes (
  id uuid primary key default gen_random_uuid(),
  lecture_id uuid not null unique references public.lectures(id) on delete cascade,
  title text not null default '',
  pass_score int not null default 70 check (pass_score >= 0 and pass_score <= 100),
  questions jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- 4. Student Quiz Attempts Table (best/latest score per user + lecture)
create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lecture_id uuid not null references public.lectures(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  score int not null default 0 check (score >= 0 and score <= 100),
  correct_count int not null default 0,
  total_questions int not null default 10,
  passed boolean not null default false,
  answers jsonb not null default '[]'::jsonb,
  submitted_at timestamptz not null default now(),
  unique (user_id, lecture_id)
);

create index if not exists idx_quiz_attempts_user_course
  on public.quiz_attempts (user_id, course_id);

create index if not exists idx_quiz_attempts_lecture
  on public.quiz_attempts (lecture_id);

-- 5. Row Level Security (RLS)
alter table public.lecture_quizzes enable row level security;
alter table public.quiz_attempts enable row level security;

drop policy if exists "Approved users can view quizzes" on public.lecture_quizzes;
create policy "Approved users can view quizzes"
  on public.lecture_quizzes
  for select
  using (public.is_approved_user());

drop policy if exists "Staff can manage quizzes" on public.lecture_quizzes;
create policy "Staff can manage quizzes"
  on public.lecture_quizzes
  for all
  using (public.is_approved_staff())
  with check (public.is_approved_staff());

drop policy if exists "Users read own attempts or staff read all" on public.quiz_attempts;
create policy "Users read own attempts or staff read all"
  on public.quiz_attempts
  for select
  using ((public.is_approved_user() and user_id = auth.uid()) or public.is_approved_staff());

drop policy if exists "Approved users insert own quiz attempts" on public.quiz_attempts;
create policy "Approved users insert own quiz attempts"
  on public.quiz_attempts
  for insert
  with check (public.is_approved_user() and user_id = auth.uid());

drop policy if exists "Approved users update own quiz attempts" on public.quiz_attempts;
create policy "Approved users update own quiz attempts"
  on public.quiz_attempts
  for update
  using (public.is_approved_user() and user_id = auth.uid())
  with check (public.is_approved_user() and user_id = auth.uid());

drop policy if exists "Staff can delete quiz attempts" on public.quiz_attempts;
create policy "Staff can delete quiz attempts"
  on public.quiz_attempts
  for delete
  using (public.is_approved_staff());

-- 6. Seed Summary PDF & 10-Question Quiz for existing Acts 1:1-3 Lecture
update public.lectures
set summary_pdf_url = 'docs/acts-01-summary.pdf'
where (summary_pdf_url is null or summary_pdf_url = '')
  and (title ilike '%사도행전%1%' or embed_url ilike '%f02dddb7%');

insert into public.lecture_quizzes (lecture_id, title, pass_score, questions, updated_at)
select
  l.id,
  '사도행전 1강 퀴즈: 그리스도의 핵심사역 (행 1:1–3)',
  70,
  $quiz$[
    {
      "question": "사도행전 1:1–3이 앞선 누가복음(특히 24장)의 내용을 종합 요약하여 도입부에 배치한 신학적 목적은 무엇입니까?",
      "options": [
        "누가복음의 역사적 오류를 수정하기 위해",
        "승천하신 예수님께서 하늘 보좌 우편에서 지상 사역을 계속 이어가심을 설명하기 위해",
        "구약 율법의 의식 규례를 다시 복원하기 위해",
        "사도들의 개인적인 전기를 자세히 기록하기 위해"
      ],
      "answer": 1,
      "explanation": "사도행전 1:1–3은 승천하신 그리스도께서 하늘 보좌 우편에 살아 계셔서 지상에서 하시던 사역을 지금도 계속 수행하신다는 사실을 밝히기 위해 누가복음의 핵심을 요약합니다."
    },
    {
      "question": "강의에 따르면, 승천하신 예수 그리스도께서 하늘 보좌 우편에서 지상 사역을 이어가실 때 사용하시는 두 가지 도구(수단)는 무엇입니까?",
      "options": [
        "로마 제국의 법과 군대",
        "성전 제사장들과 레위인들",
        "보내신 성령 하나님과 사도들 및 제자들",
        "철학자들과 당대의 서기관들"
      ],
      "answer": 2,
      "explanation": "예수님은 승천하신 뒤에도 친히 보내신 성령 하나님과 사도들 및 제자들(교회)을 도구로 삼아 재림하실 때까지 교회를 통치하고 돌보십니다."
    },
    {
      "question": "사도행전 1:1에서 누가가 요약한 예수님 지상 공생애 사역의 첫 번째 핵심 두 축은 무엇입니까?",
      "options": [
        "행하심(Doing)과 가르치심(Teaching)",
        "건축하심과 통치하심",
        "심판하심과 침묵하심",
        "기록하심과 은둔하심"
      ],
      "answer": 0,
      "explanation": "행 1:1은 “예수께서 행하시며 가르치시기를 시작하심부터”라고 요약하며, 말뿐 아니라 행동과 말씀이 결합된 핵심 사역을 제시합니다."
    },
    {
      "question": "강의에서 마가복음 2장 중풍병자 치유 사건을 통해 예수님께서 행동으로 직접 계시하신 핵심 진리는 무엇입니까?",
      "options": [
        "정치적 메시아로서 로마로부터 해방시키시는 왕이심",
        "죄를 사하시고 죄로 인한 질병을 고치시는 구주이자 하나님이심",
        "인간의 도덕적 노력만으로 구원을 얻을 수 있음",
        "기적은 오직 구약 시대 선지자들에게만 허용됨"
      ],
      "answer": 1,
      "explanation": "예수님은 중풍병자를 고치시며 “네 죄 사함을 받았느니라” 선포하심으로, 죄를 사하시고 죄로 인한 질병을 치유하시는 하나님이심을 행동으로 드러내셨습니다."
    },
    {
      "question": "강의에서 설명한 영어 ‘Church’의 어원(스코틀랜드어 Kirk, 요 15:19)과 한자어 ‘교회(敎會)’가 보여주는 의미로 가장 바른 것은?",
      "options": [
        "Kirk는 건축물을 뜻하고, 교회는 상업적 모임을 뜻한다",
        "Kirk는 국가 기관을 뜻하고, 교회는 정치 집회를 뜻한다",
        "Kirk는 세상에서 구별된 백성을 뜻하고, 교회는 가르치고 배우는 모임을 강조한다",
        "Kirk와 교회 모두 헬라어 에클레시아의 완전한 직역이다"
      ],
      "answer": 2,
      "explanation": "영어 Church는 요 15:19의 ‘세상에서 구별된 백성’을 뜻하는 스코틀랜드어 Kirk에서 유래했고, 한자어 ‘교회(敎會)’는 원어 직역은 아니지만 끊임없이 가르침을 받고 배우는 모임이라는 본질을 보여줍니다."
    },
    {
      "question": "사도행전 1:2에서 예수님께서 단순히 말씀하시지 않고 “성령으로 명하시고” 기록하게 하신 이유로 강의에서 강조한 것은 무엇입니까?",
      "options": [
        "성령의 역사와 은혜 없이는 계명에 순종하거나 말씀을 바르게 깨달을 수 없기 때문",
        "사도들의 기억력이 부족해 속기를 대신 맡기셨기 때문",
        "성경은 2,000년 전 유대인들만을 위한 역사 기록이기 때문",
        "인간의 이성과 학문만으로 충분하다는 것을 보이시기 위해"
      ],
      "answer": 0,
      "explanation": "행 1:2의 ‘성령으로 명하심’은 성경 기록이 성령의 역사로 이루어졌을 뿐 아니라, 사도와 성도가 명령에 순종하려면 성령의 은혜와 인도하심이 절대적으로 필요함을 가르칩니다."
    },
    {
      "question": "김홍만 총장이 본 강의에서 ‘사도 바울의 지상명령’이라 부르며 인용한 로마서 16:25–27의 핵심 목적은 무엇입니까?",
      "options": [
        "모든 이방인이 할례를 받고 유대교로 개종하게 함",
        "영세 전 비밀의 계시와 성경을 통해 만국에 알려져 믿어 순종하게 하며 성도를 견고하게 함",
        "예루살렘 성전을 재건하여 제사를 회복함",
        "단순히 교리 지식을 암기하는 학술 단체를 세움"
      ],
      "answer": 1,
      "explanation": "롬 16:25–27은 복음과 선지자들의 글(성경)이 성령으로 역사하여 만국에 알려져 ‘믿어 순종하게’ 하며 성도의 믿음과 확신을 견고하게 하는 목적을 선언합니다."
    },
    {
      "question": "사도행전 1:3에서 부활하신 예수님께서 40일 동안 많은 확실한 증거로 나타나셔서 집중적으로 말씀하신 주제는 무엇입니까?",
      "options": [
        "이스라엘의 독립 전쟁 전략",
        "성전 건축의 세부 치수",
        "하나님 나라의 일",
        "헬라 철학과의 논쟁 방법"
      ],
      "answer": 2,
      "explanation": "행 1:3은 예수님께서 부활 후 40일 동안 친히 살아 계심을 나타내시며 ‘하나님 나라의 일’을 말씀하셨다고 기록합니다."
    },
    {
      "question": "강의에서 제시한 ‘나라(Kingdom)’의 3요소와 에베소서 1:22이 밝히는 그리스도의 통치 목적을 바르게 짝지은 것은?",
      "options": [
        "자본·군사력·영토 / 세속 제국을 위하여",
        "주권·영역·백성 / 교회를 위하여",
        "법률·법관·감옥 / 철학자들을 위하여",
        "제사·율법·할례 / 레위 지파를 위하여"
      ],
      "answer": 1,
      "explanation": "나라의 3요소는 주권(예수 그리스도)·영역(온 우주)·백성(교회와 성도)이며, 엡 1:22은 하나님께서 만물을 그리스도의 발 아래 복종하게 하시고 ‘교회를 위하여’ 만물 위의 머리로 삼으셨다고 선언합니다."
    },
    {
      "question": "사도행전 28:31의 결론과 연결하여 강의에서 언급한 ‘사도행전 29장’ 표현이 의미하는 바는 무엇입니까?",
      "options": [
        "누가가 분실한 사도행전의 실제 29번째 장이 발견되었다는 뜻",
        "하나님 나라의 사역은 사도 시대로 완전히 끝났다는 뜻",
        "바울의 순교 이후 복음 전파가 중단되었다는 뜻",
        "성경에 29장은 없으나 하나님 나라의 사역이 오늘날 우리 교회를 통해 계속 이어지고 있다는 뜻"
      ],
      "answer": 3,
      "explanation": "행 1:3에서 시작된 하나님 나라 사역은 행 28:31에서 ‘담대하게 거침없이’ 전파됨으로 맺어지며, 이는 오늘날도 살아 계신 그리스도를 통해 우리 교회에서 ‘사도행전 29장’처럼 계속 이어짐을 뜻합니다."
    }
  ]$quiz$::jsonb,
  now()
from public.lectures l
where l.title ilike '%사도행전%1%' or l.embed_url ilike '%f02dddb7%'
on conflict (lecture_id) do update
set
  title = excluded.title,
  pass_score = excluded.pass_score,
  questions = excluded.questions,
  updated_at = now();
