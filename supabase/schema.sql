-- ============================================================
-- 습관 관리 서비스 DB 스키마
-- Supabase (PostgreSQL) 기반
-- ============================================================

-- profiles (Supabase Auth user와 1:1 연동)
create table public.profiles (
  user_id  uuid primary key references auth.users(id) on delete cascade,
  nickname text not null,
  notification_time text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "본인 프로필만 조회/수정"
  on public.profiles
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 회원가입 시 profiles 자동 생성 트리거
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (user_id, nickname)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- habits
create table public.habits (
  habit_id    uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(user_id) on delete cascade,
  name        text not null check (char_length(name) <= 30),
  order_index integer not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now()
);

alter table public.habits enable row level security;

create policy "본인 습관만 접근"
  on public.habits
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- habit_logs
create table public.habit_logs (
  log_id       uuid primary key default gen_random_uuid(),
  habit_id     uuid not null references public.habits(habit_id) on delete cascade,
  date         date not null,
  is_done      boolean not null default false,
  completed_at timestamptz,
  unique (habit_id, date)
);

alter table public.habit_logs enable row level security;

create policy "본인 로그만 접근"
  on public.habit_logs
  for all
  using (
    exists (
      select 1 from public.habits h
      where h.habit_id = habit_logs.habit_id
        and h.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.habits h
      where h.habit_id = habit_logs.habit_id
        and h.user_id = auth.uid()
    )
  );

-- 인덱스
create index on public.habits(user_id, is_active);
create index on public.habit_logs(habit_id, date);
