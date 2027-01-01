/**
 * Supabase 연결 설정
 * - Supabase 프로젝트 생성 후 아래 두 값을 채워주세요. (Project Settings > API)
 * - SUPABASE_ANON_KEY 는 공개용(anon/public) 키만 넣습니다.
 * - service_role 키는 절대 여기에 넣지 마세요. (코드가 GitHub에 공개됩니다)
 */
window.APP_CONFIG = {
  SUPABASE_URL: 'https://ndcgddxnnplsiipzjqhe.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5kY2dkZHhubnBsc2lpcHpqcWhlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg3OTMxMjIsImV4cCI6MjExNDM2OTEyMn0.gpEd1PE_FA-PcJxsAQOas0A5OoFbnmHPK5g_gGZH-tU',
  // PDF 문제은행 추출 API 주소 (비워 두면 로컬은 /api/admin/extract-questions, 배포 환경은 Supabase Edge Function 자동 사용)
  EXTRACT_API_URL: ''
};
