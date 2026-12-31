// Supabase Edge Function: extract-questions
// 배포: supabase functions deploy extract-questions
// 시크릿 설정:
//   supabase secrets set GEMINI_API_KEY=... GEMINI_MODEL=gemini-3.5-flash-lite
// (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY 는 Supabase 런타임에서 자동 주입됨)

const DUPLICATE_MESSAGE = '이미 문제은행 DB와 변형 문항이 생성된 자료입니다.';
const POLICE_ACADEMY_EXCLUDED_MESSAGE = '사관학교·경찰대학 자료는 원본 자료 전용으로 DB+변형 자동 생성을 지원하지 않습니다.';

function isPoliceOrAcademyProduct(product: Record<string, unknown>): boolean {
  const hay = `${product.id || ''} ${product.subject || ''} ${product.category || ''} ${product.ebs_part || ''} ${product.ebsPart || ''} ${product.title || ''}`;
  return /사관학교|경찰대|^p_pol_|\sp_pol_|^p_acad_|\sp_acad_/i.test(hay);
}
const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
const MAX_PDF_BYTES = 20 * 1024 * 1024;
const CIRCLED = ['①', '②', '③', '④', '⑤'];
const VALID_LEVELS = new Set(['하', '중', '중상', '상']);
const VALID_SUBJECTS = new Set(['국어', '영어', '수학', '과학', '사회', '한국사']);

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type, apikey, x-client-info',
};

function jsonResp(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function resolveLegacySourceFiles(materialId: string): string[] {
  const id = String(materialId || '').trim();
  const out = new Set([id]);
  const m1 = id.match(/^p_mid(\d)(\d)_(no|jh)_(\d+_\d+)(?:_s([1-4]))?$/);
  if (m1) {
    const pub = m1[3] === 'no' ? `nomi_${m1[1]}_${m1[2]}` : `jeong_${m1[1]}_${m1[2]}`;
    if (!m1[5]) out.add(`mid_kor__${pub}__${m1[4]}`);
    out.add(`mid_kor_stage4__${pub}__${m1[4]}`);
  }
  const m2 = id.match(/^p_vmid(\d)(\d)_(pym|phs)_(\d+_\d+)(?:_s([1-4]))?$/);
  if (m2) {
    const pub = `v${m2[3]}_${m2[1]}_${m2[2]}`;
    if (!m2[5]) out.add(`mid_kor__${pub}__${m2[4]}`);
    out.add(`mid_kor_stage4__${pub}__${m2[4]}`);
  }
  return Array.from(out);
}

function mapSourceFileToMaterialIds(sf: string): string[] {
  const ids = [sf];
  const m1 = sf.match(/^mid_kor__(nomi|jeong)_(\d)_(\d)__(\d+_\d+)$/);
  if (m1) ids.push(`p_mid${m1[2]}${m1[3]}_${m1[1] === 'nomi' ? 'no' : 'jh'}_${m1[4]}`);
  const m2 = sf.match(/^mid_kor_stage4__(nomi|jeong)_(\d)_(\d)__(\d+_\d+)$/);
  if (m2) {
    const base = `p_mid${m2[2]}${m2[3]}_${m2[1] === 'nomi' ? 'no' : 'jh'}_${m2[4]}`;
    ids.push(base, `${base}_s1`, `${base}_s2`, `${base}_s3`, `${base}_s4`);
  }
  const m3 = sf.match(/^mid_kor__v(pym|phs)_(\d)_(\d)__(\d+_\d+)$/);
  if (m3) ids.push(`p_vmid${m3[2]}${m3[3]}_${m3[1]}_${m3[4]}`);
  const m4 = sf.match(/^mid_kor_stage4__v(pym|phs)_(\d)_(\d)__(\d+_\d+)$/);
  if (m4) {
    const base = `p_vmid${m4[2]}${m4[3]}_${m4[1]}_${m4[4]}`;
    ids.push(base, `${base}_s1`, `${base}_s2`, `${base}_s3`, `${base}_s4`);
  }
  return ids;
}

function normalizeSubject(raw: string): string {
  const s = String(raw || '').trim();
  if (s === '통합과학' || s === '중등과학' || s.includes('과학')) return '과학';
  if (s === '통합사회' || s === '중등사회' || s.includes('사회')) return '사회';
  if (s.includes('국어') || s.includes('사관') || s.includes('경찰')) return '국어';
  if (s.includes('영어')) return '영어';
  if (s.includes('수학')) return '수학';
  if (s.includes('한국사') || s.includes('역사')) return '한국사';
  return VALID_SUBJECTS.has(s) ? s : '국어';
}

function inferCourse(product: Record<string, unknown>): string {
  const grade = String(product.grade || '').trim();
  const sem = String(product.semester || '').trim();
  const subject = normalizeSubject(String(product.subject || ''));
  if (/^중[123]$/.test(grade)) return `${grade}-${sem.includes('2') ? '2' : '1'}`;
  if (grade === '고1') {
    const t = sem.includes('2') ? '2' : '1';
    if (subject === '국어') return `공통국어${t}`;
    if (subject === '영어') return `공통영어${t}`;
    if (subject === '수학') return `공통수학${t}`;
    if (subject === '과학') return `통합과학${t}`;
    if (subject === '사회') return `통합사회${t}`;
  }
  return grade || subject;
}

function normalizeLevel(raw: unknown): string {
  const s = String(raw || '').trim();
  if (VALID_LEVELS.has(s)) return s;
  if (s.includes('중하') || s === '하') return '하';
  if (s.includes('중상')) return '중상';
  if (s.includes('상') || s.includes('킬러') || s.includes('심화')) return '상';
  return '중';
}

function normalizeChoices(rawChoices: unknown, type: string): string[] {
  if (type === '서술형') return [];
  const arr = Array.isArray(rawChoices) ? rawChoices : [];
  return arr
    .map((c, idx) => {
      const cleaned = String(c ?? '').replace(/^\s*(?:[①②③④⑤]|[1-5][.)])\s*/, '').trim();
      return cleaned ? `${CIRCLED[idx] || `${idx + 1}.`} ${cleaned}` : '';
    })
    .filter(Boolean)
    .slice(0, 5);
}

