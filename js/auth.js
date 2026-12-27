/**
 * 1318내신닷컴 - 로그인/회원가입 (Supabase Auth) + 학원 로고 관리
 * 설정값(js/config.js)이 비어 있으면 '미설정 모드'로 동작하며 안내 메시지만 표시합니다.
 */
const AUTH_BRAND_STORAGE_PREFIX = 'naesin1318_academy_brand_v1_';
const AUTH_PENDING_BRAND_PREFIX = 'naesin1318_pending_brand_v1_';
const AUTH_DEFAULT_LOGO_URL = './로고.png';
const AUTH_MAX_LOGO_BYTES = 5 * 1024 * 1024; // 5MB

const authState = {
  client: null,
  user: null,
  profile: null,
  mode: 'login', // 'login' | 'register'
  role: 'student', // 'student' | 'academy' | 'parent'
  pendingLogoDataUrl: '',
  pendingLogoName: '',
  modalLogoDraft: '', // string(dataUrl/url) | null(초기화 예약) | ''(변경 없음 -> 현재 유지)
  modalLogoDirty: false
};

function isAuthConfigured() {
  const c = window.APP_CONFIG || {};
  return !!(c.SUPABASE_URL && c.SUPABASE_ANON_KEY);
}

function _readLocalBrand(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch (_) {
    return null;
  }
}

function _writeLocalBrand(key, obj) {
  try {
    localStorage.setItem(key, JSON.stringify(obj));
    return true;
  } catch (e) {
    console.warn('로컬 브랜드 저장 실패:', e);
    return false;
  }
}

function _removeLocalBrand(key) {
  try {
    localStorage.removeItem(key);
  } catch (_) {}
}

function getEffectiveUserRole() {
  if (!authState.user) return 'guest';
  const pRole = authState.profile && authState.profile.role;
  // admin 권한은 반드시 DB profiles 에서만 인정 (user_metadata 신뢰 금지)
  if (pRole === 'admin') return 'admin';
  if (pRole === 'academy' || pRole === 'parent' || pRole === 'teacher') return pRole;
  const mRole = authState.user.user_metadata && authState.user.user_metadata.role;
  if (mRole === 'academy' || mRole === 'parent' || mRole === 'teacher') return mRole;
  return 'student';
}

function getBrandLogoConfig() {
  if (!authState.user) {
    return {
      isCustom: false,
      logoUrl: AUTH_DEFAULT_LOGO_URL,
      academyName: '1318내신닷컴',
      canManage: false,
      role: 'guest'
    };
  }
  const role = getEffectiveUserRole();
  const canManage = (role === 'academy' || role === 'teacher' || role === 'admin');
  const localBrand = _readLocalBrand(AUTH_BRAND_STORAGE_PREFIX + authState.user.id);
  const meta = authState.user.user_metadata || {};
  const p = authState.profile || {};
  const rawLogo = (p.academy_logo && String(p.academy_logo).trim())
    || (localBrand && localBrand.academyLogo && String(localBrand.academyLogo).trim())
    || '';
  const academyName = (p.academy_name && String(p.academy_name).trim())
    || (localBrand && localBrand.academyName && String(localBrand.academyName).trim())
    || (meta.academy_name && String(meta.academy_name).trim())
    || '';

  if (rawLogo) {
    return {
      isCustom: true,
      logoUrl: rawLogo,
      academyName: academyName || '등록 학원',
      canManage,
      role
    };
  }
  return {
    isCustom: false,
    logoUrl: AUTH_DEFAULT_LOGO_URL,
    academyName: academyName || '1318내신닷컴',
    canManage,
    role
  };
}

function _refreshBrandDependentViews() {
  renderAuthHeader();
  if (typeof lmState !== 'undefined' && lmState.open && typeof renderLectureMode === 'function') {
    renderLectureMode();
  }
  if (typeof appState !== 'undefined' && appState.currentPage === 'qbank' && typeof renderQuestionBank === 'function') {
    renderQuestionBank();
  }
}

