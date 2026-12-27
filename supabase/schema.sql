-- Supabase SQL Editor 에서 한 번 실행하세요.
-- 회원 프로필 테이블: 가입 시 이름/역할(student, academy, parent, teacher)/학원명·로고를 저장합니다.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  role text not null default 'student' check (role in ('student', 'academy', 'parent', 'teacher', 'admin')),
  academy_name text,
  academy_logo text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- 본인 프로필만 조회 가능
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

-- 본인 프로필(이름/학원명/학원 로고) 수정 허용 - role 자가 승격(admin 변경) 차단
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select p.role from public.profiles p where p.id = auth.uid())
  );

grant update (name, academy_name, academy_logo) on public.profiles to authenticated;

-- 가입 시 자동으로 프로필 생성
-- 주의: 역할은 'student', 'academy', 'parent', 'teacher'만 허용합니다. admin 은 DB에서 직접 지정하세요.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  meta_role text;
  safe_role text;
begin
  meta_role := coalesce(new.raw_user_meta_data->>'role', 'student');
  safe_role := case
    when meta_role in ('student', 'academy', 'parent', 'teacher') then meta_role
    else 'student'
  end;

  insert into public.profiles (id, name, role, academy_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', ''),
    safe_role,
    nullif(trim(coalesce(new.raw_user_meta_data->>'academy_name', '')), '')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
