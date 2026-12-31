-- 국어 문항 작품별 분류 컬럼 추가 (단원·영역별 + 작품별 이중 분류 지원)
-- Supabase Dashboard > SQL Editor에서 1회 실행하세요.
ALTER TABLE public.questions
  ADD COLUMN IF NOT EXISTS work_title text;

CREATE INDEX IF NOT EXISTS idx_questions_work_title
  ON public.questions (work_title)
  WHERE work_title IS NOT NULL;