async function _syncBrandToProfile(userId, academyName, academyLogo) {
  if (!authState.client || !userId) return false;
  try {
    const payload = {
      academy_name: academyName ? String(academyName).trim() : null,
      academy_logo: academyLogo ? String(academyLogo).trim() : null
    };
    const { error } = await authState.client
      .from('profiles')
      .update(payload)
      .eq('id', userId);
    if (error) {
      console.warn('profiles 학원 정보 동기화 건너뜀 (SQL 미적용 가능):', error.message);
      return false;
    }
    if (authState.profile && authState.profile.id === userId) {
      authState.profile.academy_name = payload.academy_name;
      authState.profile.academy_logo = payload.academy_logo;
    }
    return true;
  } catch (e) {
    console.warn('profiles 학원 정보 동기화 오류:', e);
    return false;
  }
}

function _compressLogoImageFile(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('파일을 선택해주세요.'));
      return;
    }
    if (!/^image\//.test(file.type || '')) {
      reject(new Error('이미지 파일(PNG, JPG, WEBP, SVG)만 업로드할 수 있습니다.'));
      return;
    }
    if (file.size > AUTH_MAX_LOGO_BYTES) {
      reject(new Error('이미지 용량은 5MB 이하만 업로드할 수 있습니다.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('파일을 읽는 중 오류가 발생했습니다.'));
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const img = new Image();
      img.onerror = () => reject(new Error('이미지 형식을 불러올 수 없습니다.'));
      img.onload = () => {
        const maxW = 360;
        const maxH = 120;
        let w = img.naturalWidth || img.width || maxW;
        let h = img.naturalHeight || img.height || maxH;
        const scale = Math.min(1, maxW / w, maxH / h);
        w = Math.max(1, Math.round(w * scale));
        h = Math.max(1, Math.round(h * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        let out = '';
        try {
          out = canvas.toDataURL('image/png');
          if (out.length > 95 * 1024) {
            const webp = canvas.toDataURL('image/webp', 0.88);
            if (webp && webp.startsWith('data:image/webp') && webp.length < out.length) {
              out = webp;
            }
          }
        } catch (_) {
          out = dataUrl;
        }
        resolve(out);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

function initAuth() {
  if (isAuthConfigured() && window.supabase) {
    authState.client = window.supabase.createClient(
      window.APP_CONFIG.SUPABASE_URL,
      window.APP_CONFIG.SUPABASE_ANON_KEY
    );
    authState.client.auth.onAuthStateChange((_event, session) => {
      // 콜백 안에서 바로 DB를 조회하면 응답이 막힐 수 있어 한 박자 뒤에 처리합니다.
      setTimeout(() => handleSession(session), 0);
    });
    authState.client.auth.getSession().then(({ data }) => handleSession(data.session));
  } else {
    renderAuthHeader();
  }
}

async function handleSession(session) {
  const prevUid = authState.user ? authState.user.id : null;
  const prevIsAdmin = !!(authState.profile && authState.profile.role === 'admin');
  authState.user = session ? session.user : null;
  authState.profile = null;
  if (authState.user && authState.client) {
    const { data, error } = await authState.client
      .from('profiles')
      .select('*')
      .eq('id', authState.user.id)
      .maybeSingle();
    if (error) console.error('프로필 조회 실패:', error.message);
    authState.profile = data || null;

    // 이메일 인증 대기 중 저장해둔 학원 로고/학원명 자동 승격
    const emailKey = authState.user.email ? (AUTH_PENDING_BRAND_PREFIX + authState.user.email.toLowerCase()) : '';
    const pendingBrand = emailKey ? _readLocalBrand(emailKey) : null;
    if (pendingBrand && (pendingBrand.academyName || pendingBrand.academyLogo)) {
      _writeLocalBrand(AUTH_BRAND_STORAGE_PREFIX + authState.user.id, pendingBrand);
      await _syncBrandToProfile(authState.user.id, pendingBrand.academyName, pendingBrand.academyLogo);
      _removeLocalBrand(emailKey);
    } else if (authState.profile && (authState.profile.academy_logo || authState.profile.academy_name)) {
      const existing = _readLocalBrand(AUTH_BRAND_STORAGE_PREFIX + authState.user.id) || {};
      _writeLocalBrand(AUTH_BRAND_STORAGE_PREFIX + authState.user.id, {
        academyName: authState.profile.academy_name || existing.academyName || '',
        academyLogo: authState.profile.academy_logo || existing.academyLogo || ''
      });
    }
  }
  const newUid = authState.user ? authState.user.id : null;
  const newIsAdmin = !!(authState.profile && authState.profile.role === 'admin');
  renderAuthHeader();

  // 관리자 폼이 열려 있는 동안 탭 전환/파일 선택 창 복귀로 토큰이 갱신될 때
  // renderApp()이 실행되면 입력값과 첨부한 PDF가 날아가므로 실제 계정/권한 변경 시에만 다시 그립니다.
  const identityChanged = (prevUid !== newUid) || (prevIsAdmin !== newIsAdmin);
  const formOpen = (typeof adminState !== 'undefined' && adminState.showForm) || (typeof qbAdminState !== 'undefined' && qbAdminState.modalOpen);
  if (typeof appState !== 'undefined' && appState.currentPage === 'admin' && typeof renderApp === 'function') {
    if (!formOpen || identityChanged) renderApp();
  }
  if (typeof appState !== 'undefined' && appState.currentPage === 'qbank' && identityChanged && typeof renderQuestionBank === 'function') {
    renderQuestionBank();
  }
  if (typeof lmState !== 'undefined' && lmState.open && identityChanged && typeof renderLectureMode === 'function') {
    renderLectureMode();
  }

  // 로그인 사용자가 바뀔 때만 자료를 다시 불러옵니다. (관리자는 비공개 자료도 보임)
  if (newUid !== authState.catalogUserId) {
    authState.catalogUserId = newUid;
    if (typeof loadCatalog === 'function') loadCatalog();
  }
}

function renderAuthHeader() {
  const out = document.getElementById('authLoggedOut');
  const inn = document.getElementById('authLoggedIn');
  const name = document.getElementById('authUserName');
  const logoBtn = document.getElementById('academyLogoBtn');
  if (!out || !inn) return;
  if (authState.user) {
    out.classList.add('hidden');
    out.classList.remove('flex');
    inn.classList.remove('hidden');
    inn.classList.add('flex');
    const p = authState.profile;
    const meta = (authState.user.user_metadata || {});
    const role = getEffectiveUserRole();
    const label = (p && p.name) || meta.name || authState.user.email || '회원';
    const roleMap = {
      admin: ' (관리자)',
      academy: ' (학원)',
      parent: ' (학부모)',
      teacher: ' 선생님',
      student: ''
    };
    const roleLabel = roleMap[role] || '';
    if (name) name.textContent = label + roleLabel;
    const adminBtn = document.getElementById('adminMenuBtn');
    if (adminBtn) adminBtn.classList.toggle('hidden', !(p && p.role === 'admin'));
    if (logoBtn) {
      const brand = getBrandLogoConfig();
      logoBtn.classList.toggle('hidden', !brand.canManage);
    }
  } else {
    inn.classList.add('hidden');
    inn.classList.remove('flex');
    out.classList.remove('hidden');
    out.classList.add('flex');
    if (logoBtn) logoBtn.classList.add('hidden');
  }
}

function toggleAuthModal(show, mode) {
  const modal = document.getElementById('authModal');
  if (!modal) return;
  if (show) {
    setAuthMode(mode === 'register' ? 'register' : 'login');
    setAuthMessage('');
    modal.classList.remove('hidden');
    const warn = document.getElementById('authNotConfigured');
    if (warn) warn.classList.toggle('hidden', isAuthConfigured());
  } else {
    modal.classList.add('hidden');
  }
}

function setAuthMode(mode) {
  authState.mode = mode;
  const isReg = mode === 'register';
  document.getElementById('authTitle').textContent = isReg ? '1318내신닷컴 회원가입' : '1318내신닷컴 로그인';
  document.getElementById('authRegisterFields').classList.toggle('hidden', !isReg);
  document.getElementById('authSubmitBtn').textContent = isReg ? '회원가입' : '로그인';
  document.getElementById('authSwitchText').textContent = isReg ? '이미 계정이 있나요?' : '아직 계정이 없나요?';
  document.getElementById('authSwitchBtn').textContent = isReg ? '로그인' : '회원가입';
  setAuthRole(authState.role);
}

function switchAuthMode() {
  setAuthMode(authState.mode === 'login' ? 'register' : 'login');
  setAuthMessage('');
}

function setAuthRole(role) {
  const validRole = (role === 'academy' || role === 'parent') ? role : 'student';
  authState.role = validRole;
  const on = 'border-[#00B0E1] bg-[#E8F9FD] text-[#007CA1] ring-1 ring-[#00B0E1]/40';
  const off = 'border-slate-300 text-slate-500 hover:border-slate-400 hover:text-slate-700';
  const s = document.getElementById('roleStudentBtn');
  const a = document.getElementById('roleAcademyBtn');
  const p = document.getElementById('roleParentBtn');
  if (s) s.className = 'py-2 rounded-lg border text-xs font-bold transition ' + (validRole === 'student' ? on : off);
  if (a) a.className = 'py-2 rounded-lg border text-xs font-bold transition ' + (validRole === 'academy' ? on : off);
  if (p) p.className = 'py-2 rounded-lg border text-xs font-bold transition ' + (validRole === 'parent' ? on : off);

  const academyFields = document.getElementById('authAcademyFields');
  if (academyFields) {
    academyFields.classList.toggle('hidden', !(authState.mode === 'register' && validRole === 'academy'));
  }
}

async function handleAuthLogoFile(input) {
  const file = input && input.files && input.files[0];
  if (!file) return;
  try {
    const dataUrl = await _compressLogoImageFile(file);
    authState.pendingLogoDataUrl = dataUrl;
    authState.pendingLogoName = file.name || '로고 이미지';
    const wrap = document.getElementById('authAcademyLogoPreviewWrap');
    const img = document.getElementById('authAcademyLogoPreview');
    const status = document.getElementById('authAcademyLogoStatus');
    if (img) img.src = dataUrl;
    if (status) status.textContent = `${authState.pendingLogoName} (등록 준비됨)`;
    if (wrap) wrap.classList.remove('hidden');
    setAuthMessage('');
  } catch (err) {
    clearAuthLogo();
    setAuthMessage(err.message || '로고 이미지 처리에 실패했습니다.', true);
  }
}

function clearAuthLogo() {
  authState.pendingLogoDataUrl = '';
  authState.pendingLogoName = '';
  const input = document.getElementById('authAcademyLogoInput');
  if (input) input.value = '';
  const wrap = document.getElementById('authAcademyLogoPreviewWrap');
  const img = document.getElementById('authAcademyLogoPreview');
  const status = document.getElementById('authAcademyLogoStatus');
  if (img) img.src = '';
  if (status) status.textContent = '';
  if (wrap) wrap.classList.add('hidden');
}

function setAuthMessage(msg, isError) {
  const el = document.getElementById('authMessage');
  if (!el) return;
  el.textContent = msg || '';
  el.className = 'text-xs ' + (isError ? 'text-red-600' : 'text-teal-700');
}

async function submitAuth() {
  if (!authState.client) {
    setAuthMessage('로그인 서버(Supabase)가 아직 설정되지 않았습니다. js/config.js를 먼저 채워주세요.', true);
    return;
  }
  const email = document.getElementById('authEmailInput').value.trim();
  const password = document.getElementById('authPasswordInput').value;
  if (!email || !password) {
    setAuthMessage('이메일과 비밀번호를 입력해주세요.', true);
    return;
  }
  setAuthMessage('처리 중...');
  if (authState.mode === 'register') {
    const name = document.getElementById('authNameInput').value.trim();
    const phone = document.getElementById('authPhoneInput')?.value.trim() || '';
    const academyName = authState.role === 'academy'
      ? (document.getElementById('authAcademyNameInput')?.value.trim() || '')
      : '';
    const pendingLogo = authState.role === 'academy' ? (authState.pendingLogoDataUrl || '') : '';
    if (!name) { setAuthMessage('이름을 입력해주세요.', true); return; }
    if (!phone) { setAuthMessage('전화번호를 입력해주세요.', true); return; }
    if (password.length < 8) { setAuthMessage('비밀번호는 8자 이상이어야 합니다.', true); return; }

    // base64 로고는 JWT 크기 제한 때문에 user_metadata 에 넣지 않고 localStorage + profiles 테이블에 저장합니다.
    const metaPayload = { name, role: authState.role, phone };
    if (academyName) metaPayload.academy_name = academyName;

    const { data, error } = await authState.client.auth.signUp({
      email,
      password,
      options: { data: metaPayload }
    });
    if (error) { setAuthMessage('가입 실패: ' + error.message, true); return; }

    if (authState.role === 'academy' && (academyName || pendingLogo)) {
      const brandObj = { academyName, academyLogo: pendingLogo };
      if (data?.session?.user?.id) {
        _writeLocalBrand(AUTH_BRAND_STORAGE_PREFIX + data.session.user.id, brandObj);
        await _syncBrandToProfile(data.session.user.id, academyName, pendingLogo);
      } else {
        _writeLocalBrand(AUTH_PENDING_BRAND_PREFIX + email.toLowerCase(), brandObj);
      }
    }

    clearAuthLogo();
    if (data?.session) {
      toggleAuthModal(false);
      if (typeof showToast === 'function') showToast('회원가입 및 로그인되었습니다.', 'success');
    } else {
      setAuthMessage('가입 완료! 이메일로 온 인증 링크를 눌러 확인해주세요.');
    }
  } else {
    const { error } = await authState.client.auth.signInWithPassword({ email, password });
    if (error) { setAuthMessage('로그인 실패: ' + error.message, true); return; }
    toggleAuthModal(false);
    if (typeof showToast === 'function') showToast('로그인되었습니다.', 'success');
  }
}

async function signInWithKakao() {
  if (!authState.client) {
    setAuthMessage('로그인 서버(Supabase)가 아직 설정되지 않았습니다. js/config.js를 먼저 채워주세요.', true);
    return;
  }
  const { error } = await authState.client.auth.signInWithOAuth({
    provider: 'kakao',
    options: { redirectTo: window.location.origin + window.location.pathname }
  });
  if (error) setAuthMessage('카카오 로그인 실패: ' + error.message, true);
}

async function resetPassword() {
  if (!authState.client) return;
  const email = document.getElementById('authEmailInput').value.trim();
  if (!email) { setAuthMessage('이메일을 먼저 입력해주세요.', true); return; }
  const { error } = await authState.client.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.origin + window.location.pathname
  });
  setAuthMessage(error ? '실패: ' + error.message : '비밀번호 재설정 메일을 보냈습니다.', !!error);
}

async function signOutUser() {
  if (authState.client) await authState.client.auth.signOut();
  authState.user = null;
  authState.profile = null;
  _refreshBrandDependentViews();
  if (typeof showToast === 'function') showToast('로그아웃되었습니다.', 'info');
}

// ==========================================
// 학원 로고 설정 모달 (가입 후 등록 / 변경 / 복원)
// ==========================================
function _renderAcademyLogoModalPreview(logoUrl, isCustom) {
  const img = document.getElementById('modalAcademyLogoPreview');
  const badge = document.getElementById('modalAcademyLogoBadge');
  if (img) img.src = isCustom && logoUrl ? logoUrl : AUTH_DEFAULT_LOGO_URL;
  if (badge) {
    if (isCustom && logoUrl) {
      badge.textContent = '등록된 학원 로고 적용 중';
      badge.className = 'text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-[#E8F9FD] text-[#007CA1]';
    } else {
      badge.textContent = '1318내신닷컴 기본 로고 적용 중';
      badge.className = 'text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600';
    }
  }
}

function openAcademyLogoModal() {
  if (!authState.user) {
    toggleAuthModal(true, 'login');
    return;
  }
  const modal = document.getElementById('academyLogoModal');
  if (!modal) return;
  const brand = getBrandLogoConfig();
  const nameInput = document.getElementById('modalAcademyNameInput');
  const fileInput = document.getElementById('modalAcademyLogoInput');
  if (fileInput) fileInput.value = '';
  if (nameInput) nameInput.value = brand.academyName && brand.academyName !== '1318내신닷컴' ? brand.academyName : '';
  authState.modalLogoDraft = brand.isCustom ? brand.logoUrl : '';
  authState.modalLogoDirty = false;
  _renderAcademyLogoModalPreview(brand.logoUrl, brand.isCustom);
  modal.classList.remove('hidden');
  if (typeof lucide !== 'undefined' && lucide.createIcons) {
    try { lucide.createIcons(); } catch (_) {}
  }
}

function closeAcademyLogoModal() {
  const modal = document.getElementById('academyLogoModal');
  if (modal) modal.classList.add('hidden');
}

async function handleModalAcademyLogoFile(input) {
  const file = input && input.files && input.files[0];
  if (!file) return;
  try {
    const dataUrl = await _compressLogoImageFile(file);
    authState.modalLogoDraft = dataUrl;
    authState.modalLogoDirty = true;
    _renderAcademyLogoModalPreview(dataUrl, true);
  } catch (err) {
    if (typeof showToast === 'function') showToast(err.message || '로고 업로드 실패', 'error');
    else alert(err.message || '로고 업로드 실패');
  }
}

async function saveAcademyLogoSettings() {
  if (!authState.user) {
    closeAcademyLogoModal();
    return;
  }
  const nameInput = document.getElementById('modalAcademyNameInput');
  const academyName = nameInput ? nameInput.value.trim() : '';
  const current = getBrandLogoConfig();
  const nextLogo = authState.modalLogoDirty
    ? (authState.modalLogoDraft || '')
    : (current.isCustom ? current.logoUrl : '');

  _writeLocalBrand(AUTH_BRAND_STORAGE_PREFIX + authState.user.id, {
    academyName,
    academyLogo: nextLogo
  });
  await _syncBrandToProfile(authState.user.id, academyName, nextLogo);

  closeAcademyLogoModal();
  _refreshBrandDependentViews();
  if (typeof showToast === 'function') {
    showToast(nextLogo ? '학원 로고가 저장되었습니다. 시험지 인쇄와 강의모드에 즉시 반영됩니다.' : '학원명이 저장되었습니다. (기본 1318 로고 적용)', 'success');
  }
}

async function resetAcademyLogoSettings() {
  if (!authState.user) return;
  const nameInput = document.getElementById('modalAcademyNameInput');
  const academyName = nameInput ? nameInput.value.trim() : '';
  authState.modalLogoDraft = '';
  authState.modalLogoDirty = true;
  _writeLocalBrand(AUTH_BRAND_STORAGE_PREFIX + authState.user.id, {
    academyName,
    academyLogo: ''
  });
  await _syncBrandToProfile(authState.user.id, academyName, '');
  _renderAcademyLogoModalPreview(AUTH_DEFAULT_LOGO_URL, false);
  const fileInput = document.getElementById('modalAcademyLogoInput');
  if (fileInput) fileInput.value = '';
  _refreshBrandDependentViews();
  if (typeof showToast === 'function') {
    showToast('1318내신닷컴 기본 로고로 복원되었습니다.', 'info');
  }
}

window.getBrandLogoConfig = getBrandLogoConfig;
window.openAcademyLogoModal = openAcademyLogoModal;
window.closeAcademyLogoModal = closeAcademyLogoModal;
window.handleAuthLogoFile = handleAuthLogoFile;
window.clearAuthLogo = clearAuthLogo;
window.handleModalAcademyLogoFile = handleModalAcademyLogoFile;
window.saveAcademyLogoSettings = saveAcademyLogoSettings;
window.resetAcademyLogoSettings = resetAcademyLogoSettings;

document.addEventListener('DOMContentLoaded', initAuth);
