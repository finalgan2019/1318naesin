/**
 * 1318내신닷컴 - 1318 통합자료 마켓 (폴더형 탐색)
 *
 *  마켓 → 과목 폴더(국어·영어·수학·과학·사회)
 *        → 과정/학년 (중1~고3)            : 학년별 자료 목록
 *        → 학교 내신 기출자료              : 학년 / 교과서 출판사 / 지역·학교  3개 필터로 종합 보기
 *        → EBS 자료 → 수능특강·수능완성 → 문학·독서·화법과 언어
 *
 * ▶ 과목마다 구성은 아래 MARKET_CONFIG 에서 따로 정합니다.
 *    grades : 과정/학년 목록 (빈 배열이면 메뉴 숨김)
 *    naesin : 학교 내신 기출자료 설정 (null 이면 메뉴 숨김)
 *             grades(학년), publishers(교과서 출판사), region/school(지역·학교 필터 사용 여부)
 *    ebs    : EBS 자료 설정 (null 이면 메뉴 숨김)
 *             books(교재), parts(교재 안의 영역 폴더, 빈 배열이면 교재를 누르면 바로 목록)
 */
const REGIONS = ['서울', '부산', '대구', '인천', '광주', '대전', '울산', '세종', '경기', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주'];
const ALL_GRADES = ['중1', '중2', '중3', '고1', '고2', '고3'];

const MARKET_CONFIG = {
  '국어': {
    icon: '📘',
    grades: ['중1', '중2', '중3', '알기 쉬운 중등문법', '고1', '고2', '고3', '알기 쉬운 고등문법'],
    naesin: {
      grades: ['고1', '고2', '고3'],
      publishers: ['비상(강호영)', '비상(박영민)', '미래엔(신유식)', '동아(최두호)', '창비', '천재(김수학)', '천재(김종철)', '해냄에듀', '지학사'],
      region: true,
      school: true
    },
    ebs: { books: ['수능특강'], parts: ['문학', '독서', '화법과 언어'] },
    academy: true
  },
  '영어': {
    icon: '📗',
    grades: ['중1', '중2', '중3', '알기 쉬운 중등문법', '고1', '고2', '고3', '알기 쉬운 고등문법'],
    naesin: {
      grades: ['고1', '고2', '고3'],
      publishers: ['YBM', '능률', '천재교육', '비상교육', '동아출판', '지학사', '미래엔'],
      region: true,
      school: true
    },
    ebs: { books: ['수능특강'], parts: [] },
    academy: true
  },
  '수학': {
    icon: '📙',
    grades: ['중1', '중2', '중3', '고1', '고2', '고3'],
    naesin: {
      grades: ['고1', '고2', '고3'],
      publishers: ['비상교육', '천재교육', '미래엔', '좋은책신사고', '동아출판', '지학사', '금성출판사'],
      region: true,
      school: true
    },
    ebs: { books: ['수능특강'], parts: [] },
    academy: true
  },
  '과학': {
    icon: '📕',
    grades: ['중1', '중2', '중3', '고1', '고2', '고3'],
    naesin: {
      grades: ['고1', '고2', '고3'],
      publishers: ['비상교육', '천재교육', '미래엔', '동아출판', '지학사', '좋은책신사고'],
      region: true,
      school: true
    },
    ebs: { books: ['수능특강'], parts: [] }
  },
  '통합과학': {
    icon: '📕',
    grades: ['고1'],
    naesin: {
      grades: ['고1'],
      publishers: ['비상교육', '천재교육', '미래엔', '동아출판', '지학사', '좋은책신사고'],
      region: true,
      school: true
    },
    ebs: null
  },
  '중등과학': {
    icon: '🔬',
    grades: ['중1', '중2', '중3'],
    naesin: {
      grades: ['중1', '중2', '중3'],
      publishers: ['비상교육', '천재교육', '미래엔', '동아출판', '지학사'],
      region: true,
      school: true
    },
    ebs: null
  },
  '통합사회': {
    icon: '📒',
    grades: ['고1'],
    naesin: {
      grades: ['고1'],
      publishers: ['비상교육', '천재교육', '미래엔', '동아출판', '지학사', '금성출판사'],
      region: true,
      school: true
    },
    ebs: null
  },
  '중등사회': {
    icon: '🌍',
    grades: ['중1', '중2', '중3'],
    naesin: {
      grades: ['중1', '중2', '중3'],
      publishers: ['비상교육', '천재교육', '미래엔', '동아출판', '지학사'],
      region: true,
      school: true
    },
    ebs: null
  },
  '사관학교·경찰대학': {
    icon: '🎖️',
    grades: [],
    naesin: null,
    ebs: null,
    academy: true
  },
  '사회': {
    icon: '📒',
    grades: ['중1', '중2', '중3', '고1', '고2', '고3'],
    naesin: {
      grades: ['고1', '고2', '고3'],
      publishers: ['비상교육', '천재교육', '미래엔', '동아출판', '지학사', '금성출판사'],
      region: true,
      school: true
    },
    ebs: { books: ['수능특강'], parts: [] }
  },
  '한국사': {
    icon: '📜',
    grades: ['중1', '중2', '중3', '고1', '고2', '고3'],
    naesin: {
      grades: ['고1', '고2', '고3'],
      publishers: ['비상교육', '천재교육', '미래엔', '동아출판', '지학사', '금성출판사', '해냄에듀', '씨마스'],
      region: true,
      school: true
    },
    ebs: { books: ['수능특강'], parts: [] }
  }
};

// 국어·영어 학년별 교과서 출판사 & 1·2학기 단원 구성
const GRADE_TEXTBOOK_PUBLISHERS = {
  '국어': {
    '중1': ['비상교육(박영민)', '비상교육(박현숙)', '천재교육(노)', '천재교육(정)', '미래엔', '동아출판', '지학사', '창비', '교학사'],
    '중2': ['비상교육(박영민)', '비상교육(박현숙)', '천재교육(노)', '천재교육(정)', '미래엔', '동아출판', '지학사', '창비', '교학사'],
    '중3': ['비상교육', '천재교육(노)', '천재교육(정)', '미래엔', '동아출판', '지학사', '창비', '교학사'],
    '고1': ['비상(강호영)', '비상(박영민)', '미래엔(신유식)', '동아(최두호)', '창비', '천재(김수학)', '천재(김종철)', '해냄에듀', '지학사'],
    '고2': ['비상교육', '천재교육', '미래엔', '신사고', '창비', '해냄에듀', '지학사', '동아출판', '금성출판사'],
    '고3': ['비상교육', '천재교육', '미래엔', '신사고', '창비', '해냄에듀', '지학사', '동아출판']
  },
  '영어': {
    '중1': ['동아출판(윤)', '동아출판(이)', '천재교육(이)', '천재교육(정)', '미래엔', '비상교육', 'YBM(박)', 'YBM(송)', '능률(김)', '능률(양)', '지학사'],
    '중2': ['동아출판(윤)', '동아출판(이)', '천재교육(이)', '천재교육(정)', '미래엔', '비상교육', 'YBM(박)', 'YBM(송)', '능률(김)', '능률(양)', '지학사'],
    '중3': ['동아출판(윤)', '동아출판(이)', '천재교육(이)', '천재교육(정)', '미래엔', '비상교육', 'YBM(박)', 'YBM(송)', '능률(김)', '능률(양)', '지학사'],
    '고1': ['능률(김)', '능률(양)', 'YBM(박)', 'YBM(한)', '천재교육(이)', '천재교육(김)', '비상교육(홍)', '미래엔', '동아출판(이)', '지학사', '금성출판사'],
    '고2': ['능률(김)', '능률(양)', 'YBM(박)', 'YBM(한)', '천재교육(이)', '비상교육(홍)', '미래엔', '동아출판', '지학사'],
    '고3': ['능률', 'YBM', '천재교육', '비상교육', '미래엔', '동아출판', '지학사']
  }
};

const GRADE_SEMESTER_UNITS = {
  '국어': {
    '중1': {
      '1학기': ['1단원 문학의 빛깔과 표현', '2단원 읽고 요약하며 생각 키우기', '3단원 언어의 본질과 국어생활', '4단원 공감하며 듣고 말하기'],
      '2학기': ['1단원 삶과 문학의 만남', '2단원 매체 자료와 비판적 읽기', '3단원 어휘의 체계와 양상', '4단원 설득하는 글쓰기']
    },
    '중2': {
      '1학기': ['1단원 문학 작품의 재구성과 감상', '2단원 설명하는 글과 읽기 전략', '3단원 올바른 발음과 표기', '4단원 대화의 원리와 소통'],
      '2학기': ['1단원 시와 소설의 풍자와 해학', '2단원 논증과 추론적 읽기', '3단원 품사의 종류와 특성', '4단원 보고서와 매체 제작']
    },
    '중3': {
      '1학기': ['1단원 문학의 가치와 시대적 배경', '2단원 주장과 근거의 타당성 평가', '3단원 음운 체계와 변동', '4단원 토론과 설득의 전략'],
      '2학기': ['1단원 고전 문학의 멋과 지혜', '2단원 통합적 읽기와 문제 해결', '3단원 문장의 짜임과 표현', '4단원 성찰하는 글쓰기와 발표']
    },
    '고1': {
      '1학기': ['1단원 문학의 수용과 생산', '2단원 읽기의 방법과 독서 성찰', '3단원 음운 변동과 한글 맞춤법', '4단원 화법과 작문의 실제'],
      '2학기': ['1단원 한국 문학의 흐름과 갈래', '2단원 비판적·창의적 읽기와 쓰기', '3단원 문법 요소와 국어의 변천', '4단원 매체 소통과 문화']
    },
    '고2': {
      '1학기': ['1단원 문학의 본질과 갈래별 감상', '2단원 사실적·추론적 독서', '3단원 화법의 원리와 대화 전략', '4단원 작문의 과정과 유형'],
      '2학기': ['1단원 한국 문학의 전개와 세계화', '2단원 비판적·통합적 독서', '3단원 언어와 매체의 탐구', '4단원 심화 글쓰기와 발표']
    },
    '고3': {
      '1학기': ['1단원 수능 문학 갈래별 핵심', '2단원 수능 독서 영역별 독해', '3단원 화법과 작문 실전', '4단원 언어와 매체 실전'],
      '2학기': ['1단원 파이널 현대·고전 문학', '2단원 파이널 인문·사회·과학 독서', '3단원 실전 모의고사 집중', '4단원 취약 유형 최종 점검']
    }
  },
  '영어': {
    '중1': {
      '1학기': ['Lesson 1. My New School Life', 'Lesson 2. Daily Routines & Hobbies', 'Lesson 3. Healthy Habits', 'Lesson 4. Exploring Nature'],
      '2학기': ['Lesson 5. Cultures Around the World', 'Lesson 6. Technology & Future', 'Lesson 7. Stories That Inspire', 'Lesson 8. Protecting Our Earth']
    },
    '중2': {
      '1학기': ['Lesson 1. Express Yourself', 'Lesson 2. Food & Culture', 'Lesson 3. Smart Living', 'Lesson 4. Understanding Differences'],
      '2학기': ['Lesson 5. Environment & Sustainability', 'Lesson 6. World Festivals', 'Lesson 7. Creative Problem Solving', 'Lesson 8. Looking Ahead']
    },
    '중3': {
      '1학기': ['Lesson 1. Communication & Empathy', 'Lesson 2. Science in Everyday Life', 'Lesson 3. Art & Imagination', 'Lesson 4. Global Citizenship'],
      '2학기': ['Lesson 5. History & Heritage', 'Lesson 6. AI & Digital Society', 'Lesson 7. Challenges & Growth', 'Lesson 8. Preparing for High School']
    },
    '고1': {
      '1학기': ['Lesson 1. New Beginnings & Goals', 'Lesson 2. Empathy & Cooperation', 'Lesson 3. Environment & Ecology', 'Lesson 4. Science & Innovation'],
      '2학기': ['Lesson 5. Culture & Diversity', 'Lesson 6. Media & Critical Thinking', 'Lesson 7. Economy & Society', 'Lesson 8. Future & Career']
    },
    '고2': {
      '1학기': ['Lesson 1. Reading & Critical Analysis', 'Lesson 2. Society & Ethics', 'Lesson 3. Science & Technology', 'Lesson 4. Literature & Humanities'],
      '2학기': ['Lesson 5. Global Issues & Cooperation', 'Lesson 6. Arts & Aesthetics', 'Lesson 7. Psychology & Behavior', 'Lesson 8. Advanced Discourse']
    },
    '고3': {
      '1학기': ['Lesson 1. 수능 핵심 유형 독해', 'Lesson 2. 빈칸 추론 & 순서·삽입', 'Lesson 3. 어법·어휘 실전 완성', 'Lesson 4. 고난도 장문 독해'],
      '2학기': ['Lesson 1. 파이널 실전 모의고사', 'Lesson 2. EBS 연계 집중 변형', 'Lesson 3. 킬러 문항 최종 점검', 'Lesson 4. 수능 직전 총정리']
    }
  }
};

const MARKET_SUBJECTS = Object.keys(MARKET_CONFIG);
const MARKET_GRADES = ALL_GRADES; // 관리자 입력용

function marketCfg(subject) {
  return MARKET_CONFIG[subject] || null;
}

// ---------- 상태 ----------
function mkState() {
  if (!appState.mk) {
    appState.mk = {
      subject: null,   // 과목 폴더
      section: null,   // null | 'grade' | 'naesin' | 'ebs'
      grade: null,     // 과정/학년
      book: null,      // EBS 교재
      part: null,      // EBS 영역 / 사관학교·경찰대학 구분
      subPart: null,   // 사관학교 하위 폴더 ('입시요강' | '합격예측 점수' | '기출문제' | '실전 모의고사')
      gPub: '',        // 과정/학년: 교과서 출판사
      gSem: '',        // 과정/학년: 학기 ('1학기' | '2학기')
      gUnit: '',       // 과정/학년: 단원
      nGrade: '',      // 내신: 학년
      nPub: '',        // 내신: 교과서 출판사
      nRegion: '',     // 내신: 지역
      nSchool: '',     // 내신: 학교
      viewMode: 'grid', // 'grid' (썸네일 보기) | 'list' (제목 보기)
      pageSize: 15,     // 한 화면 자료 수 (5 | 10 | 15 | 20)
      page: 1           // 현재 페이지 (1-based)
    };
  }
  return appState.mk;
}

function mkGo(next) {
  const m = mkState();
  const keys = ['subject', 'section', 'grade', 'book', 'part', 'subPart'];
  keys.forEach(k => { m[k] = next[k] === undefined ? null : next[k]; });
  if (next.section !== 'naesin') { m.nGrade = ''; m.nPub = ''; m.nRegion = ''; m.nSchool = ''; }
  if (next.section !== 'grade') { m.gSubj = ''; m.gPub = ''; m.gSem = ''; m.gUnit = ''; }
  m.page = 1;
  appState.filters.search = '';
  if (typeof syncSubjectTabs === 'function') syncSubjectTabs(m.subject);
  if (appState.currentPage !== 'market') navigateTo('market');
  else { renderApp(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
}

function mkSetNaesin(key, value) {
  const m = mkState();
  if (m[key] === value) return;
  m[key] = value;
  m.page = 1;
  renderApp();
}

function mkResetGradeFilter() {
  const m = mkState();
  m.gSubj = ''; m.gPub = ''; m.gSem = ''; m.gUnit = '';
  m.page = 1;
  renderApp();
}

function mkSetGrade(key, value) {
  const m = mkState();
  if (m[key] === value) return;
  m[key] = value;
  if (key === 'gSubj') { m.gPub = ''; m.gSem = ''; m.gUnit = ''; }
  if (key === 'gSem') m.gUnit = '';
  if (key === 'gPub' && !value) { m.gSem = ''; m.gUnit = ''; }
  m.page = 1;
  renderApp();
}

function mkSelectGradeUnit(sem, unit) {
  const m = mkState();
  if (m.gSem === sem && m.gUnit === unit) {
    m.gSem = '';
    m.gUnit = '';
  } else {
    m.gSem = sem;
    m.gUnit = unit;
  }
  m.page = 1;
  renderApp();
}

function mkResetNaesin() {
  const m = mkState();
  m.nGrade = ''; m.nPub = ''; m.nRegion = ''; m.nSchool = '';
  m.page = 1;
  renderApp();
}

function mkSetViewMode(mode) {
  const m = mkState();
  const next = mode === 'list' ? 'list' : 'grid';
  if (m.viewMode === next) return;
  m.viewMode = next;
  renderApp();
}

function mkSetPageSize(size) {
  const m = mkState();
  const n = Number(size);
  m.pageSize = [5, 10, 15, 20].includes(n) ? n : 15;
  m.page = 1;
  renderApp();
}

function mkSetPage(page) {
  const m = mkState();
  const next = Math.max(1, Number(page) || 1);
  if (m.page === next) return;
  m.page = next;
  renderApp();
  const anchor = document.getElementById('mkListAnchor');
  if (anchor) {
    const headerH = document.querySelector('header')?.offsetHeight || 110;
    const top = anchor.getBoundingClientRect().top + window.scrollY - headerH - 16;
    if (window.scrollY > top || window.scrollY + window.innerHeight < top + 120) {
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  }
}

// 기존 코드 호환용
function mfResetAll() {
  const m = mkState();
  m.nGrade = ''; m.nPub = ''; m.nRegion = ''; m.nSchool = '';
  m.page = 1;
  appState.filters.search = '';
  appState.filters.sort = 'popular';
}

// ---------- 자료 고르기 ----------
function mkItems(opt) {
  let out = MOCK_PRODUCTS.filter(p => {
    if (!opt.subject) return true;
    if (opt.subject === '사관학교·경찰대학') {
      return p.subject === '사관학교·경찰대학' || p.category === '사관학교·경찰대';
    }
    return p.subject === opt.subject;
  });
  if (opt.grade) out = out.filter(p => p.grade === opt.grade);
  if (opt.category) out = out.filter(p => p.category === opt.category);
  if (opt.book) out = out.filter(p => p.ebsBook === opt.book);
  if (opt.part) out = out.filter(p => p.ebsPart === opt.part);
  if (opt.subPart) {
    out = out.filter(p => p.unit === opt.subPart || (Array.isArray(p.tags) && p.tags.includes(opt.subPart)) || (p.title || '').includes(opt.subPart));
  }
  if (opt.gPub) out = out.filter(p => p.publisher === opt.gPub);
  if (opt.gSem) out = out.filter(p => p.semester === opt.gSem || (!p.semester && (p.tags || []).includes(opt.gSem)));
  if (opt.gUnit) {
    const uNumM = String(opt.gUnit).match(/^(\d+)\s*단원/);
    const uNum = uNumM ? uNumM[1] : '';
    const uPrefixRe = uNum ? new RegExp('^' + uNum + '\\s*-\\s*\\(') : null;
    out = out.filter(p => {
      const tags = Array.isArray(p.tags) ? p.tags : [];
      if (p.unit === opt.gUnit || tags.includes(opt.gUnit)) return true;
      if (uNum && (tags.includes(uNum + '단원') || (uPrefixRe && uPrefixRe.test(String(p.unit || '').trim())))) return true;
      return false;
    });
  }
  if (opt.nGrade) out = out.filter(p => p.grade === opt.nGrade);
  if (opt.nPub) {
    const basePub = opt.nPub.replace(/교육|출판사?|\([^)]*\)/g, '').trim();
    const hasAuthor = /\([^)]+\)/.test(opt.nPub);
    out = out.filter(p => p.publisher === opt.nPub || (!hasAuthor && (p.publisher || '').startsWith(basePub)));
  }
  if (opt.nRegion) out = out.filter(p => p.region === opt.nRegion);
  if (opt.nSchool && opt.nSchool.trim()) {
    const q = opt.nSchool.trim().replace(/\s/g, '');
    out = out.filter(p => (p.school || '').replace(/\s/g, '').includes(q));
  }
  return out;
}

function mkSort(list) {
  const s = appState.filters.sort;
  const out = [...list];
  if (s === 'popular') {
    out.sort((a, b) => {
      // 중1·중2 과학 / 경찰대학 국어·영어 / 사관학교 국어 합본 최상단, 동일 시리즈 단품 번호 오름차순 정렬
      const sciAllRe = /^p_(?:mid(?:1|1_2|2_1|2_2)_sci|pol_kor|pol_eng|acad_kor)_all$/;
      const aSciAll = sciAllRe.test(String(a.id || ''));
      const bSciAll = sciAllRe.test(String(b.id || ''));
      if (aSciAll !== bSciAll) return aSciAll ? -1 : 1;
      if (aSciAll && bSciAll) return String(a.id).localeCompare(String(b.id));
      const sciEpRe = /^(p_(?:mid(?:1|1_2|2_1|2_2)_sci|pol_kor|pol_eng|acad_kor))_\d{2,3}$/;
      const ma = String(a.id || '').match(sciEpRe);
      const mb = String(b.id || '').match(sciEpRe);
      if (ma && mb) {
        if (ma[1] !== mb[1]) return ma[1].localeCompare(mb[1]);
        return String(a.id).localeCompare(String(b.id));
      }

      const dl = (Number(b.downloads) || 0) - (Number(a.downloads) || 0);
      if (dl !== 0) return dl;
      const ba = typeof getUnitSetBaseId === 'function' ? getUnitSetBaseId(a.id) : null;
      const bb = typeof getUnitSetBaseId === 'function' ? getUnitSetBaseId(b.id) : null;
      if (ba && bb) {
        if (ba === bb) return getUnitSetOrder(a.id) - getUnitSetOrder(b.id);
        return ba.localeCompare(bb);
      }
      return String(a.id).localeCompare(String(b.id));
    });
  }
  else if (s === 'latest') out.sort((a, b) => String(b.id).localeCompare(String(a.id)));
  else if (s === 'price-asc') out.sort((a, b) => a.price - b.price);
  else if (s === 'rating') out.sort((a, b) => b.rating - a.rating);
  return out;
}

function mkRenderUnitSetBar(sortedList, skipUnitSetSummary = false) {
  const list = Array.isArray(sortedList) ? sortedList : [];
  let extraBanner = '';
  const hasPolKor = list.some(p => String(p.id || '').startsWith('p_pol_kor_'));
  if (hasPolKor) {
    extraBanner += `
      <div class="mb-5 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#13294B] via-[#1A365D] to-[#234876] text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="space-y-1">
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-black">20% 세트 할인</span>
            <span class="text-xs font-bold text-amber-200">2028학년도 경찰대학 제1차 시험 국어 전 범위</span>
          </div>
          <h3 class="text-base sm:text-lg font-black">📦 경찰대학 국어 100회 전체 완결 세트 · 192,000원</h3>
          <p class="text-xs text-slate-200">단품 각 2,400원 × 100회 = <span class="line-through opacity-80">240,000원</span> → <b class="text-amber-300">192,000원 (-48,000원 절약)</b> · 표지·목차·초정밀 해설 완결 합본 PDF(1,558쪽)</p>
        </div>
        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <button type="button" onclick="navigateTo('product-detail', 'p_pol_kor_all')"
            class="px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-extrabold transition whitespace-nowrap">
            전체 합본 보기
          </button>
          <button type="button" onclick="addMid1SciSeriesSetToCart('pol_kor_100', false, event)"
            class="px-4 py-2.5 rounded-xl bg-amber-300 hover:bg-amber-200 text-slate-950 text-xs font-black transition whitespace-nowrap shadow-xs">
            전체 세트 담기
          </button>
        </div>
      </div>`;
  }
  const hasPolEng = list.some(p => String(p.id || '').startsWith('p_pol_eng_'));
  if (hasPolEng) {
    extraBanner += `
      <div class="mb-5 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#0F3D56] via-[#005B82] to-[#007CA1] text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="space-y-1">
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-black">20% 세트 할인</span>
            <span class="text-xs font-bold text-sky-200">2028학년도 경찰대학 제1차 시험 영어 전 범위</span>
          </div>
          <h3 class="text-base sm:text-lg font-black">📦 경찰대학 영어 100회 전체 완결 세트 · 192,000원</h3>
          <p class="text-xs text-slate-200">단품 각 2,400원 × 100회 = <span class="line-through opacity-80">240,000원</span> → <b class="text-amber-300">192,000원 (-48,000원 절약)</b> · 표지·목차·전문 해석 완결 합본 PDF(1,910쪽)</p>
        </div>
        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <button type="button" onclick="navigateTo('product-detail', 'p_pol_eng_all')"
            class="px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-extrabold transition whitespace-nowrap">
            전체 합본 보기
          </button>
          <button type="button" onclick="addMid1SciSeriesSetToCart('pol_eng_100', false, event)"
            class="px-4 py-2.5 rounded-xl bg-amber-300 hover:bg-amber-200 text-slate-950 text-xs font-black transition whitespace-nowrap shadow-xs">
            전체 세트 담기
          </button>
        </div>
      </div>`;
  }
  const hasAcadKor = list.some(p => String(p.id || '').startsWith('p_acad_kor_'));
  if (hasAcadKor) {
    extraBanner += `
      <div class="mb-5 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#1A365D] via-[#0F4C5C] to-[#0D9488] text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="space-y-1">
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-black">20% 세트 할인</span>
            <span class="text-xs font-bold text-teal-200">2028학년도 사관학교 제1차 선발시험 국어 전 범위</span>
          </div>
          <h3 class="text-base sm:text-lg font-black">📦 사관학교 국어 100회 전체 완결 세트 · 192,000원</h3>
          <p class="text-xs text-slate-200">단품 각 2,400원 × 100회 = <span class="line-through opacity-80">240,000원</span> → <b class="text-amber-300">192,000원 (-48,000원 절약)</b> · 표지·목차·초정밀 해설 완결 합본 PDF(1,121쪽)</p>
        </div>
        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <button type="button" onclick="navigateTo('product-detail', 'p_acad_kor_all')"
            class="px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-extrabold transition whitespace-nowrap">
            전체 합본 보기
          </button>
          <button type="button" onclick="addMid1SciSeriesSetToCart('acad_kor_100', false, event)"
            class="px-4 py-2.5 rounded-xl bg-amber-300 hover:bg-amber-200 text-slate-950 text-xs font-black transition whitespace-nowrap shadow-xs">
            전체 세트 담기
          </button>
        </div>
      </div>`;
  }
  const hasMid2Sci2 = list.some(p => String(p.id || '').startsWith('p_mid2_2_sci_'));
  if (hasMid2Sci2) {
    extraBanner += `
      <div class="mb-5 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#1A365D] via-[#004e7c] to-[#006aa8] text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="space-y-1">
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-black">20% 세트 할인</span>
            <span class="text-xs font-bold text-sky-200">2022 개정 중2-2 과학 5~8단원 전 범위</span>
          </div>
          <h3 class="text-base sm:text-lg font-black">📦 중2-2 과학 30편 전체 완결 세트 · 57,600원</h3>
          <p class="text-xs text-slate-200">단품 각 2,400원 × 30편 = <span class="line-through opacity-80">72,000원</span> → <b class="text-amber-300">57,600원 (-14,400원 절약)</b> · 표지/목차 포함 고화질 완결 합본 PDF 제공</p>
        </div>
        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <button type="button" onclick="navigateTo('product-detail', 'p_mid2_2_sci_all')"
            class="px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-extrabold transition whitespace-nowrap">
            전체 합본 보기
          </button>
          <button type="button" onclick="addMid1SciSeriesSetToCart('mid2_sem2', false, event)"
            class="px-4 py-2.5 rounded-xl bg-amber-300 hover:bg-amber-200 text-slate-950 text-xs font-black transition whitespace-nowrap shadow-xs">
            전체 세트 담기
          </button>
        </div>
      </div>`;
  }
  const hasMid2Sci1 = list.some(p => String(p.id || '').startsWith('p_mid2_1_sci_'));
  if (hasMid2Sci1) {
    extraBanner += `
      <div class="mb-5 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#1A365D] via-[#0F4C5C] to-teal-700 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="space-y-1">
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-black">20% 세트 할인</span>
            <span class="text-xs font-bold text-teal-200">2022 개정 중2-1 과학 1~4단원 전 범위</span>
          </div>
          <h3 class="text-base sm:text-lg font-black">📦 중2-1 과학 30편 전체 완결 세트 · 57,600원</h3>
          <p class="text-xs text-slate-200">단품 각 2,400원 × 30편 = <span class="line-through opacity-80">72,000원</span> → <b class="text-amber-300">57,600원 (-14,400원 절약)</b> · 표지/목차 포함 고화질 완결 합본 PDF 제공</p>
        </div>
        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <button type="button" onclick="navigateTo('product-detail', 'p_mid2_1_sci_all')"
            class="px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-extrabold transition whitespace-nowrap">
            전체 합본 보기
          </button>
          <button type="button" onclick="addMid1SciSeriesSetToCart('mid2_sem1', false, event)"
            class="px-4 py-2.5 rounded-xl bg-amber-300 hover:bg-amber-200 text-slate-950 text-xs font-black transition whitespace-nowrap shadow-xs">
            전체 세트 담기
          </button>
        </div>
      </div>`;
  }
  const hasMid1Sci2 = list.some(p => String(p.id || '').startsWith('p_mid1_2_sci_'));
  if (hasMid1Sci2) {
    extraBanner += `
      <div class="mb-5 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#1A365D] via-[#004e7c] to-[#006aa8] text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="space-y-1">
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-black">20% 세트 할인</span>
            <span class="text-xs font-bold text-sky-200">2022 개정 중1-2 과학 5~7단원 전 범위</span>
          </div>
          <h3 class="text-base sm:text-lg font-black">📦 중1-2 과학 24편 전체 완결 세트 · 46,000원</h3>
          <p class="text-xs text-slate-200">단품 각 2,400원 × 24편 = <span class="line-through opacity-80">57,600원</span> → <b class="text-amber-300">46,000원 (-11,600원 절약)</b> · 표지/목차 포함 고화질 완결 합본 PDF 제공</p>
        </div>
        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <button type="button" onclick="navigateTo('product-detail', 'p_mid1_2_sci_all')"
            class="px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-extrabold transition whitespace-nowrap">
            전체 합본 보기
          </button>
          <button type="button" onclick="addMid1SciSeriesSetToCart('sem2', false, event)"
            class="px-4 py-2.5 rounded-xl bg-amber-300 hover:bg-amber-200 text-slate-950 text-xs font-black transition whitespace-nowrap shadow-xs">
            전체 세트 담기
          </button>
        </div>
      </div>`;
  }
  const hasMid1Sci = list.some(p => String(p.id || '').startsWith('p_mid1_sci_'));
  if (hasMid1Sci) {
    extraBanner += `
      <div class="mb-5 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#1A365D] via-[#0F4C5C] to-teal-700 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="space-y-1">
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-black">20% 세트 할인</span>
            <span class="text-xs font-bold text-teal-200">2022 개정 중1-1 과학 1~4단원 전 범위</span>
          </div>
          <h3 class="text-base sm:text-lg font-black">📦 중1-1 과학 27편 전체 완결 세트 · 51,800원</h3>
          <p class="text-xs text-slate-200">단품 각 2,400원 × 27편 = <span class="line-through opacity-80">64,800원</span> → <b class="text-amber-300">51,800원 (-13,000원 절약)</b> · 표지/목차 포함 고화질 완결 합본 PDF 제공</p>
        </div>
        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <button type="button" onclick="navigateTo('product-detail', 'p_mid1_sci_all')"
            class="px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-extrabold transition whitespace-nowrap">
            전체 합본 보기
          </button>
          <button type="button" onclick="addMid1SciFullSetToCart(false, event)"
            class="px-4 py-2.5 rounded-xl bg-teal-400 hover:bg-teal-300 text-slate-950 text-xs font-black transition whitespace-nowrap shadow-xs">
            전체 세트 담기
          </button>
        </div>
      </div>`;
  }

  if (skipUnitSetSummary) return extraBanner;
  if (typeof getUnitSetBaseId !== 'function' || typeof getUnitSetProducts !== 'function') return extraBanner;
  const groups = {};
  list.forEach(p => {
    const bid = getUnitSetBaseId(p.id);
    if (!bid) return;
    if (!groups[bid]) groups[bid] = [];
    groups[bid].push(p);
  });
  const sets = Object.keys(groups)
    .filter(bid => {
      const arr = groups[bid];
      const ords = new Set(arr.map(x => getUnitSetOrder(x.id)));
      return [0, 1, 2, 3, 4].every(k => ords.has(k));
    })
    .sort((a, b) => a.localeCompare(b));

  if (sets.length === 0) return extraBanner;

  if (sets.length > 6) {
    return extraBanner + `
      <div class="mb-4 px-4 py-3 rounded-2xl bg-gradient-to-r from-teal-50 to-sky-50 border border-teal-200 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
        <div class="text-teal-900 font-bold">
          <span class="mr-1.5">📦</span>
          각 소단원 <span class="font-black">개념서 + 1~4단계 문제집 5종 세트</span> 구매 시 <span class="text-rose-600 font-black">20% 할인 9,000원</span>
          <span class="text-teal-700 font-medium ml-1">(단품 각 2,400원 · 정가 합계 12,000원)</span>
        </div>
        <span class="text-[11px] font-semibold text-teal-700">단원을 선택하거나 자료 상세에서 1클릭 세트 담기가 가능합니다.</span>
      </div>`;
  }

  return extraBanner + `
    <div class="mb-5 bg-gradient-to-br from-teal-50 via-white to-sky-50 rounded-2xl border border-teal-200 p-4 sm:p-5">
      <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div class="flex items-center gap-2">
          <span class="px-2 py-0.5 rounded-full bg-teal-600 text-white text-[11px] font-black">20% 세트 할인</span>
          <h3 class="text-sm sm:text-base font-black text-slate-900">소단원 5종 완성 세트 한 번에 담기</h3>
        </div>
        <span class="text-xs text-slate-500">개념서 + 1·2·3·4단계 (총 5권 · 12,000원 → <b class="text-rose-600">9,000원</b>)</span>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 ${sets.length >= 3 ? 'xl:grid-cols-3' : ''} gap-3">
        ${sets.map(bid => {
          const base = groups[bid].find(p => getUnitSetOrder(p.id) === 0) || groups[bid][0];
          const unitLabel = base.unit || (String(base.title || '').match(/\d+-\(\d+\)\s*[^(]+/) || [base.title])[0].trim();
          const pubShort = String(base.publisher || '').replace('천재교육', '천재');
          const sum5 = [0, 1, 2, 3, 4].reduce((acc, k) => {
            const found = groups[bid].find(x => getUnitSetOrder(x.id) === k);
            return acc + (found ? Number(found.price) || 0 : 0);
          }, 0);
          const save = Math.max(0, sum5 - 9000);
          return `
            <div class="bg-white rounded-xl border border-teal-100 p-3.5 shadow-2xs flex flex-col justify-between gap-3">
              <div>
                <div class="flex items-center gap-1.5 mb-1">
                  <span class="px-1.5 py-0.5 rounded bg-teal-50 text-teal-700 text-[10px] font-bold">${esc(base.grade)} · ${esc(pubShort)}</span>
                  <span class="text-[11px] text-slate-400 font-semibold">5권 완성 세트</span>
                </div>
                <div class="text-sm font-black text-slate-900 leading-snug break-keep">${esc(unitLabel)}</div>
                <div class="mt-1 text-[11px] text-slate-500">개념서 + 1단계 피드백 · 2단계 적용 · 3단계 심화 · 4단계 실전</div>
              </div>
              <div class="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <div class="leading-tight">
                  <div class="text-[11px] text-slate-400 line-through">${sum5.toLocaleString()}원</div>
                  <div class="flex items-baseline gap-1">
                    <span class="text-xs font-black text-rose-600">20%↓</span>
                    <span class="text-base font-black text-slate-900">9,000원</span>
                  </div>
                </div>
                <button type="button" onclick="addUnitSetToCart('${bid}', false, event)"
                  class="px-3 py-2 rounded-lg bg-[#1A365D] hover:bg-[#132a4a] text-white text-xs font-extrabold whitespace-nowrap transition shadow-xs">
                  5종 세트 담기
                </button>
              </div>
              ${save > 0 ? `<div class="text-[10px] font-bold text-emerald-700 -mt-2 text-right">${save.toLocaleString()}원 절약</div>` : ''}
            </div>`;
        }).join('')}
      </div>
    </div>`;
}

function mkSearchItems() {
  const q = appState.filters.search.toLowerCase().trim();
  const m = mkState();
  return MOCK_PRODUCTS.filter(p => (!m.subject || p.subject === m.subject) && (
    p.title.toLowerCase().includes(q) ||
    (p.publisher || '').toLowerCase().includes(q) ||
    (p.school || '').toLowerCase().includes(q) ||
    p.subject.toLowerCase().includes(q) ||
    (p.tags || []).some(t => t.toLowerCase().includes(q))
  ));
}

// ---------- 화면 조각 ----------
function mkFolder(title, sub, count, onclick, icon) {
  return `
    <button onclick="${onclick}" class="group text-left bg-white rounded-2xl border border-slate-200 p-5 hover:border-[#1A365D] hover:shadow-md transition">
      <div class="flex items-start justify-between">
        <div class="w-11 h-11 rounded-xl bg-slate-50 group-hover:bg-[#1A365D]/5 flex items-center justify-center text-2xl">${icon || '📁'}</div>
        <span class="text-[11px] font-bold text-slate-400">${count}개</span>
      </div>
      <div class="mt-4 text-base font-extrabold text-slate-900">${title}</div>
      ${sub ? `<div class="mt-0.5 text-xs text-slate-500">${sub}</div>` : ''}
      <div class="mt-3 text-xs font-bold text-teal-700 opacity-0 group-hover:opacity-100 transition">열어보기 →</div>
    </button>`;
}

function mkCrumbs(parts) {
  return `
    <nav class="flex flex-wrap items-center gap-1.5 text-xs text-slate-400 mb-3">
      ${parts.map((p, i) => i === parts.length - 1
        ? `<span class="text-slate-800 font-bold">${p.label}</span>`
        : `<button onclick="${p.go}" class="hover:text-slate-800">${p.label}</button><span>›</span>`).join('')}
    </nav>`;
}

function mkSortBar(count) {
  const m = mkState();
  const s = appState.filters.sort;
  const viewMode = m.viewMode === 'list' ? 'list' : 'grid';
  const pageSize = [5, 10, 15, 20].includes(Number(m.pageSize)) ? Number(m.pageSize) : 15;
  const totalPages = Math.max(1, Math.ceil(count / pageSize));
  const curPage = Math.min(Math.max(1, Number(m.page) || 1), totalPages);
  return `
    <div id="mkListAnchor" class="flex flex-wrap items-center justify-between gap-2.5 mb-4">
      <div class="flex items-center gap-2 text-sm text-slate-600">
        <span>자료 <b class="text-slate-900">${count}</b>개</span>
        ${count > 0 ? `<span class="text-xs text-slate-400">(${curPage} / ${totalPages} 페이지)</span>` : ''}
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <!-- 보기 방식 선택 (썸네일 / 제목 목록) -->
        <div class="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5" role="group" aria-label="보기 방식 선택">
          <button type="button" onclick="mkSetViewMode('grid')"
            class="px-2.5 py-1 rounded-md text-xs font-bold inline-flex items-center gap-1 transition ${viewMode === 'grid' ? 'bg-[#1A365D] text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'}">
            <i data-lucide="layout-grid" class="w-3.5 h-3.5"></i>
            <span>썸네일</span>
          </button>
          <button type="button" onclick="mkSetViewMode('list')"
            class="px-2.5 py-1 rounded-md text-xs font-bold inline-flex items-center gap-1 transition ${viewMode === 'list' ? 'bg-[#1A365D] text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'}">
            <i data-lucide="list" class="w-3.5 h-3.5"></i>
            <span>제목 보기</span>
          </button>
        </div>

        <!-- 한 화면 자료 수 선택 -->
        <select aria-label="한 화면 자료 수" onchange="mkSetPageSize(this.value)"
          class="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500">
          ${[5, 10, 15, 20].map(n => `<option value="${n}" ${pageSize === n ? 'selected' : ''}>${n}개씩 보기</option>`).join('')}
        </select>

        <!-- 정렬 선택 -->
        <select aria-label="정렬 기준" onchange="changeSort(this.value)"
          class="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500">
          <option value="popular" ${s === 'popular' ? 'selected' : ''}>인기순</option>
          <option value="latest" ${s === 'latest' ? 'selected' : ''}>최신순</option>
          <option value="price-asc" ${s === 'price-asc' ? 'selected' : ''}>낮은 가격순</option>
          <option value="rating" ${s === 'rating' ? 'selected' : ''}>평점순</option>
        </select>
      </div>
    </div>`;
}

function mkRenderTitleRow(item, rowNum) {
  const isFree = Number(item.price) === 0;
  const discountRate = (!isFree && item.originalPrice > item.price && item.originalPrice > 0)
    ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
    : 0;
  const subMeta = item.school || item.publisher || '';

  const isChecked = !isFree && typeof isBulkSelected === 'function' && isBulkSelected(item.id);
  return `
    <div data-bulk-card="${item.id}" class="px-4 py-3.5 hover:bg-slate-50/90 transition flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${isChecked ? 'ring-2 ring-[#00B0E1] border-[#00B0E1] bg-[#EEFBFE]/40' : ''}">
      <div class="min-w-0 flex-1 flex items-start sm:items-center gap-3">
        <span class="hidden sm:inline-block w-8 text-center text-xs font-bold text-slate-400 tabular-nums shrink-0">${rowNum}</span>
        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-1.5 mb-1">
            <span class="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px] font-semibold">${esc(item.grade)}</span>
            ${item.category === 'EBS'
              ? `<span class="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[11px] font-semibold">EBS ${esc(item.ebsBook || '')}</span>`
              : item.category === '내신기출'
                ? `<span class="px-1.5 py-0.5 rounded bg-teal-50 text-teal-700 text-[11px] font-semibold">내신 기출</span>`
                : ''}
            ${!isFree ? `<label onclick="event.stopPropagation()" title="일괄구매 선택" class="inline-flex items-center justify-center w-4 h-4 rounded bg-white border border-slate-300 cursor-pointer shrink-0"><input type="checkbox" data-bulk-check="${item.id}" ${isChecked ? 'checked' : ''} onchange="toggleBulkSelect('${item.id}', event)" class="w-3.5 h-3.5 accent-[#00B0E1] cursor-pointer rounded-xs"></label>` : ''}
            <span class="px-1.5 py-0.5 rounded text-[10px] font-extrabold ${item.format === 'HWP' ? 'bg-blue-600 text-white' : 'bg-red-500 text-white'}">${esc(item.format)}</span>
            ${subMeta ? `<span class="text-[11px] text-slate-400 truncate">${esc(subMeta)}</span>` : ''}
            ${item.pages ? `<span class="text-[11px] text-slate-400">· ${Number(item.pages)}쪽</span>` : ''}
          </div>
          <h3 onclick="navigateTo('product-detail', '${item.id}')"
            class="text-sm sm:text-[15px] font-bold text-slate-900 hover:text-teal-700 transition cursor-pointer leading-snug break-keep">
            ${esc(item.title)}
          </h3>
        </div>
      </div>

      <div class="flex items-center justify-between sm:justify-end gap-3 shrink-0 pl-0 sm:pl-3">
        <div class="flex items-center gap-2 text-xs text-slate-400">
          <span class="inline-flex items-center text-amber-500 font-bold text-[11px]">
            <i data-lucide="star" class="w-3 h-3 fill-amber-400 mr-0.5"></i>${item.rating}
          </span>
          <span class="text-[11px]">다운 ${Number(item.downloads || 0).toLocaleString()}</span>
        </div>
        ${isFree
          ? `<div class="flex items-center gap-2">
               <span class="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-black whitespace-nowrap">무료 (0원)</span>
               <button type="button" onclick="downloadFreeProduct('${item.id}', event)"
                 class="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold inline-flex items-center gap-1 transition whitespace-nowrap">
                 <i data-lucide="download" class="w-3 h-3"></i> 바로 받기
               </button>
             </div>`
          : `<div class="flex items-center gap-2">
               <div class="text-right whitespace-nowrap">
                 ${discountRate > 0 ? `<span class="text-red-500 font-black text-xs mr-1">${discountRate}%</span>` : ''}
                 <span class="text-sm font-black text-slate-900">${Number(item.price).toLocaleString()}원</span>
               </div>
               <button type="button" onclick="addToCart('${item.id}', event)" title="장바구니 담기"
                 class="p-2 rounded-lg bg-slate-100 hover:bg-teal-50 text-slate-600 hover:text-teal-600 transition">
                 <i data-lucide="shopping-cart" class="w-3.5 h-3.5"></i>
               </button>
             </div>`}
      </div>
    </div>`;
}

function mkRenderPagination(total, page, pageSize, totalPages, startOverride, endOverride) {
  const startItem = typeof startOverride === 'number' ? startOverride : ((page - 1) * pageSize + 1);
  const endItem = typeof endOverride === 'number' ? endOverride : Math.min(total, page * pageSize);

  // 표시할 페이지 번호 계산 (최대 7개 버튼 + 말줄임)
  const pages = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    let left = Math.max(2, page - 1);
    let right = Math.min(totalPages - 1, page + 1);
    if (page <= 3) { left = 2; right = 4; }
    if (page >= totalPages - 2) { left = totalPages - 3; right = totalPages - 1; }
    if (left > 2) pages.push('...');
    for (let i = left; i <= right; i++) pages.push(i);
    if (right < totalPages - 1) pages.push('...');
    pages.push(totalPages);
  }

  return `
    <div class="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 bg-white rounded-2xl border border-slate-200 px-4 py-3">
      <div class="text-xs text-slate-500">
        전체 <b class="text-slate-800">${total}</b>개 중 <b class="text-slate-800">${startItem}–${endItem}</b>번째 자료
      </div>
      <div class="flex flex-wrap items-center justify-center gap-1">
        <button type="button" onclick="mkSetPage(${page - 1})" ${page <= 1 ? 'disabled' : ''}
          class="px-3 py-1.5 rounded-lg border text-xs font-bold inline-flex items-center gap-1 transition ${page <= 1
            ? 'border-slate-100 text-slate-300 bg-slate-50 cursor-not-allowed'
            : 'border-slate-200 text-slate-700 bg-white hover:border-[#1A365D] hover:text-[#1A365D]'}">
          <i data-lucide="chevron-left" class="w-3.5 h-3.5"></i> 이전
        </button>

        ${pages.map(p => p === '...'
          ? `<span class="px-2 py-1 text-xs text-slate-400 select-none">…</span>`
          : `<button type="button" onclick="mkSetPage(${p})"
               class="min-w-[32px] h-8 px-2 rounded-lg text-xs font-extrabold transition ${p === page
                 ? 'bg-[#1A365D] text-white shadow-2xs'
                 : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}">${p}</button>`
        ).join('')}

        <button type="button" onclick="mkSetPage(${page + 1})" ${page >= totalPages ? 'disabled' : ''}
          class="px-3 py-1.5 rounded-lg border text-xs font-bold inline-flex items-center gap-1 transition ${page >= totalPages
            ? 'border-slate-100 text-slate-300 bg-slate-50 cursor-not-allowed'
            : 'border-slate-200 text-slate-700 bg-white hover:border-[#1A365D] hover:text-[#1A365D]'}">
          다음 <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i>
        </button>
      </div>
    </div>`;
}

function mkBuildUnitSetEntries(sorted) {
  const list = Array.isArray(sorted) ? sorted : [];
  if (typeof getUnitSetBaseId !== 'function' || typeof getUnitSetOrder !== 'function') {
    return list.map(item => ({ kind: 'single', item }));
  }
  const byBase = new Map();
  list.forEach(item => {
    const bid = getUnitSetBaseId(item.id);
    if (!bid) return;
    if (!byBase.has(bid)) byBase.set(bid, new Map());
    const ord = getUnitSetOrder(item.id);
    if (ord >= 0 && ord <= 4 && !byBase.get(bid).has(ord)) {
      byBase.get(bid).set(ord, item);
    }
  });
  const completeBases = new Map();
  byBase.forEach((ordMap, bid) => {
    if ([0, 1, 2, 3, 4].every(k => ordMap.has(k))) {
      completeBases.set(bid, [0, 1, 2, 3, 4].map(k => ordMap.get(k)));
    }
  });
  if (completeBases.size === 0) {
    return list.map(item => ({ kind: 'single', item }));
  }
  const emitted = new Set();
  const entries = [];
  list.forEach(item => {
    const bid = getUnitSetBaseId(item.id);
    if (bid && completeBases.has(bid)) {
      if (!emitted.has(bid)) {
        emitted.add(bid);
        entries.push({ kind: 'set', baseId: bid, items: completeBases.get(bid) });
      }
      return;
    }
    entries.push({ kind: 'single', item });
  });
  return entries;
}

function mkPaginateEntries(entries, pageSize) {
  const pages = [];
  let curEntries = [];
  let curItems = [];
  let offset = 0;
  entries.forEach(entry => {
    const entryItems = entry.kind === 'set' ? entry.items : [entry.item];
    const weight = entryItems.length;
    if (curItems.length > 0 && curItems.length + weight > pageSize) {
      pages.push({
        entries: curEntries,
        items: curItems,
        startItem: offset + 1,
        endItem: offset + curItems.length
      });
      offset += curItems.length;
      curEntries = [];
      curItems = [];
    }
    curEntries.push(entry);
    curItems = curItems.concat(entryItems);
  });
  if (curEntries.length > 0) {
    pages.push({
      entries: curEntries,
      items: curItems,
      startItem: offset + 1,
      endItem: offset + curItems.length
    });
  }
  return pages.length ? pages : [{ entries: [], items: [], startItem: 0, endItem: 0 }];
}

function mkRenderUnitSetMiniCard(item, stageIdx) {
  const isFree = Number(item.price) === 0;
  const isChecked = !isFree && typeof isBulkSelected === 'function' && isBulkSelected(item.id);
  const stageMeta = [
    { label: '개념서', cls: 'bg-[#1A365D] text-white' },
    { label: '1단계 피드백', cls: 'bg-teal-600 text-white' },
    { label: '2단계 적용', cls: 'bg-sky-600 text-white' },
    { label: '3단계 심화', cls: 'bg-indigo-600 text-white' },
    { label: '4단계 실전', cls: 'bg-rose-600 text-white' }
  ][stageIdx] || { label: '자료', cls: 'bg-slate-600 text-white' };

  return `
    <div data-bulk-card="${item.id}" class="bg-white rounded-xl border ${isChecked ? 'ring-2 ring-[#00B0E1] border-[#00B0E1]' : 'border-slate-200'} overflow-hidden hover:border-teal-400 hover:shadow-md transition flex flex-col min-w-0 group">
      <div class="px-1.5 py-1 bg-slate-50 border-b border-slate-100 flex items-center justify-between gap-1">
        <span class="px-1.5 py-0.5 rounded text-[9.5px] font-extrabold leading-none whitespace-nowrap ${stageMeta.cls}">${stageMeta.label}</span>
        <div class="flex items-center gap-1 shrink-0">
          ${!isFree ? `<label onclick="event.stopPropagation()" title="일괄구매 선택" class="w-4 h-4 rounded bg-white hover:bg-slate-50 border border-slate-300 flex items-center justify-center cursor-pointer"><input type="checkbox" data-bulk-check="${item.id}" ${isChecked ? 'checked' : ''} onchange="toggleBulkSelect('${item.id}', event)" class="w-3 h-3 accent-[#00B0E1] cursor-pointer rounded-xs"></label>` : ''}
          <span class="px-1 py-0.5 rounded text-[9px] font-extrabold leading-none ${item.format === 'HWP' ? 'bg-blue-600 text-white' : 'bg-red-500 text-white'}">${esc(item.format || 'PDF')}</span>
        </div>
      </div>
      <div class="relative h-32 bg-slate-50 p-1.5 flex items-center justify-center cursor-pointer" onclick="navigateTo('product-detail', '${item.id}')">
        <img src="${esc(item.thumbnail)}" alt="${esc(item.title)}" class="max-h-full max-w-full w-auto h-auto object-contain rounded shadow-2xs group-hover:scale-105 transition duration-300">
      </div>
      <div class="p-2 flex-1 flex flex-col justify-between gap-1.5 min-w-0">
        <h4 onclick="navigateTo('product-detail', '${item.id}')" class="text-[11.5px] font-bold text-slate-800 hover:text-teal-700 transition cursor-pointer line-clamp-2 leading-snug break-keep">${esc(item.title)}</h4>
        <div class="flex items-center justify-between gap-1 pt-1.5 border-t border-slate-100">
          ${isFree
            ? `<span class="text-[11px] font-black text-emerald-700">무료</span>
               <button type="button" onclick="downloadFreeProduct('${item.id}', event)" title="무료 PDF 바로 받기" class="px-1.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold transition">받기</button>`
            : `<span class="text-xs font-black text-slate-900 whitespace-nowrap">${Number(item.price).toLocaleString()}원</span>
               <button type="button" onclick="addToCart('${item.id}', event)" title="장바구니 담기" class="p-1.5 rounded-lg bg-slate-100 hover:bg-teal-50 text-slate-600 hover:text-teal-600 transition shrink-0">
                 <i data-lucide="shopping-cart" class="w-3.5 h-3.5"></i>
               </button>`}
        </div>
      </div>
    </div>`;
}

function mkRenderUnitSetRow(entry) {
  const base = entry.items[0];
  const bid = entry.baseId;
  const setPrice = (typeof UNIT_SET_PRICE === 'number' && UNIT_SET_PRICE > 0) ? UNIT_SET_PRICE : 9000;
  const sum5 = entry.items.reduce((acc, item) => acc + (Number(item.price) || 0), 0);
  const save = Math.max(0, sum5 - setPrice);
  const pubShort = String(base.publisher || '').replace('천재교육', '천재');
  const unitLabel = base.unit
    || String(base.title || '').replace(/\s*[\[(]?(?:개념서|개념\s*완성|1단계[^)\]]*)[\])]?/g, '').trim()
    || base.title;
  const unitPrice = Number(base.price) || 2400;

  return `
    <section class="bg-white rounded-2xl border border-slate-200 shadow-2xs hover:shadow-md transition overflow-hidden">
      <div class="px-3.5 py-2.5 bg-gradient-to-r from-slate-50 via-white to-teal-50/60 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap items-center gap-2 min-w-0">
          <span class="px-2 py-0.5 rounded bg-teal-50 border border-teal-200 text-teal-800 text-[11px] font-bold whitespace-nowrap">${esc(base.grade)}${pubShort ? ` · ${esc(pubShort)}` : ''}</span>
          <h3 class="text-sm font-black text-slate-900 leading-snug break-keep">${esc(unitLabel)}</h3>
          <span class="px-1.5 py-0.5 rounded-full bg-[#1A365D]/10 text-[#1A365D] text-[10px] font-extrabold whitespace-nowrap">5종 완성 세트</span>
        </div>
        <span class="text-[11px] font-semibold text-slate-500 whitespace-nowrap">개념서 + 1~4단계 문제집 · 각 ${unitPrice.toLocaleString()}원</span>
      </div>
      <div class="p-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-[repeat(5,minmax(0,1fr))_148px] xl:grid-cols-[repeat(5,minmax(0,1fr))_166px] gap-2 items-stretch">
        ${entry.items.map((item, idx) => mkRenderUnitSetMiniCard(item, idx)).join('')}
        <div class="col-span-2 sm:col-span-3 lg:col-span-1 rounded-xl bg-gradient-to-b from-[#13294B] via-[#1A365D] to-[#0F4C5C] text-white p-3 flex flex-col justify-between text-center shadow-sm min-w-0">
          <div class="space-y-1">
            <span class="inline-block px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-black tracking-tight">20% 세트 할인</span>
            <div class="text-xs font-black text-white leading-tight pt-0.5">5종 완성 세트</div>
            <div class="text-[10px] text-sky-200 leading-tight">개념서 + 1~4단계</div>
          </div>
          <div class="my-2 py-2 border-y border-white/15">
            <div class="text-[11px] text-slate-300 line-through">${sum5.toLocaleString()}원</div>
            <div class="text-xl font-black text-amber-300 leading-tight tracking-tight">${setPrice.toLocaleString()}원</div>
            ${save > 0 ? `<div class="mt-1 inline-block px-1.5 py-0.5 rounded bg-emerald-400/20 text-emerald-200 text-[10px] font-bold">-${save.toLocaleString()}원 절약</div>` : ''}
          </div>
          <div class="space-y-1.5">
            <button type="button" onclick="addUnitSetToCart('${bid}', true, event)"
              class="w-full py-2 px-2 rounded-lg bg-amber-300 hover:bg-amber-200 text-slate-950 text-[11.5px] font-black transition shadow-xs whitespace-nowrap">
              할인가 바로 구매
            </button>
            <button type="button" onclick="addUnitSetToCart('${bid}', false, event)"
              class="w-full py-1.5 px-2 rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 text-white text-[11px] font-bold transition whitespace-nowrap">
              5종 세트 담기
            </button>
          </div>
        </div>
      </div>
    </section>`;
}

function mkGrid(list) {
  if (!list.length) {
    return `
      <div class="bg-white rounded-2xl border border-dashed border-slate-300 py-16 text-center">
        <div class="text-3xl mb-2">🗂️</div>
        <div class="text-sm font-bold text-slate-700">아직 등록된 자료가 없습니다.</div>
        <div class="text-xs text-slate-400 mt-1">자료가 등록되면 이곳에 표시됩니다.</div>
      </div>`;
  }

  const m = mkState();
  const sorted = mkSort(list);
  const pageSize = [5, 10, 15, 20].includes(Number(m.pageSize)) ? Number(m.pageSize) : 15;

  if (m.viewMode !== 'list') {
    const entries = mkBuildUnitSetEntries(sorted);
    const hasCompleteSets = entries.some(e => e.kind === 'set');
    if (hasCompleteSets) {
      const entryPages = mkPaginateEntries(entries, pageSize);
      const totalPages = entryPages.length;
      const page = Math.min(Math.max(1, Number(m.page) || 1), totalPages);
      if (m.page !== page) m.page = page;
      const curPageObj = entryPages[page - 1];
      const pagedPaidIds = curPageObj.items.filter(x => Number(x.price) > 0).map(x => x.id);
      const bulkBar = (typeof mkRenderBulkBar === 'function') ? mkRenderBulkBar(pagedPaidIds) : '';

      const blocks = [];
      let singleBuf = [];
      const flushSingles = () => {
        if (!singleBuf.length) return;
        blocks.push(`<div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">${singleBuf.map(renderMarketProductCard).join('')}</div>`);
        singleBuf = [];
      };
      curPageObj.entries.forEach(entry => {
        if (entry.kind === 'set') {
          flushSingles();
          blocks.push(mkRenderUnitSetRow(entry));
        } else {
          singleBuf.push(entry.item);
        }
      });
      flushSingles();

      const body = `<div class="space-y-4">${blocks.join('')}</div>`;
      return mkRenderUnitSetBar(sorted, true) + bulkBar + body + mkRenderPagination(sorted.length, page, pageSize, totalPages, curPageObj.startItem, curPageObj.endItem);
    }
  }

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const page = Math.min(Math.max(1, Number(m.page) || 1), totalPages);
  if (m.page !== page) m.page = page;

  const startIndex = (page - 1) * pageSize;
  const paged = sorted.slice(startIndex, startIndex + pageSize);
  const pagedPaidIds = paged.filter(x => Number(x.price) > 0).map(x => x.id);
  const bulkBar = (typeof mkRenderBulkBar === 'function') ? mkRenderBulkBar(pagedPaidIds) : '';

  const body = m.viewMode === 'list'
    ? `<div class="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden">${paged.map((item, idx) => mkRenderTitleRow(item, startIndex + idx + 1)).join('')}</div>`
    : `<div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">${paged.map(renderMarketProductCard).join('')}</div>`;

  return mkRenderUnitSetBar(sorted) + bulkBar + body + mkRenderPagination(sorted.length, page, pageSize, totalPages);
}

