-- Supabase SQL Editor 에서 한 번 실행하세요.
-- 회원가입 3유형(student / academy / parent) 및 학원 로고/학원명 저장 마이그레이션
-- (기존 'teacher', 'admin' 역할은 그대로 유지됩니다.)

-- 1) 학원명, 학원 로고(압축 Data URL 또는 이미지 URL) 컬럼 추가
alter table public.profiles add column if not exists academy_name text;
alter table public.profiles add column if not exists academy_logo text;

-- 2) 기존 role check 제약조건 안전 제거 후 재등록
do $$
declare
  c record;
begin
  for c in
    select conname
    from pg_constraint
    where conrelid = 'public.profiles'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%role%'
  loop
    execute format('alter table public.profiles drop constraint if exists %I', c.conname);
  end loop;
end $$;

alter table public.profiles
  add constraint profiles_role_check
  check (role in ('student', 'academy', 'parent', 'teacher', 'admin'));

-- 3) 본인 프로필(이름/학원명/학원 로고) 수정 허용 - role 자가 승격(admin 변경) 차단
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select p.role from public.profiles p where p.id = auth.uid())
  );

grant update (name, academy_name, academy_logo) on public.profiles to authenticated;

-- 4) 가입 시 자동 프로필 생성 트리거 업데이트
-- 주의: role은 student/academy/parent/teacher 만 허용하며, admin 은 DB에서 직접 지정합니다.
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
