/**
 * 1318내신닷컴 - PDF 자료 기반 문제은행 추출 + 쌍둥이 문항 자동 생성 엔진 (무의존성 Node ESM)
 * - 환경변수: GEMINI_API_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (선택: GEMINI_MODEL)
 * - Gemini 모델: gemini-3.5-flash-lite (responseMimeType: "application/json")
 * - 중복 생성 방지: 이미 저장된 materialId는 HTTP 409 및 고정 안내 문구 반환
 */

export const DUPLICATE_MESSAGE = '이미 문제은행 DB와 변형 문항이 생성된 자료입니다.';
export const POLICE_ACADEMY_EXCLUDED_MESSAGE = '사관학교·경찰대학 자료는 원본 자료 전용으로 DB+변형 자동 생성을 지원하지 않습니다.';

export function isPoliceOrAcademyProduct(product) {
  if (!product) return false;
  const hay = `${product.id || ''} ${product.subject || ''} ${product.category || ''} ${product.ebs_part || ''} ${product.ebsPart || ''} ${product.title || ''}`;
  return /사관학교|경찰대|^p_pol_|\sp_pol_|^p_acad_|\sp_acad_/i.test(hay);
}
export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
export const MAX_PDF_BYTES = 20 * 1024 * 1024; // 20MB (Gemini inline_data 안전 한도)

const CIRCLED = ['①', '②', '③', '④', '⑤'];
const VALID_LEVELS = new Set(['하', '중', '중상', '상']);
const VALID_SUBJECTS = new Set(['국어', '영어', '수학', '과학', '사회', '한국사']);

const SERIES_BY_PRODUCT_PREFIX = [
  // 천재(노·정) 및 비상(박영민·박현숙) 기존 일괄 탑재 상품 -> legacy source_file 매핑
  { re: /^p_mid(\d)(\d)_(no|jh)_(\d+_\d+)(?:_s([1-4]))?$/, build: m => {
    const pub = m[3] === 'no' ? `nomi_${m[1]}_${m[2]}` : `jeong_${m[1]}_${m[2]}`;
    const code = m[4];
    return m[5] ? [`mid_kor_stage4__${pub}__${code}`] : [`mid_kor__${pub}__${code}`, `mid_kor_stage4__${pub}__${code}`];
  }},
  { re: /^p_vmid(\d)(\d)_(pym|phs)_(\d+_\d+)(?:_s([1-4]))?$/, build: m => {
    const pub = `v${m[3]}_${m[1]}_${m[2]}`;
    const code = m[4];
    return m[5] ? [`mid_kor_stage4__${pub}__${code}`] : [`mid_kor__${pub}__${code}`, `mid_kor_stage4__${pub}__${code}`];
  }}
];

export class ApiError extends Error {
  constructor(status, message, code = 'API_ERROR', extra = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.extra = extra;
  }
}

export function getEnvConfig(env = process.env) {
  const supabaseUrl = String(env.SUPABASE_URL || '').replace(/\/+$/, '');
  const serviceKey = String(env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_SECRET_KEY || '').trim();
  const geminiKey = String(env.GEMINI_API_KEY || '').trim();
  const geminiModel = String(env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL).trim() || DEFAULT_GEMINI_MODEL;
  const geminiBaseUrl = String(env.GEMINI_API_BASE_URL || 'https://generativelanguage.googleapis.com').replace(/\/+$/, '');
  return { supabaseUrl, serviceKey, geminiKey, geminiModel, geminiBaseUrl };
}

function supaHeaders(serviceKey, extra = {}) {
  return {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    ...extra
  };
}

function isMissingTableError(status, bodyText) {
  if (status === 404) return true;
  const txt = String(bodyText || '');
  return txt.includes('42P01') || txt.includes('PGRST205') || txt.includes('does not exist');
}

export function resolveLegacySourceFiles(materialId) {
  const id = String(materialId || '').trim();
  if (!id) return [];
  const out = new Set([id]);
  for (const rule of SERIES_BY_PRODUCT_PREFIX) {
    const m = id.match(rule.re);
    if (m) {
      for (const sf of rule.build(m)) out.add(sf);
    }
  }
  return Array.from(out);
}

