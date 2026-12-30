/**
 * /api/admin/extract-questions 표준 (req, res) 핸들러
 * - GET:  이미 문제은행 DB에 추출된 materialId 목록 반환
 * - POST: { materialId } 받아 PDF 지문/문항 추출 + [쌍둥이] 1문항씩 생성 + DB 저장
 */
import {
  ApiError,
  verifyAdminToken,
  getExtractedMaterialStatus,
  extractQuestionsForMaterial
} from '../../server/extractQuestions.mjs';

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body.trim()) {
    return JSON.parse(req.body);
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
    res.end();
    return;
  }

  try {
    const authHeader = req.headers?.authorization || req.headers?.Authorization || '';
    await verifyAdminToken(authHeader, process.env);

    if (req.method === 'GET') {
      const status = await getExtractedMaterialStatus(process.env);
      sendJson(res, 200, status);
      return;
    }

    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      const materialId = body?.materialId || body?.productId || '';
      const result = await extractQuestionsForMaterial(materialId, process.env);
      sendJson(res, 200, result);
      return;
    }

    sendJson(res, 405, { ok: false, error: '허용되지 않는 HTTP 메서드입니다.' });
  } catch (err) {
    if (err instanceof ApiError) {
      sendJson(res, err.status, {
        ok: false,
        code: err.code,
        error: err.message,
        ...err.extra
      });
      return;
    }
    console.error('[extract-questions error]', err);
    sendJson(res, 500, {
      ok: false,
      code: 'INTERNAL_ERROR',
      error: err?.message || '서버 내부 오류가 발생했습니다.'
    });
  }
}