function mkSideItem(label, active, onclick, depth) {
  const pad = depth === 2 ? 'pl-10' : depth === 1 ? 'pl-7' : 'pl-3';
  return `<button onclick="${onclick}" class="w-full text-left ${pad} pr-3 py-2 rounded-lg text-sm transition ${active
    ? 'bg-[#1A365D] text-white font-bold'
    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}">${label}</button>`;
}

function mkSidebar(subject, cfg, m) {
  const s = `'${subject}'`;
  let html = `<div class="px-3 pb-3 mb-2 border-b border-slate-100 text-base font-black text-slate-900">${cfg.icon} ${subject}</div>`;
  html += mkSideItem('전체 자료', !m.section, `mkGo({subject:${s}})`, 0);

  if (cfg.grades.length) {
    html += mkSideItem('과정/학년', m.section === 'grade' && !m.grade, `mkGo({subject:${s}, section:'grade'})`, 0);
    if (m.section === 'grade') {
      html += cfg.grades.map(g => mkSideItem(g, m.grade === g, `mkGo({subject:${s}, section:'grade', grade:'${g}'})`, 1)).join('');
    }
  }
  if (cfg.naesin) {
    html += mkSideItem('학교 내신 기출자료', m.section === 'naesin', `mkGo({subject:${s}, section:'naesin'})`, 0);
  }
  if (cfg.ebs && cfg.ebs.books.length) {
    html += mkSideItem('EBS 자료', m.section === 'ebs' && !m.book, `mkGo({subject:${s}, section:'ebs'})`, 0);
    if (m.section === 'ebs') {
      cfg.ebs.books.forEach(b => {
        html += mkSideItem('EBS ' + b, m.book === b && !m.part, `mkGo({subject:${s}, section:'ebs', book:'${b}'})`, 1);
        if (m.book === b) {
          html += cfg.ebs.parts.map(pt => mkSideItem(pt, m.part === pt, `mkGo({subject:${s}, section:'ebs', book:'${b}', part:'${pt}'})`, 2)).join('');
        }
      });
    }
  }
  if (cfg.academy) {
    html += mkSideItem('사관학교 · 경찰대학 자료', m.section === 'academy' && !m.part, `mkGo({subject:${s}, section:'academy'})`, 0);
    if (m.section === 'academy') {
      html += mkSideItem('사관학교 (육사·해사·공사·국간사)', m.part === '사관학교' && !m.subPart, `mkGo({subject:${s}, section:'academy', part:'사관학교'})`, 1);
      if (m.part === '사관학교') {
        ['입시요강', '합격예측 점수', '기출문제', '실전 모의고사'].forEach(sp => {
          html += mkSideItem(sp, m.subPart === sp, `mkGo({subject:${s}, section:'academy', part:'사관학교', subPart:'${sp}'})`, 2);
        });
      }
      html += mkSideItem('경찰대학', m.part === '경찰대학', `mkGo({subject:${s}, section:'academy', part:'경찰대학'})`, 1);
    }
  }
  return `<aside class="bg-white rounded-2xl border border-slate-200 p-3 lg:sticky lg:top-28 space-y-0.5">${html}</aside>`;
}