function mapSourceFileToMaterialIds(sourceFile) {
  const sf = String(sourceFile || '').trim();
  if (!sf) return [];
  const ids = [sf];
  const m1 = sf.match(/^mid_kor__(nomi|jeong)_(\d)_(\d)__(\d+_\d+)$/);
  if (m1) {
    const pub = m1[1] === 'nomi' ? 'no' : 'jh';
    ids.push(`p_mid${m1[2]}${m1[3]}_${pub}_${m1[4]}`);
  }
  const m2 = sf.match(/^mid_kor_stage4__(nomi|jeong)_(\d)_(\d)__(\d+_\d+)$/);
  if (m2) {
    const pub = m2[1] === 'nomi' ? 'no' : 'jh';
    const base = `p_mid${m2[2]}${m2[3]}_${pub}_${m2[4]}`;
    ids.push(base, `${base}_s1`, `${base}_s2`, `${base}_s3`, `${base}_s4`);
  }
  const m3 = sf.match(/^mid_kor__v(pym|phs)_(\d)_(\d)__(\d+_\d+)$/);
  if (m3) {
    ids.push(`p_vmid${m3[2]}${m3[3]}_${m3[1]}_${m3[4]}`);
  }
  const m4 = sf.match(/^mid_kor_stage4__v(pym|phs)_(\d)_(\d)__(\d+_\d+)$/);
  if (m4) {
    const base = `p_vmid${m4[2]}${m4[3]}_${m4[1]}_${m4[4]}`;
    ids.push(base, `${base}_s1`, `${base}_s2`, `${base}_s3`, `${base}_s4`);
  }
  return ids;
}

export function normalizeSubject(raw) {
  const s = String(raw || '').trim();
  if (s === '통합과학' || s === '중등과학' || s.includes('과학')) return '과학';
  if (s === '통합사회' || s === '중등사회' || s.includes('사회')) return '사회';
  if (s.includes('국어') || s.includes('사관') || s.includes('경찰')) return '국어';
  if (s.includes('영어')) return '영어';
  if (s.includes('수학')) return '수학';
  if (s.includes('한국사') || s.includes('역사')) return '한국사';
  return VALID_SUBJECTS.has(s) ? s : '국어';
}

export function inferCourse(product) {
  const grade = String(product?.grade || '').trim();
  const sem = String(product?.semester || '').trim();
  const subject = normalizeSubject(product?.subject);
  if (/^중[123]$/.test(grade)) {
    const term = sem.includes('2') ? '2' : '1';
    return `${grade}-${term}`;
  }
  if (grade === '고1') {
    const term = sem.includes('2') ? '2' : '1';
    if (subject === '국어') return `공통국어${term}`;
    if (subject === '영어') return `공통영어${term}`;
    if (subject === '수학') return `공통수학${term}`;
    if (subject === '과학') return `통합과학${term}`;
    if (subject === '사회') return `통합사회${term}`;
  }
  return grade || subject;
}

export function normalizeLevel(raw) {
  const s = String(raw || '').trim();
  if (VALID_LEVELS.has(s)) return s;
  if (s.includes('중하') || s === '하') return '하';
  if (s.includes('중상')) return '중상';
  if (s.includes('상') || s.includes('킬러') || s.includes('심화')) return '상';
  return '중';
}

export function normalizeChoices(rawChoices, type) {
  if (type === '서술형') return [];
  const arr = Array.isArray(rawChoices) ? rawChoices : [];
  return arr
    .map((c, idx) => {
      const cleaned = String(c ?? '').replace(/^\s*(?:[①②③④⑤]|[1-5][.)])\s*/, '').trim();
      if (!cleaned) return '';
      const mark = CIRCLED[idx] || `${idx + 1}.`;
      return `${mark} ${cleaned}`;
    })
    .filter(Boolean)
    .slice(0, 5);
}

export function normalizeWorkTitle(raw) {
  let s = String(raw || '').trim();
  if (!s) return '';
  s = s.replace(/^[〈<《「『[\s]+/, '').replace(/[〉>》」』\]\s]+$/, '').trim();
  s = s.replace(/\([\u3400-\u9FFF\uF900-\uFAFF\s·,]+\)/g, '').replace(/\s+/g, ' ').trim();
  if (!s || /^(?:없음|해당\s*없음|미지정|none|null|-|중략|이하\s*생략|상략|후략|생략|앞부분\s*줄거리|뒷부분\s*줄거리|줄거리|전문|발췌|참고|예시|사례|활동|학습\s*활동|학습\s*활동지|학습\s*자료|참고\s*자료|읽기\s*자료|보충\s*자료|표준\s*발음|표준\s*발음법|한글\s*맞춤법)$/i.test(s)) return '';
  if (/^(?:보기|조건|자료|설문|문항|질문|활동|단계|표|그림|그래프|사례)\s*(?:\d+|[A-Za-z가-하])?$/i.test(s)) return '';
  if (/^(?:제\s*)?\d+\s*(?:장|부|막|절|연|수|문단)$/.test(s)) return '';
  return s.slice(0, 60);
}

