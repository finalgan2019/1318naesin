/**
 * 1318내신닷컴 로컬/자체 호스팅 Node 서버 (외부 의존성 0)
 * - .env / .env.local 자동 로드 (기존 process.env 값 우선)
 * - /api/admin/extract-questions 라우트 연결
 * - 정적 웹 파일(index.html, js/, css/, assets/, 로고.png 등) 서빙
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import extractHandler from '../api/admin/extract-questions.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8'
};

export function loadDotEnv(rootDir = ROOT_DIR) {
  for (const name of ['.env.local', '.env']) {
    const p = path.join(rootDir, name);
    if (!fs.existsSync(p)) continue;
    const content = fs.readFileSync(p, 'utf8');
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eq = line.indexOf('=');
      if (eq <= 0) continue;
      const k = line.slice(0, eq).trim();
      let v = line.slice(eq + 1).trim();
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
        v = v.slice(1, -1);
      }
      if (process.env[k] === undefined) {
        process.env[k] = v;
      }
    }
  }
}

export function createServer() {
  return http.createServer(async (req, res) => {
    const reqUrl = new URL(req.url || '/', 'http://localhost');
    const pathname = decodeURIComponent(reqUrl.pathname);

    if (pathname === '/api/admin/extract-questions') {
      await extractHandler(req, res);
      return;
    }

    // 정적 파일 서빙 (보안: 루트 탈출 차단, .env 및 서버 소스 차단)
    const rel = pathname === '/' ? '/index.html' : pathname;
    const safePath = path.normalize(rel).replace(/^(\.\.(\/|\\|$))+/, '');
    if (
      safePath.includes('..') ||
      /^[/\\]?(?:\.env|\.git|server|api|supabase|scripts|문제은행|단권_조판본_100종|중등국어)/i.test(safePath)
    ) {
      res.statusCode = 403;
      res.end('Forbidden');
      return;
    }

    const absPath = path.join(ROOT_DIR, safePath);
    if (!absPath.startsWith(ROOT_DIR) || !fs.existsSync(absPath) || fs.statSync(absPath).isDirectory()) {
      res.statusCode = 404;
      res.end('Not Found');
      return;
    }

    const ext = path.extname(absPath).toLowerCase();
    res.statusCode = 200;
    res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
    fs.createReadStream(absPath).pipe(res);
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  loadDotEnv();
  const port = Number(process.env.PORT) || 3000;
  const server = createServer();
  server.listen(port, () => {
    console.log(`[1318내신닷컴 서버] http://localhost:${port}`);
    console.log('  - API: GET/POST /api/admin/extract-questions');
  });
}
