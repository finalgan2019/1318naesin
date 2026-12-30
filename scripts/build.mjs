/**
 * 1318내신닷컴 프로덕션 빌드 및 정적 검증 스크립트
 * - js/, server/, api/, scripts/ 전수 node --check 문법 검증
 * - index.html 로컬 <script>/<link> 경로 검증
 * - .env.example 필수 환경변수 키 검증
 * - dist/ 프로덕션 산출물 생성
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

function listFiles(dir, exts) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listFiles(full, exts));
    } else if (exts.some(ext => entry.name.toLowerCase().endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

console.log('[BUILD] 1) JavaScript / ESM 문법 검사...');
const checkTargets = [
  ...listFiles(path.join(ROOT_DIR, 'js'), ['.js']),
  ...listFiles(path.join(ROOT_DIR, 'server'), ['.mjs', '.js']),
  ...listFiles(path.join(ROOT_DIR, 'api'), ['.mjs', '.js']),
  ...listFiles(path.join(ROOT_DIR, 'scripts'), ['.mjs', '.js'])
];
for (const file of checkTargets) {
  execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' });
}
console.log(`  OK: ${checkTargets.length}개 파일 문법 검사 통과`);

console.log('[BUILD] 2) index.html 로컬 리소스 참조 검증...');
const indexPath = path.join(ROOT_DIR, 'index.html');
const indexHtml = fs.readFileSync(indexPath, 'utf8');
const refs = [];
for (const re of [/<script[^>]+src="([^"]+)"/gi, /<link[^>]+href="([^"]+)"/gi]) {
  let m;
  while ((m = re.exec(indexHtml)) !== null) {
    const raw = m[1].trim();
    if (/^(?:https?:)?\/\//i.test(raw) || raw.startsWith('data:')) continue;
    const clean = raw.split('?')[0].split('#')[0].replace(/^\.\//, '');
    const target = path.join(ROOT_DIR, clean);
    if (!fs.existsSync(target)) {
      throw new Error(`index.html 에서 참조한 로컬 파일이 없습니다: ${raw}`);
    }
    refs.push(clean);
  }
}
console.log(`  OK: ${refs.length}개 로컬 참조 모두 존재 확인`);

console.log('[BUILD] 3) .env.example 필수 환경변수 검증...');
const envExPath = path.join(ROOT_DIR, '.env.example');
if (!fs.existsSync(envExPath)) throw new Error('.env.example 파일이 없습니다.');
const envEx = fs.readFileSync(envExPath, 'utf8');
for (const reqKey of ['GEMINI_API_KEY', 'SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_URL']) {
  if (!new RegExp(`^${reqKey}=`, 'm').test(envEx)) {
    throw new Error(`.env.example 에 필수 변수 누락: ${reqKey}`);
  }
}
console.log('  OK: GEMINI_API_KEY / SUPABASE_SERVICE_ROLE_KEY / SUPABASE_URL 안내 확인');

console.log('[BUILD] 4) dist/ 프로덕션 번들 생성...');
fs.rmSync(DIST_DIR, { recursive: true, force: true });
fs.mkdirSync(DIST_DIR, { recursive: true });
for (const fileName of ['index.html', 'robots.txt', 'sitemap.xml', '로고.png']) {
  const src = path.join(ROOT_DIR, fileName);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(DIST_DIR, fileName));
}
for (const dirName of ['css', 'js', 'assets']) {
  copyDir(path.join(ROOT_DIR, dirName), path.join(DIST_DIR, dirName));
}
const distCount = listFiles(DIST_DIR, ['']).length;
console.log(`[BUILD PASS] dist/ 생성 완료 (총 ${distCount}개 파일, 오류 0건)`);
