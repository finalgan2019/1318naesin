/**
 * /api/admin/extract-questions 및 관리자 UI/문제은행 연동 자동화 검증 테스트
 * - 외부 API 비용 없이 로컬 mock Supabase + mock Gemini HTTP 서버로 전 시나리오 검증
 */
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { createServer } from '../server/index.mjs';
import { DUPLICATE_MESSAGE } from '../server/extractQuestions.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function listen(server) {
  return new Promise(resolve => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve(`http://127.0.0.1:${addr.port}`);
    });
  });
}

async function readBody(req) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  return Buffer.concat(chunks).toString('utf8');
}

async function main() {
  // === Mock 상태 ===
  const dbQuestions = [];
  const dbExtractions = new Map();
  let nextUuid = 1;
  let geminiCallCount = 0;
  let lastGeminiReq = null;

  const mockProducts = [
    {
      id: 'p_test_pdf',
      title: '2026 테스트고 고1 1학기 중간 국어',
      grade: '고1',
      subject: '국어',
      publisher: '비상(박영민)',
      semester: '1학기',
      unit: '1단원 문학',
      school: '테스트고'
    }
  ];
  const mockFiles = [
    {
      product_id: 'p_test_pdf',
      file_path: 'tests/p_test_pdf.pdf',
      file_name: 'p_test_pdf.pdf'
    }
  ];
  const fakePdfBytes = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n', 'utf8');

  // === Mock Supabase 서버 ===
  const mockSupa = http.createServer(async (req, res) => {
    const u = new URL(req.url || '/', 'http://127.0.0.1');
    const json = (code, data) => {
      res.statusCode = code;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(data));
    };

    if (u.pathname === '/auth/v1/user') {
      const auth = req.headers.authorization || '';
      if (auth === 'Bearer admin-token') return json(200, { id: 'u_admin', email: 'admin@test.com' });
      if (auth === 'Bearer user-token') return json(200, { id: 'u_user', email: 'user@test.com' });
      return json(401, { error: 'invalid token' });
    }

    if (u.pathname === '/rest/v1/profiles') {
      const idEq = u.searchParams.get('id') || '';
      if (idEq === 'eq.u_admin') return json(200, [{ id: 'u_admin', role: 'admin' }]);
      if (idEq === 'eq.u_user') return json(200, [{ id: 'u_user', role: 'student' }]);
      return json(200, []);
    }

    if (u.pathname === '/rest/v1/products') {
      const idEq = (u.searchParams.get('id') || '').replace(/^eq\./, '');
      return json(200, mockProducts.filter(p => p.id === idEq));
    }

    if (u.pathname === '/rest/v1/product_files') {
      const idEq = (u.searchParams.get('product_id') || '').replace(/^eq\./, '');
      return json(200, mockFiles.filter(f => f.product_id === idEq));
    }

    if (u.pathname.startsWith('/storage/v1/object/materials/')) {
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/pdf');
      res.end(fakePdfBytes);
      return;
    }

    if (u.pathname === '/rest/v1/material_extractions') {
      if (req.method === 'GET') {
        const idEq = u.searchParams.get('material_id');
        const all = Array.from(dbExtractions.values());
        if (idEq && idEq.startsWith('eq.')) {
          const target = idEq.slice(3);
          return json(200, all.filter(r => r.material_id === target));
        }
        return json(200, all);
      }
      if (req.method === 'POST') {
        const body = JSON.parse(await readBody(req));
        const rows = Array.isArray(body) ? body : [body];
        for (const r of rows) dbExtractions.set(r.material_id, r);
        res.statusCode = 201;
        res.end();
        return;
      }
    }

    if (u.pathname === '/rest/v1/questions') {
      if (req.method === 'GET') {
        const sfParam = u.searchParams.get('source_file') || '';
        if (sfParam.startsWith('in.(')) {
          const vals = sfParam.slice(4, -1).split(',').map(s => s.replace(/^"|"$/g, ''));
          return json(200, dbQuestions.filter(q => vals.includes(q.source_file)));
        }
        return json(200, dbQuestions);
      }
      if (req.method === 'POST') {
        const rows = JSON.parse(await readBody(req));
        const inserted = rows.map(r => ({
          id: `00000000-0000-0000-0000-${String(nextUuid++).padStart(12, '0')}`,
          ...r
        }));
        dbQuestions.push(...inserted);
        return json(201, inserted);
      }
    }

    res.statusCode = 404;
    res.end('mock supabase 404: ' + u.pathname);
  });

  // === Mock Gemini 서버 ===
  const mockGemini = http.createServer(async (req, res) => {
    geminiCallCount += 1;
    const raw = await readBody(req);
    lastGeminiReq = { url: req.url, body: JSON.parse(raw) };
    const payload = {
      questions: [
        {
          passage: '나 보기가 역겨워 가실 때에는 말없이 고이 보내 드리우리다.',
          unit: '1. 문학의 이해와 감상',
          sub_unit: '현대시 화자와 표현',
          work_title: '진달래꽃(김소월)',
          type: '객관식',
          level: '중',
          stem: '위 시의 표현상 특징으로 가장 적절한 것은?',
          choices: ['① 반어적 표현을 활용했다.', '② 의인법을 사용했다.', '③ 설의법으로 비판했다.', '④ 음성 상징어를 나열했다.', '⑤ 과장법으로 해학을 드러냈다.'],
          answer: '①',
          explanation: '겉과 속이 다른 반어적 표현으로 이별의 슬픔과 애절함을 절제하여 드러냅니다.',
          concept_tag: '반어적 표현',
          avoid_tip: '②~⑤는 본문에 쓰이지 않은 표현법입니다.',
          twin: {
            passage: '나 보기가 역겨워 가실 때에는 말없이 고이 보내 드리우리다.',
            type: '객관식',
            level: '중상',
            stem: '위 시에서 화자의 태도를 드러내는 주된 표현 기법과 유사한 사례는?',
            choices: ['① 시험 망친 친구에게 참 잘했다 말하기', '② 바람이 속삭인다', '③ 천 리 길을 달려왔다', '④ 누가 모르랴', '⑤ 아장아장 걷는다'],
            answer: '①',
            explanation: '반어법이 쓰인 일상적 표현으로 ①이 가장 적절합니다.',
            concept_tag: '반어법 적용',
            avoid_tip: '의인법(②)·과장법(③)·설의법(④)·의태어(⑤)와 구분하세요.'
          }
        },
        {
          passage: '국어의 음운 변동 중 두 음운이 만나 하나의 새로운 음운으로 줄어드는 현상은 축약이다.',
          unit: '3. 문법과 국어 규범',
          sub_unit: '음운 체계와 음운 변동',
          type: '서술형',
          level: '상',
          stem: '‘좋다’가 [조타]로 발음될 때 일어나는 음운 변동의 명칭과 원리를 서술하시오.',
          choices: [],
          answer: '거센소리되기(자음 축약). ㅎ과 ㄷ이 결합하여 ㅌ으로 축약된다.',
          explanation: '예사소리 ㄱ, ㄷ, ㅂ, ㅈ이 ㅎ과 만나 거센소리 ㅋ, ㅌ, ㅍ, ㅊ이 되는 자음 축약 현상입니다.',
          concept_tag: '거센소리되기',
          avoid_tip: '탈락이나 교체로 잘못 분류하지 않도록 주의하세요.',
          twin: {
            passage: '거센소리되기는 두 자음이 하나의 자음으로 합쳐지므로 전체 음운 개수가 줄어든다.',
            type: '서술형',
            level: '상',
            stem: '‘입학’의 표준 발음과 음운 변동의 유형을 서술하시오.',
            choices: [],
            answer: '[이팍], 거센소리되기(자음 축약). ㅂ과 ㅎ이 만나 ㅍ으로 축약된다.',
            explanation: 'ㅂ과 ㅎ이 결합해 ㅍ으로 줄어들어 음운 수가 1개 감소합니다.',
            concept_tag: '자음 축약',
            avoid_tip: '연음 현상과 혼동하지 마세요.'
          }
        }
      ]
    };
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({
      candidates: [{ content: { parts: [{ text: JSON.stringify(payload) }] } }]
    }));
  });

  const supaUrl = await listen(mockSupa);
  const geminiBaseUrl = await listen(mockGemini);

  process.env.SUPABASE_URL = supaUrl;
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'mock-service-role-key';
  process.env.GEMINI_API_KEY = 'mock-gemini-key';
  process.env.GEMINI_MODEL = 'gemini-3.5-flash-lite';
  process.env.GEMINI_API_BASE_URL = geminiBaseUrl;

  const appServer = createServer();
  const appUrl = await listen(appServer);
  const endpoint = `${appUrl}/api/admin/extract-questions`;

  try {
    // 1) 비인증 401
    const r401 = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ materialId: 'p_test_pdf' }) });
    assert.equal(r401.status, 401, '비인증 요청은 401이어야 함');

    // 2) 일반회원 403
    const r403 = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer user-token' },
      body: JSON.stringify({ materialId: 'p_test_pdf' })
    });
    assert.equal(r403.status, 403, '일반회원 요청은 403이어야 함');

    // 3) 최초 추출 200 + Gemini 규격 확인 + 원본/쌍둥이 저장 확인
    const r200 = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer admin-token' },
      body: JSON.stringify({ materialId: 'p_test_pdf' })
    });
    assert.equal(r200.status, 200, '최초 추출은 200이어야 함');
    const j200 = await r200.json();
    assert.equal(j200.ok, true);
    assert.equal(j200.originalCount, 2);
    assert.equal(j200.twinCount, 2);
    assert.equal(geminiCallCount, 1);
    assert.ok(lastGeminiReq.url.includes('gemini-3.5-flash-lite'), 'Gemini 모델명 불일치');
    assert.equal(lastGeminiReq.body.generationConfig.responseMimeType, 'application/json', 'responseMimeType 불일치');

    const origs = dbQuestions.filter(q => q.source_type === '학교기출');
    const twins = dbQuestions.filter(q => q.source_type === '쌍둥이변형');
    assert.equal(origs.length, 2);
    assert.equal(twins.length, 2);
    assert.equal(origs[0].unit, '1. 문학의 이해와 감상', '단원명 누락');
    assert.equal(origs[0].sub_unit, '현대시 화자와 표현', '소단원/영역명 누락');
    assert.equal(origs[0].work_title, '진달래꽃(김소월)', '작품명(work_title) 이중 분류 누락');
    for (const tw of twins) {
      assert.ok(tw.stem.startsWith('[변형] '), `변형 접두사 누락: ${tw.stem}`);
      assert.equal(tw.twin_index, 1);
      assert.ok(origs.some(o => o.id === tw.parent_question_id), 'parent_question_id 연결 오류');
    }
    assert.equal(twins[0].work_title, '진달래꽃(김소월)', '변형 문항 작품명 상속 누락');

    // 4) 동일 자료 2차 요청 -> 409 중복 차단 & Gemini 재호출 0회
    const r409 = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer admin-token' },
      body: JSON.stringify({ materialId: 'p_test_pdf' })
    });
    assert.equal(r409.status, 409, '중복 요청은 409이어야 함');
    const j409 = await r409.json();
    assert.equal(j409.error, DUPLICATE_MESSAGE);
    assert.equal(geminiCallCount, 1, '중복 요청 시 Gemini API가 다시 호출되면 안 됨');

    // 5) GET 탑재 현황 조회
    const rGet = await fetch(endpoint, { headers: { Authorization: 'Bearer admin-token' } });
    assert.equal(rGet.status, 200);
    const jGet = await rGet.json();
    assert.ok(jGet.extractedIds.includes('p_test_pdf'));

    // 6) js/admin.js UI VM 테스트 (버튼 렌더 / 완료 상태 / 재클릭 시 API 미호출 / 캐시 무효화)
    let uiFetchCalls = 0;
    const toasts = [];
    const mockBanner = { textContent: '', className: '' };
    const adminCtx = {
      console,
      window: { APP_CONFIG: { SUPABASE_URL: supaUrl, EXTRACT_API_URL: endpoint } },
      location: { hostname: 'localhost' },
      document: {
        getElementById: (id) => (id === 'adminMsgBanner' ? mockBanner : null),
        querySelector: () => null,
        addEventListener: () => {}
      },
      authState: {
        user: { id: 'u_admin' },
        profile: { role: 'admin' },
        client: {
          auth: { getSession: async () => ({ data: { session: { access_token: 'admin-token' } } }) }
        }
      },
      appState: { currentPage: 'admin' },
      catalogState: { dbProducts: [{ id: 'p_new', format: 'PDF' }, { id: 'p_done', format: 'PDF' }] },
      qbState: { dbCache: { '국어::고1': [{ id: 'old' }] } },
      qbAdminState: { loadedSubject: '국어' },
      showToast: (msg, type) => toasts.push({ msg, type }),
      setTimeout,
      fetch: async (url, opts) => {
        uiFetchCalls += 1;
        return {
          status: 200,
          ok: true,
          json: async () => ({ ok: true, originalCount: 3, twinCount: 3, message: '완료' })
        };
      }
    };
    vm.runInNewContext(fs.readFileSync(path.join(ROOT_DIR, 'js/admin.js'), 'utf8') + '; this.adminState = adminState;', adminCtx);
    adminCtx.adminState.filesByProduct = {
      p_new: { product_id: 'p_new', file_path: 'a/new.pdf', file_name: 'new.pdf' },
      p_done: { product_id: 'p_done', file_path: 'a/done.pdf', file_name: 'done.pdf' }
    };
    adminCtx.adminState.extractedByProduct = { p_done: { originalCount: 2, twinCount: 2 } };

    const htmlNew = adminCtx.renderAdminFileCell({ id: 'p_new', format: 'PDF' });
    assert.ok(htmlNew.includes('DB+변형'), '미탑재 PDF 행에 DB+변형 버튼 필요');
    const htmlDone = adminCtx.renderAdminFileCell({ id: 'p_done', format: 'PDF' });
    assert.ok(htmlDone.includes('탑재 완료'), '탑재된 PDF 행에 탑재 완료 버튼 필요');
    assert.ok(!htmlDone.includes('disabled'), '탑재 완료 버튼은 재클릭 안내를 위해 disabled이면 안 됨');

    // 재클릭 시 fetch 호출 0회 + 정확한 안내 문구
    await adminCtx.adminExtractQuestions('p_done');
    assert.equal(uiFetchCalls, 0, '탑재 완료 버튼 재클릭 시 API 호출 금지');
    assert.equal(mockBanner.textContent, DUPLICATE_MESSAGE);
    assert.equal(toasts[0].msg, DUPLICATE_MESSAGE);

    // 신규 추출 시 fetch 1회 + qbState.dbCache 무효화 + 탑재 완료 전환
    await adminCtx.adminExtractQuestions('p_new');
    assert.equal(uiFetchCalls, 1);
    assert.ok(adminCtx.adminState.extractedByProduct.p_new);
    assert.equal(Object.keys(adminCtx.qbState.dbCache).length, 0, '문제은행 캐시가 즉시 비워져야 함');
    assert.equal(adminCtx.qbAdminState.loadedSubject, null, '문제은행 관리자 캐시가 초기화되어야 함');

    // 7) js/qbank.js 정규화 호환 검증 (원본 + 변형 + 작품명 이중 분류)
    const qbSrc = fs.readFileSync(path.join(ROOT_DIR, 'js/qbank.js'), 'utf8');
    const qbMatch = qbSrc.match(/const QB_NON_WORK_RE[\s\S]*?function _qbNormalizeRow\(row, idx = 0\) \{[\s\S]*?\n\}/);
    assert.ok(qbMatch, '_qbNormalizeRow 및 작품명 헬퍼 추출 실패');
    const qbCtx = {
      QB_LEVELS: ['하', '중', '중상', '상'],
      qbState: { subject: '국어' },
      _qbMakeAvoidTip: (q) => q.avoidTip || q.avoid_tip || ''
    };
    vm.runInNewContext(qbMatch[0] + '; this._qbNormalizeRow = _qbNormalizeRow;', qbCtx);
    const normOrig = qbCtx._qbNormalizeRow(origs[0], 0);
    const normTwin = qbCtx._qbNormalizeRow(twins[0], 1);
    assert.equal(normOrig.source_type, '학교기출');
    assert.equal(normOrig.twin_index, 0);
    assert.equal(normOrig.work_title, '진달래꽃(김소월)');
    assert.equal(normTwin.source_type, '쌍둥이변형');
    assert.equal(normTwin.twin_index, 1);
    assert.equal(normTwin.work_title, '진달래꽃(김소월)');
    assert.equal(normTwin.parent_question_id, normOrig.id);
    assert.ok(normTwin.stem.startsWith('[변형] '));
    assert.equal(normTwin.choices.length, 5);
    const normFallback = qbCtx._qbNormalizeRow({
      subject: '국어',
      concept_tag: '[작품:소나기(황순원)] 복선 파악',
      passage: '소녀는 <보기>를 보았다.',
      stem: '위 글의 표현은?'
    }, 2);
    assert.equal(normFallback.work_title, '소나기(황순원)');
    assert.equal(normFallback.concept_tag, '복선 파악');
    const normInferred = qbCtx._qbNormalizeRow({
      subject: '국어',
      passage: '다음 <보기>를 참고하여 〈슬픔이 기쁨에게〉를 감상하시오.',
      stem: '화자의 태도로 적절한 것은?'
    }, 3);
    assert.equal(normInferred.work_title, '슬픔이 기쁨에게');

    console.log('[ALL TESTS PASS] extract-questions 서버 API(401/403/200/409/GET) + admin.js UI/중복방지 + qbank.js 호환 검증 완료');
  } finally {
    appServer.close();
    mockSupa.close();
    mockGemini.close();
  }
}

main().catch(err => {
  console.error('[TEST FAIL]', err);
  process.exit(1);
});