const VALID_TOPIC_DOMAINS = new Set(['인문·철학', '사회·경제·법', '과학·기술', '예술·문화', '융합·매체', '문학', '문법·화작']);
const VALID_SKILL_TAGS = new Set(['<보기> 적용', '표현·전개', '내용 일치', '어휘·문법', '서술·요약']);

export function normalizeTopicDomain(raw) {
  const s = String(raw || '').replace(/\s+/g, '').trim();
  if (!s || /^(?:없음|해당없음|none|null|-)$/i.test(s)) return '';
  if (VALID_TOPIC_DOMAINS.has(s)) return s;
  if (s.includes('문학')) return '문학';
  if (s.includes('문법') || s.includes('화법') || s.includes('작문') || s.includes('화작') || s.includes('언어')) return '문법·화작';
  if (s.includes('인문') || s.includes('철학') || s.includes('역사') || s.includes('사상')) return '인문·철학';
  if (s.includes('사회') || s.includes('경제') || s.includes('법') || s.includes('정치') || s.includes('윤리')) return '사회·경제·법';
  if (s.includes('과학') || s.includes('기술') || s.includes('생명') || s.includes('물리') || s.includes('공학') || s.includes('AI')) return '과학·기술';
  if (s.includes('예술') || s.includes('문화') || s.includes('음악') || s.includes('미술') || s.includes('영화') || s.includes('건축')) return '예술·문화';
  if (s.includes('융합') || s.includes('매체') || s.includes('복합')) return '융합·매체';
  return '';
}

export function normalizeSkillTag(raw) {
  const s = String(raw || '').trim();
  if (!s || /^(?:없음|해당\s*없음|none|null|-)$/i.test(s)) return '';
  if (VALID_SKILL_TAGS.has(s)) return s;
  if (s.includes('보기') || s.includes('적용') || s.includes('비교')) return '<보기> 적용';
  if (s.includes('표현') || s.includes('전개') || s.includes('화법') || s.includes('어조') || s.includes('서술상') || s.includes('특징')) return '표현·전개';
  if (s.includes('어휘') || s.includes('문법') || s.includes('음운') || s.includes('품사') || s.includes('맞춤법') || s.includes('발음')) return '어휘·문법';
  if (s.includes('서술') || s.includes('요약') || s.includes('주제')) return '서술·요약';
  if (s.includes('일치') || s.includes('이해') || s.includes('추론') || s.includes('파악')) return '내용 일치';
  return '';
}

export function inferExamYear(rawYear, product) {
  const y = Number(rawYear);
  if (Number.isInteger(y) && y >= 2000 && y <= 2099) return y;
  const hay = `${product?.title || ''} ${product?.school || ''} ${product?.id || ''}`;
  const m = hay.match(/\b(20[12]\d)\b/);
  return m ? Number(m[1]) : null;
}

const OPTIONAL_CLASSIFICATION_COLS = ['work_title', 'topic_domain', 'skill_tag'];

function findMissingOptionalColumns(status, bodyText) {
  if (status !== 400 && status !== 404) return [];
  const txt = String(bodyText || '');
  if (!txt.includes('PGRST204') && !txt.includes('column') && !txt.includes('schema cache')) return [];
  return OPTIONAL_CLASSIFICATION_COLS.filter(col => txt.includes(col));
}

async function insertQuestionsWithFallback(supabaseUrl, serviceKey, payloads, label) {
  const send = (body) => fetch(`${supabaseUrl}/rest/v1/questions`, {
    method: 'POST',
    headers: supaHeaders(serviceKey, {
      'Content-Type': 'application/json',
      Prefer: 'return=representation'
    }),
    body: JSON.stringify(body)
  });

  let current = payloads;
  const removedCols = new Set();
  for (let attempt = 0; attempt <= OPTIONAL_CLASSIFICATION_COLS.length; attempt++) {
    const resp = await send(current);
    if (resp.ok) return await resp.json();
    const errTxt = await resp.text();
    const missing = findMissingOptionalColumns(resp.status, errTxt).filter(c => !removedCols.has(c));
    if (!missing.length) {
      throw new ApiError(500, `${label} DB 저장 실패 (HTTP ${resp.status}): ${errTxt.slice(0, 240)}`, `DB_INSERT_${label}_FAILED`);
    }
    for (const col of missing) removedCols.add(col);
    current = payloads.map(row => {
      const next = { ...row };
      const prefixes = [];
      if (removedCols.has('work_title') && next.work_title) prefixes.push(`[작품:${next.work_title}]`);
      if (removedCols.has('topic_domain') && next.topic_domain) prefixes.push(`[제재:${next.topic_domain}]`);
      for (const col of removedCols) delete next[col];
      if (prefixes.length) {
        let tag = String(next.concept_tag || '').trim();
        for (const px of prefixes) {
          if (!tag.includes(px)) tag = tag ? `${px} ${tag}` : px;
        }
        next.concept_tag = tag.slice(0, 60);
      }
      return next;
    });
  }
  throw new ApiError(500, `${label} DB 저장 실패 (재시도 한도 초과)`, `DB_INSERT_${label}_FAILED`);
}

