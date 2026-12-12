-- ============================================================================
-- ML STUDY — SUPABASE POSTGRESQL SCHEMA (100% FREE TIER + ROW-LEVEL SECURITY)
-- Chạy 1 lần trong Supabase Dashboard -> SQL Editor để kích hoạt Cloud Sync
-- ============================================================================

-- 1. Tiến độ học tập và vị trí đọc dở từng bài
create table if not exists public.user_progress (
  user_id uuid references auth.users(id) on delete cascade not null,
  lesson_id text not null,
  completed boolean not null default false,
  read_pct integer not null default 0,
  last_scroll_y integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

-- 2. Đánh dấu bài học quan trọng (Bookmarks)
create table if not exists public.user_bookmarks (
  user_id uuid references auth.users(id) on delete cascade not null,
  lesson_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

-- 3. Ghi chú cá nhân theo bài học (Markdown + LaTeX)
create table if not exists public.user_notes (
  user_id uuid references auth.users(id) on delete cascade not null,
  lesson_id text not null,
  content_md text not null default '',
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

-- 4. Lịch sử làm bài trắc nghiệm tự chấm
create table if not exists public.quiz_attempts (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  quiz_id text not null,
  score integer not null,
  total integer not null,
  created_at timestamptz not null default now()
);

-- Kích hoạt Row-Level Security (mỗi người dùng chỉ đọc/ghi dữ liệu của chính mình)
alter table public.user_progress  enable row level security;
alter table public.user_bookmarks enable row level security;
alter table public.user_notes     enable row level security;
alter table public.quiz_attempts  enable row level security;

create policy "own_progress"  on public.user_progress  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own_bookmarks" on public.user_bookmarks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own_notes"     on public.user_notes     for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own_quizzes"   on public.quiz_attempts  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