function mkNaesinFilters(subject, n, m) {
  const sel = 'w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500';
  const lab = 'block text-[11px] font-bold text-slate-500 mb-1.5';
  const any = m.nGrade || m.nPub || m.nRegion || m.nSchool;
  return `
    <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 mb-5">
      <div class="flex items-center justify-between mb-3">
        <span class="text-sm font-extrabold text-slate-900">종합 필터</span>
        ${any ? `<button onclick="mkResetNaesin()" class="text-xs text-slate-400 hover:text-slate-700">필터 초기화</button>` : ''}
      </div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label class="${lab}">① 학년</label>
          <select class="${sel}" onchange="mkSetNaesin('nGrade', this.value)">
            <option value="">전체 학년</option>
            ${n.grades.map(g => `<option ${m.nGrade === g ? 'selected' : ''}>${g}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="${lab}">② ${subject} 교과서 출판사</label>
          <select class="${sel}" onchange="mkSetNaesin('nPub', this.value)">
            <option value="">전체 출판사</option>
            ${n.publishers.map(p => `<option ${m.nPub === p ? 'selected' : ''}>${p}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="${lab}">③ 지역 · 학교</label>
          <div class="flex gap-2">
            ${n.region ? `
            <select class="${sel} w-28 shrink-0" onchange="mkSetNaesin('nRegion', this.value)">
              <option value="">전체 지역</option>
              ${REGIONS.map(r => `<option ${m.nRegion === r ? 'selected' : ''}>${r}</option>`).join('')}
            </select>` : ''}
            ${n.school ? `
            <input type="text" value="${String(m.nSchool).replace(/"/g, '&quot;')}" placeholder="학교 이름"
              class="${sel} min-w-0" onkeydown="if(event.key==='Enter'){mkSetNaesin('nSchool', this.value)}" onblur="mkSetNaesin('nSchool', this.value)">` : ''}
          </div>
        </div>
      </div>
    </div>`;
}