export function ensureTwinPrefix(stem) {
  const s = String(stem || '').trim();
  if (!s) return '[변형] 변형 문항';
  if (s.startsWith('[변형]')) return s;
  if (s.startsWith('[쌍둥이]')) return s.replace(/^\[쌍둥이\]\s*/, '[변형] ');
  return `[변형] ${s}`;
}

export async function verifyAdminToken(authHeader, env = process.env) {
  const { supabaseUrl, serviceKey } = getEnvConfig(env);
  if (!supabaseUrl || !serviceKey) {
    throw new ApiError(500, '서버 DB 환경변수(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)가 설정되지 않았습니다.', 'ENV_MISSING');
  }
  const m = String(authHeader || '').match(/^Bearer\s+(.+)$/i);
  const token = m ? m[1].trim() : '';
  if (!token) {
    throw new ApiError(401, '관리자 인증 토큰이 필요합니다.', 'UNAUTHORIZED');
  }

  const userResp = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${token}`
    }
  });
  if (!userResp.ok) {
    throw new ApiError(401, '유효하지 않거나 만료된 로그인 세션입니다.', 'UNAUTHORIZED');
  }
  const user = await userResp.json();
  if (!user || !user.id) {
    throw new ApiError(401, '사용자 정보를 확인할 수 없습니다.', 'UNAUTHORIZED');
  }

  const profResp = await fetch(
    `${supabaseUrl}/rest/v1/profiles?select=id,role&id=eq.${encodeURIComponent(user.id)}&limit=1`,
    { headers: supaHeaders(serviceKey) }
  );
  if (!profResp.ok) {
    throw new ApiError(500, '관리자 권한 조회에 실패했습니다.', 'PROFILE_LOOKUP_FAILED');
  }
  const profiles = await profResp.json();
  const profile = Array.isArray(profiles) ? profiles[0] : null;
  if (!profile || profile.role !== 'admin') {
    throw new ApiError(403, '관리자 계정만 실행할 수 있는 기능입니다.', 'FORBIDDEN');
  }
  return user;
}

export async function checkAlreadyExtracted(materialId, env = process.env) {
  const { supabaseUrl, serviceKey } = getEnvConfig(env);

  // 1) material_extractions 이력 테이블 확인 (테이블 미생성 시 무시)
  try {
    const extResp = await fetch(
      `${supabaseUrl}/rest/v1/material_extractions?select=material_id,original_count,twin_count&material_id=eq.${encodeURIComponent(materialId)}&limit=1`,
      { headers: supaHeaders(serviceKey) }
    );
    if (extResp.ok) {
      const extRows = await extResp.json();
      if (Array.isArray(extRows) && extRows.length > 0) {
        return {
          extracted: true,
          originalCount: Number(extRows[0].original_count) || 0,
          twinCount: Number(extRows[0].twin_count) || 0
        };
      }
    } else {
      const txt = await extResp.text();
      if (!isMissingTableError(extResp.status, txt)) {
        console.warn('material_extractions 조회 경고:', extResp.status, txt.slice(0, 180));
      }
    }
  } catch (err) {
    console.warn('material_extractions 조회 예외:', err?.message || err);
  }

  // 2) questions 테이블 source_file 중복 확인 (legacy 매핑 포함)
  const candidates = resolveLegacySourceFiles(materialId);
  if (!candidates.length) return { extracted: false };
  const inClause = `(${candidates.map(v => `"${String(v).replace(/"/g, '')}"`).join(',')})`;
  const qResp = await fetch(
    `${supabaseUrl}/rest/v1/questions?select=id,source_file,source_type,twin_index&source_file=in.${encodeURIComponent(inClause)}&limit=1`,
    { headers: supaHeaders(serviceKey) }
  );
  if (!qResp.ok) {
    const txt = await qResp.text();
    throw new ApiError(500, `문제은행 중복 확인 실패 (HTTP ${qResp.status}): ${txt.slice(0, 180)}`, 'DUPLICATE_CHECK_FAILED');
  }
  const rows = await qResp.json();
  if (Array.isArray(rows) && rows.length > 0) {
    return { extracted: true, sourceFile: rows[0].source_file };
  }
  return { extracted: false };
}

export async function getExtractedMaterialStatus(env = process.env) {
  const { supabaseUrl, serviceKey } = getEnvConfig(env);
  if (!supabaseUrl || !serviceKey) {
    throw new ApiError(500, '서버 DB 환경변수(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)가 설정되지 않았습니다.', 'ENV_MISSING');
  }

  const extractedSet = new Set();
  const counts = {};

  // 1) material_extractions 조회 (best-effort)
  try {
    const extResp = await fetch(
      `${supabaseUrl}/rest/v1/material_extractions?select=material_id,original_count,twin_count,extracted_at&limit=5000`,
      { headers: supaHeaders(serviceKey) }
    );
    if (extResp.ok) {
      const rows = await extResp.json();
      for (const r of (Array.isArray(rows) ? rows : [])) {
        if (r && r.material_id) {
          extractedSet.add(r.material_id);
          counts[r.material_id] = {
            originalCount: Number(r.original_count) || 0,
            twinCount: Number(r.twin_count) || 0,
            extractedAt: r.extracted_at || null
          };
        }
      }
    } else {
      const txt = await extResp.text();
      if (!isMissingTableError(extResp.status, txt)) {
        console.warn('material_extractions 목록 조회 경고:', extResp.status, txt.slice(0, 180));
      }
    }
  } catch (err) {
    console.warn('material_extractions 목록 조회 예외:', err?.message || err);
  }

  // 2) questions 테이블 source_file 집계 (페이지네이션으로 누락 방지)
  const qResp = await fetch(
    `${supabaseUrl}/rest/v1/questions?select=source_file,source_type,twin_index&source_file=not.is.null&limit=1000`,
    { headers: supaHeaders(serviceKey) }
  );
  if (qResp.ok) {
    const rows = await qResp.json();
    const sfStats = {};
    for (const r of (Array.isArray(rows) ? rows : [])) {
      const sf = String(r?.source_file || '').trim();
      if (!sf) continue;
      if (!sfStats[sf]) sfStats[sf] = { originalCount: 0, twinCount: 0 };
      if (r.source_type === '쌍둥이변형' || Number(r.twin_index) > 0) {
        sfStats[sf].twinCount += 1;
      } else {
        sfStats[sf].originalCount += 1;
      }
    }
    for (const [sf, st] of Object.entries(sfStats)) {
      for (const mid of mapSourceFileToMaterialIds(sf)) {
        extractedSet.add(mid);
        if (!counts[mid]) counts[mid] = st;
      }
    }
  }

  return {
    ok: true,
    extractedIds: Array.from(extractedSet),
    counts
  };
}

function buildGeminiPrompt(product) {
  return [
    '당신은 대한민국 중·고등학교 내신 및 수능 출제위원급 문항 구조화 전문가입니다.',
    `첨부된 PDF 자료(제목: ${product.title || ''}, 학년: ${product.grade || ''}, 과목: ${product.subject || ''}, 단원: ${product.unit || ''})에서 지문과 문항을 정밀하게 추출하고, 각 문항마다 동일한 개념·난이도의 유사·변형 문항을 정확히 1개씩 생성하세요.`,
    '',
    '반드시 아래 JSON 스키마로만 응답하세요 (마크다운 코드블록 금지):',
    '{',
    '  "questions": [',
    '    {',
    '      "passage": "문항에 해당하는 지문 원문 (지문이 없으면 빈 문자열)",',
    '      "unit": "대단원/단원명",',
    '      "sub_unit": "소단원/영역명",',
    '      "work_title": "국어 문학 작품명과 작가 (예: 소나기(황순원), 방문객(정현종). 문학 작품이 아닌 비문학·문법·타과목은 빈 문자열, 한자 병기 제거)",',
    '      "topic_domain": "인문·철학 | 사회·경제·법 | 과학·기술 | 예술·문화 | 융합·매체 | 문학 | 문법·화작 (국어가 아니면 빈 문자열)",',
    '      "skill_tag": "<보기> 적용 | 표현·전개 | 내용 일치 | 어휘·문법 | 서술·요약",',
    '      "exam_year": 2026,',
    '      "type": "객관식 또는 서술형",',
    '      "level": "하 | 중 | 중상 | 상",',
    '      "stem": "원본 문항 발문",',
    '      "choices": ["① 선지1", "② 선지2", "③ 선지3", "④ 선지4", "⑤ 선지5"],',
    '      "answer": "객관식은 ①~⑤ 중 하나, 서술형은 모범답안",',
    '      "explanation": "핵심 원리와 오답 이유를 포함한 상세 해설",',
    '      "concept_tag": "핵심 개념 짧은 태그 (15자 이내)",',
    '      "avoid_tip": "오답 피하기 팁",',
    '      "twin": {',
    '        "passage": "변형 지문 또는 동일 지문 (필요 시 빈 문자열)",',
    '        "type": "객관식 또는 서술형",',
    '        "level": "하 | 중 | 중상 | 상",',
    '        "stem": "[변형] 유사·변형 문항 발문",',
    '        "choices": ["① 변형선지1", "② 변형선지2", "③ 변형선지3", "④ 변형선지4", "⑤ 변형선지5"],',
    '        "answer": "객관식은 ①~⑤ 중 하나, 서술형은 모범답안",',
    '        "explanation": "변형 문항 상세 해설",',
    '        "concept_tag": "핵심 개념 짧은 태그",',
    '        "avoid_tip": "변형 문항 오답 피하기 팁"',
    '      }',
    '    }',
    '  ]',
    '}',
    '',
    '필수 규칙:',
    '1. 모든 객관식 문항과 변형 객관식 문항은 반드시 5지선다(①~⑤)로 구성하세요.',
    '2. 서술형 문항의 choices는 빈 배열 []로 두세요.',
    '3. 모든 twin.stem 은 반드시 "[변형] " 로 시작해야 합니다.',
    '4. 자료에 수록된 문항이 많으면 핵심 문항 최대 30개까지 품질을 유지해 추출하세요.',
    '5. 국어 문항은 단원명(unit)·영역(sub_unit)·작품명(work_title)·비문학 제재/갈래(topic_domain)·출제 스킬(skill_tag)·기출 연도(exam_year)를 모두 채우세요. 비문학 지문은 work_title을 비우고 topic_domain에 5대 제재 중 하나를 넣으세요.'
  ].join('\n');
}

function parseGeminiJson(rawText) {
  const txt = String(rawText || '').trim();
  if (!txt) throw new ApiError(502, 'Gemini API 응답이 비어 있습니다.', 'GEMINI_EMPTY');
  const stripped = txt.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  let parsed;
  try {
    parsed = JSON.parse(stripped);
  } catch (e) {
    throw new ApiError(502, `Gemini JSON 파싱 실패: ${e.message}`, 'GEMINI_BAD_JSON');
  }
  const items = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.questions) ? parsed.questions : []);
  if (!items.length) {
    throw new ApiError(502, 'PDF에서 추출된 문항이 없습니다.', 'NO_QUESTIONS_EXTRACTED');
  }
  return items;
}

export async function extractQuestionsForMaterial(materialId, env = process.env) {
  const id = String(materialId || '').trim();
  if (!id) {
    throw new ApiError(400, 'materialId가 필요합니다.', 'MISSING_MATERIAL_ID');
  }

  const { supabaseUrl, serviceKey, geminiKey, geminiModel, geminiBaseUrl } = getEnvConfig(env);
  if (!supabaseUrl || !serviceKey) {
    throw new ApiError(500, '서버 DB 환경변수(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)가 설정되지 않았습니다.', 'ENV_MISSING');
  }
  if (!geminiKey) {
    throw new ApiError(500, 'GEMINI_API_KEY 환경변수가 설정되지 않았습니다.', 'ENV_MISSING');
  }

  // 1) 중복 생성 선제 차단 (Gemini 호출 전)
  const dup = await checkAlreadyExtracted(id, env);
  if (dup.extracted) {
    throw new ApiError(409, DUPLICATE_MESSAGE, 'ALREADY_EXTRACTED', {
      materialId: id,
      originalCount: dup.originalCount || 0,
      twinCount: dup.twinCount || 0
    });
  }

  // 2) 상품/파일 메타 조회 및 PDF 여부 확인
  const [prodResp, fileResp] = await Promise.all([
    fetch(`${supabaseUrl}/rest/v1/products?select=*&id=eq.${encodeURIComponent(id)}&limit=1`, { headers: supaHeaders(serviceKey) }),
    fetch(`${supabaseUrl}/rest/v1/product_files?select=product_id,file_path,file_name&product_id=eq.${encodeURIComponent(id)}&limit=1`, { headers: supaHeaders(serviceKey) })
  ]);
  if (!prodResp.ok) {
    throw new ApiError(500, `상품 조회 실패 (HTTP ${prodResp.status})`, 'PRODUCT_LOOKUP_FAILED');
  }
  const prodRows = await prodResp.json();
  const product = Array.isArray(prodRows) ? prodRows[0] : null;
  if (!product) {
    throw new ApiError(404, `해당 자료(${id})를 찾을 수 없습니다.`, 'NOT_FOUND');
  }
  if (isPoliceOrAcademyProduct(product)) {
    throw new ApiError(400, POLICE_ACADEMY_EXCLUDED_MESSAGE, 'POLICE_ACADEMY_EXCLUDED');
  }

  const fileRows = fileResp.ok ? await fileResp.json() : [];
  const fileRow = Array.isArray(fileRows) ? fileRows[0] : null;
  if (!fileRow || !fileRow.file_path) {
    throw new ApiError(404, '해당 자료에 업로드된 PDF 파일이 없습니다.', 'FILE_NOT_FOUND');
  }
  const isPdf = String(fileRow.file_path).toLowerCase().endsWith('.pdf') ||
    String(fileRow.file_name || '').toLowerCase().endsWith('.pdf');
  if (!isPdf) {
    throw new ApiError(400, 'PDF 파일 자료만 문제은행 추출 및 변형 생성을 지원합니다.', 'NOT_PDF');
  }

  // 3) Supabase Storage 에서 PDF 다운로드
  const encodedPath = String(fileRow.file_path).split('/').map(s => encodeURIComponent(s)).join('/');
  const pdfResp = await fetch(`${supabaseUrl}/storage/v1/object/materials/${encodedPath}`, {
    headers: supaHeaders(serviceKey)
  });
  if (!pdfResp.ok) {
    throw new ApiError(502, `PDF 파일 다운로드 실패 (HTTP ${pdfResp.status})`, 'STORAGE_DOWNLOAD_FAILED');
  }
  const pdfBuf = Buffer.from(await pdfResp.arrayBuffer());
  if (!pdfBuf.length) {
    throw new ApiError(502, '다운로드한 PDF 파일이 비어 있습니다.', 'EMPTY_PDF');
  }
  if (pdfBuf.length > MAX_PDF_BYTES) {
    throw new ApiError(413, 'PDF 파일 크기가 20MB를 초과하여 자동 추출할 수 없습니다.', 'PDF_TOO_LARGE');
  }

  // 4) Gemini API 호출 (gemini-3.5-flash-lite, responseMimeType: "application/json")
  const geminiUrl = `${geminiBaseUrl}/v1beta/models/${encodeURIComponent(geminiModel)}:generateContent?key=${encodeURIComponent(geminiKey)}`;
  const geminiBody = {
    contents: [
      {
        parts: [
          {
            inline_data: {
              mime_type: 'application/pdf',
              data: pdfBuf.toString('base64')
            }
          },
          { text: buildGeminiPrompt(product) }
        ]
      }
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.2
    }
  };
  const gResp = await fetch(geminiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(geminiBody)
  });
  if (!gResp.ok) {
    const errTxt = await gResp.text();
    throw new ApiError(502, `Gemini API 호출 실패 (HTTP ${gResp.status}): ${errTxt.slice(0, 240)}`, 'GEMINI_FAILED');
  }
  const gJson = await gResp.json();
  const rawText = gJson?.candidates?.[0]?.content?.parts?.map(p => p?.text || '').join('\n') || '';
  const extractedItems = parseGeminiJson(rawText);

  // 5) DB 저장용 정규화 (원본 + 쌍둥이 1개씩)
  const subject = normalizeSubject(product.subject);
  const grade = String(product.grade || '고1').trim();
  const course = inferCourse(product);
  const baseUnit = String(product.unit || '').trim();
  const publisher = String(product.publisher || '1318내신닷컴').trim();
  const semester = product.semester ? String(product.semester).trim() : null;
  const schoolName = String(product.school || product.title || '').slice(0, 120);

  const originalPayloads = [];
  const twinDrafts = [];

  for (const item of extractedItems) {
    const stem = String(item?.stem || '').trim();
    if (!stem) continue;
    const type = String(item?.type || '').includes('서술') ? '서술형' : '객관식';
    const level = normalizeLevel(item?.level);
    const passage = String(item?.passage || '').trim();
    const choices = normalizeChoices(item?.choices, type);
    const unit = String(item?.unit || baseUnit || '기타').trim();
    const subUnit = String(item?.sub_unit || '').trim();
    const workTitle = normalizeWorkTitle(item?.work_title || '');
    const topicDomain = normalizeTopicDomain(item?.topic_domain || '');
    const skillTag = normalizeSkillTag(item?.skill_tag || '');
    const examYear = inferExamYear(item?.exam_year, product);

    originalPayloads.push({
      subject,
      grade,
      course,
      publisher,
      unit,
      sub_unit: subUnit || null,
      work_title: workTitle || null,
      topic_domain: topicDomain || null,
      skill_tag: skillTag || null,
      passage,
      level,
      type,
      stem,
      choices,
      answer: String(item?.answer || '').trim(),
      explanation: String(item?.explanation || '').trim() || '교과 핵심 원리를 적용하여 풀이합니다.',
      source_file: id,
      source_type: '학교기출',
      parent_question_id: null,
      twin_index: 0,
      school_name: schoolName,
      exam_year: examYear,
      semester,
      concept_tag: String(item?.concept_tag || '').slice(0, 30) || null,
      avoid_tip: String(item?.avoid_tip || '').trim() || null
    });

    const t = item?.twin || {};
    const tType = String(t?.type || type).includes('서술') ? '서술형' : '객관식';
    const tChoices = normalizeChoices(t?.choices || choices, tType);
    twinDrafts.push({
      subject,
      grade,
      course,
      publisher,
      unit,
      sub_unit: subUnit || null,
      work_title: normalizeWorkTitle(t?.work_title || workTitle) || null,
      topic_domain: normalizeTopicDomain(t?.topic_domain || topicDomain) || null,
      skill_tag: normalizeSkillTag(t?.skill_tag || skillTag) || null,
      passage: String(t?.passage ?? passage).trim(),
      level: normalizeLevel(t?.level || level),
      type: tType,
      stem: ensureTwinPrefix(t?.stem || `${stem} (변형)`),
      choices: tChoices,
      answer: String(t?.answer || item?.answer || '').trim(),
      explanation: String(t?.explanation || item?.explanation || '').trim() || '원본 문항의 핵심 개념을 응용하여 풀이합니다.',
      source_file: id,
      source_type: '쌍둥이변형',
      twin_index: 1,
      school_name: schoolName,
      exam_year: examYear,
      semester,
      concept_tag: String(t?.concept_tag || item?.concept_tag || '').slice(0, 30) || null,
      avoid_tip: String(t?.avoid_tip || item?.avoid_tip || '').trim() || null
    });
  }

  if (!originalPayloads.length) {
    throw new ApiError(502, '유효한 문항을 추출하지 못했습니다.', 'NO_VALID_QUESTIONS');
  }

  // 원본 INSERT (return=representation 으로 parent_question_id 확보, work_title 컬럼 미생성 시 안전 폴백)
  const insertedOrigs = await insertQuestionsWithFallback(supabaseUrl, serviceKey, originalPayloads, 'ORIG');
  const twinPayloads = twinDrafts.map((td, idx) => ({
    ...td,
    parent_question_id: insertedOrigs[idx]?.id || null
  }));

  // 변형 INSERT
  const insertedTwins = await insertQuestionsWithFallback(supabaseUrl, serviceKey, twinPayloads, 'TWIN');

  // material_extractions 이력 저장 (best-effort)
  try {
    await fetch(`${supabaseUrl}/rest/v1/material_extractions?on_conflict=material_id`, {
      method: 'POST',
      headers: supaHeaders(serviceKey, {
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal'
      }),
      body: JSON.stringify([{
        material_id: id,
        original_count: insertedOrigs.length,
        twin_count: insertedTwins.length,
        model: geminiModel
      }])
    });
  } catch (err) {
    console.warn('material_extractions 기록 실패 (무시 가능):', err?.message || err);
  }

  return {
    ok: true,
    materialId: id,
    originalCount: insertedOrigs.length,
    twinCount: insertedTwins.length,
    totalCount: insertedOrigs.length + insertedTwins.length,
    model: geminiModel,
    message: `문제은행 DB 저장 및 변형 생성 완료 (원본 ${insertedOrigs.length}문항 + 변형 ${insertedTwins.length}문항)`
  };
}