function ensureTwinPrefix(stem: string): string {
  const s = String(stem || '').trim();
  if (!s) return '[변형] 변형 문항';
  if (s.startsWith('[변형]')) return s;
  if (s.startsWith('[쌍둥이]')) return s.replace(/^\[쌍둥이\]\s*/, '[변형] ');
  return `[변형] ${s}`;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS_HEADERS });

  const supabaseUrl = (Deno.env.get('SUPABASE_URL') || '').replace(/\/+$/, '');
  const serviceKey = (Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '').trim();
  const geminiKey = (Deno.env.get('GEMINI_API_KEY') || '').trim();
  const geminiModel = (Deno.env.get('GEMINI_MODEL') || DEFAULT_GEMINI_MODEL).trim() || DEFAULT_GEMINI_MODEL;

  if (!supabaseUrl || !serviceKey) {
    return jsonResp(500, { ok: false, code: 'ENV_MISSING', error: 'SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY 환경변수가 필요합니다.' });
  }

  const supaHeaders = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` };

  // 관리자 인증 검증
  const authMatch = (req.headers.get('Authorization') || '').match(/^Bearer\s+(.+)$/i);
  const token = authMatch ? authMatch[1].trim() : '';
  if (!token) return jsonResp(401, { ok: false, code: 'UNAUTHORIZED', error: '관리자 인증 토큰이 필요합니다.' });

  const userResp = await fetch(`${supabaseUrl}/auth/v1/user`, { headers: { apikey: serviceKey, Authorization: `Bearer ${token}` } });
  if (!userResp.ok) return jsonResp(401, { ok: false, code: 'UNAUTHORIZED', error: '유효하지 않은 로그인 세션입니다.' });
  const user = await userResp.json();
  const profResp = await fetch(`${supabaseUrl}/rest/v1/profiles?select=id,role&id=eq.${encodeURIComponent(user.id)}&limit=1`, { headers: supaHeaders });
  const profs = profResp.ok ? await profResp.json() : [];
  if (!profs?.[0] || profs[0].role !== 'admin') {
    return jsonResp(403, { ok: false, code: 'FORBIDDEN', error: '관리자 계정만 실행할 수 있습니다.' });
  }

  if (req.method === 'GET') {
    const extractedSet = new Set<string>();
    const counts: Record<string, Record<string, unknown>> = {};
    const extResp = await fetch(`${supabaseUrl}/rest/v1/material_extractions?select=material_id,original_count,twin_count,extracted_at&limit=5000`, { headers: supaHeaders });
    if (extResp.ok) {
      for (const r of await extResp.json()) {
        extractedSet.add(r.material_id);
        counts[r.material_id] = { originalCount: r.original_count || 0, twinCount: r.twin_count || 0, extractedAt: r.extracted_at };
      }
    }
    const qResp = await fetch(`${supabaseUrl}/rest/v1/questions?select=source_file,source_type,twin_index&source_file=not.is.null&limit=1000`, { headers: supaHeaders });
    if (qResp.ok) {
      for (const r of await qResp.json()) {
        const sf = String(r.source_file || '').trim();
        if (!sf) continue;
        for (const mid of mapSourceFileToMaterialIds(sf)) extractedSet.add(mid);
      }
    }
    return jsonResp(200, { ok: true, extractedIds: Array.from(extractedSet), counts });
  }

  if (req.method !== 'POST') {
    return jsonResp(405, { ok: false, error: '허용되지 않는 HTTP 메서드입니다.' });
  }
  if (!geminiKey) {
    return jsonResp(500, { ok: false, code: 'ENV_MISSING', error: 'GEMINI_API_KEY 환경변수가 설정되지 않았습니다.' });
  }

  const body = await req.json().catch(() => ({}));
  const materialId = String(body?.materialId || body?.productId || '').trim();
  if (!materialId) return jsonResp(400, { ok: false, code: 'MISSING_MATERIAL_ID', error: 'materialId가 필요합니다.' });

  // 중복 생성 체크
  const extChk = await fetch(`${supabaseUrl}/rest/v1/material_extractions?select=material_id&material_id=eq.${encodeURIComponent(materialId)}&limit=1`, { headers: supaHeaders });
  if (extChk.ok && (await extChk.json()).length > 0) {
    return jsonResp(409, { ok: false, code: 'ALREADY_EXTRACTED', error: DUPLICATE_MESSAGE });
  }
  const candidates = resolveLegacySourceFiles(materialId);
  const inClause = `(${candidates.map((v) => `"${v.replace(/"/g, '')}"`).join(',')})`;
  const qChk = await fetch(`${supabaseUrl}/rest/v1/questions?select=id&source_file=in.${encodeURIComponent(inClause)}&limit=1`, { headers: supaHeaders });
  if (qChk.ok && (await qChk.json()).length > 0) {
    return jsonResp(409, { ok: false, code: 'ALREADY_EXTRACTED', error: DUPLICATE_MESSAGE });
  }

  // 상품 및 PDF 파일 조회
  const [prodResp, fileResp] = await Promise.all([
    fetch(`${supabaseUrl}/rest/v1/products?select=*&id=eq.${encodeURIComponent(materialId)}&limit=1`, { headers: supaHeaders }),
    fetch(`${supabaseUrl}/rest/v1/product_files?select=product_id,file_path,file_name&product_id=eq.${encodeURIComponent(materialId)}&limit=1`, { headers: supaHeaders }),
  ]);
  const product = prodResp.ok ? (await prodResp.json())?.[0] : null;
  if (!product) return jsonResp(404, { ok: false, code: 'NOT_FOUND', error: `자료를 찾을 수 없습니다: ${materialId}` });
  if (isPoliceOrAcademyProduct(product)) {
    return jsonResp(400, { ok: false, code: 'POLICE_ACADEMY_EXCLUDED', error: POLICE_ACADEMY_EXCLUDED_MESSAGE });
  }
  const fileRow = fileResp.ok ? (await fileResp.json())?.[0] : null;
  if (!fileRow?.file_path) return jsonResp(404, { ok: false, code: 'FILE_NOT_FOUND', error: '업로드된 PDF 파일이 없습니다.' });
  const isPdf = String(fileRow.file_path).toLowerCase().endsWith('.pdf') || String(fileRow.file_name || '').toLowerCase().endsWith('.pdf');
  if (!isPdf) return jsonResp(400, { ok: false, code: 'NOT_PDF', error: 'PDF 파일만 추출을 지원합니다.' });

  const encodedPath = String(fileRow.file_path).split('/').map(encodeURIComponent).join('/');
  const pdfResp = await fetch(`${supabaseUrl}/storage/v1/object/materials/${encodedPath}`, { headers: supaHeaders });
  if (!pdfResp.ok) return jsonResp(502, { ok: false, code: 'STORAGE_DOWNLOAD_FAILED', error: `PDF 다운로드 실패 (HTTP ${pdfResp.status})` });
  const pdfBytes = new Uint8Array(await pdfResp.arrayBuffer());
  if (!pdfBytes.length) return jsonResp(502, { ok: false, code: 'EMPTY_PDF', error: 'PDF 파일이 비어 있습니다.' });
  if (pdfBytes.length > MAX_PDF_BYTES) return jsonResp(413, { ok: false, code: 'PDF_TOO_LARGE', error: 'PDF 크기가 20MB를 초과합니다.' });

  const prompt = [
    '대한민국 중·고등 내신/수능 출제위원 전문가로서 첨부 PDF에서 지문과 문항을 추출하고 각 문항당 유사·변형 문항 1개를 생성하세요.',
    `자료명: ${product.title || ''}, 학년: ${product.grade || ''}, 과목: ${product.subject || ''}, 단원: ${product.unit || ''}`,
    '반드시 {"questions":[{"passage":"","unit":"","sub_unit":"","work_title":"국어 문학 작품명(작가), 비문학/문법/타과목은 빈 문자열, 한자 병기 제거","topic_domain":"인문·철학|사회·경제·법|과학·기술|예술·문화|융합·매체|문학|문법·화작","skill_tag":"<보기> 적용|표현·전개|내용 일치|어휘·문법|서술·요약","exam_year":2026,"type":"객관식|서술형","level":"하|중|중상|상","stem":"","choices":["① ...","② ...","③ ...","④ ...","⑤ ..."],"answer":"","explanation":"","concept_tag":"","avoid_tip":"","twin":{"passage":"","type":"객관식|서술형","level":"하|중|중상|상","stem":"[변형] ...","choices":["① ...","② ...","③ ...","④ ...","⑤ ..."],"answer":"","explanation":"","concept_tag":"","avoid_tip":""}}]} JSON으로만 응답하세요.',
    '모든 twin.stem은 "[변형] "로 시작하고, 객관식은 5지선다(①~⑤), 서술형 choices는 []로 두세요. 최대 30문항.',
    '국어 문항은 unit·sub_unit·work_title·topic_domain·skill_tag·exam_year를 모두 추출하세요. 비문학은 work_title을 비우고 topic_domain에 5대 제재를 넣으세요.',
  ].join('\n');

  const gResp = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(geminiModel)}:generateContent?key=${encodeURIComponent(geminiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ inline_data: { mime_type: 'application/pdf', data: bytesToBase64(pdfBytes) } }, { text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
      }),
    },
  );
  if (!gResp.ok) return jsonResp(502, { ok: false, code: 'GEMINI_FAILED', error: `Gemini API 오류 (HTTP ${gResp.status})` });
  const gJson = await gResp.json();
  const rawText = (gJson?.candidates?.[0]?.content?.parts || []).map((p: { text?: string }) => p.text || '').join('\n').trim();
  const parsed = JSON.parse(rawText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim());
  const items = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.questions) ? parsed.questions : []);
  if (!items.length) return jsonResp(502, { ok: false, code: 'NO_QUESTIONS_EXTRACTED', error: '추출된 문항이 없습니다.' });

  const subject = normalizeSubject(String(product.subject || ''));
  const grade = String(product.grade || '고1').trim();
  const course = inferCourse(product);
  const publisher = String(product.publisher || '1318내신닷컴').trim();
  const semester = product.semester ? String(product.semester).trim() : null;
  const schoolName = String(product.school || product.title || '').slice(0, 120);

  const normalizeWorkTitle = (raw: unknown) => {
    let s = String(raw || '').trim().replace(/^[〈<《「『[\s]+/, '').replace(/[〉>》」』\]\s]+$/, '').trim();
    s = s.replace(/\([\u3400-\u9FFF\uF900-\uFAFF\s·,]+\)/g, '').replace(/\s+/g, ' ').trim();
    if (!s || /^(?:없음|해당\s*없음|미지정|none|null|-|중략|이하\s*생략|상략|후략|생략|앞부분\s*줄거리|뒷부분\s*줄거리|줄거리|전문|발췌|참고|예시|사례|활동|학습\s*활동|학습\s*활동지|학습\s*자료|참고\s*자료|읽기\s*자료|보충\s*자료|표준\s*발음|표준\s*발음법|한글\s*맞춤법)$/i.test(s)) return '';
    if (/^(?:보기|조건|자료|설문|문항|질문|활동|단계|표|그림|그래프|사례)\s*(?:\d+|[A-Za-z가-하])?$/i.test(s)) return '';
    if (/^(?:제\s*)?\d+\s*(?:장|부|막|절|연|수|문단)$/.test(s)) return '';
    return s.slice(0, 60);
  };
  const VALID_TOPIC_DOMAINS = new Set(['인문·철학', '사회·경제·법', '과학·기술', '예술·문화', '융합·매체', '문학', '문법·화작']);
  const VALID_SKILL_TAGS = new Set(['<보기> 적용', '표현·전개', '내용 일치', '어휘·문법', '서술·요약']);
  const normalizeTopicDomain = (raw: unknown) => {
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
  };
  const normalizeSkillTag = (raw: unknown) => {
    const s = String(raw || '').trim();
    if (!s || /^(?:없음|해당\s*없음|none|null|-)$/i.test(s)) return '';
    if (VALID_SKILL_TAGS.has(s)) return s;
    if (s.includes('보기') || s.includes('적용') || s.includes('비교')) return '<보기> 적용';
    if (s.includes('표현') || s.includes('전개') || s.includes('화법') || s.includes('어조') || s.includes('서술상') || s.includes('특징')) return '표현·전개';
    if (s.includes('어휘') || s.includes('문법') || s.includes('음운') || s.includes('품사') || s.includes('맞춤법') || s.includes('발음')) return '어휘·문법';
    if (s.includes('서술') || s.includes('요약') || s.includes('주제')) return '서술·요약';
    if (s.includes('일치') || s.includes('이해') || s.includes('추론') || s.includes('파악')) return '내용 일치';
    return '';
  };
  const inferExamYear = (rawYear: unknown) => {
    const y = Number(rawYear);
    if (Number.isInteger(y) && y >= 2000 && y <= 2099) return y;
    const hay = `${product.title || ''} ${product.school || ''} ${materialId}`;
    const m = hay.match(/\b(20[12]\d)\b/);
    return m ? Number(m[1]) : null;
  };
  const OPTIONAL_COLS = ['work_title', 'topic_domain', 'skill_tag'];
  const insertWithFallback = async (rows: Record<string, unknown>[]) => {
    const send = (b: Record<string, unknown>[]) => fetch(`${supabaseUrl}/rest/v1/questions`, {
      method: 'POST',
      headers: { ...supaHeaders, 'Content-Type': 'application/json', Prefer: 'return=representation' },
      body: JSON.stringify(b),
    });
    let current = rows;
    const removed = new Set<string>();
    let r = await send(current);
    for (let attempt = 0; attempt < OPTIONAL_COLS.length && !r.ok; attempt++) {
      const et = await r.text();
      if (r.status !== 400 && r.status !== 404) {
        return new Response(et, { status: r.status, headers: { 'Content-Type': 'application/json' } });
      }
      const missing = OPTIONAL_COLS.filter((c) => !removed.has(c) && et.includes(c));
      if (!missing.length) {
        return new Response(et, { status: r.status, headers: { 'Content-Type': 'application/json' } });
      }
      for (const c of missing) removed.add(c);
      current = rows.map((row) => {
        const next: Record<string, unknown> = { ...row };
        const pxs: string[] = [];
        if (removed.has('work_title') && next.work_title) pxs.push(`[작품:${next.work_title}]`);
        if (removed.has('topic_domain') && next.topic_domain) pxs.push(`[제재:${next.topic_domain}]`);
        for (const c of removed) delete next[c];
        if (pxs.length) {
          let tag = String(next.concept_tag || '').trim();
          for (const px of pxs) {
            if (!tag.includes(px)) tag = tag ? `${px} ${tag}` : px;
          }
          next.concept_tag = tag.slice(0, 60);
        }
        return next;
      });
      r = await send(current);
    }
    return r;
  };

  const origPayloads: Record<string, unknown>[] = [];
  const twinDrafts: Record<string, unknown>[] = [];
  for (const item of items) {
    const stem = String(item?.stem || '').trim();
    if (!stem) continue;
    const type = String(item?.type || '').includes('서술') ? '서술형' : '객관식';
    const unit = String(item?.unit || product.unit || '기타').trim();
    const subUnit = String(item?.sub_unit || '').trim() || null;
    const workTitle = normalizeWorkTitle(item?.work_title || '') || null;
    const topicDomain = normalizeTopicDomain(item?.topic_domain || '') || null;
    const skillTag = normalizeSkillTag(item?.skill_tag || '') || null;
    const examYear = inferExamYear(item?.exam_year);
    const passage = String(item?.passage || '').trim();
    origPayloads.push({
      subject, grade, course, publisher, unit, sub_unit: subUnit,
      work_title: workTitle, topic_domain: topicDomain, skill_tag: skillTag, passage,
      level: normalizeLevel(item?.level), type, stem,
      choices: normalizeChoices(item?.choices, type),
      answer: String(item?.answer || '').trim(),
      explanation: String(item?.explanation || '').trim() || '교과 핵심 원리를 적용하여 풀이합니다.',
      source_file: materialId, source_type: '학교기출', parent_question_id: null, twin_index: 0,
      school_name: schoolName, exam_year: examYear, semester,
      concept_tag: String(item?.concept_tag || '').slice(0, 30) || null,
      avoid_tip: String(item?.avoid_tip || '').trim() || null,
    });
    const t = item?.twin || {};
    const tType = String(t?.type || type).includes('서술') ? '서술형' : '객관식';
    twinDrafts.push({
      subject, grade, course, publisher, unit, sub_unit: subUnit,
      work_title: normalizeWorkTitle(t?.work_title || workTitle) || null,
      topic_domain: normalizeTopicDomain(t?.topic_domain || topicDomain) || null,
      skill_tag: normalizeSkillTag(t?.skill_tag || skillTag) || null,
      passage: String(t?.passage ?? passage).trim(),
      level: normalizeLevel(t?.level || item?.level), type: tType,
      stem: ensureTwinPrefix(t?.stem || `${stem} (변형)`),
      choices: normalizeChoices(t?.choices || item?.choices, tType),
      answer: String(t?.answer || item?.answer || '').trim(),
      explanation: String(t?.explanation || item?.explanation || '').trim() || '원본 문항의 핵심 개념을 응용하여 풀이합니다.',
      source_file: materialId, source_type: '쌍둥이변형', twin_index: 1,
      school_name: schoolName, exam_year: examYear, semester,
      concept_tag: String(t?.concept_tag || item?.concept_tag || '').slice(0, 30) || null,
      avoid_tip: String(t?.avoid_tip || item?.avoid_tip || '').trim() || null,
    });
  }

  const insOrig = await insertWithFallback(origPayloads);
  if (!insOrig.ok) return jsonResp(500, { ok: false, code: 'DB_INSERT_ORIG_FAILED', error: '원본 문항 저장 실패' });
  const insertedOrigs = await insOrig.json();

  const twinPayloads = twinDrafts.map((td, idx) => ({ ...td, parent_question_id: insertedOrigs[idx]?.id || null }));
  const insTwin = await insertWithFallback(twinPayloads);
  if (!insTwin.ok) return jsonResp(500, { ok: false, code: 'DB_INSERT_TWIN_FAILED', error: '변형 문항 저장 실패' });
  const insertedTwins = await insTwin.json();

  await fetch(`${supabaseUrl}/rest/v1/material_extractions?on_conflict=material_id`, {
    method: 'POST',
    headers: { ...supaHeaders, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify([{ material_id: materialId, original_count: insertedOrigs.length, twin_count: insertedTwins.length, model: geminiModel }]),
  }).catch(() => {});

  return jsonResp(200, {
    ok: true,
    materialId,
    originalCount: insertedOrigs.length,
    twinCount: insertedTwins.length,
    totalCount: insertedOrigs.length + insertedTwins.length,
    model: geminiModel,
    message: `문제은행 DB 저장 및 변형 생성 완료 (원본 ${insertedOrigs.length}문항 + 변형 ${insertedTwins.length}문항)`,
  });
});