function mkTitle(title, sub) {
  return `
    <div class="mb-5">
      <h2 class="text-xl sm:text-2xl font-black text-slate-900">${title}</h2>
      ${sub ? `<p class="text-sm text-slate-500 mt-1">${sub}</p>` : ''}
    </div>`;
}

// ---------- 마켓 화면 ----------
function renderMarketPage() {
  const m = mkState();
  const root = { label: '1318 통합자료 마켓', go: 'mkGo({})' };

  // 검색 결과
  if (appState.filters.search && appState.filters.search.trim()) {
    const list = mkSearchItems();
    return `
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        ${mkCrumbs([root, { label: '검색 결과' }])}
        ${mkTitle(`"${esc(appState.filters.search)}" 검색 결과`, m.subject ? m.subject + ' 과목에서 찾았습니다.' : '')}
        <button onclick="clearSearchFilter()" class="mb-4 text-xs text-slate-500 hover:text-slate-800 underline">검색 지우기</button>
        ${mkSortBar(list.length)}
        ${mkGrid(list)}
      </div>`;
  }

  // 1) 마켓 첫 화면: 과목 폴더
  if (!m.subject) {
    return `
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 class="text-2xl sm:text-3xl font-black text-slate-900">1318 통합자료 마켓</h1>
        <p class="text-sm text-slate-500 mt-1 mb-8">과목을 선택해 자료실로 들어가세요.</p>
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          ${MARKET_SUBJECTS.map(s => mkFolder(s, '자료실', mkItems({ subject: s }).length, `mkGo({subject:'${s}'})`, MARKET_CONFIG[s].icon)).join('')}
        </div>
      </div>`;
  }

  // 2) 과목 안
  const subject = m.subject;
  const cfg = marketCfg(subject);
  const sq = `'${subject}'`;
  const crumbs = [root, { label: subject, go: `mkGo({subject:${sq}})` }];
  let main = '';

  if (!m.section) {
    const folders = [];
    if (cfg.grades.length) folders.push(mkFolder('과정/학년', cfg.grades.join(' · '), mkItems({ subject }).filter(p => cfg.grades.includes(p.grade)).length, `mkGo({subject:${sq}, section:'grade'})`, '🎓'));
    if (cfg.naesin) folders.push(mkFolder('학교 내신 기출자료', '학년 · 출판사 · 지역/학교로 찾기', mkItems({ subject, category: '내신기출' }).length, `mkGo({subject:${sq}, section:'naesin'})`, '🏫'));
    if (cfg.ebs && cfg.ebs.books.length) folders.push(mkFolder('EBS 자료', cfg.ebs.books.map(b => 'EBS ' + b).join(' · '), mkItems({ subject, category: 'EBS' }).length, `mkGo({subject:${sq}, section:'ebs'})`, '📺'));
    if (cfg.academy) folders.push(mkFolder('사관학교 · 경찰대학 자료', '사관학교(육사·해사·공사·국간사) · 경찰대학', mkItems({ subject, category: '사관학교·경찰대' }).length, `mkGo({subject:${sq}, section:'academy'})`, '🎖️'));
    const all = mkItems({ subject });
    main = `
      ${mkCrumbs(crumbs.slice(0, 1).concat([{ label: subject }]))}
      ${mkTitle(subject + ' 자료실', '원하는 폴더를 선택하세요.')}
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">${folders.join('')}</div>
      <h3 class="text-base font-extrabold text-slate-900 mb-3">${subject} 전체 자료</h3>
      ${mkSortBar(all.length)}
      ${mkGrid(all)}`;
  } else if (m.section === 'grade') {
    crumbs.push({ label: '과정/학년', go: `mkGo({subject:${sq}, section:'grade'})` });
    if (!m.grade) {
      main = `
        ${mkCrumbs(crumbs.slice(0, 2).concat([{ label: '과정/학년' }]))}
        ${mkTitle('과정/학년', '학년을 선택하세요.')}
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-4">
          ${cfg.grades.map(g => mkFolder(g, subject + ' ' + g + ' 자료', mkItems({ subject, grade: g }).length, `mkGo({subject:${sq}, section:'grade', grade:'${g}'})`, g.startsWith('중') ? '🟢' : '🔵')).join('')}
        </div>`;
    } else {
      const list = mkItems({ subject, grade: m.grade, gPub: m.gPub, gSem: m.gSem, gUnit: m.gUnit });
      const isGrammar = m.grade.includes('문법');
      const curRoot = (typeof CURRICULUM_DATA !== 'undefined' && CURRICULUM_DATA[subject] && CURRICULUM_DATA[subject][m.grade]) || null;
      const isG2Subj = m.grade === '고2' && curRoot && (subject === '국어' || subject === '영어');
      const g2Subjs = isG2Subj ? Object.keys(curRoot) : [];

      const activePubMap = isG2Subj ? (m.gSubj ? curRoot[m.gSubj] : null) : curRoot;
      const pubs = isGrammar ? [] : (activePubMap ? Object.keys(activePubMap) : ((GRADE_TEXTBOOK_PUBLISHERS[subject] && GRADE_TEXTBOOK_PUBLISHERS[subject][m.grade]) || []));

      const subjGrid = isG2Subj ? `
        <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 mb-4">
          <div class="flex items-center justify-between mb-3">
            <span class="text-sm font-extrabold text-slate-900">① 선택 과목</span>
            ${m.gSubj ? `<button onclick="mkResetGradeFilter()" class="text-xs text-slate-400 hover:text-slate-700">선택 해제</button>` : ''}
          </div>
          <div class="grid grid-cols-3 gap-2">
            ${g2Subjs.map(s => {
              const active = m.gSubj === s;
              return `<button type="button" onclick="mkSetGrade('gSubj', '${active ? '' : s}')" class="px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-bold text-center transition ${active ? 'bg-[#1A365D] border-[#1A365D] text-white shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-[#1A365D] hover:bg-white'}">${s}</button>`;
            }).join('')}
          </div>
        </div>` : '';

      const pubGrid = (!isGrammar && pubs.length) ? `
        <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 mb-4">
          <div class="flex items-center justify-between mb-3">
            <span class="text-sm font-extrabold text-slate-900">${isG2Subj ? '②' : '①'} 교과서 출판사 선택</span>
            ${m.gPub ? `<button onclick="mkSetGrade('gPub', '')" class="text-xs text-slate-400 hover:text-slate-700">선택 해제</button>` : ''}
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            ${pubs.map(p => {
              const active = m.gPub === p;
              const cnt = mkItems({ subject, grade: m.grade, gPub: p }).length;
              return `<button type="button" onclick="mkSetGrade('gPub', '${active ? '' : p}')" class="px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-bold text-center transition ${active ? 'bg-[#1A365D] border-[#1A365D] text-white shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-[#1A365D] hover:bg-white'}">${p}${cnt > 0 ? ` <span class="ml-1 text-[11px] font-extrabold ${active ? 'text-teal-200' : 'text-teal-600'}">${cnt}</span>` : ''}</button>`;
            }).join('')}
          </div>
        </div>` : '';

      let unitGrid = '';
      if (!isGrammar && m.gPub) {
        const pubData = activePubMap && activePubMap[m.gPub];
        if (Array.isArray(pubData)) {
          // 고2 선택과목: 출판사별 단원 목록
          unitGrid = `
            <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 mb-5">
              <div class="flex items-center justify-between mb-3">
                <span class="text-sm font-extrabold text-slate-900">③ ${m.gSubj} · ${m.gPub} 단원 선택</span>
                ${m.gUnit ? `<button onclick="mkSetGrade('gUnit', '')" class="text-xs text-slate-400 hover:text-slate-700">전체 단원</button>` : ''}
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                ${pubData.map(u => {
                  const active = m.gUnit === u;
                  return `<button type="button" onclick="mkSelectGradeUnit('${m.gSubj}', '${u.replace(/'/g, "\\'")}')" class="w-full px-3.5 py-2.5 rounded-xl border text-left text-xs sm:text-sm font-semibold transition ${active ? 'bg-teal-600 border-teal-600 text-white shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-teal-500 hover:bg-white'}">${u}</button>`;
                }).join('')}
              </div>
            </div>`;
        } else if (pubData && typeof pubData === 'object') {
          // 중1~중3 (1학기/2학기) 또는 고1 (공통국어1/공통국어2, 공통영어1/공통영어2)
          const semKeys = Object.keys(pubData);
          const gNum = m.grade.replace(/[^0-9]/g, '') || '1';
          unitGrid = `
            <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 mb-5">
              <div class="flex items-center justify-between mb-3">
                <span class="text-sm font-extrabold text-slate-900">② ${m.gPub} · ${semKeys.join(' / ')} 단원 선택</span>
                ${(m.gSem || m.gUnit) ? `<button onclick="mkSetGrade('gSem', ''); mkSetGrade('gUnit', '')" class="text-xs text-slate-400 hover:text-slate-700">전체 단원</button>` : ''}
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                ${semKeys.map((sem, sIdx) => {
                  const semCode = (sem === '1학기' || sem === '2학기') ? `${gNum}-${sIdx + 1} ` : '';
                  return `<div class="space-y-2">
                    <div class="text-xs font-extrabold text-slate-500 px-1">${sem}</div>
                    ${(pubData[sem] || []).map(u => {
                      const active = m.gSem === sem && m.gUnit === u;
                      const uCnt = mkItems({ subject, grade: m.grade, gPub: m.gPub, gSem: sem, gUnit: u }).length;
                      return `<button type="button" onclick="mkSelectGradeUnit('${sem}', '${u.replace(/'/g, "\\'")}')" class="w-full px-3.5 py-2.5 rounded-xl border text-left text-xs sm:text-sm font-semibold flex items-center justify-between gap-2 transition ${active ? 'bg-teal-600 border-teal-600 text-white shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-teal-500 hover:bg-white'}"><span class="min-w-0">${semCode ? `<span class="font-extrabold mr-1.5 ${active ? 'text-teal-100' : 'text-teal-700'}">${semCode}</span>` : ''}${u}</span>${uCnt > 0 ? `<span class="shrink-0 px-2 py-0.5 rounded-full text-[11px] font-extrabold ${active ? 'bg-white/20 text-white' : 'bg-teal-50 text-teal-700'}">${uCnt}</span>` : ''}</button>`;
                    }).join('')}
                  </div>`;
                }).join('')}
              </div>
            </div>`;
        }
      }

      const subtitle = isGrammar ? `${m.grade} 통합 자료를 모두 보여드립니다.` : `${m.grade} 교과서 출판사와 단원을 선택하세요.`;
      main = `
        ${mkCrumbs(crumbs.concat([{ label: m.grade }]))}
        ${mkTitle(`${subject} · ${m.grade}`, subtitle)}
        ${subjGrid}
        ${pubGrid}
        ${unitGrid}
        ${mkSortBar(list.length)}
        ${mkGrid(list)}`;
    }
  } else if (m.section === 'academy') {
    crumbs.push({ label: '사관학교 · 경찰대학 자료', go: `mkGo({subject:${sq}, section:'academy'})` });
    if (!m.part) {
      const all = mkItems({ subject, category: '사관학교·경찰대' });
      const milCnt = mkItems({ subject, category: '사관학교·경찰대', part: '사관학교' }).length;
      const polCnt = mkItems({ subject, category: '사관학교·경찰대', part: '경찰대학' }).length;
      main = `
        ${mkCrumbs(crumbs.slice(0, 2).concat([{ label: '사관학교 · 경찰대학 자료' }]))}
        ${mkTitle('사관학교 · 경찰대학 자료', '원하는 구분을 선택하세요.')}
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-10">
          <button onclick="mkGo({subject:${sq}, section:'academy', part:'사관학교'})"
            class="text-left p-8 rounded-2xl border-2 border-slate-200 bg-white hover:border-teal-500 hover:bg-teal-50/40 shadow-xs hover:shadow-md transition group">
            <div class="flex items-center justify-between mb-2">
              <span class="text-2xl">🎖️</span>
              <span class="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">${milCnt}개</span>
            </div>
            <div class="text-xl font-black text-slate-900 group-hover:text-teal-700">사관학교</div>
            <div class="text-sm font-semibold text-slate-500 mt-1">(육사·해사·공사·국간사)</div>
          </button>
          <button onclick="mkGo({subject:${sq}, section:'academy', part:'경찰대학'})"
            class="text-left p-8 rounded-2xl border-2 border-slate-200 bg-white hover:border-teal-500 hover:bg-teal-50/40 shadow-xs hover:shadow-md transition group">
            <div class="flex items-center justify-between mb-2">
              <span class="text-2xl">🚓</span>
              <span class="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">${polCnt}개</span>
            </div>
            <div class="text-xl font-black text-slate-900 group-hover:text-teal-700">경찰대학</div>
            <div class="text-sm font-semibold text-slate-500 mt-1">기출 · 변형 · 대비 자료</div>
          </button>
        </div>
        <h3 class="text-base font-extrabold text-slate-900 mb-3">사관학교 · 경찰대학 전체 자료</h3>
        ${mkSortBar(all.length)}
        ${mkGrid(all)}`;
    } else if (m.part === '사관학교' && !m.subPart) {
      const allMil = mkItems({ subject, category: '사관학교·경찰대', part: '사관학교' });
      const milFolders = [
        { name: '입시요강', desc: '모집 요강 · 전형 일정 · 선발 기준', icon: '📋' },
        { name: '합격예측 점수', desc: '역대 합격선 · 등급컷 · 배치 참고', icon: '📊' },
        { name: '기출문제', desc: '1차 학과시험 연도별 기출 · 해설', icon: '📝' },
        { name: '실전 모의고사', desc: '실전 대비 모의고사 · 변형 문제', icon: '🎯' }
      ];
      main = `
        ${mkCrumbs(crumbs.concat([{ label: '사관학교 (육사·해사·공사·국간사)' }]))}
        ${mkTitle('사관학교 (육사·해사·공사·국간사)', `${subject} 사관학교 자료 폴더를 선택하세요.`)}
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          ${milFolders.map(f => mkFolder(
            f.name,
            f.desc,
            mkItems({ subject, category: '사관학교·경찰대', part: '사관학교', subPart: f.name }).length,
            `mkGo({subject:${sq}, section:'academy', part:'사관학교', subPart:'${f.name}'})`,
            f.icon
          )).join('')}
        </div>
        <h3 class="text-base font-extrabold text-slate-900 mb-3">사관학교 전체 자료</h3>
        ${mkSortBar(allMil.length)}
        ${mkGrid(allMil)}`;
    } else if (m.part === '사관학교' && m.subPart) {
      const list = mkItems({ subject, category: '사관학교·경찰대', part: '사관학교', subPart: m.subPart });
      const milCrumb = { label: '사관학교 (육사·해사·공사·국간사)', go: `mkGo({subject:${sq}, section:'academy', part:'사관학교'})` };
      main = `
        ${mkCrumbs(crumbs.concat([milCrumb, { label: m.subPart }]))}
        ${mkTitle(`사관학교 · ${m.subPart}`, `${subject} 사관학교 ${m.subPart} 자료입니다.`)}
        ${mkSortBar(list.length)}
        ${mkGrid(list)}`;
    } else {
      const list = mkItems({ subject, category: '사관학교·경찰대', part: m.part });
      const subLabel = m.part === '사관학교' ? '사관학교 (육사·해사·공사·국간사)' : '경찰대학';
      main = `
        ${mkCrumbs(crumbs.concat([{ label: subLabel }]))}
        ${mkTitle(subLabel, `${subject} ${m.part} 자료입니다.`)}
        ${mkSortBar(list.length)}
        ${mkGrid(list)}`;
    }
  } else if (m.section === 'naesin') {
    const list = mkItems({ subject, category: '내신기출', nGrade: m.nGrade, nPub: m.nPub, nRegion: m.nRegion, nSchool: m.nSchool });
    main = `
      ${mkCrumbs(crumbs.concat([{ label: '학교 내신 기출자료' }]))}
      ${mkTitle('학교 내신 기출자료', '학년, 교과서 출판사, 지역·학교를 함께 골라 원하는 기출자료를 찾아보세요.')}
      ${mkNaesinFilters(subject, cfg.naesin, m)}
      ${mkSortBar(list.length)}
      ${mkGrid(list)}`;
  } else if (m.section === 'ebs') {
    const e = cfg.ebs;
    crumbs.push({ label: 'EBS 자료', go: `mkGo({subject:${sq}, section:'ebs'})` });
    if (!m.book) {
      main = `
        ${mkCrumbs(crumbs.slice(0, 2).concat([{ label: 'EBS 자료' }]))}
        ${mkTitle('EBS 자료', '교재를 선택하세요.')}
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          ${e.books.map(b => mkFolder('EBS ' + b, e.parts.length ? e.parts.join(' · ') : subject + ' 자료', mkItems({ subject, category: 'EBS', book: b }).length, `mkGo({subject:${sq}, section:'ebs', book:'${b}'})`, '📺')).join('')}
        </div>`;
    } else if (e.parts.length && !m.part) {
      const all = mkItems({ subject, category: 'EBS', book: m.book });
      main = `
        ${mkCrumbs(crumbs.concat([{ label: 'EBS ' + m.book }]))}
        ${mkTitle('EBS ' + m.book, '영역을 선택하세요.')}
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          ${e.parts.map(pt => mkFolder(pt, 'EBS ' + m.book, mkItems({ subject, category: 'EBS', book: m.book, part: pt }).length, `mkGo({subject:${sq}, section:'ebs', book:'${m.book}', part:'${pt}'})`, '📄')).join('')}
        </div>
        <h3 class="text-base font-extrabold text-slate-900 mb-3">EBS ${m.book} 전체</h3>
        ${mkSortBar(all.length)}
        ${mkGrid(all)}`;
    } else {
      const list = mkItems({ subject, category: 'EBS', book: m.book, part: m.part });
      const bookCrumb = { label: 'EBS ' + m.book, go: `mkGo({subject:${sq}, section:'ebs', book:'${m.book}'})` };
      main = `
        ${mkCrumbs(m.part ? crumbs.concat([bookCrumb, { label: m.part }]) : crumbs.concat([{ label: 'EBS ' + m.book }]))}
        ${mkTitle(`EBS ${m.book}${m.part ? ' · ' + m.part : ''}`, '')}
        ${mkSortBar(list.length)}
        ${mkGrid(list)}`;
    }
  } else if (m.section === 'academy') {
    crumbs.push({ label: '사관학교 · 경찰대학 자료', go: `mkGo({subject:${sq}, section:'academy'})` });
    if (!m.part) {
      const all = mkItems({ subject, category: '사관학교·경찰대' });
      const milCnt = mkItems({ subject, category: '사관학교·경찰대', part: '사관학교' }).length;
      const polCnt = mkItems({ subject, category: '사관학교·경찰대', part: '경찰대학' }).length;
      main = `
        ${mkCrumbs(crumbs.slice(0, 2).concat([{ label: '사관학교 · 경찰대학 자료' }]))}
        ${mkTitle('사관학교 · 경찰대학 자료', '원하는 구분을 선택하세요.')}
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-10">
          <button onclick="mkGo({subject:${sq}, section:'academy', part:'사관학교'})"
            class="text-left p-8 rounded-2xl border-2 border-slate-200 bg-white hover:border-teal-500 hover:bg-teal-50/40 shadow-xs hover:shadow-md transition group">
            <div class="flex items-center justify-between mb-2">
              <span class="text-2xl">🎖️</span>
              <span class="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">${milCnt}개</span>
            </div>
            <div class="text-xl font-black text-slate-900 group-hover:text-teal-700">사관학교</div>
            <div class="text-sm font-semibold text-slate-500 mt-1">(육사·해사·공사·국간사)</div>
          </button>
          <button onclick="mkGo({subject:${sq}, section:'academy', part:'경찰대학'})"
            class="text-left p-8 rounded-2xl border-2 border-slate-200 bg-white hover:border-teal-500 hover:bg-teal-50/40 shadow-xs hover:shadow-md transition group">
            <div class="flex items-center justify-between mb-2">
              <span class="text-2xl">🚓</span>
              <span class="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">${polCnt}개</span>
            </div>
            <div class="text-xl font-black text-slate-900 group-hover:text-teal-700">경찰대학</div>
            <div class="text-sm font-semibold text-slate-500 mt-1">기출 · 변형 · 대비 자료</div>
          </button>
        </div>
        <h3 class="text-base font-extrabold text-slate-900 mb-3">사관학교 · 경찰대학 전체 자료</h3>
        ${mkSortBar(all.length)}
        ${mkGrid(all)}`;
    } else if (m.part === '사관학교' && !m.subPart) {
      const allMil = mkItems({ subject, category: '사관학교·경찰대', part: '사관학교' });
      const milFolders = [
        { name: '입시요강', desc: '모집 요강 · 전형 일정 · 선발 기준', icon: '📋' },
        { name: '합격예측 점수', desc: '역대 합격선 · 등급컷 · 배치 참고', icon: '📊' },
        { name: '기출문제', desc: '1차 학과시험 연도별 기출 · 해설', icon: '📝' },
        { name: '실전 모의고사', desc: '실전 대비 모의고사 · 변형 문제', icon: '🎯' }
      ];
      main = `
        ${mkCrumbs(crumbs.concat([{ label: '사관학교 (육사·해사·공사·국간사)' }]))}
        ${mkTitle('사관학교 (육사·해사·공사·국간사)', `${subject} 사관학교 자료 폴더를 선택하세요.`)}
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          ${milFolders.map(f => mkFolder(
            f.name,
            f.desc,
            mkItems({ subject, category: '사관학교·경찰대', part: '사관학교', subPart: f.name }).length,
            `mkGo({subject:${sq}, section:'academy', part:'사관학교', subPart:'${f.name}'})`,
            f.icon
          )).join('')}
        </div>
        <h3 class="text-base font-extrabold text-slate-900 mb-3">사관학교 전체 자료</h3>
        ${mkSortBar(allMil.length)}
        ${mkGrid(allMil)}`;
    } else if (m.part === '사관학교' && m.subPart) {
      const list = mkItems({ subject, category: '사관학교·경찰대', part: '사관학교', subPart: m.subPart });
      const milCrumb = { label: '사관학교 (육사·해사·공사·국간사)', go: `mkGo({subject:${sq}, section:'academy', part:'사관학교'})` };
      main = `
        ${mkCrumbs(crumbs.concat([milCrumb, { label: m.subPart }]))}
        ${mkTitle(`사관학교 · ${m.subPart}`, `${subject} 사관학교 ${m.subPart} 자료입니다.`)}
        ${mkSortBar(list.length)}
        ${mkGrid(list)}`;
    } else {
      const list = mkItems({ subject, category: '사관학교·경찰대', part: m.part });
      const subLabel = m.part === '사관학교' ? '사관학교 (육사·해사·공사·국간사)' : '경찰대학';
      main = `
        ${mkCrumbs(crumbs.concat([{ label: subLabel }]))}
        ${mkTitle(subLabel, `${subject} ${m.part} 자료입니다.`)}
        ${mkSortBar(list.length)}
        ${mkGrid(list)}`;
    }
  }

  return `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6 lg:gap-8">
        <div>${mkSidebar(subject, cfg, m)}</div>
        <div class="min-w-0">${main}</div>
      </div>
    </div>`;
}

function esc(v) {
  return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
