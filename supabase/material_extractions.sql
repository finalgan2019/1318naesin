-- ============================================================
-- 1318내신닷컴 PDF 자료별 문제은행 추출 / 쌍둥이 생성 이력 테이블
-- - 중복 생성 방지 및 관리자 페이지 [탑재 완료] 상태 표시용
-- - Supabase SQL Editor에서 실행하세요. (기존 데이터 안전 보존)
-- ============================================================

create index if not exists idx_questions_source_file
  on public.questions (source_file);

create table if not exists public.material_extractions (
  material_id text primary key,
  original_count integer not null default 0,
  twin_count integer not null default 0,
  model text,
  extracted_at timestamptz not null default now()
);

alter table public.material_extractions enable row level security;

drop policy if exists "Admins can read material_extractions" on public.material_extractions;
create policy "Admins can read material_extractions"
  on public.material_extractions for select
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

drop policy if exists "Admins can manage material_extractions" on public.material_extractions;
create policy "Admins can manage material_extractions"
  on public.material_extractions for all
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  )
  with check (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

grant all on table public.material_extractions to service_role;
grant select, insert, update, delete on table public.material_extractions to authenticated;
