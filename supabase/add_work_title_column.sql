-- 국어 문항 4축 다차원 분류 컬럼 추가 (단원·영역별 + 작품명 + 비문학 제재 + 출제 유형/스킬)
-- Supabase Dashboard > SQL Editor에서 1회 실행하세요.
ALTER TABLE public.questions
  ADD COLUMN IF NOT EXISTS work_title text,
  ADD COLUMN IF NOT EXISTS topic_domain text,
  ADD COLUMN IF NOT EXISTS skill_tag text;

CREATE INDEX IF NOT EXISTS idx_questions_work_title
  ON public.questions (work_title)
  WHERE work_title IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_questions_topic_domain
  ON public.questions (topic_domain)
  WHERE topic_domain IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_questions_subject_grade
  ON public.questions (subject, grade);
