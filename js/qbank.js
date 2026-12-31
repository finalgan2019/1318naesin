/**
 * 1318내신닷컴 - 전과목 문제은행 스튜디오 (js/qbank.js)
 * - 독자 디자인 (딥 네이비 #1A365D · 시안 #00B0E1 · 틸 #0D9488)
 * - 심플 상단 바: [내 평가지] | [+ 새 평가지 만들기]
 * - 3단계 평가지 제작 위저드 (1. 과목·단원 → 2. 문항 구성·교체 → 3. 설정·저장)
 * - Supabase questions 테이블 실시간 연동 + 전과목 고품질 기본 문항 내장
 */

const QB_STORAGE_KEY = 'qb1318_workbooks_v1';
const QB_SEEDED_KEY = 'qb1318_seeded_v1';

const QB_SUBJECTS = [
  { id: '국어', icon: '📘', color: 'bg-blue-600', soft: 'bg-blue-50 text-blue-700 border-blue-200', desc: '문학·독서·문법·화작' },
  { id: '영어', icon: '📗', color: 'bg-emerald-600', soft: 'bg-emerald-50 text-emerald-700 border-emerald-200', desc: '본문·어법·빈칸·서술형' },
  { id: '수학', icon: '📙', color: 'bg-indigo-600', soft: 'bg-indigo-50 text-indigo-700 border-indigo-200', desc: '단원·유형·고난도·서술형' },
  { id: '과학', icon: '📕', color: 'bg-teal-600', soft: 'bg-teal-50 text-teal-700 border-teal-200', desc: '통합과학·물·화·생·지' },
  { id: '사회', icon: '📒', color: 'bg-amber-600', soft: 'bg-amber-50 text-amber-700 border-amber-200', desc: '통합사회·지리·일사·윤리' },
  { id: '한국사', icon: '📜', color: 'bg-rose-600', soft: 'bg-rose-50 text-rose-700 border-rose-200', desc: '시대·주제별 핵심 기출' }
];

const QB_LEVELS = ['하', '중', '중상', '상'];
const QB_LEVEL_COLORS = {
  '하': { bar: 'bg-emerald-400', text: 'text-emerald-700', chip: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  '중': { bar: 'bg-sky-500', text: 'text-sky-700', chip: 'bg-sky-50 text-sky-700 border-sky-200' },
  '중상': { bar: 'bg-amber-500', text: 'text-amber-700', chip: 'bg-amber-50 text-amber-700 border-amber-200' },
  '상': { bar: 'bg-rose-500', text: 'text-rose-700', chip: 'bg-rose-50 text-rose-700 border-rose-200' }
};

// 시험지 디자인 5종은 js/qbank_templates.js의 window.QB_DESIGNS에서 제공됩니다.

// 2022 개정 교육과정 전과목 계층형 단원 트리
const QB_UNIT_TREE = {
  '과학': {
    '고1': {
      '통합과학1': [
        { major: '1. 과학의 기초', subs: ['자연의 시간과 공간 규모', '기본량과 SI 단위·측정', '신호와 정보·센서'] },
        { major: '2. 물질과 규칙성', subs: ['우주 초기 원소의 생성', '스펙트럼과 별의 진화', '주기율표와 화학 결합', '지각과 생명체의 구성 물질'] },
        { major: '3. 시스템과 상호작용', subs: ['지구 시스템과 상호작용', '중력과 역학적 시스템', '생명 시스템과 세포막', '물질대사와 효소'] }
      ],
      '통합과학2': [
        { major: '1. 변화와 다양성', subs: ['지질 시대와 생물 진화', '산화·환원 반응', '산과 염기·중화 반응', '생물 다양성과 보전'] },
        { major: '2. 환경과 에너지', subs: ['생태계 평형과 지구 환경', '전자기 유도와 발전', '신재생 에너지와 지속 가능성'] },
        { major: '3. 과학과 미래 사회', subs: ['감염병과 과학기술', '빅데이터와 미래 사회'] }
      ]
    },
    '중등': [
      { major: '1. 물질과 에너지', subs: ['물질의 상태와 변화', '힘과 운동', '전기와 자기'] },
      { major: '2. 생명과 지구', subs: ['세포와 광합성', '지권의 변화와 대기'] }
    ]
  },
  '국어': {
    '고1': {
      '공통국어1': [
        { major: '1. 문학의 이해와 감상', subs: ['현대시 화자와 표현', '고전시가와 시조·가사', '현대소설 서술과 인물·갈등', '고전소설과 서사 갈래', '수필·극 갈래와 문학의 수용'] },
        { major: '2. 독서와 매체', subs: ['사실적·추론적 읽기', '비판적·주제 통합적 읽기', '매체 자료의 수용과 생산'] },
        { major: '3. 문법과 국어 규범', subs: ['음운 체계와 음운 변동', '품사와 단어·어휘의 특성', '문장·담화와 문법 요소', '한글 맞춤법과 표준 발음'] },
        { major: '4. 화법과 작문', subs: ['대화의 원리와 발표·토론·협상', '상황에 맞는 글쓰기와 고쳐쓰기'] }
      ],
      '공통국어2': [
        { major: '1. 한국 문학의 흐름과 성찰', subs: ['향가·고려가요·시조', '조선 가사와 판소리계 소설'] },
        { major: '2. 논증과 매체 비평', subs: ['논증 평가와 주제 통합적 읽기', '매체 비평과 복합양식 텍스트'] },
        { major: '3. 문법 요소와 국어사', subs: ['높임·시간·피동·사동', '중세 국어의 특징'] },
        { major: '4. 설득과 소통의 화법·작문', subs: ['협상·토론과 설득 전략', '보고·논증 글쓰기와 윤리'] }
      ]
    },
    '중1': {
      '중1-1': [
        { major: '1. 문학의 이해와 감상', subs: ['현대시 화자와 표현', '고전시가와 시조·가사', '현대소설 서술과 인물·갈등', '고전소설과 서사 갈래', '수필·극 갈래와 문학의 수용'] },
        { major: '2. 독서와 매체', subs: ['사실적·추론적 읽기', '비판적·주제 통합적 읽기', '매체 자료의 수용과 생산'] },
        { major: '3. 문법과 국어 규범', subs: ['음운 체계와 음운 변동', '품사와 단어·어휘의 특성', '문장·담화와 문법 요소', '한글 맞춤법과 표준 발음'] },
        { major: '4. 화법과 작문', subs: ['대화의 원리와 발표·토론·협상', '상황에 맞는 글쓰기와 고쳐쓰기'] }
      ],
      '중1-2': [
        { major: '1. 문학의 이해와 감상', subs: ['현대시 화자와 표현', '고전시가와 시조·가사', '현대소설 서술과 인물·갈등', '고전소설과 서사 갈래', '수필·극 갈래와 문학의 수용'] },
        { major: '2. 독서와 매체', subs: ['사실적·추론적 읽기', '비판적·주제 통합적 읽기', '매체 자료의 수용과 생산'] },
        { major: '3. 문법과 국어 규범', subs: ['음운 체계와 음운 변동', '품사와 단어·어휘의 특성', '문장·담화와 문법 요소', '한글 맞춤법과 표준 발음'] },
        { major: '4. 화법과 작문', subs: ['대화의 원리와 발표·토론·협상', '상황에 맞는 글쓰기와 고쳐쓰기'] }
      ]
    },
    '중2': {
      '중2-1': [
        { major: '1. 문학의 이해와 감상', subs: ['현대시 화자와 표현', '고전시가와 시조·가사', '현대소설 서술과 인물·갈등', '고전소설과 서사 갈래', '수필·극 갈래와 문학의 수용'] },
        { major: '2. 독서와 매체', subs: ['사실적·추론적 읽기', '비판적·주제 통합적 읽기', '매체 자료의 수용과 생산'] },
        { major: '3. 문법과 국어 규범', subs: ['음운 체계와 음운 변동', '품사와 단어·어휘의 특성', '문장·담화와 문법 요소', '한글 맞춤법과 표준 발음'] },
        { major: '4. 화법과 작문', subs: ['대화의 원리와 발표·토론·협상', '상황에 맞는 글쓰기와 고쳐쓰기'] }
      ],
      '중2-2': [
        { major: '1. 문학의 이해와 감상', subs: ['현대시 화자와 표현', '고전시가와 시조·가사', '현대소설 서술과 인물·갈등', '고전소설과 서사 갈래', '수필·극 갈래와 문학의 수용'] },
        { major: '2. 독서와 매체', subs: ['사실적·추론적 읽기', '비판적·주제 통합적 읽기', '매체 자료의 수용과 생산'] },
        { major: '3. 문법과 국어 규범', subs: ['음운 체계와 음운 변동', '품사와 단어·어휘의 특성', '문장·담화와 문법 요소', '한글 맞춤법과 표준 발음'] },
        { major: '4. 화법과 작문', subs: ['대화의 원리와 발표·토론·협상', '상황에 맞는 글쓰기와 고쳐쓰기'] }
      ]
    },
    '중3': {
      '중3-1': [
        { major: '1. 문학의 이해와 감상', subs: ['현대시 화자와 표현', '고전시가와 시조·가사', '현대소설 서술과 인물·갈등', '고전소설과 서사 갈래', '수필·극 갈래와 문학의 수용'] },
        { major: '2. 독서와 매체', subs: ['사실적·추론적 읽기', '비판적·주제 통합적 읽기', '매체 자료의 수용과 생산'] },
        { major: '3. 문법과 국어 규범', subs: ['음운 체계와 음운 변동', '품사와 단어·어휘의 특성', '문장·담화와 문법 요소', '한글 맞춤법과 표준 발음'] },
        { major: '4. 화법과 작문', subs: ['대화의 원리와 발표·토론·협상', '상황에 맞는 글쓰기와 고쳐쓰기'] }
      ]
    }
  },
  '영어': {
    '고1': {
      '공통영어1': [
        { major: 'Lesson 1~2', subs: ['본문 내용 일치·불일치', '어법·어휘 선택', '빈칸 추론·함축 의미'] },
        { major: 'Lesson 3~4', subs: ['글의 순서·문장 삽입', '요약문 완성', '서술형 조건 영작'] }
      ],
      '공통영어2': [
        { major: 'Lesson 5~6', subs: ['주제·제목·요지', '어법·구문 분석', '조건 영작·배열'] }
      ]
    }
  },
  '수학': {
    '고1': {
      '공통수학1': [
        { major: '1. 다항식', subs: ['다항식의 연산', '나머지정리와 인수정리', '인수분해'] },
        { major: '2. 방정식과 부등식', subs: ['복소수와 이차방정식', '이차방정식과 이차함수', '여러 가지 방정식·부등식'] },
        { major: '3. 경우의 수와 행렬', subs: ['순열과 조합', '행렬과 그 연산'] }
      ],
      '공통수학2': [
        { major: '1. 도형의 방정식', subs: ['평면좌표와 직선', '원의 방정식', '도형의 이동'] },
        { major: '2. 집합과 명제', subs: ['집합의 연산', '명제와 절대부등식'] },
        { major: '3. 함수와 그래프', subs: ['합성·역함수', '유리함수와 무리함수'] }
      ]
    }
  },
  '사회': {
    '고1': {
      '통합사회1': [
        { major: '1. 인간·사회·환경과 행복', subs: ['통합적 관점', '행복의 의미와 기준'] },
        { major: '2. 자연환경과 인간', subs: ['기후·지형과 주민 생활', '자연재해와 안전'] },
        { major: '3. 생활 공간과 사회', subs: ['산업화·도시화', '교통·통신과 공간 변화'] },
        { major: '4. 인권 보장과 헌법', subs: ['인권의 발달과 기본권', '준법과 시민 불복종'] }
      ]
    }
  },
  '한국사': {
    '고1': {
      '한국사1': [
        { major: '1. 근대 이전 한국사의 이해', subs: ['고대 국가의 통치 체제', '고려의 사회와 문화', '조선의 통치와 붕당 정치'] },
        { major: '2. 근대 국민 국가 수립 운동', subs: ['개항과 개화 정책', '동학 농민 운동과 갑오개혁', '대한 제국과 애국 계몽'] }
      ]
    }
  }
};

// 2022 개정 공통국어 9개 출판사별 교과서 대단원·소단원 트리 (단원별 선택용)
const QB_KOR_DEFAULT_PUBLISHERS = [
  '미래엔(신유식)', '비상(강호영)', '비상(박영민)', '동아(최두호)',
  '창비', '천재(김수학)', '천재(김종철)', '지학사', '해냄에듀'
];

const QB_KOR_COMMON2_FALLBACK = [
  { major: '1단원. 한국 문학의 흐름과 성찰', nodes: [
    { label: '(1) 고전 시가 (향가·고려가요·시조)', keywords: ['향가', '고려가요', '시조', '가시리', '청산별곡', '제망매가'], subUnits: ['고전시가와 시조·가사'] },
    { label: '(2) 조선 가사와 판소리계 소설', keywords: ['가사', '판소리', '춘향전', '심청전', '홍길동전', '유충렬전', '속미인곡', '관동별곡'], subUnits: ['고전시가와 시조·가사', '고전소설과 서사 갈래'] }
  ]},
  { major: '2단원. 논증과 매체 비평', nodes: [
    { label: '(1) 논증 평가와 주제 통합적 읽기', keywords: ['논증', '타당성', '비판적', '연역', '귀납'], subUnits: ['비판적·주제 통합적 읽기', '사실적·추론적 읽기'] },
    { label: '(2) 매체 비평과 복합양식 텍스트', keywords: ['매체', '복합양식', '광고', '뉴스'], subUnits: ['매체 자료의 수용과 생산'] }
  ]},
  { major: '3단원. 문법 요소와 국어사', nodes: [
    { label: '(1) 높임·시간·피동·사동 표현', keywords: ['높임', '시간', '피동', '사동', '인용', '문법 요소'], subUnits: ['문장·담화와 문법 요소'] },
    { label: '(2) 중세 국어의 특징', keywords: ['중세 국어', '세종어제', '훈민정음', '아래아', '이어적기'], subUnits: ['음운 체계와 음운 변동', '한글 맞춤법과 표준 발음'] }
  ]},
  { major: '4단원. 설득과 소통의 화법·작문', nodes: [
    { label: '(1) 협상·토론과 설득 전략', keywords: ['협상', '토론', '설득', '반론', '입론'], subUnits: ['대화의 원리와 발표·토론·협상'] },
    { label: '(2) 보고·논증 글쓰기와 윤리', keywords: ['글쓰기', '고쳐쓰기', '윤리', '보고서'], subUnits: ['상황에 맞는 글쓰기와 고쳐쓰기'] }
  ]}
];

const QB_KOR_PUBLISHER_UNITS = {
  '공통국어1': {
    '미래엔(신유식)': [
      { major: '1단원. 문학의 향기', nodes: [
        { label: '(1) 서정 갈래 · 산수유나무의 농사', keywords: ['산수유나무', '문태준', '연두에 울다', '봄꽃'], subUnits: ['현대시 화자와 표현'] },
        { label: '(2) 서사 갈래 · 카메라와 워커', keywords: ['카메라와 워커', '박완서'], subUnits: ['현대소설 서술과 인물·갈등'] },
        { label: '(3) 극 갈래 · 동주', keywords: ['동주', '신연식', '감성적 기계', '감상적 기계'], subUnits: ['수필·극 갈래와 문학의 수용'] },
        { label: '(4) 교술 갈래 · 풀 비린내에 대하여', keywords: ['풀 비린내', '나희덕'], subUnits: ['수필·극 갈래와 문학의 수용'] }
      ]},
      { major: '2단원. 따뜻한 말과 글', nodes: [
        { label: '(1) 공감하며 소통하기', keywords: ['공감', '대화', '경청', '협력 원리'], subUnits: ['대화의 원리와 발표·토론·협상'] },
        { label: '(2) 함께하는 국어생활', keywords: ['국어생활', '글쓰기', '매체', '소통'], subUnits: ['상황에 맞는 글쓰기와 고쳐쓰기', '매체 자료의 수용과 생산'] }
      ]},
      { major: '3단원. 올바른 언어생활', nodes: [
        { label: '(1) 음운의 변동', keywords: ['음운', '비음화', '유음화', '구개음화', '된소리', '축약', '탈락', '첨가'], subUnits: ['음운 체계와 음운 변동', '한글 맞춤법과 표준 발음'] },
        { label: '(2) 상황에 맞게 표현하기', keywords: ['높임', '피동', '사동', '시간 표현', '인용', '문법 요소', '품사'], subUnits: ['문장·담화와 문법 요소', '품사와 단어·어휘의 특성'] }
      ]},
      { major: '4단원. 민주 시민의 대화', nodes: [
        { label: '(1) 논증 파악하며 읽기 · 고래를 춤추게 하는 것은', keywords: ['고래', '장대익', '논증', '연역', '귀납'], subUnits: ['사실적·추론적 읽기', '비판적·주제 통합적 읽기'] },
        { label: '(2) 논증하고 토론하기 · 난민 인정률', keywords: ['난민', '토론', '입론', '반론', '논제'], subUnits: ['대화의 원리와 발표·토론·협상'] }
      ]}
    ],
    '비상(강호영)': [
      { major: '1단원. 소통으로 커지는 세상', nodes: [
        { label: '(1) 방문객 (정현종)', keywords: ['방문객', '정현종', '뿌리에게', '연두에 울다'], subUnits: ['현대시 화자와 표현'] },
        { label: '(2) 함께 읽고 매체로 소통하기', keywords: ['매체', '함께 읽', '소통'], subUnits: ['매체 자료의 수용과 생산', '사실적·추론적 읽기'] }
      ]},
      { major: '2단원. 문학이 그린 네 가지 색깔', nodes: [
        { label: '(1) 수라 (백석)', keywords: ['수라', '백석', '남신의주'], subUnits: ['현대시 화자와 표현'] },
        { label: '(2) 엇박자 D (김중혁)', keywords: ['엇박자', '김중혁', '미스터 방', '홍계월전'], subUnits: ['현대소설 서술과 인물·갈등', '고전소설과 서사 갈래'] },
        { label: '(3) 파수꾼 (이강백)', keywords: ['파수꾼', '이강백'], subUnits: ['수필·극 갈래와 문학의 수용'] },
        { label: '(4) 선의를 믿는 것의 어려움 (김금희)', keywords: ['선의', '김금희', '이옥설', '암소'], subUnits: ['수필·극 갈래와 문학의 수용'] }
      ]},
      { major: '3단원. 일상을 보는 예리한 눈', nodes: [
        { label: '(1) 투표를 안 해도 될까 (손혜정)', keywords: ['투표', '손혜정', '비판적', '논증'], subUnits: ['사실적·추론적 읽기', '비판적·주제 통합적 읽기'] },
        { label: '(2) 매체가 비추는 세계', keywords: ['매체', '광고', '기사', '뉴스'], subUnits: ['매체 자료의 수용과 생산'] }
      ]},
      { major: '4단원. 빛나는 언어생활', nodes: [
        { label: '(1) 음운의 변동', keywords: ['음운', '비음화', '유음화', '구개음화', '된소리', '맞춤법', '발음'], subUnits: ['음운 체계와 음운 변동', '한글 맞춤법과 표준 발음'] },
        { label: '(2) 문법 요소와 어휘의 활용', keywords: ['높임', '피동', '인용', '시간', '품사', '문법'], subUnits: ['문장·담화와 문법 요소', '품사와 단어·어휘의 특성'] },
        { label: '(3) 마음을 잇는 대화', keywords: ['대화', '공감', '협상', '발표'], subUnits: ['대화의 원리와 발표·토론·협상'] }
      ]},
      { major: '5단원. 생각의 힘을 키우는 설득', nodes: [
        { label: '(1) 채식의 날 토론', keywords: ['채식', '토론', '반론', '입론'], subUnits: ['대화의 원리와 발표·토론·협상'] },
        { label: '(2) 공동체를 위한 글 쓰기', keywords: ['글쓰기', '고쳐쓰기', '건의', '설득'], subUnits: ['상황에 맞는 글쓰기와 고쳐쓰기'] }
      ]}
    ],
    '비상(박영민)': [
      { major: '1단원. 네 가지 빛깔로 만나는 문학', nodes: [
        { label: '(1) 서정 갈래 · 산속에서 / 연필로 쓰기', keywords: ['산속에서', '연필로 쓰기', '나희덕', '정진규', '무서운 시간', '추억에서', '깃발'], subUnits: ['현대시 화자와 표현'] },
        { label: '(2) 서사 갈래 · 관내 분실', keywords: ['관내 분실', '김초엽', '돌다리'], subUnits: ['현대소설 서술과 인물·갈등'] },
        { label: '(3) 극 갈래 · 결혼', keywords: ['결혼', '이강백'], subUnits: ['수필·극 갈래와 문학의 수용'] },
        { label: '(4) 교술 갈래 · 화단', keywords: ['화단', '이태준', '광화문', '논어'], subUnits: ['수필·극 갈래와 문학의 수용'] }
      ]},
      { major: '2단원. 품격을 높이는 언어생활', nodes: [
        { label: '(1) 음운의 변동', keywords: ['음운', '발음', '맞춤법'], subUnits: ['음운 체계와 음운 변동', '한글 맞춤법과 표준 발음'] },
        { label: '(2) 공동체와 의사소통 · 말을 걸어 봐요', keywords: ['말을 걸어', '공선옥', '대화', '소통', '문법'], subUnits: ['대화의 원리와 발표·토론·협상', '문장·담화와 문법 요소'] }
      ]},
      { major: '3단원. 소통으로 엮는 삶', nodes: [
        { label: '(1) 문학으로 소통하기 · 길', keywords: ['길', '윤동주'], subUnits: ['현대시 화자와 표현', '고전시가와 시조·가사'] },
        { label: '(2) 독서, 삶의 길 찾기', keywords: ['독서', '읽기'], subUnits: ['사실적·추론적 읽기'] }
      ]},
      { major: '4단원. 세상을 밝히는 논증의 기술', nodes: [
        { label: '(1) 비판적 읽기와 주체적 수용 · 동물도 권리가 있을까', keywords: ['동물', '권리', '반려동물', '논증'], subUnits: ['비판적·주제 통합적 읽기'] },
        { label: '(2) 토론으로 해결 방안 탐색하기', keywords: ['토론', '쟁점', '논제'], subUnits: ['대화의 원리와 발표·토론·협상', '상황에 맞는 글쓰기와 고쳐쓰기'] }
      ]}
    ],
    '동아(최두호)': [
      { major: '1단원. 함께 나누는 국어', nodes: [
        { label: '(1) 문학과 소통 · 숲 / 깊은 흙', keywords: ['숲', '깊은 흙', '정희성', '정현종', '연두에 울다'], subUnits: ['현대시 화자와 표현'] },
        { label: '(2) 매체와 소통', keywords: ['매체', '소통'], subUnits: ['매체 자료의 수용과 생산'] },
        { label: '(3) 진로와 소통', keywords: ['진로', '독서', '읽기'], subUnits: ['사실적·추론적 읽기'] }
      ]},
      { major: '2단원. 문학의 네 가지 갈래', nodes: [
        { label: '(1) 서정 갈래 · 푸른 밤', keywords: ['푸른 밤', '유리창', '모란이 피기까지는', '남신의주', '성북동', '만흥'], subUnits: ['현대시 화자와 표현', '고전시가와 시조·가사'] },
        { label: '(2) 서사 갈래 · 돌다리', keywords: ['돌다리', '이태준', '유충렬전'], subUnits: ['현대소설 서술과 인물·갈등', '고전소설과 서사 갈래'] },
        { label: '(3) 극 갈래 · 우리들의 블루스', keywords: ['블루스', '노희경'], subUnits: ['수필·극 갈래와 문학의 수용'] },
        { label: '(4) 교술 갈래 · 이상한 관상가와의 대화', keywords: ['관상가', '이규보', '패강랭'], subUnits: ['수필·극 갈래와 문학의 수용'] }
      ]},
      { major: '3단원. 논리적인 말과 글', nodes: [
        { label: '(1) 쟁점과 토론', keywords: ['쟁점', '토론'], subUnits: ['대화의 원리와 발표·토론·협상'] },
        { label: '(2) 논증과 글쓰기', keywords: ['논증', '비판적', '글쓰기'], subUnits: ['비판적·주제 통합적 읽기', '상황에 맞는 글쓰기와 고쳐쓰기'] }
      ]},
      { major: '4단원. 올바른 국어 생활', nodes: [
        { label: '(1) 올바른 발음과 표기', keywords: ['음운', '발음', '맞춤법'], subUnits: ['음운 체계와 음운 변동', '한글 맞춤법과 표준 발음'] },
        { label: '(2) 올바른 문법과 표현', keywords: ['문법', '높임', '피동', '품사'], subUnits: ['문장·담화와 문법 요소', '품사와 단어·어휘의 특성'] },
        { label: '(3) 올바른 대화와 소통', keywords: ['대화', '공감', '예절'], subUnits: ['대화의 원리와 발표·토론·협상'] }
      ]}
    ],
    '창비': [
      { major: '1단원. 문학 소통과 개성적 표현', nodes: [
        { label: '(1) 나는 오늘 (오은)', keywords: ['나는 오늘', '오은', '첫사랑', '꽃 피는 해안선', '물오리'], subUnits: ['현대시 화자와 표현'] },
        { label: '(2) 브로콜리 펀치 (이유리)', keywords: ['브로콜리', '이유리'], subUnits: ['현대소설 서술과 인물·갈등'] },
        { label: '(3) 소곤소곤 (외우기로 해요 / 수어로 비밀 말하기)', keywords: ['외우기로', '수어', '이길보라'], subUnits: ['수필·극 갈래와 문학의 수용'] }
      ]},
      { major: '2단원. 슬기로운 국어생활', nodes: [
        { label: '(1) 음운 변동', keywords: ['음운', '발음', '맞춤법'], subUnits: ['음운 체계와 음운 변동', '한글 맞춤법과 표준 발음'] },
        { label: '(2) 문법 요소와 어휘', keywords: ['높임', '시간', '피동', '인용', '품사'], subUnits: ['문장·담화와 문법 요소', '품사와 단어·어휘의 특성'] },
        { label: '(3) 대화 예절과 책임감 있는 국어 생활', keywords: ['대화', '예절', '소통'], subUnits: ['대화의 원리와 발표·토론·협상'] }
      ]},
      { major: '3단원. 세상과 만나는 말과 글', nodes: [
        { label: '(1) 인간은 동물의 동반자가 될 수 있을까 / 팻 숍', keywords: ['동물', '동반자', '공존', '팻 숍', '푸드'], subUnits: ['사실적·추론적 읽기', '비판적·주제 통합적 읽기'] },
        { label: '(2) 교실 CCTV 설치 토론', keywords: ['CCTV', '시시티브이', '토론'], subUnits: ['대화의 원리와 발표·토론·협상'] }
      ]},
      { major: '4단원. 문학의 갈래', nodes: [
        { label: '(1) 서정 갈래 · 뿌리에게', keywords: ['뿌리에게', '나희덕'], subUnits: ['현대시 화자와 표현'] },
        { label: '(2) 서사 갈래 · 아홉 켤레의 구두로 남은 사내', keywords: ['아홉 켤레', '구두', '윤흥길', '돌다리'], subUnits: ['현대소설 서술과 인물·갈등'] },
        { label: '(3) 극 갈래 · 불편한 편의점', keywords: ['불편한 편의점', '김호연'], subUnits: ['수필·극 갈래와 문학의 수용'] },
        { label: '(4) 교술 갈래 · 수오재기', keywords: ['수오재기', '정약용', '아홉 번 강'], subUnits: ['수필·극 갈래와 문학의 수용'] }
      ]},
      { major: '5단원. 함께 읽고 더불어 살아가기', nodes: [
        { label: '(1) 나만의 지도를 그리는 법', keywords: ['지도', '정재승', '유혹하는 글쓰기'], subUnits: ['사실적·추론적 읽기', '상황에 맞는 글쓰기와 고쳐쓰기'] },
        { label: '(2) 문해력 위기의 또 다른 배경', keywords: ['문해력', '매체'], subUnits: ['비판적·주제 통합적 읽기', '매체 자료의 수용과 생산'] }
      ]}
    ],
    '천재(김수학)': [
      { major: '1단원. 함께 소통하는 기쁨', nodes: [
        { label: '(1) 문학으로 소통하기', keywords: ['내가 사랑하는 사람', '연두에 울다', '남신의주', '나무에 깃들여'], subUnits: ['현대시 화자와 표현', '고전시가와 시조·가사'] },
        { label: '(2) 존중하고 배려하며 소통하기', keywords: ['존중', '배려', '대화'], subUnits: ['대화의 원리와 발표·토론·협상'] }
      ]},
      { major: '2단원. 삶을 비추는 언어', nodes: [
        { label: '(1) 올바른 발음과 표기', keywords: ['음운', '발음', '맞춤법'], subUnits: ['음운 체계와 음운 변동', '한글 맞춤법과 표준 발음'] },
        { label: '(2) 다원화 사회에서의 국어생활', keywords: ['다원화', '매체', '소통'], subUnits: ['매체 자료의 수용과 생산', '사실적·추론적 읽기'] },
        { label: '(3) 견해를 표현하는 글 쓰기', keywords: ['견해', '글쓰기', '고쳐쓰기'], subUnits: ['상황에 맞는 글쓰기와 고쳐쓰기'] }
      ]},
      { major: '3단원. 문학의 네 가지 빛깔', nodes: [
        { label: '(1) 땅끝', keywords: ['땅끝', '나희덕'], subUnits: ['현대시 화자와 표현'] },
        { label: '(2) 미스터 방', keywords: ['미스터 방', '채만식', '이생규장전'], subUnits: ['현대소설 서술과 인물·갈등', '고전소설과 서사 갈래'] },
        { label: '(3) 나빌레라', keywords: ['나빌레라', '원고지', '만선'], subUnits: ['수필·극 갈래와 문학의 수용'] },
        { label: '(4) 이와 개에 관한 명상', keywords: ['이와 개', '차마설', '수평 자세'], subUnits: ['수필·극 갈래와 문학의 수용'] }
      ]},
      { major: '4단원. 마음을 움직이는 말과 글', nodes: [
        { label: '(1) 문법 요소와 어휘의 표현 효과', keywords: ['문법', '높임', '피동', '품사'], subUnits: ['문장·담화와 문법 요소', '품사와 단어·어휘의 특성'] },
        { label: '(2) 논증의 타당성 평가하며 읽기', keywords: ['논증', '타당성', '비판적'], subUnits: ['비판적·주제 통합적 읽기', '사실적·추론적 읽기'] },
        { label: '(3) 논증하며 토론하기', keywords: ['토론', '반론', '입론'], subUnits: ['대화의 원리와 발표·토론·협상'] }
      ]}
    ],
    '천재(김종철)': [
      { major: '1단원. 함께 나누는 언어', nodes: [
        { label: '(1) 공동체와 언어', keywords: ['공동체', '언어', '문법', '품사'], subUnits: ['문장·담화와 문법 요소', '품사와 단어·어휘의 특성'] },
        { label: '(2) 문학 소통과 매체', keywords: ['매체', '고용브리핑', '에드몽'], subUnits: ['매체 자료의 수용과 생산'] }
      ]},
      { major: '2단원. 품격 있는 언어생활', nodes: [
        { label: '(1) 올바른 발음', keywords: ['음운', '발음', '맞춤법'], subUnits: ['음운 체계와 음운 변동', '한글 맞춤법과 표준 발음'] },
        { label: '(2) 존중하고 배려하는 대화', keywords: ['대화', '존중', '배려'], subUnits: ['대화의 원리와 발표·토론·협상'] }
      ]},
      { major: '3단원. 문학의 여러 얼굴', nodes: [
        { label: '(1) 나무의 꿈', keywords: ['나무의 꿈', '희망의 거처'], subUnits: ['현대시 화자와 표현'] },
        { label: '(2) 배반의 여름', keywords: ['배반의 여름', '박완서'], subUnits: ['현대소설 서술과 인물·갈등'] },
        { label: '(3) 이상한 변호사 우영우', keywords: ['우영우'], subUnits: ['수필·극 갈래와 문학의 수용'] },
        { label: '(4) 교술 갈래 · 왜려설 / 필설', keywords: ['왜려설', '필설'], subUnits: ['수필·극 갈래와 문학의 수용'] }
      ]},
      { major: '4단원. 읽고 사고하고 표현하고', nodes: [
        { label: '(1) 논리적으로 읽고 쓰기', keywords: ['야망', '네이처', '파란 하늘', '논증', '읽기'], subUnits: ['사실적·추론적 읽기', '비판적·주제 통합적 읽기', '상황에 맞는 글쓰기와 고쳐쓰기'] },
        { label: '(2) 논증을 구성하여 토론하기', keywords: ['토론', '논증'], subUnits: ['대화의 원리와 발표·토론·협상'] }
      ]}
    ],
    '지학사': [
      { major: '1단원. 문학의 다채로움을 즐기는 생활', nodes: [
        { label: '(1) 서정 갈래 · 배를 매며', keywords: ['배를 매며', '장석남', '첫사랑', '나룻배', '나무'], subUnits: ['현대시 화자와 표현'] },
        { label: '(2) 서사 갈래 · 봄·봄', keywords: ['봄·봄', '봄봄', '김유정'], subUnits: ['현대소설 서술과 인물·갈등'] },
        { label: '(3) 극 갈래 · 기적', keywords: ['기적', '원고지'], subUnits: ['수필·극 갈래와 문학의 수용'] },
        { label: '(4) 교술 갈래 · 풀 비린내에 대하여', keywords: ['풀 비린내', '나희덕'], subUnits: ['수필·극 갈래와 문학의 수용'] }
      ]},
      { major: '2단원. 다변화 시대, \'나\'의 길 찾기', nodes: [
        { label: '(1) 진로 탐색을 위한 독서', keywords: ['진로', '독서'], subUnits: ['사실적·추론적 읽기'] },
        { label: '(2) 다양한 색깔을 존중하는 사회 · 언어의 높이뛰기', keywords: ['높이뛰기', '신지영', '다양'], subUnits: ['비판적·주제 통합적 읽기'] }
      ]},
      { major: '3단원. 바르고 슬기로운 우리말 사용', nodes: [
        { label: '(1) 올바른 발음과 표기', keywords: ['음운', '발음', '맞춤법'], subUnits: ['음운 체계와 음운 변동', '한글 맞춤법과 표준 발음'] },
        { label: '(2) 대화의 원리', keywords: ['대화', '협력', '공손'], subUnits: ['대화의 원리와 발표·토론·협상'] }
      ]},
      { major: '4단원. 논리적으로 소통하는 힘', nodes: [
        { label: '(1) 세상을 보는 눈, 논리', keywords: ['초연결', '논리', '논증'], subUnits: ['비판적·주제 통합적 읽기'] },
        { label: '(2) 더 나은 사회를 위한 토론', keywords: ['백신', '토론', '지식 재산권'], subUnits: ['대화의 원리와 발표·토론·협상'] }
      ]},
      { major: '5단원. 언어와 매체를 활용한 표현', nodes: [
        { label: '(1) 문법 요소와 어휘의 표현 효과', keywords: ['문법', '높임', '피동', '품사'], subUnits: ['문장·담화와 문법 요소', '품사와 단어·어휘의 특성'] },
        { label: '(2) 매체를 활용한 세상 보기', keywords: ['매체', '글쓰기'], subUnits: ['매체 자료의 수용과 생산', '상황에 맞는 글쓰기와 고쳐쓰기'] }
      ]}
    ],
    '해냄에듀': [
      { major: '1단원. 만남과 설렘', nodes: [
        { label: '(1) 문학으로 마음 열기', keywords: ['만남', '설렘', '시'], subUnits: ['현대시 화자와 표현'] },
        { label: '(2) 대화, 공감과 소통', keywords: ['대화', '공감', '소통'], subUnits: ['대화의 원리와 발표·토론·협상'] },
        { label: '(3) 꿈을 찾는 책 읽기', keywords: ['독서', '책 읽기'], subUnits: ['사실적·추론적 읽기'] }
      ]},
      { major: '2단원. 문학으로 만나는 다양한 삶', nodes: [
        { label: '(1) 서정 갈래의 이해', keywords: ['서정', '화자', '심상'], subUnits: ['현대시 화자와 표현', '고전시가와 시조·가사'] },
        { label: '(2) 서사 갈래의 이해', keywords: ['서사', '소설', '서술자'], subUnits: ['현대소설 서술과 인물·갈등', '고전소설과 서사 갈래'] },
        { label: '(3) 극 갈래의 이해', keywords: ['희곡', '시나리오', '극'], subUnits: ['수필·극 갈래와 문학의 수용'] },
        { label: '(4) 교술 갈래의 이해', keywords: ['수필', '교술', '설'], subUnits: ['수필·극 갈래와 문학의 수용'] }
      ]},
      { major: '3단원. 더 나은 세상을 위하여', nodes: [
        { label: '(1) 생각을 넓히는 글 읽기', keywords: ['논증', '귀납', '연역', '비판적'], subUnits: ['사실적·추론적 읽기', '비판적·주제 통합적 읽기'] },
        { label: '(2) 서로의 관점을 이해하며 토론하기', keywords: ['토론', '관점', '반론'], subUnits: ['대화의 원리와 발표·토론·협상'] },
        { label: '(3) 나의 의견을 글로 표현하기', keywords: ['글쓰기', '고쳐쓰기'], subUnits: ['상황에 맞는 글쓰기와 고쳐쓰기'] }
      ]},
      { major: '4단원. 슬기로운 언어생활', nodes: [
        { label: '(1) 우리말 소리의 변화', keywords: ['음운', '비음화', '유음화', '최소대립쌍', '발음', '맞춤법'], subUnits: ['음운 체계와 음운 변동', '한글 맞춤법과 표준 발음'] },
        { label: '(2) 우리말의 문법 요소와 어휘 표현', keywords: ['문법', '높임', '피동', '품사'], subUnits: ['문장·담화와 문법 요소', '품사와 단어·어휘의 특성'] },
        { label: '(3) 함께하는 국어 생활', keywords: ['국어 생활', '매체'], subUnits: ['매체 자료의 수용과 생산'] }
      ]}
    ]
  }
};

// 전과목 내장 고품질 문항 은행 (DB 미수록 과목도 즉시 실전/강의모드 체험 가능)
const QB_BUILTIN_BANK = {
  '국어': [
    { id: 'kr_01', subject: '국어', grade: '고1', unit: '1. 문학의 이해와 감상', level: '중', type: '객관식', source_type: '학교기출', twin_index: 0,
      passage: '산산이 부서진 이름이여!\n허공중에 헤어진 이름이여!\n불러도 주인 없는 이름이여!\n부르다가 내가 죽을 이름이여!',
      stem: '위 시의 표현상 특징으로 가장 적절한 것은?',
      choices: ['① 영탄적 어조와 반복을 통해 상실의 슬픔을 심화하고 있다.', '② 계절의 순환을 바탕으로 재회의 확신을 드러내고 있다.', '③ 반어적 표현으로 대상에 대한 냉소적 태도를 부각한다.', '④ 대화체를 사용하여 화자와 청자 사이의 갈등을 해소한다.', '⑤ 색채 대비를 통해 화자의 달관적 자세를 형상화한다.'],
      answer: '①',
      explanation: '"~이여!"라는 영탄적 종결 어미와 "이름이여!"의 반복을 통해 임을 잃은 화자의 절절한 슬픔과 그리움을 강조하고 있습니다.',
      avoidTip: '② 재회에 대한 확신이나 ⑤ 달관적 태도는 이 시의 격정적 비탄과 정반대입니다. 감탄사/반복이 보이면 먼저 영탄적 어조를 확인하세요.' },
    { id: 'kr_01_t1', subject: '국어', grade: '고1', unit: '1. 문학의 이해와 감상', level: '중', type: '객관식', source_type: '쌍둥이변형', parent_question_id: 'kr_01', twin_index: 1,
      passage: '산산이 부서진 이름이여!\n허공중에 헤어진 이름이여!\n불러도 주인 없는 이름이여!\n부르다가 내가 죽을 이름이여!',
      stem: '[변형 1] 위 시에 쓰인 반복의 효과로 가장 적절한 것은?',
      choices: ['① 화자의 격앙된 슬픔과 간절한 그리움을 고조시킨다.', '② 시적 대상에 대한 원망을 희극적으로 완화한다.', '③ 사건의 시간적 진행 과정을 객관적으로 설명한다.', '④ 자연물의 속성을 통해 현실 도피 의식을 나타낸다.', '⑤ 반어적 상황을 제시하여 독자의 웃음을 유발한다.'],
      answer: '①',
      explanation: '‘이름이여’의 반복은 대상 부재에 대한 화자의 격앙된 슬픔과 간절한 정서를 심화합니다.',
      avoidTip: '시에서의 반복은 주로 운율 형성과 정서 강조 효과를 낳습니다. 희극적·객관적 설명과는 거리가 멉니다.' },
    { id: 'kr_01_t2', subject: '국어', grade: '고1', unit: '1. 문학의 이해와 감상', level: '중', type: '객관식', source_type: '쌍둥이변형', parent_question_id: 'kr_01', twin_index: 2,
      passage: '산산이 부서진 이름이여!\n허공중에 헤어진 이름이여!\n불러도 주인 없는 이름이여!\n부르다가 내가 죽을 이름이여!',
      stem: '[변형 2] 위 시의 화자가 처한 상황과 태도로 옳은 것은?',
      choices: ['① 사랑하는 대상의 부재를 절실하게 탄식하고 있다.', '② 과거를 잊고 새로운 출발을 담담하게 다짐한다.', '③ 타인과의 화해를 기대하며 차분히 기다린다.', '④ 자연 속 은거 생활의 평온함을 예찬한다.', '⑤ 현실의 부조리를 풍자하며 비판을 가한다.'],
      answer: '①',
      explanation: '임의 이름이 산산이 부서지고 주인 없다고 표현한 것에서 대상의 상실과 절실한 탄식이 드러납니다.',
      avoidTip: '‘담담한 다짐’, ‘평온함 예찬’처럼 차분한 태도를 고르는 오답 함정에 주의하세요.' },
    { id: 'kr_01_t3', subject: '국어', grade: '고1', unit: '1. 문학의 이해와 감상', level: '중상', type: '객관식', source_type: '쌍둥이변형', parent_question_id: 'kr_01', twin_index: 3,
      passage: '산산이 부서진 이름이여!\n허공중에 헤어진 이름이여!\n불러도 주인 없는 이름이여!\n부르다가 내가 죽을 이름이여!',
      stem: '[변형 3] 위 시의 어조와 가장 유사한 표현 방식은?',
      choices: ['① 가노라 삼각산아 다시 보자 한강수야!', '② 내일은 맑은 날씨가 이어질 전망이다.', '③ 이 도표는 연도별 인구 변화를 보여 준다.', '④ 학생은 교칙을 성실히 준수해야 한다.', '⑤ 실험 결과 온도가 5℃ 상승하였다.'],
      answer: '①',
      explanation: '①번 역시 호격 조사(~아, ~야)와 영탄적 어조를 통해 화자의 절절한 감정을 직접 드러냅니다.',
      avoidTip: '②~⑤는 모두 객관적 정보 전달이나 규범 진술로, 서정적·영탄적 어조와 구분됩니다.' },
    { id: 'kr_02', subject: '국어', grade: '고1', unit: '3. 문법과 국어 규범', level: '중', type: '객관식', source_type: '학교기출', twin_index: 0,
      stem: '다음 중 ‘국물[궁물]’과 동일한 유형의 음운 변동이 일어나는 단어는?',
      choices: ['① 신라[실라]', '② 칼날[칼랄]', '③ 밥물[밤물]', '④ 같이[가치]', '⑤ 좋소[조ː쏘]'],
      answer: '③',
      explanation: '‘국물[궁물]’은 파열음 ㄱ이 뒤의 비음 ㅁ을 만나 비음 ㅇ으로 바뀌는 비음화(교체)입니다. ‘밥물[밤물]’ 역시 ㅂ→ㅁ으로 비음화됩니다.',
      avoidTip: '① 신라·② 칼날은 유음화, ④ 같이는 구개음화, ⑤ 좋소는 거센소리되기(또는 탈락·된소리되기)입니다. 모두 같은 ‘교체’라도 세부 명칭을 구별해야 합니다.' },
    { id: 'kr_02_t1', subject: '국어', grade: '고1', unit: '3. 문법과 국어 규범', level: '중', type: '객관식', source_type: '쌍둥이변형', parent_question_id: 'kr_02', twin_index: 1,
      stem: '[변형 1] 다음 중 ‘먹는[멍는]’과 같은 음운 변동이 일어나는 예는?',
      choices: ['① 닫는[단는]', '② 설날[설랄]', '③ 해돋이[해도지]', '④ 입학[이팍]', '⑤ 놓아[노아]'],
      answer: '①',
      explanation: '‘먹는[멍는]’과 ‘닫는[단는]’은 모두 앞의 파열음이 뒤의 비음 ㄴ을 만나 비음으로 바뀌는 비음화(교체)입니다.',
      avoidTip: '설날(유음화), 해돋이(구개음화), 입학(축약), 놓아(ㅎ 탈락)와 혼동하지 않도록 조음 방법을 함께 확인하세요.' },
    { id: 'kr_02_t2', subject: '국어', grade: '고1', unit: '3. 문법과 국어 규범', level: '중상', type: '객관식', source_type: '쌍둥이변형', parent_question_id: 'kr_02', twin_index: 2,
      stem: '[변형 2] ‘작년[장년]’과 음운 변동의 결과 음운 개수 변화가 같은 것은?',
      choices: ['① 옳지[올치]', '② 좋다[조타]', '③ 난로[날로]', '④ 솜이불[솜니불]', '⑤ 값어치[가버치]'],
      answer: '③',
      explanation: '‘작년[장년]’(비음화)과 ‘난로[날로]’(유음화)는 모두 교체이므로 음운 개수 변화가 0입니다.',
      avoidTip: '축약(옳지, 좋다)과 탈락(값어치)은 −1, 첨가(솜이불)는 +1입니다. 변동 전후 개수를 직접 세어 보세요.' },
    { id: 'kr_02_t3', subject: '국어', grade: '고1', unit: '3. 문법과 국어 규범', level: '상', type: '객관식', source_type: '쌍둥이변형', parent_question_id: 'kr_02', twin_index: 3,
      stem: '[변형 3] 비음화가 적용되는 표준 발음의 짝으로 옳지 않은 것은?',
      choices: ['① 국밥 → [궁밥]', '② 깎는 → [깡는]', '③ 독립 → [동닙]', '④ 백로 → [뱅노]', '⑤ 앞마당 → [암마당]'],
      answer: '①',
      explanation: '‘국밥’은 비음 환경이 아니므로 된소리되기만 적용되어 [국빱]으로 발음됩니다.',
      avoidTip: '비음화는 반드시 뒤(또는 앞)에 비음 ㄴ·ㅁ이 있을 때 일어납니다. ‘ㄱ+ㅂ’은 비음화가 아닌 된소리되기입니다.' },
    { id: 'kr_03', subject: '국어', grade: '고1', unit: '3. 문법과 국어 규범', level: '중상', type: '객관식', source_type: '학교기출', twin_index: 0,
      stem: '표준 발음법에 따른 음운 변동의 결과가 옳지 않은 것은?',
      choices: ['① 닫히다 → [다치다]', '② 흙하고 → [흑카고]', '③ 꽂히다 → [꼬치다]', '④ 읊조리다 → [읍쪼리다]', '⑤ 낯익다 → [나딕따]'],
      answer: '⑤',
      explanation: '‘낯익다’는 음절의 끝소리 규칙(ㅊ→ㄷ) 후 앞말에 ㄴ이 첨가되어 [낟닉따], 다시 비음화로 [난닉따]로 발음됩니다.',
      avoidTip: '합성어·파생어에서 앞말이 자음으로 끝나고 뒷말이 ‘이·야·여·요·유’로 시작하면 ㄴ 첨가 가능성이 높습니다. 끝소리 규칙만 적용하고 멈추지 마세요!' },
    { id: 'kr_04', subject: '국어', grade: '고1', unit: '2. 독서와 매체', level: '하', type: '객관식', source_type: '학교기출', twin_index: 0,
      passage: '어떤 주장이 타당성을 갖추려면 주장을 뒷받침하는 근거가 사실에 부합하고(신뢰성), 주장과 논리적으로 긴밀히 연결되며(관련성), 주장을 충분히 입증할 만한 양적·질적 수준을 지녀야 한다(충분성).',
      stem: '위 글의 내용과 일치하지 않는 것은?',
      choices: ['① 논증 평가에는 근거의 신뢰성이 고려된다.', '② 근거와 주장의 논리적 연결은 관련성에 해당한다.', '③ 사실과 다른 자료라도 양이 많으면 타당하다.', '④ 근거의 양적·질적 수준은 충분성과 연결된다.', '⑤ 타당한 논증은 여러 평가 기준을 충족해야 한다.'],
      answer: '③',
      explanation: '근거가 사실에 부합하는지(신뢰성)가 전제되어야 하므로, 사실과 다른 자료는 양이 많아도 타당하지 않습니다.',
      avoidTip: '독서 내용 일치 문항은 “~라도 ~하다” 같은 극단적 양보 표현에 오답 함정이 숨어 있는 경우가 매우 많습니다.' },
    { id: 'kr_05', subject: '국어', grade: '고1', unit: '4. 화법과 작문', level: '상', type: '서술형', source_type: '학교기출', twin_index: 0,
      stem: '대화의 협력 원리 중 ‘관련성의 격률’과 ‘양의 격률’의 의미를 각각 한 문장으로 서술하시오.',
      choices: [],
      answer: '관련성의 격률: 대화의 맥락과 주제에 맞는 말을 하라. / 양의 격률: 대화 목적에 필요한 만큼의 정보만 제공하라.',
      explanation: '그라이스의 협력 원리 4격률은 양(정보의 충분성/적절성), 질(진실성), 관련성(맥락 적합성), 태도(명료성)입니다.',
      avoidTip: '‘질의 격률(거짓말하지 않기)’과 ‘관련성의 격률(동문서답하지 않기)’을 바꿔 쓰지 않도록 주의하고, 각각 한 문장 완성 형태로 답안을 작성하세요.' }
  ],
  '영어': [
    { id: 'en_01', subject: '영어', grade: '고1', unit: 'Lesson 1~2', level: '중', type: '객관식',
      passage: 'When we face unfamiliar problems, taking a short break often helps our brain reorganize information. Rather than forcing an immediate solution, stepping back allows creative connections to emerge naturally.',
      stem: '위 글의 요지로 가장 적절한 것은?',
      choices: ['① 낯선 문제는 즉시 해결해야 효율적이다.', '② 짧은 휴식은 창의적 문제 해결에 도움이 된다.', '③ 정보의 양이 많을수록 기억력이 향상된다.', '④ 반복 학습이 유일한 학습 전략이다.', '⑤ 타인의 조언을 우선적으로 따라야 한다.'],
      answer: '②',
      explanation: 'taking a short break / stepping back이 정보 재구성과 creative connections(창의적 연결)를 이끌어 준다는 내용입니다.',
      avoidTip: '①번은 본문의 Rather than forcing an immediate solution과 정면으로 반대되는 대표적인 오답 함정입니다.' },
    { id: 'en_02', subject: '영어', grade: '고1', unit: 'Lesson 1~2', level: '중', type: '객관식',
      stem: '다음 중 어법상 어색한 것은?',
      choices: ['① The book that I borrowed yesterday was fascinating.', '② She decided to join the science club this semester.', '③ Having finished his homework, Tom went out to play.', '④ The number of students in our class are increasing.', '⑤ It is important for us to respect diverse opinions.'],
      answer: '④',
      explanation: '‘the number of + 복수명사’는 ‘~의 수’라는 뜻으로 단수 취급하므로 동사 are를 is로 고쳐야 합니다.',
      avoidTip: 'a number of(많은, 복수 취급)와 the number of(~의 수, 단수 취급)는 내신 어법 최빈출 혼동 포인트입니다.' },
    { id: 'en_03', subject: '영어', grade: '고1', unit: 'Lesson 3~4', level: '중상', type: '객관식',
      stem: '다음 빈칸에 들어갈 말로 가장 적절한 것은?\n"Digital tools make communication faster; __________, they cannot fully replace face-to-face empathy."',
      choices: ['① therefore', '② however', '③ for example', '④ similarly', '⑤ in addition'],
      answer: '②',
      explanation: '앞은 장점(소통이 빨라짐), 뒤는 한계(대면 공감을 완전히 대체 못 함)이므로 역접 연결어 however가 적절합니다.',
      avoidTip: '인과(therefore)나 추가(in addition)를 넣으면 문맥이 어색해집니다. 앞뒤 문장의 긍정/부정 방향부터 체크하세요.' },
    { id: 'en_04', subject: '영어', grade: '고1', unit: 'Lesson 3~4', level: '상', type: '서술형',
      stem: '우리말 뜻에 맞도록 괄호 안의 단어를 배열하여 문장을 완성하시오.\n"우리가 매일 연습한다면, 그 발표는 성공할 것이다."\n( if / every day / succeed / will / practice / we / the presentation )',
      choices: [],
      answer: 'If we practice every day, the presentation will succeed.',
      explanation: '시간·조건의 부사절에서는 미래의 일이라도 현재 시제(practice)를 쓰고 주절에는 will succeed를 사용합니다.',
      avoidTip: '조건절 안에 will practice를 쓰면 감점됩니다. ‘if절 현재, 주절 will’ 공식을 꼭 점검하세요.' }
  ],
  '수학': [
    { id: 'ma_01', subject: '수학', grade: '고1', unit: '1. 다항식', level: '하', type: '객관식',
      stem: '다항식 P(x) = x³ − 2x² + 4x − 1을 x − 2로 나누었을 때의 나머지는?',
      choices: ['① 5', '② 6', '③ 7', '④ 8', '⑤ 9'],
      answer: '③',
      explanation: '나머지정리에 따라 P(2) = 8 − 8 + 8 − 1 = 7입니다.',
      avoidTip: 'x − 2로 나눌 때는 x = −2가 아니라 x = 2를 대입해야 합니다. 부호 실수에 주의하세요.' },
    { id: 'ma_02', subject: '수학', grade: '고1', unit: '2. 방정식과 부등식', level: '중', type: '객관식',
      stem: '이차방정식 x² − 6x + k = 0이 서로 다른 두 실근을 갖도록 하는 자연수 k의 최댓값은?',
      choices: ['① 7', '② 8', '③ 9', '④ 10', '⑤ 11'],
      answer: '②',
      explanation: '판별식 D/4 = (−3)² − k = 9 − k > 0 이므로 k < 9입니다. 따라서 자연수 k의 최댓값은 8입니다.',
      avoidTip: '‘서로 다른 두 실근’은 D > 0(등호 제외)입니다. D ≥ 0으로 풀어 9를 고르는 실수를 조심하세요.' },
    { id: 'ma_03', subject: '수학', grade: '고1', unit: '1. 다항식', level: '중상', type: '객관식',
      stem: 'x + y = 5, xy = 4일 때, x³ + y³의 값은?',
      choices: ['① 60', '② 65', '③ 75', '④ 85', '⑤ 95'],
      answer: '②',
      explanation: 'x³ + y³ = (x + y)³ − 3xy(x + y) = 125 − 3(4)(5) = 125 − 60 = 65입니다.',
      avoidTip: '공식에서 3xy 뒤에 (x + y)를 곱하는 것을 빠뜨려 125 − 12 = 113으로 계산하는 실수를 주의하세요.' },
    { id: 'ma_04', subject: '수학', grade: '고1', unit: '3. 경우의 수와 행렬', level: '상', type: '서술형',
      stem: '서로 다른 6개의 과목 중 3개를 선택하여 일렬로 배열하는 경우의 수를 풀이 과정과 함께 구하시오.',
      choices: [],
      answer: '₆P₃ = 6 × 5 × 4 = 120가지',
      explanation: '순서를 고려하여 뽑아 나열하므로 순열 ₆P₃을 계산하면 6 × 5 × 4 = 120입니다.',
      avoidTip: '‘일렬로 배열’이 있으므로 조합(₆C₃ = 20)이 아니라 순열(₆P₃ = 120)입니다.' }
  ],
  '사회': [
    { id: 'so_01', subject: '사회', grade: '고1', unit: '1. 인간·사회·환경과 행복', level: '하', type: '객관식',
      stem: '어떤 사회 현상을 과거의 배경과 변화 과정을 중심으로 탐구하는 통합적 관점은?',
      choices: ['① 시간적 관점', '② 공간적 관점', '③ 사회적 관점', '④ 윤리적 관점', '⑤ 생태적 관점'],
      answer: '①',
      explanation: '역사적 맥락과 시대적 변화 과정을 중심으로 살피는 것은 시간적 관점입니다.',
      avoidTip: '지역·분포·위치 중심은 공간적 관점, 제도·구조 중심은 사회적 관점, 가치·규범 중심은 윤리적 관점입니다.' },
    { id: 'so_02', subject: '사회', grade: '고1', unit: '4. 인권 보장과 헌법', level: '중', type: '객관식',
      stem: '다음 중 인간다운 생활을 보장받기 위해 국가에 적극적으로 요구할 수 있는 권리(사회권)에 해당하는 것은?',
      choices: ['① 신체의 자유', '② 선거권', '③ 근로의 권리와 교육을 받을 권리', '④ 재산권', '⑤ 언론·출판의 자유'],
      answer: '③',
      explanation: '교육받을 권리, 근로의 권리, 환경권 등은 국가의 적극적 개입으로 보장되는 사회권입니다.',
      avoidTip: '신체의 자유·언론의 자유는 국가 간섭을 배제하는 자유권, 선거권은 참정권입니다.' },
    { id: 'so_03', subject: '사회', grade: '고1', unit: '2. 자연환경과 인간', level: '중상', type: '객관식',
      stem: '기후 변화로 인한 자연환경과 인간 생활의 변화로 옳지 않은 것은?',
      choices: ['① 열대 기후 지역의 고상 가옥 발달', '② 건조 기후 지역의 흙벽돌 집과 작은 창문', '③ 온대 기후 지역의 뚜렷한 사계절과 다양한 농업', '④ 한대 기후 지역의 두꺼운 단열 가옥', '⑤ 고산 기후 지역의 연중 극심한 열대야'],
      answer: '⑤',
      explanation: '고산 기후(열대 고산 등)는 해발 고도가 높아 연중 봄과 같은 서늘한 상춘 기후가 나타납니다.',
      avoidTip: '위도가 낮아도 고도가 높아지면 기온이 내려간다는 점을 꼭 기억하세요.' }
  ],
  '한국사': [
    { id: 'hi_01', subject: '한국사', grade: '고1', unit: '1. 근대 이전 한국사의 이해', level: '하', type: '객관식',
      stem: '신라 삼국 통일 이후 통치 체제 정비 과정에서 신문왕이 실시한 정책은?',
      choices: ['① 녹읍 부활', '② 국학 설립과 관료전 지급', '③ 훈민정음 창제', '④ 대동법 전국 시행', '⑤ 균역법 제정'],
      answer: '②',
      explanation: '신문왕은 귀족 세력을 억누르고 왕권을 강화하기 위해 관료전을 지급하고 녹읍을 폐지하였으며 국학을 설립했습니다.',
      avoidTip: '녹읍을 ‘부활’시킨 왕은 경덕왕입니다. 폐지(신문왕)와 부활(경덕왕)을 절대 반대로 외우지 마세요.' },
    { id: 'hi_02', subject: '한국사', grade: '고1', unit: '2. 근대 국민 국가 수립 운동', level: '중', type: '객관식',
      stem: '1894년 갑오개혁의 내용으로 옳지 않은 것은?',
      choices: ['① 신분제와 과거제 폐지', '② 조혼 금지 및 과부 재가 허용', '③ 군국기무처 설치', '④ 은본위 화폐 제도 채택', '⑤ 을사늑약 체결에 따른 통감부 설치'],
      answer: '⑤',
      explanation: '을사늑약과 통감부 설치는 1905년의 일로, 갑오개혁(1894)과 관련이 없습니다.',
      avoidTip: '근현대사는 연도 흐름이 핵심입니다. 갑오개혁(1894) → 광무개혁(1897~) → 을사늑약(1905) 순서를 기억하세요.' },
    { id: 'hi_03', subject: '한국사', grade: '고1', unit: '1. 근대 이전 한국사의 이해', level: '중상', type: '객관식',
      stem: '고려 광종이 왕권 강화를 위해 추진한 정책을 바르게 묶은 것은?',
      choices: ['① 노비안검법과 과거제 시행', '② 전민변정도감 설치', '③ 쌍성총관부 공격', '④ 12목 설치', '⑤ 6조직계제 시행'],
      answer: '①',
      explanation: '광종은 호족의 기반을 약화시키기 위해 노비안검법과 쌍기의 건의에 따른 과거제를 실시했습니다.',
      avoidTip: '12목 설치는 성종(최승로 시무 28조), 전민변정도감·쌍성총관부는 공민왕, 6조직계제는 조선 태종·세조입니다.' }
  ],
  '과학': [
    { id: 'sc_fb_01', subject: '과학', grade: '고1', unit: '1. 과학의 기초', level: '하', type: '객관식',
      stem: '다음 중 SI 기본량과 단위의 연결이 옳지 않은 것은?',
      choices: ['① 길이 — m', '② 질량 — kg', '③ 시간 — s', '④ 전류 — A', '⑤ 속력 — m/s'],
      answer: '⑤',
      explanation: '속력(m/s)은 길이와 시간을 조합해 만든 유도량이며, SI 기본량 7가지는 길이·질량·시간·전류·열역학적 온도·물질량·광도입니다.',
      avoidTip: 'g(그램)이 아닌 kg(킬로그램), ℃가 아닌 K(켈빈)이 SI 기본 단위임도 함께 확인하세요.' },
    { id: 'sc_fb_02', subject: '과학', grade: '고1', unit: '2. 물질과 규칙성', level: '중', type: '객관식',
      stem: '빅뱅 우주론에 따라 빅뱅 후 약 38만 년이 지났을 때 일어난 일로 옳은 것은?',
      choices: ['① 쿼크가 결합하여 양성자를 만들었다.', '② 헬륨 원자핵이 생성되었다.', '③ 원자가 형성되고 빛이 우주 공간으로 퍼져 나갔다.', '④ 철보다 무거운 원소가 생성되었다.', '⑤ 태양계가 형성되었다.'],
      answer: '③',
      explanation: '약 38만 년(약 3000K)에 원자핵과 전자가 결합해 중성 원자가 되면서 빛이 자유롭게 직진(우주배경복사 방출)했습니다.',
      avoidTip: '헬륨 원자핵 생성(수소:헬륨 질량비 3:1)은 빅뱅 후 ‘약 3분’입니다. 3분과 38만 년을 반드시 구분하세요.' }
  ]
};

// 스튜디오 전역 상태
const qbState = {
  view: 'list', // 'list' | 'wizard'
  step: 1, // 1 | 2 | 3
  listFilterSubject: '전체',
  listFilterGrade: '전체',
  listSearch: '',
  workbooks: [],
  dbCache: {}, // { '과학': [...], ... }
  dbLoading: false,
  seededOnce: false,

  // Wizard Draft
  editingId: null,
  subject: '과학',
  grade: '고1',
  course: '통합과학1',
  treeMode: 'content', // 'unit' | 'content' | 'work'
  workSearch: '',
  publisher: '전체',
  selectedSubs: [], // ['자연의 시간과 공간 규모', ...]
  expandedMajors: {},
  targetCount: 10,
  selectedLevels: ['하', '중', '중상', '상'],
  typeFilter: '전체',
  sourceTypeFilter: '전체', // '전체' | '학교기출' | '쌍둥이변형'
  twinBundle: 0, // 0 개별 | 1 기출+쌍둥이1 | 2 기출+쌍둥이2 | 3 기출+쌍둥이3
  sortMode: 'balanced', // 'balanced' | 'level' | 'random'

  draftQuestions: [],
  activeQIdx: 0,
  candidateTab: 'twins', // 'twins' | 'same' | 'all' | 'hard'
  candidateSearch: '',
  showAllSolInStep2: false,

  title: '',
  subtitle: '',
  academy: '1318 내신학원',
  student: '',
  design: 'form_sky',
  columns: 2,
  spacing: 18,
  outputMode: 'both', // 'questions' | 'answers' | 'both'
  showLevel: true,
  showUnit: true,
  includeCover: true,
  includeConcept: true,
  previewTab: 'question' // 'cover' | 'concept' | 'question' | 'answer'
};

// ==========================================
// 유틸 & 저장소
// ==========================================
function _qbEscape(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function _qbSubjMeta(id) {
  return QB_SUBJECTS.find(s => s.id === id) || QB_SUBJECTS[0];
}

function _qbLoadWorkbooks() {
  try {
    const raw = localStorage.getItem(QB_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    console.warn('학습지 로드 실패:', e);
  }
  return [];
}

function _qbSaveWorkbooks() {
  try {
    localStorage.setItem(QB_STORAGE_KEY, JSON.stringify(qbState.workbooks));
    localStorage.setItem(QB_SEEDED_KEY, '1');
  } catch (e) {
    console.warn('학습지 저장 실패:', e);
    if (typeof showToast === 'function') {
      showToast('브라우저 저장 공간이 부족해 저장에 실패했습니다. 불필요한 평가지를 삭제해 주세요.', 'error');
    }
  }
}

function getQbWorkbookById(id) {
  return qbState.workbooks.find(w => w.id === id) || null;
}

function saveQbWorkbookTitle(id, newTitle) {
  const wb = getQbWorkbookById(id);
  if (wb && newTitle) {
    wb.title = newTitle;
    _qbSaveWorkbooks();
  }
}

function _qbFormatDate(ts) {
  const d = ts ? new Date(ts) : new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}.${m}.${day}`;
}

function _qbMakeAvoidTip(row) {
  if (row.avoidTip) return row.avoidTip;
  const lv = row.level || '중';
  if (row.type === '서술형') return '조건에 제시된 핵심 키워드와 단위를 빠짐없이 써야 감점을 피할 수 있습니다.';
  if (lv === '상' || lv === '중상') return '정답 선지 외에 반대로 서술된 함정 보기(크기·방향·시기 바뀜)를 하나씩 소거하며 확인하세요.';
  return '핵심 개념의 정의와 자료의 조건(단위·범위)을 혼동하지 않도록 다시 점검하세요.';
}

const QB_NON_WORK_RE = /^(?:보기|조건|자료|가|나|다|라|마|바|사|아|자|차|카|타|파|하|[A-Za-z]|예시|참고|안내|표|그림|그래프|질문|핵심|요약|활동|문제|답|정답|해설|변형|쌍둥이|주석|어휘|참고자료|유의|주의|팁|기억|확인|연습|평가|선지|문항|단락|문단|윗글|아랫글|작품|\d+[\d\-.,\s]*)$/;
const QB_WORK_UNSPECIFIED = '비문학·문법·작품 미지정';

function _qbCleanWorkCandidate(raw) {
  let s = String(raw || '').replace(/\s+/g, ' ').trim();
  s = s.replace(/^[〈<《「『[\s]+/, '').replace(/[〉>》」』\]\s]+$/, '').trim();
  if (!s || s.length < 2 || s.length > 26) return '';
  if (QB_NON_WORK_RE.test(s)) return '';
  if (/^\d+(?:\s*(?:번|쪽|페이지|문항|단계|년|월|일|행|연))?$/.test(s)) return '';
  if (/(?:법칙|원리|효과|현상|표현법|갈래|유형|단원|평가|시험|모의고사)$/.test(s)) return '';
  return s;
}

function _qbInferKoreanWorkTitle(row) {
  const explicit = _qbCleanWorkCandidate(row && row.work_title);
  if (explicit) return explicit;
  const rawTag = String((row && row.concept_tag) || '');
  const mTag = rawTag.match(/\[작품:([^\]]{1,40})\]/);
  if (mTag) {
    const cleaned = _qbCleanWorkCandidate(mTag[1]);
    if (cleaned) return cleaned;
  }
  const subj = String((row && row.subject) || qbState.subject || '');
  if (!subj.includes('국어')) return '';
  const sources = [row && row.passage, row && row.stem, row && row.unit];
  for (const src of sources) {
    const txt = String(src || '');
    if (!txt) continue;
    const re = /[〈<《「『]([^〉>》」』]{2,22})[〉>》」』]/g;
    let m;
    while ((m = re.exec(txt)) !== null) {
      const cand = _qbCleanWorkCandidate(m[1]);
      if (cand) return cand;
    }
  }
  return '';
}

function _qbNormalizeRow(row, idx = 0) {
  let choices = [];
  if (Array.isArray(row.choices)) choices = row.choices;
  else if (typeof row.choices === 'string') {
    try { choices = JSON.parse(row.choices); } catch (_) { choices = []; }
  }
  const rawConceptTag = String(row.concept_tag || '');
  const inferredWork = _qbInferKoreanWorkTitle(row);
  const cleanConceptTag = rawConceptTag.replace(/\[작품:[^\]]+\]\s*/g, '').trim();
  const normalized = {
    id: row.id || `q_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
    subject: row.subject || qbState.subject,
    grade: row.grade || '고1',
    course: row.course || '',
    publisher: row.publisher || '',
    unit: row.unit || '',
    sub_unit: row.sub_unit || '',
    work_title: inferredWork,
    school_name: row.school_name || '',
    exam_year: row.exam_year || null,
    semester: row.semester || '',
    source_type: row.source_type || (row.twin_index > 0 ? '쌍둥이변형' : '학교기출'),
    parent_question_id: row.parent_question_id || null,
    twin_index: Number(row.twin_index) || 0,
    concept_tag: cleanConceptTag,
    concept_card: row.concept_card || null,
    level: QB_LEVELS.includes(row.level) ? row.level : '중',
    type: row.type || '객관식',
    passage: row.passage || '',
    stem: String(row.stem || '').replace(/^\[쌍둥이(\s*\d+)?\]\s*/g, (_, n) => `[변형${n || ''}] `),
    choices: Array.isArray(choices) ? choices : [],
    answer: row.answer || '',
    explanation: row.explanation || '교과 핵심 원리를 적용하여 풀이합니다.',
    image_url: row.image_url || ''
  };
  normalized.avoidTip = _qbMakeAvoidTip(row.avoidTip || row.avoid_tip ? { ...normalized, avoidTip: row.avoidTip || row.avoid_tip } : normalized);
  return normalized;
}

// ==========================================
// Supabase 연동 (국어는 학년별 고속 분할 캐시)
// ==========================================
function _qbIsMidKorGrade(g = qbState.grade) {
  return qbState.subject === '국어' && /^중[123]$/.test(String(g || ''));
}

function _qbCacheKey(subject = qbState.subject, grade = qbState.grade) {
  if (subject === '국어' && grade && /^(고1|중1|중2|중3)$/.test(String(grade))) {
    return `${subject}::${grade}`;
  }
  return subject;
}

function _qbGetLoadedRows(subject = qbState.subject, grade = qbState.grade) {
  const key = _qbCacheKey(subject, grade);
  if (qbState.dbCache[key] && qbState.dbCache[key].length) return qbState.dbCache[key];
  if (qbState.dbCache[subject] && qbState.dbCache[subject].length) return qbState.dbCache[subject];
  return [];
}

async function _qbFetchSubjectQuestions(subject, grade = null) {
  const targetGrade = (subject === '국어') ? (grade || qbState.grade || '고1') : null;
  const cacheKey = (subject === '국어' && targetGrade && /^(고1|중1|중2|중3)$/.test(targetGrade))
    ? `${subject}::${targetGrade}`
    : subject;
  if (qbState.dbCache[cacheKey] && qbState.dbCache[cacheKey].length) {
    return qbState.dbCache[cacheKey];
  }
  let rows = [];
  const client = (typeof authState !== 'undefined' && authState.client) ? authState.client : null;
  if (client) {
    try {
      let merged = [];
      for (let page = 0; page < 20; page++) {
        const from = page * 1000;
        const to = from + 999;
        let q = client.from('questions').select('*').eq('subject', subject);
        if (subject === '국어' && targetGrade && /^(고1|중1|중2|중3)$/.test(targetGrade)) {
          q = q.eq('grade', targetGrade);
        }
        const { data, error } = await q
          .order('exam_year', { ascending: false, nullsFirst: false })
          .order('created_at', { ascending: false })
          .order('id', { ascending: true })
          .range(from, to);
        if (error || !Array.isArray(data) || !data.length) break;
        merged = merged.concat(data);
        if (data.length < 1000) break;
      }
      if (merged.length) {
        rows = merged.map((r, i) => _qbNormalizeRow(r, i));
      }
    } catch (e) {
      console.warn('Supabase 문항 조회 실패:', e);
    }
  }
  if (!rows.length && window.APP_CONFIG && window.APP_CONFIG.SUPABASE_URL && window.APP_CONFIG.SUPABASE_ANON_KEY) {
    try {
      let merged = [];
      const gradeParam = (subject === '국어' && targetGrade && /^(고1|중1|중2|중3)$/.test(targetGrade))
        ? `&grade=eq.${encodeURIComponent(targetGrade)}`
        : '';
      for (let page = 0; page < 20; page++) {
        const from = page * 1000;
        const url = `${window.APP_CONFIG.SUPABASE_URL}/rest/v1/questions?select=*&subject=eq.${encodeURIComponent(subject)}${gradeParam}&order=exam_year.desc.nullslast,created_at.desc,id.asc&offset=${from}&limit=1000`;
        const res = await fetch(url, { headers: { apikey: window.APP_CONFIG.SUPABASE_ANON_KEY } });
        if (!res.ok) break;
        const data = await res.json();
        if (!Array.isArray(data) || !data.length) break;
        merged = merged.concat(data);
        if (data.length < 1000) break;
      }
      if (merged.length) {
        rows = merged.map((r, i) => _qbNormalizeRow(r, i));
      }
    } catch (e) {
      console.warn('REST 문항 조회 실패:', e);
    }
  }
  if (!rows.length && !(subject === '국어' && targetGrade && targetGrade !== '고1')) {
    rows = (QB_BUILTIN_BANK[subject] || []).map((r, i) => _qbNormalizeRow(r, i));
  }
  qbState.dbCache[cacheKey] = rows;
  return rows;
}

async function _qbEnsureInitialWorkbooks() {
  if (!qbState.workbooks.length) {
    qbState.workbooks = _qbLoadWorkbooks();
  }
  let hasStoredKey = false;
  let alreadySeeded = false;
  try {
    hasStoredKey = localStorage.getItem(QB_STORAGE_KEY) !== null;
    alreadySeeded = localStorage.getItem(QB_SEEDED_KEY) === '1';
  } catch (_) {}

  if (qbState.workbooks.length || qbState.seededOnce || hasStoredKey || alreadySeeded) {
    qbState.seededOnce = true;
    try { localStorage.setItem(QB_SEEDED_KEY, '1'); } catch (_) {}
    return;
  }

  // 비동기 조회 중 중복 시딩/덮어쓰기 방지를 위해 조회 전에 시딩 완료 플래그를 기록
  qbState.seededOnce = true;
  try { localStorage.setItem(QB_SEEDED_KEY, '1'); } catch (_) {}

  // 기본 체험 학습지 2종 자동 구성 (과학 DB 실문항 + 국어 예시)
  const sciRows = await _qbFetchSubjectQuestions('과학');
  let storedAfterFetch = false;
  try { storedAfterFetch = localStorage.getItem(QB_STORAGE_KEY) !== null; } catch (_) {}
  if (qbState.workbooks.length || storedAfterFetch) return;

  const sciPick = sciRows.filter(q => q.image_url).slice(0, 6).concat(sciRows.filter(q => !q.image_url).slice(0, 4)).slice(0, 10);
  const krRows = (QB_BUILTIN_BANK['국어'] || []).map((r, i) => _qbNormalizeRow(r, i));

  qbState.workbooks = [
    {
      id: 'wb_seed_sci_1',
      title: '[통합과학1] 핵심 기출 10선',
      subtitle: '1학기 대비 · 기본~심화 실전',
      subject: '과학',
      grade: '고1',
      course: '통합과학1',
      academy: '1318 내신학원',
      student: '전체',
      design: 'form_sky',
      columns: 2,
      spacing: 18,
      outputMode: 'both',
      showLevel: true,
      showUnit: true,
      includeCover: true,
      includeConcept: true,
      createdAt: Date.now(),
      questions: sciPick.length ? sciPick : (QB_BUILTIN_BANK['과학'] || []).map((r, i) => _qbNormalizeRow(r, i))
    },
    {
      id: 'wb_seed_kr_1',
      title: '[공통국어1] 필수 문학·음운 5선',
      subtitle: '지문 포함 강의모드 체험 평가지',
      subject: '국어',
      grade: '고1',
      course: '공통국어1',
      academy: '1318 내신학원',
      student: '전체',
      design: 'form_coral',
      columns: 2,
      spacing: 20,
      outputMode: 'both',
      showLevel: true,
      showUnit: true,
      includeCover: true,
      includeConcept: true,
      createdAt: Date.now() - 86400000,
      questions: krRows
    }
  ];
  _qbSaveWorkbooks();
}

// ==========================================
// 진입 & 네비게이션 (app.js 호환)
// ==========================================
async function openQuestionBank(subject = null, skipPush = false) {
  if (typeof appState !== 'undefined') {
    appState.currentPage = 'qbank';
    if (typeof syncSubjectTabs === 'function') syncSubjectTabs(null);
    if (appState.bannerTimer) {
      clearInterval(appState.bannerTimer);
      appState.bannerTimer = null;
    }
  }
  if (!skipPush && typeof history !== 'undefined' && history.pushState) {
    history.pushState({ qbank: true, subject }, '', subject ? `#qbank/${encodeURIComponent(subject)}` : '#qbank');
  }

  qbState.workbooks = _qbLoadWorkbooks();
  if (subject && QB_SUBJECTS.some(s => s.id === subject)) {
    qbState.view = 'wizard';
    qbState.step = 1;
    qbState.editingId = null;
    qbState.title = '';
    qbState.subtitle = '';
    qbState.student = '';
    qbState.draftQuestions = [];
    qbState.activeQIdx = 0;
    qbState.subject = subject;
    qbState.selectedSubs = [];
    _qbSyncDefaultCourse();
  } else {
    qbState.view = 'list';
  }

  renderQuestionBank();
  window.scrollTo({ top: 0, behavior: 'smooth' });

  await _qbEnsureInitialWorkbooks();
  if (qbState.view === 'wizard') {
    await _qbFetchSubjectQuestions(qbState.subject);
  }
  renderQuestionBank();
}

function qbSwitchView(view) {
  qbState.view = view;
  if (view === 'wizard') {
    qbState.step = 1;
    qbState.editingId = null;
    qbState.title = '';
    qbState.subtitle = '';
    qbState.student = '';
    qbState.draftQuestions = [];
    qbState.activeQIdx = 0;
    _qbSyncDefaultCourse();
    _qbFetchSubjectQuestions(qbState.subject).then(() => renderQuestionBank());
  }
  renderQuestionBank();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function _qbSyncDefaultCourse() {
  const tree = QB_UNIT_TREE[qbState.subject] || {};
  const gradeTree = tree[qbState.grade];
  if (gradeTree && !Array.isArray(gradeTree)) {
    const courses = Object.keys(gradeTree);
    if (!courses.includes(qbState.course)) {
      qbState.course = courses[0] || '';
    }
  } else {
    qbState.course = '';
  }
}

function _qbGetKorAvailablePublishers() {
  const allLoadedRows = _qbGetLoadedRows('국어', qbState.grade);
  if (_qbIsMidKorGrade(qbState.grade)) {
    const midDefault = ['천재교육(노)', '천재교육(정)'];
    const fromDb = allLoadedRows
      .filter(q => !qbState.course || q.course === qbState.course)
      .map(q => q.publisher)
      .filter(Boolean);
    return Array.from(new Set([...midDefault, ...fromDb]));
  }
  const fromDb = allLoadedRows
    .filter(q => !qbState.course || !allLoadedRows.some(x => x.course === qbState.course) || q.course === qbState.course)
    .map(q => q.publisher)
    .filter(Boolean);
  const merged = Array.from(new Set([...QB_KOR_DEFAULT_PUBLISHERS, ...fromDb]));
  return merged.sort((a, b) => {
    const ia = QB_KOR_DEFAULT_PUBLISHERS.indexOf(a);
    const ib = QB_KOR_DEFAULT_PUBLISHERS.indexOf(b);
    if (ia >= 0 && ib >= 0) return ia - ib;
    if (ia >= 0) return -1;
    if (ib >= 0) return 1;
    return a.localeCompare(b);
  });
}

function _qbGetMidKorUnitMajors() {
  const rows = _qbGetLoadedRows('국어', qbState.grade);
  const avail = _qbGetKorAvailablePublishers();
  const targetPub = (qbState.publisher && qbState.publisher !== '전체') ? qbState.publisher : (avail[0] || '천재교육(노)');
  const unitSet = new Set();
  for (const q of rows) {
    if (qbState.course && q.course !== qbState.course) continue;
    if (targetPub && (q.publisher || '') !== targetPub) continue;
    if (q.unit) unitSet.add(q.unit);
  }
  const sortedUnits = Array.from(unitSet).sort((a, b) => a.localeCompare(b, 'ko'));
  const groups = new Map();
  for (const u of sortedUnits) {
    const m = u.match(/^(\d+)-\(/);
    const majorKey = m ? `${m[1]}단원` : '기타 단원';
    if (!groups.has(majorKey)) groups.set(majorKey, []);
    groups.get(majorKey).push(u);
  }
  return Array.from(groups.entries()).map(([major, subs]) => ({ major, subs }));
}

function _qbGetKorUnitMajorsRaw() {
  const courseMap = QB_KOR_PUBLISHER_UNITS[qbState.course];
  const avail = _qbGetKorAvailablePublishers();
  const targetPub = (qbState.publisher && qbState.publisher !== '전체') ? qbState.publisher : (avail[0] || '미래엔(신유식)');
  if (courseMap && courseMap[targetPub]) return courseMap[targetPub];
  return QB_KOR_COMMON2_FALLBACK;
}

function _qbGetUnitNodeMap() {
  const map = {};
  if (qbState.subject === '국어' && qbState.treeMode === 'unit' && !_qbIsMidKorGrade()) {
    for (const m of _qbGetKorUnitMajorsRaw()) {
      for (const n of (m.nodes || [])) {
        map[n.label] = n;
      }
    }
  }
  return map;
}

function _qbMatchQuestionToUnitNode(q, node) {
  if (!q || !node) return false;
  const hay = `${q.passage || ''} ${q.stem || ''} ${q.concept_tag || ''} ${q.explanation || ''}`;
  const kws = Array.isArray(node.keywords) ? node.keywords : [];
  if (kws.length && kws.some(kw => kw && hay.includes(kw))) return true;
  if (Array.isArray(node.subUnits) && node.subUnits.length && q.sub_unit) {
    if (node.subUnits.includes(q.sub_unit)) return true;
  }
  return false;
}

function _qbGetWorkMajors(basePool) {
  const pool = Array.isArray(basePool) ? basePool : _qbGetBasePoolForCounts('국어');
  const counts = {};
  let unspec = 0;
  for (const q of pool) {
    const wt = String(q.work_title || '').trim();
    if (wt) counts[wt] = (counts[wt] || 0) + 1;
    else unspec += 1;
  }
  const kw = String(qbState.workSearch || '').trim().toLowerCase();
  const sortedWorks = Object.keys(counts)
    .filter(w => !kw || w.toLowerCase().includes(kw))
    .sort((a, b) => (counts[b] - counts[a]) || a.localeCompare(b, 'ko'));
  const majors = [];
  if (sortedWorks.length) {
    majors.push({ major: `📖 문학·작품별 (${sortedWorks.length}작품)`, subs: sortedWorks });
  }
  if (unspec > 0 && (!kw || QB_WORK_UNSPECIFIED.toLowerCase().includes(kw))) {
    majors.push({ major: '📝 비문학·문법·기타', subs: [QB_WORK_UNSPECIFIED] });
  }
  return majors;
}

function _qbGetCurrentMajors() {
  if (qbState.subject === '국어' && qbState.treeMode === 'work') {
    return _qbGetWorkMajors();
  }
  if (qbState.subject === '국어' && qbState.treeMode === 'unit') {
    if (_qbIsMidKorGrade()) return _qbGetMidKorUnitMajors();
    return _qbGetKorUnitMajorsRaw().map(m => ({
      major: m.major,
      subs: (m.nodes || []).map(n => n.label)
    }));
  }
  const tree = QB_UNIT_TREE[qbState.subject] || {};
  const gTree = tree[qbState.grade] || tree[Object.keys(tree)[0]] || [];
  if (Array.isArray(gTree)) return gTree;
  return gTree[qbState.course] || gTree[Object.keys(gTree)[0]] || [];
}

function _qbGetAvailableCourses() {
  const tree = QB_UNIT_TREE[qbState.subject] || {};
  const gTree = tree[qbState.grade];
  if (gTree && !Array.isArray(gTree)) return Object.keys(gTree);
  return [];
}

function _qbGetBasePoolForCounts(subject = qbState.subject) {
  const all = _qbGetLoadedRows(subject, qbState.grade);
  const fallback = all.length ? all : (subject === '국어' && _qbIsMidKorGrade() ? [] : (QB_BUILTIN_BANK[subject] || []).map((r, i) => _qbNormalizeRow(r, i)));
  const hasCourseMatches = !!(qbState.course && fallback.some(q => q.course === qbState.course));
  const hasModernVerified = fallback.some(q => (!hasCourseMatches || q.course === qbState.course) && Number(q.exam_year) >= 2023);
  return fallback.filter(q => {
    if (hasCourseMatches && q.course !== qbState.course) return false;
    if (hasModernVerified && !(Number(q.exam_year) >= 2023)) return false;
    if (qbState.publisher && qbState.publisher !== '전체' && (q.publisher || '') !== qbState.publisher) return false;
    return true;
  });
}

function _qbCountSubMatches(subLabel, basePool, nodeMap) {
  if (!Array.isArray(basePool) || !basePool.length) return 0;
  if (qbState.subject === '국어' && qbState.treeMode === 'work') {
    if (subLabel === QB_WORK_UNSPECIFIED) {
      return basePool.filter(q => !String(q.work_title || '').trim()).length;
    }
    return basePool.filter(q => String(q.work_title || '').trim() === subLabel).length;
  }
  if (qbState.subject === '국어' && qbState.treeMode === 'unit') {
    if (_qbIsMidKorGrade()) {
      return basePool.filter(q => q.unit === subLabel).length;
    }
    const node = nodeMap[subLabel];
    if (!node) return 0;
    return basePool.filter(q => _qbMatchQuestionToUnitNode(q, node)).length;
  }
  let cnt = 0;
  for (const q of basePool) {
    if (q.sub_unit) {
      if (q.sub_unit === subLabel) cnt++;
    } else if (`${q.unit || ''} ${q.course || ''} ${q.stem || ''}`.includes(subLabel)) {
      cnt++;
    }
  }
  return cnt;
}

function _qbGetTwinsFor(targetQ, all) {
  if (!targetQ || !Array.isArray(all)) return [];
  const rootId = targetQ.parent_question_id || targetQ.id;
  // 1. DB에 명시된 진짜 쌍둥이 변형 문항 우선 매칭
  const explicit = all
    .filter(q => q.id !== targetQ.id && (q.parent_question_id === rootId || q.id === targetQ.parent_question_id))
    .sort((a, b) => (a.twin_index || 0) - (b.twin_index || 0));
  if (explicit.length >= 3) return explicit.slice(0, 3);

  // 2. 부족할 경우 같은 단원/유사 키워드 문항으로 자동 3문항 페어링
  const used = new Set([targetQ.id, ...explicit.map(x => x.id)]);
  const tokens = String(`${targetQ.unit || ''} ${targetQ.stem || ''}`)
    .replace(/[^\uAC00-\uD7A3a-zA-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length >= 2);
  const scored = all
    .filter(q => !used.has(q.id))
    .map(q => {
      let score = 0;
      if (targetQ.unit && q.unit && (q.unit === targetQ.unit || q.unit.includes(targetQ.unit) || targetQ.unit.includes(q.unit))) score += 10;
      if (q.level === targetQ.level) score += 2;
      const hay = `${q.unit || ''} ${q.stem || ''}`;
      for (const tk of tokens) {
        if (hay.includes(tk)) score += 1;
      }
      return { q, score };
    })
    .sort((a, b) => b.score - a.score);
  return [...explicit, ...scored.slice(0, 3 - explicit.length).map(x => x.q)];
}

function _qbSourceBadge(q) {
  if (q && (q.source_type === '쌍둥이변형' || q.twin_index > 0)) {
    return `<span class="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-violet-100 text-violet-700 border border-violet-200">변형${q.twin_index ? ` #${q.twin_index}` : ''}</span>`;
  }
  if (q && q.source_type === '핵심변형') {
    return `<span class="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-emerald-600 text-white">핵심변형</span>`;
  }
  return `<span class="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-[#1A365D] text-white">기출</span>`;
}

function _qbGetMatchingPool(subject = qbState.subject) {
  const loaded = _qbGetLoadedRows(subject, qbState.grade);
  const all = loaded.length ? loaded : (subject === '국어' && _qbIsMidKorGrade() ? [] : (QB_BUILTIN_BANK[subject] || []).map((r, i) => _qbNormalizeRow(r, i)));
  const hasCourseMatches = !!(qbState.course && all.some(q => q.course === qbState.course));
  const hasModernVerified = all.some(q => (!hasCourseMatches || q.course === qbState.course) && Number(q.exam_year) >= 2023);
  return all.filter(q => {
    if (hasCourseMatches && q.course !== qbState.course) return false;
    // 2022 개정 선별·검수 문항(2023·2025·2026)이 존재하는 과정은 구버전(exam_year=null) 문항 자동 제외
    if (hasModernVerified && !(Number(q.exam_year) >= 2023)) return false;
    if (qbState.publisher && qbState.publisher !== '전체' && (q.publisher || '') !== qbState.publisher) return false;
    if (qbState.selectedLevels.length && !qbState.selectedLevels.includes(q.level)) return false;
    if (qbState.typeFilter !== '전체' && q.type !== qbState.typeFilter) return false;
    if (qbState.sourceTypeFilter !== '전체') {
      const isTwin = (q.source_type === '쌍둥이변형' || q.twin_index > 0);
      if (qbState.sourceTypeFilter === '쌍둥이변형' && !isTwin) return false;
      if (qbState.sourceTypeFilter === '학교기출' && isTwin) return false;
    }
    if (qbState.selectedSubs.length) {
      if (qbState.subject === '국어' && qbState.treeMode === 'work') {
        const wt = String(q.work_title || '').trim();
        const wantUnspec = qbState.selectedSubs.includes(QB_WORK_UNSPECIFIED);
        if (!wt) {
          if (!wantUnspec) return false;
        } else if (!qbState.selectedSubs.includes(wt)) {
          return false;
        }
      } else if (qbState.subject === '국어' && qbState.treeMode === 'unit') {
        if (_qbIsMidKorGrade()) {
          if (!qbState.selectedSubs.includes(q.unit)) return false;
        } else {
          const nodeMap = _qbGetUnitNodeMap();
          const nodes = qbState.selectedSubs.map(lbl => nodeMap[lbl]).filter(Boolean);
          if (nodes.length && !nodes.some(n => _qbMatchQuestionToUnitNode(q, n))) return false;
        }
      } else if (q.sub_unit) {
        if (!qbState.selectedSubs.includes(q.sub_unit)) return false;
      } else {
        const unitTxt = `${q.unit || ''} ${q.course || ''} ${q.stem || ''}`;
        const majHits = [];
        for (const m of _qbGetCurrentMajors()) {
          if (m.subs.some(s => qbState.selectedSubs.includes(s))) {
            const core = m.major.replace(/^\d+\.\s*/, '').trim();
            majHits.push(core);
          }
        }
        const matched = majHits.some(core => unitTxt.includes(core));
        if (!matched && all.length > 6) return false;
      }
    }
    return true;
  });
}

// ==========================================
// 내 평가지 액션
// ==========================================
function qbDuplicateWorkbook(id) {
  const src = getQbWorkbookById(id);
  if (!src) return;
  const copy = JSON.parse(JSON.stringify(src));
  copy.id = `wb_${Date.now()}`;
  copy.title = `${src.title} (사본)`;
  copy.createdAt = Date.now();
  qbState.workbooks.unshift(copy);
  _qbSaveWorkbooks();
  renderQuestionBank();
  if (typeof showToast === 'function') showToast('평가지가 복제되었습니다.', 'success');
}

function qbDeleteWorkbook(id) {
  const wb = getQbWorkbookById(id);
  if (!wb) return;
  if (!confirm(`"${wb.title}" 평가지를 삭제할까요?`)) return;
  qbState.workbooks = qbState.workbooks.filter(w => w.id !== id);
  qbState.seededOnce = true;
  if (qbState.editingId === id) qbState.editingId = null;
  _qbSaveWorkbooks();
  renderQuestionBank();
  if (typeof showToast === 'function') showToast('평가지가 삭제되었습니다.', 'info');
}

async function qbEditWorkbook(id) {
  const wb = getQbWorkbookById(id);
  if (!wb) return;
  qbState.editingId = wb.id;
  qbState.view = 'wizard';
  qbState.step = 2;
  qbState.subject = wb.subject;
  qbState.grade = wb.grade || '고1';
  qbState.course = wb.course || '';
  qbState.title = wb.title;
  qbState.subtitle = wb.subtitle || '';
  qbState.academy = wb.academy || '1318 내신학원';
  qbState.student = wb.student || '';
  qbState.design = typeof getQbDesignTheme === 'function' ? getQbDesignTheme(wb.design).id : (wb.design || 'form_sky');
  qbState.columns = wb.columns || 2;
  qbState.spacing = wb.spacing || 18;
  qbState.outputMode = wb.outputMode || 'both';
  qbState.showLevel = wb.showLevel !== false;
  qbState.showUnit = wb.showUnit !== false;
  qbState.includeCover = wb.includeCover !== false;
  qbState.includeConcept = wb.includeConcept !== false;
  qbState.previewTab = 'question';
  qbState.draftQuestions = JSON.parse(JSON.stringify(wb.questions || []));
  qbState.activeQIdx = 0;
  await _qbFetchSubjectQuestions(qbState.subject);
  renderQuestionBank();
}

function qbPrintById(id) {
  const wb = getQbWorkbookById(id);
  if (wb) printQbWorkbook(wb);
}

// ==========================================
// 위저드 액션 (Step 1 → 2 → 3)
// ==========================================
async function qbSelectSubject(subj) {
  qbState.subject = subj;
  qbState.selectedSubs = [];
  qbState.expandedMajors = {};
  qbState.publisher = '전체';
  if (subj !== '국어') qbState.treeMode = 'content';
  _qbSyncDefaultCourse();
  renderQuestionBank();
  await _qbFetchSubjectQuestions(subj);
  renderQuestionBank();
}

async function qbSelectGrade(g) {
  qbState.grade = g;
  qbState.publisher = '전체';
  qbState.selectedSubs = [];
  qbState.expandedMajors = {};
  _qbSyncDefaultCourse();
  if (qbState.subject === '국어' && _qbIsMidKorGrade(g) && qbState.treeMode === 'unit') {
    qbState.publisher = '천재교육(노)';
  }
  renderQuestionBank();
  if (qbState.subject === '국어') {
    await _qbFetchSubjectQuestions('국어', g);
    renderQuestionBank();
  }
}

function qbSelectCourse(c) {
  qbState.course = c;
  if (qbState.treeMode !== 'unit') qbState.publisher = '전체';
  qbState.selectedSubs = [];
  qbState.expandedMajors = {};
  renderQuestionBank();
}

function qbSelectTreeMode(mode) {
  const next = mode === 'unit' ? 'unit' : (mode === 'work' ? 'work' : 'content');
  qbState.treeMode = next;
  qbState.selectedSubs = [];
  qbState.expandedMajors = {};
  qbState.workSearch = '';
  if (qbState.subject === '국어' && next === 'unit' && (!qbState.publisher || qbState.publisher === '전체')) {
    const avail = _qbGetKorAvailablePublishers();
    qbState.publisher = avail[0] || '미래엔(신유식)';
  }
  renderQuestionBank();
}

function qbSetWorkSearch(val) {
  qbState.workSearch = String(val || '');
  _qbRenderKeepFocus('qbWorkSearchInput');
}

function qbSelectPublisher(p) {
  qbState.publisher = p || '전체';
  if (qbState.subject === '국어' && qbState.treeMode === 'unit') {
    qbState.selectedSubs = [];
    qbState.expandedMajors = {};
    if (qbState.publisher === '전체') {
      const avail = _qbGetKorAvailablePublishers();
      qbState.publisher = avail[0] || '미래엔(신유식)';
    }
  }
  renderQuestionBank();
}

function qbToggleMajorExpand(major) {
  qbState.expandedMajors[major] = qbState.expandedMajors[major] === false ? true : false;
  renderQuestionBank();
}

function qbToggleMajorAll(major) {
  const m = _qbGetCurrentMajors().find(x => x.major === major);
  if (!m) return;
  const allSel = m.subs.every(s => qbState.selectedSubs.includes(s));
  if (allSel) {
    qbState.selectedSubs = qbState.selectedSubs.filter(s => !m.subs.includes(s));
  } else {
    m.subs.forEach(s => { if (!qbState.selectedSubs.includes(s)) qbState.selectedSubs.push(s); });
  }
  renderQuestionBank();
}

function qbToggleSub(sub) {
  const idx = qbState.selectedSubs.indexOf(sub);
  if (idx >= 0) qbState.selectedSubs.splice(idx, 1);
  else qbState.selectedSubs.push(sub);
  renderQuestionBank();
}

function qbToggleLevel(lv) {
  const idx = qbState.selectedLevels.indexOf(lv);
  if (idx >= 0) {
    if (qbState.selectedLevels.length > 1) qbState.selectedLevels.splice(idx, 1);
  } else {
    qbState.selectedLevels.push(lv);
  }
  renderQuestionBank();
}

function _qbIsTwinQuestion(q) {
  return !!(q && (q.source_type === '쌍둥이변형' || Number(q.twin_index) > 0));
}

function _qbPickDistinctByRoot(items, preferTwin = false) {
  const byRoot = new Map();
  for (const q of items) {
    const rootId = q.parent_question_id || q.id;
    if (!byRoot.has(rootId)) {
      byRoot.set(rootId, q);
      continue;
    }
    const cur = byRoot.get(rootId);
    const curIsTwin = _qbIsTwinQuestion(cur);
    const qIsTwin = _qbIsTwinQuestion(q);
    if (preferTwin) {
      if (!curIsTwin && qIsTwin) byRoot.set(rootId, q);
    } else {
      if (curIsTwin && !qIsTwin) byRoot.set(rootId, q);
    }
  }
  return Array.from(byRoot.values()).sort((a, b) => String(a.id || '').localeCompare(String(b.id || '')));
}

function _qbAvgLevelScore(items) {
  const order = { '하': 1, '중': 2, '중상': 3, '상': 4 };
  if (!items || !items.length) return 2;
  let sum = 0;
  for (const q of items) sum += (order[q.level] || 2);
  return sum / items.length;
}

function _qbBuildPassageBlocks(pool, targetCount, sortMode) {
  const preferTwin = qbState.sourceTypeFilter === '쌍둥이변형';
  const passageMap = new Map();
  const soloRaw = [];

  for (const q of pool) {
    const pText = String(q.passage || '').trim();
    if (pText) {
      if (!passageMap.has(pText)) passageMap.set(pText, []);
      passageMap.get(pText).push(q);
    } else {
      soloRaw.push(q);
    }
  }

  const blocks = [];
  const overflowItems = [];

  for (const [pText, rawItems] of passageMap.entries()) {
    const distinct = _qbPickDistinctByRoot(rawItems, preferTwin);
    const maxPerSet = 6;
    const setItems = distinct.slice(0, maxPerSet);
    if (distinct.length > maxPerSet) overflowItems.push(...distinct.slice(maxPerSet));
    const unitCounts = {};
    for (const q of setItems) {
      const u = q.unit || '기타';
      unitCounts[u] = (unitCounts[u] || 0) + 1;
    }
    const primaryUnit = Object.entries(unitCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || '기타';
    blocks.push({
      unit: primaryUnit,
      school: setItems[0]?.school_name || '기타',
      passageLen: pText.length,
      avgLevel: _qbAvgLevelScore(setItems),
      isPassageSet: true,
      items: setItems
    });
  }

  const distinctSolo = _qbPickDistinctByRoot(soloRaw, preferTwin);
  const usedSoloIds = new Set(distinctSolo.map(q => q.id));
  for (const q of distinctSolo) {
    blocks.push({
      unit: q.unit || '기타',
      school: q.school_name || '기타',
      passageLen: 0,
      avgLevel: _qbAvgLevelScore([q]),
      isPassageSet: false,
      items: [q]
    });
  }
  for (const q of soloRaw) {
    if (!usedSoloIds.has(q.id)) overflowItems.push(q);
  }

  let orderedBlocks = [];
  if (sortMode === 'random') {
    orderedBlocks = [...blocks].sort(() => Math.random() - 0.5);
  } else if (sortMode === 'level') {
    orderedBlocks = [...blocks].sort((a, b) => a.avgLevel - b.avgLevel);
  } else {
    // 단원 균등 분배: 단원/학교별로 라운드로빈하되 지문 세트를 찢지 않고 통째로 배치
    const unitBuckets = {};
    for (const blk of blocks) {
      (unitBuckets[blk.unit] = unitBuckets[blk.unit] || []).push(blk);
    }
    const unitKeys = Object.keys(unitBuckets);
    for (const u of unitKeys) {
      const bySch = {};
      for (const blk of unitBuckets[u]) {
        (bySch[blk.school] = bySch[blk.school] || []).push(blk);
      }
      // 학교 내부 우선순위: 2문항+ 적정길이 세트 -> 단독/소형 세트 -> 1문항 초대형 지문
      const priority = (blk) => {
        if (blk.isPassageSet && blk.items.length >= 2 && blk.passageLen <= 3800) return 0;
        if (blk.isPassageSet && blk.items.length >= 2) return 1;
        if (!blk.isPassageSet || blk.passageLen <= 1200) return 2;
        return 3;
      };
      const schKeys = Object.keys(bySch);
      for (const sc of schKeys) {
        bySch[sc].sort((a, b) => {
          const pa = priority(a);
          const pb = priority(b);
          if (pa !== pb) return pa - pb;
          if (a.isPassageSet && b.isPassageSet && b.items.length !== a.items.length) {
            return b.items.length - a.items.length;
          }
          return a.passageLen - b.passageLen;
        });
      }
      const mixed = [];
      let sr = 0;
      while (mixed.length < unitBuckets[u].length && sr < 500) {
        let addedS = false;
        for (const sc of schKeys) {
          if (bySch[sc][sr]) {
            mixed.push(bySch[sc][sr]);
            addedS = true;
          }
        }
        if (!addedS) break;
        sr++;
      }
      // 단원 내에서도 전체 우선순위(1문항 초대형 지문 후순위) 한 번 더 안정 정렬
      unitBuckets[u] = mixed.sort((a, b) => priority(a) - priority(b));
    }

    let round = 0;
    while (orderedBlocks.length < blocks.length && round < 1000) {
      let added = false;
      for (const u of unitKeys) {
        if (unitBuckets[u][round]) {
          orderedBlocks.push(unitBuckets[u][round]);
          added = true;
        }
      }
      if (!added) break;
      round++;
    }
  }

  // 목표 문항수(targetCount) 스마트 채우기: 남은 칸수보다 큰 긴 지문 세트는 건너뛰고 딱 맞는 세트/단독 문항 우선 탐색
  const picked = [];
  const pickedIds = new Set();
  const skipped = [];
  for (const blk of orderedBlocks) {
    const rem = targetCount - picked.length;
    if (rem <= 0) break;
    if (blk.isPassageSet && blk.items.length > rem && blk.passageLen > 800) {
      skipped.push(blk);
      continue;
    }
    const take = blk.items.slice(0, rem);
    for (const q of take) {
      if (!pickedIds.has(q.id)) {
        picked.push(q);
        pickedIds.add(q.id);
      }
    }
  }
  if (picked.length < targetCount) {
    for (const blk of skipped) {
      const rem = targetCount - picked.length;
      if (rem <= 0) break;
      for (const q of blk.items) {
        if (picked.length >= targetCount) break;
        if (!pickedIds.has(q.id)) {
          picked.push(q);
          pickedIds.add(q.id);
        }
      }
    }
  }
  if (picked.length < targetCount && overflowItems.length) {
    for (const q of overflowItems) {
      if (picked.length >= targetCount) break;
      if (!pickedIds.has(q.id)) {
        picked.push(q);
        pickedIds.add(q.id);
      }
    }
  }
  if (picked.length < targetCount) {
    for (const q of pool) {
      if (picked.length >= targetCount) break;
      if (!pickedIds.has(q.id)) {
        picked.push(q);
        pickedIds.add(q.id);
      }
    }
  }
  return picked;
}

function _qbGroupDraftIntoSets(questions) {
  const groups = [];
  const byPassage = new Map();
  for (const q of (questions || [])) {
    const pText = String(q.passage || '').trim();
    if (pText) {
      if (!byPassage.has(pText)) {
        const arr = [];
        byPassage.set(pText, arr);
        groups.push(arr);
      }
      byPassage.get(pText).push(q);
    } else {
      groups.push([q]);
    }
  }
  return groups;
}

async function qbGoToStep2() {
  const all = await _qbFetchSubjectQuestions(qbState.subject);
  let pool = _qbGetMatchingPool(qbState.subject);
  if (!pool.length) pool = [...all];

  if (qbState.twinBundle > 0) {
    const origins = pool.filter(q => !_qbIsTwinQuestion(q));
    const twinParentSet = new Set(all.filter(q => q.parent_question_id).map(q => q.parent_question_id));
    // 동일 지문을 공유하는 원문 문항끼리 묶어 인접 배치
    const pGroups = new Map();
    const orderedGroups = [];
    for (const q of (origins.length ? origins : pool)) {
      const pText = String(q.passage || '').trim();
      if (pText) {
        if (!pGroups.has(pText)) {
          const g = { hasTwin: false, maxYear: 0, items: [] };
          pGroups.set(pText, g);
          orderedGroups.push(g);
        }
        const g = pGroups.get(pText);
        if (twinParentSet.has(q.id)) g.hasTwin = true;
        if ((q.exam_year || 0) > g.maxYear) g.maxYear = q.exam_year || 0;
        g.items.push(q);
      } else {
        orderedGroups.push({
          hasTwin: twinParentSet.has(q.id),
          maxYear: q.exam_year || 0,
          items: [q]
        });
      }
    }
    orderedGroups.sort((a, b) => {
      if (b.hasTwin !== a.hasTwin) return (b.hasTwin ? 1 : 0) - (a.hasTwin ? 1 : 0);
      return b.maxYear - a.maxYear;
    });
    const sortedOrigins = orderedGroups.flatMap(g => g.items);

    const bundled = [];
    const seen = new Set();
    for (const orig of sortedOrigins) {
      if (bundled.length >= qbState.targetCount) break;
      if (!seen.has(orig.id)) {
        bundled.push(orig);
        seen.add(orig.id);
      }
      const twins = _qbGetTwinsFor(orig, all).slice(0, qbState.twinBundle);
      for (const tw of twins) {
        if (bundled.length >= qbState.targetCount) break;
        if (!seen.has(tw.id)) {
          bundled.push(tw);
          seen.add(tw.id);
        }
      }
    }
    qbState.draftQuestions = bundled.map((q, i) => _qbNormalizeRow(q, i));
  } else {
    const picked = _qbBuildPassageBlocks(pool, qbState.targetCount, qbState.sortMode);
    qbState.draftQuestions = picked.map((q, i) => _qbNormalizeRow(q, i));
  }
  qbState.activeQIdx = 0;
  qbState.candidateTab = 'twins';
  qbState.step = 2;
  if (!qbState.title) {
    qbState.title = `[${qbState.course || qbState.subject}] ${qbState.grade} 맞춤 평가지`;
  }
  renderQuestionBank();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function qbGoToStep3() {
  if (!qbState.draftQuestions.length) {
    alert('최소 1문항 이상 선택해 주세요.');
    return;
  }
  const brand = typeof window.getBrandLogoConfig === 'function' ? window.getBrandLogoConfig() : null;
  if (brand && brand.academyName && brand.academyName !== '1318내신닷컴' && (!qbState.academy || qbState.academy === '1318 내신학원')) {
    qbState.academy = brand.academyName;
  }
  if (!qbState.title) {
    qbState.title = `[${qbState.course || qbState.subject}] ${qbState.grade} 맞춤 평가지`;
  }
  qbState.step = 3;
  renderQuestionBank();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function qbMoveDraftQ(idx, delta) {
  const target = idx + delta;
  if (target < 0 || target >= qbState.draftQuestions.length) return;
  const arr = qbState.draftQuestions;
  [arr[idx], arr[target]] = [arr[target], arr[idx]];
  qbState.activeQIdx = target;
  renderQuestionBank();
}

function qbDeleteDraftQ(idx) {
  qbState.draftQuestions.splice(idx, 1);
  if (qbState.activeQIdx >= qbState.draftQuestions.length) {
    qbState.activeQIdx = Math.max(0, qbState.draftQuestions.length - 1);
  }
  renderQuestionBank();
}

function qbSortDraftByLevel() {
  const groups = _qbGroupDraftIntoSets(qbState.draftQuestions);
  groups.sort((a, b) => _qbAvgLevelScore(a) - _qbAvgLevelScore(b));
  qbState.draftQuestions = groups.flat();
  renderQuestionBank();
}

function qbShuffleDraft() {
  const groups = _qbGroupDraftIntoSets(qbState.draftQuestions);
  groups.sort(() => Math.random() - 0.5);
  qbState.draftQuestions = groups.flat();
  renderQuestionBank();
}

function qbReplaceWithCandidate(candId) {
  const all = _qbGetLoadedRows(qbState.subject, qbState.grade);
  const cand = all.find(q => q.id === candId);
  if (!cand || !qbState.draftQuestions[qbState.activeQIdx]) return;
  qbState.draftQuestions[qbState.activeQIdx] = _qbNormalizeRow(cand, qbState.activeQIdx);
  renderQuestionBank();
  if (typeof showToast === 'function') showToast(`${qbState.activeQIdx + 1}번 문항을 교체했습니다.`, 'success');
}

function qbAddCandidate(candId) {
  const all = _qbGetLoadedRows(qbState.subject, qbState.grade);
  const cand = all.find(q => q.id === candId);
  if (!cand) return;
  qbState.draftQuestions.push(_qbNormalizeRow(cand, qbState.draftQuestions.length));
  qbState.activeQIdx = qbState.draftQuestions.length - 1;
  renderQuestionBank();
  if (typeof showToast === 'function') showToast('문항을 추가했습니다.', 'success');
}

function qbApplyTitlePreset(mode) {
  const today = _qbFormatDate(Date.now());
  if (mode === 'unit') {
    const unitLabel = qbState.selectedSubs.length ? `${qbState.selectedSubs[0]}${qbState.selectedSubs.length > 1 ? ` 외 ${qbState.selectedSubs.length - 1}` : ''}` : (qbState.course || qbState.subject);
    qbState.title = `[${qbState.subject}] ${unitLabel}`;
  } else {
    qbState.title = `${qbState.grade} ${qbState.course || qbState.subject} 실전 평가지 (${today})`;
  }
  renderQuestionBank();
}

function _qbBuildDraftWorkbook() {
  const titleEl = document.getElementById('qbSetTitle');
  const subEl = document.getElementById('qbSetSubtitle');
  const acEl = document.getElementById('qbSetAcademy');
  const stEl = document.getElementById('qbSetStudent');
  if (titleEl) qbState.title = titleEl.value.trim() || qbState.title;
  if (subEl) qbState.subtitle = subEl.value.trim();
  if (acEl) qbState.academy = acEl.value.trim() || '1318 내신학원';
  if (stEl) qbState.student = stEl.value.trim();

  return {
    id: qbState.editingId || `wb_${Date.now()}`,
    title: qbState.title || `[${qbState.subject}] 맞춤 평가지`,
    subtitle: qbState.subtitle,
    subject: qbState.subject,
    grade: qbState.grade,
    course: qbState.course,
    academy: qbState.academy,
    student: qbState.student,
    design: qbState.design,
    columns: qbState.columns,
    spacing: qbState.spacing,
    outputMode: qbState.outputMode,
    showLevel: qbState.showLevel,
    showUnit: qbState.showUnit,
    includeCover: qbState.includeCover !== false,
    includeConcept: qbState.includeConcept !== false,
    createdAt: Date.now(),
    questions: JSON.parse(JSON.stringify(qbState.draftQuestions))
  };
}

function qbSaveWorkbook(action = 'list') {
  const wb = _qbBuildDraftWorkbook();
  // 인쇄/강의모드/저장하기를 연달아 눌러도 동일 ID 1건만 갱신되도록 즉시 고정
  qbState.editingId = wb.id;
  const idx = qbState.workbooks.findIndex(w => w.id === wb.id);
  if (idx >= 0) qbState.workbooks[idx] = wb;
  else qbState.workbooks.unshift(wb);
  _qbSaveWorkbooks();

  if (action === 'lecture') {
    if (typeof openLectureModeDirect === 'function') {
      openLectureModeDirect(JSON.parse(JSON.stringify(wb)), 0);
    }
    return;
  }
  if (action === 'print') {
    printQbWorkbook(wb);
    return;
  }
  qbState.editingId = null;
  qbState.view = 'list';
  renderQuestionBank();
  if (typeof showToast === 'function') showToast('평가지가 저장되었습니다.', 'success');
}

// ==========================================
// 출력 / PDF 팝업 엔진
// ==========================================
function printQbWorkbook(wb) {
  if (typeof window.printQbWorkbookV2 === 'function') {
    window.printQbWorkbookV2(wb);
    return;
  }
  alert('인쇄 템플릿 모듈을 불러오지 못했습니다. 새로고침 후 다시 시도해 주세요.');
}

// ==========================================
// 렌더링 (내 평가지 / 3단계 위저드)
// ==========================================
function _qbRenderTopBar() {
  const isAdm = typeof isAdminUser === 'function' && isAdminUser();
  return `
    <div class="bg-white border-b border-slate-200 relative z-20 shadow-2xs">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">
        <div class="flex items-center gap-2 sm:gap-3">
          <div class="flex items-center gap-2 pr-3 border-r border-slate-200">
            <span class="w-8 h-8 rounded-xl bg-[#1A365D] text-white flex items-center justify-center text-sm font-black">Q</span>
            <span class="font-black text-[#1A365D] text-sm sm:text-base hidden sm:inline">1318 나만의 문제 만들기</span>
          </div>
          <button onclick="qbSwitchView('list')" class="px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-extrabold transition ${qbState.view === 'list' ? 'bg-[#1A365D] text-white' : 'text-slate-600 hover:bg-slate-100'}">내 평가지</button>
          <button onclick="qbSwitchView('wizard')" class="px-4 py-1.5 rounded-full text-xs sm:text-sm font-extrabold transition flex items-center gap-1 ${qbState.view === 'wizard' ? 'bg-[#00B0E1] text-white shadow-sm' : 'bg-[#00B0E1] text-white hover:bg-[#0095C2] shadow-sm'}">
            <span>+ 새 평가지 만들기</span>
          </button>
        </div>
        <div class="flex items-center gap-2">
          ${isAdm ? `<button onclick="openAdminQBankManager(qbState.subject)" class="px-3 py-1.5 rounded-xl bg-[#1A365D] hover:bg-slate-800 text-white text-xs font-extrabold whitespace-nowrap">🛠️ 문항 관리</button>` : ''}
          <button onclick="navigateTo('home')" class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50">홈으로</button>
        </div>
      </div>
    </div>`;
}

function _qbRenderDifficultyBar(questions) {
  const counts = { '하': 0, '중': 0, '중상': 0, '상': 0 };
  (questions || []).forEach(q => {
    const k = QB_LEVELS.includes(q.level) ? q.level : '중';
    counts[k]++;
  });
  const total = Math.max(1, (questions || []).length);
  const segs = QB_LEVELS.filter(l => counts[l] > 0)
    .map(l => `<div class="${QB_LEVEL_COLORS[l].bar} h-full" style="width:${(counts[l] / total * 100).toFixed(1)}%;" title="${l} ${counts[l]}문항"></div>`).join('');
  const legend = QB_LEVELS.filter(l => counts[l] > 0)
    .map(l => `<span class="text-[10px] font-bold ${QB_LEVEL_COLORS[l].text}">${l} ${counts[l]}</span>`).join(' <span class="text-slate-300">·</span> ');
  return `
    <div class="min-w-[140px]">
      <div class="h-2 rounded-full bg-slate-100 overflow-hidden flex">${segs}</div>
      <div class="mt-1 flex flex-wrap items-center gap-x-1">${legend}</div>
    </div>`;
}

function _qbRenderListView() {
  const filtered = qbState.workbooks.filter(wb => {
    if (qbState.listFilterSubject !== '전체' && wb.subject !== qbState.listFilterSubject) return false;
    if (qbState.listFilterGrade !== '전체' && wb.grade !== qbState.listFilterGrade) return false;
    if (qbState.listSearch) {
      const q = qbState.listSearch.toLowerCase();
      if (!`${wb.title} ${wb.subtitle || ''} ${wb.subject} ${wb.course || ''} ${wb.student || ''}`.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const rowsHtml = filtered.length ? filtered.map(wb => {
    const sm = _qbSubjMeta(wb.subject);
    return `
      <div class="bg-white rounded-2xl border border-slate-200 hover:border-[#00B0E1]/70 shadow-2xs hover:shadow-md transition p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="flex items-start gap-3.5 min-w-0 flex-1">
          <div class="w-11 h-11 rounded-2xl ${sm.color} text-white flex items-center justify-center text-lg font-black shrink-0 shadow-xs">${sm.icon}</div>
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-1.5 mb-1">
              <span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold border ${sm.soft}">${_qbEscape(wb.subject)}</span>
              <span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600">${_qbEscape(wb.grade || '고1')}${wb.course ? ` · ${_qbEscape(wb.course)}` : ''}</span>
              ${wb.student && wb.student !== '전체' ? `<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700">${_qbEscape(wb.student)}</span>` : ''}
            </div>
            <div class="text-sm sm:text-base font-black text-slate-900 truncate">${_qbEscape(wb.title)}</div>
            <div class="text-[11px] text-slate-400 mt-0.5 font-medium">${(wb.questions || []).length}문항 · ${_qbFormatDate(wb.createdAt)}${wb.subtitle ? ` · ${_qbEscape(wb.subtitle)}` : ''}</div>
          </div>
        </div>

        <div class="flex flex-wrap sm:flex-nowrap items-center justify-between lg:justify-end gap-4">
          ${_qbRenderDifficultyBar(wb.questions)}
          <div class="flex flex-wrap items-center gap-1.5 shrink-0">
            <button onclick="openLectureMode('${wb.id}')" class="px-3.5 py-2 rounded-xl bg-[#1A365D] hover:bg-[#0f2544] text-white text-xs font-extrabold shadow-xs transition flex items-center gap-1">
              <span>🖥️</span><span>강의모드</span>
            </button>
            <button onclick="qbPrintById('${wb.id}')" class="px-3 py-2 rounded-xl border border-slate-200 hover:border-[#00B0E1] hover:text-[#0095C2] bg-white text-slate-700 text-xs font-bold transition">🖨️ 출력</button>
            <button onclick="qbEditWorkbook('${wb.id}')" class="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 bg-white text-slate-700 text-xs font-bold transition">✏️ 편집</button>
            <button onclick="qbDuplicateWorkbook('${wb.id}')" class="px-2.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 bg-white text-slate-500 text-xs font-bold transition" title="복제">복제</button>
            <button onclick="qbDeleteWorkbook('${wb.id}')" class="px-2.5 py-2 rounded-xl border border-slate-200 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 bg-white text-slate-400 text-xs font-bold transition" title="삭제">삭제</button>
          </div>
        </div>
      </div>`;
  }).join('') : `
    <div class="bg-white rounded-3xl border-2 border-dashed border-slate-200 p-14 text-center">
      <div class="text-4xl mb-3">📚</div>
      <div class="font-black text-slate-700">조건에 맞는 평가지가 없습니다.</div>
      <p class="text-xs text-slate-400 mt-1 mb-5">새 평가지를 만들어 바로 강의모드와 인쇄를 시작해 보세요.</p>
      <button onclick="qbSwitchView('wizard')" class="px-5 py-2.5 rounded-xl bg-[#00B0E1] hover:bg-[#0095C2] text-white text-sm font-extrabold">+ 새 평가지 만들기</button>
    </div>`;

  return `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span class="inline-block px-2.5 py-0.5 rounded-full bg-[#e8f9fd] text-[#0095C2] text-[11px] font-extrabold mb-2">학교 기출 + 변형(3문항) &amp; 핵심 개념 강의모드</span>
          <h1 class="text-2xl sm:text-3xl font-black text-[#1A365D] tracking-tight">내 평가지 보관함</h1>
          <p class="text-xs sm:text-sm text-slate-500 mt-1">기출·변형 문제를 조합해 새 평가지를 만들고, <b>강의모드</b>에서 빨간 <b>핵심 개념</b> 버튼으로 바로 인포그래픽 수업을 하세요.</p>
        </div>
        <div class="flex items-center gap-3 shrink-0">
          <span class="text-xs font-bold text-slate-500">총 <span class="text-[#1A365D] font-black">${filtered.length}</span>개 평가지</span>
          <button onclick="qbSwitchView('wizard')" class="px-5 py-3 rounded-2xl bg-[#00B0E1] hover:bg-[#0095C2] text-white text-sm font-black shadow-md shadow-[#00B0E1]/25 transition flex items-center gap-1.5">
            <span>＋</span><span>새 평가지 만들기</span>
          </button>
        </div>
      </div>

      <!-- 필터 바 -->
      <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-1.5">
          ${['전체', ...QB_SUBJECTS.map(s => s.id)].map(s => `
            <button onclick="qbState.listFilterSubject='${s}';renderQuestionBank()" class="px-3 py-1.5 rounded-full text-xs font-extrabold border transition ${
              qbState.listFilterSubject === s
                ? 'bg-[#1A365D] text-white border-[#1A365D]'
                : 'bg-white text-slate-600 border-slate-200 hover:border-[#00B0E1]'
            }">${s}</button>`).join('')}
        </div>
        <div class="flex items-center gap-2 w-full sm:w-auto">
          <select onchange="qbState.listFilterGrade=this.value;renderQuestionBank()" class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold bg-white">
            ${['전체', '중1', '중2', '중3', '고1', '고2', '고3'].map(g => `<option value="${g}" ${qbState.listFilterGrade === g ? 'selected' : ''}>${g}</option>`).join('')}
          </select>
          <input id="qbListSearchInput" type="text" value="${_qbEscape(qbState.listSearch)}" oninput="qbState.listSearch=this.value;_qbRenderKeepFocus('qbListSearchInput')" placeholder="평가지명 검색..." class="flex-1 sm:w-52 px-3 py-1.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-[#00B0E1]">
        </div>
      </div>

      <div class="space-y-3">${rowsHtml}</div>
    </div>`;
}

function _qbRenderStepIndicator() {
  const steps = [
    { n: 1, label: '과목·단원 선택' },
    { n: 2, label: '문항 구성·교체' },
    { n: 3, label: '시험지 설정·저장' }
  ];
  return `
    <div class="flex items-center justify-center gap-2 sm:gap-4 mb-6">
      ${steps.map((s, idx) => `
        <button onclick="${s.n <= qbState.step ? `qbState.step=${s.n};renderQuestionBank()` : ''}" class="qb-step-pill flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-extrabold border ${
          qbState.step === s.n
            ? 'bg-[#1A365D] text-white border-[#1A365D] shadow-sm'
            : (s.n < qbState.step ? 'bg-teal-50 text-teal-700 border-teal-200 cursor-pointer' : 'bg-white text-slate-400 border-slate-200 cursor-default')
        }">
          <span class="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-black ${qbState.step === s.n ? 'bg-[#00B0E1] text-white' : (s.n < qbState.step ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-400')}">${s.n < qbState.step ? '✓' : s.n}</span>
          <span>${s.label}</span>
        </button>
        ${idx < 2 ? '<span class="text-slate-300 font-bold">›</span>' : ''}`).join('')}
    </div>`;
}

function _qbRenderStep1() {
  const courses = _qbGetAvailableCourses();
  const majors = _qbGetCurrentMajors();
  const pool = _qbGetMatchingPool(qbState.subject);
  const allLoadedRows = _qbGetLoadedRows(qbState.subject, qbState.grade);
  const allLoaded = allLoadedRows.length;
  const usingBuiltin = allLoaded > 0 && allLoaded <= 12 && !allLoadedRows.some(q => /^[0-9a-f]{8}-/i.test(String(q.id || '')));
  const isKor = qbState.subject === '국어';
  const availablePublishers = isKor
    ? _qbGetKorAvailablePublishers()
    : Array.from(new Set(
        allLoadedRows
          .filter(q => !qbState.course || !allLoadedRows.some(x => x.course === qbState.course) || q.course === qbState.course)
          .map(q => q.publisher)
          .filter(Boolean)
      )).sort();
  const basePoolForCounts = _qbGetBasePoolForCounts(qbState.subject);
  const unitNodeMap = _qbGetUnitNodeMap();

  return `
    <div class="space-y-5">
      <!-- 6과목 선택 카드 -->
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        ${QB_SUBJECTS.map(s => {
          const active = qbState.subject === s.id;
          return `
            <button onclick="qbSelectSubject('${s.id}')" class="p-3.5 rounded-2xl border-2 text-left transition ${
              active ? 'border-[#00B0E1] bg-[#eefbfe] shadow-sm' : 'border-slate-200 bg-white hover:border-slate-300'
            }">
              <div class="text-xl mb-1">${s.icon}</div>
              <div class="text-sm font-black ${active ? 'text-[#1A365D]' : 'text-slate-800'}">${s.id}</div>
              <div class="text-[10px] text-slate-500 mt-0.5 line-clamp-1">${s.desc}</div>
            </button>`;
        }).join('')}
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <!-- 좌측: 과정 & 계층형 단원 체크 트리 -->
        <div class="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-sm font-black text-[#1A365D]">${isKor ? (qbState.treeMode === 'unit' ? '단원별 트리 선택' : (qbState.treeMode === 'work' ? '작품별 분류 선택' : '내용별 트리 선택')) : '단원 트리 선택'} <span class="text-xs font-semibold text-slate-400">(${qbState.selectedSubs.length ? `${qbState.selectedSubs.length}개 선택됨` : '미선택 시 전체'})</span></h2>
            <div class="flex flex-wrap items-center gap-1.5">
              <select onchange="qbSelectGrade(this.value)" class="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold bg-white">
                ${(isKor ? ['고1', '고2', '고3', '중1', '중2', '중3'] : ['고1', '고2', '고3', '중등']).map(g => `<option value="${g}" ${qbState.grade === g ? 'selected' : ''}>${g}</option>`).join('')}
              </select>
              ${isKor ? `
                <div class="flex items-center gap-1 p-0.5 rounded-xl bg-slate-100 border border-slate-200">
                  ${(courses.length ? courses : ['공통국어1', '공통국어2']).map(c => `
                    <button type="button" onclick="qbSelectCourse('${_qbEscape(c)}')" class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition ${qbState.course === c ? 'bg-[#1A365D] text-white shadow-xs' : 'text-slate-600 hover:text-[#1A365D]'}">${_qbEscape(c)}</button>
                  `).join('')}
                  <span class="w-px h-4 bg-slate-300 mx-0.5"></span>
                  <button type="button" onclick="qbSelectTreeMode('unit')" class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition ${qbState.treeMode === 'unit' ? 'bg-[#00B0E1] text-white shadow-xs' : 'text-slate-600 hover:text-[#0095C2]'}">단원별</button>
                  <button type="button" onclick="qbSelectTreeMode('content')" class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition ${qbState.treeMode === 'content' ? 'bg-[#00B0E1] text-white shadow-xs' : 'text-slate-600 hover:text-[#0095C2]'}">내용별</button>
                  <button type="button" onclick="qbSelectTreeMode('work')" class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition ${qbState.treeMode === 'work' ? 'bg-amber-500 text-white shadow-xs' : 'text-slate-600 hover:text-amber-700'}">작품별</button>
                </div>
                <select onchange="qbSelectPublisher(this.value)" class="px-2.5 py-1.5 rounded-xl border border-[#00B0E1]/60 bg-[#eefbfe] text-[#1A365D] text-xs font-extrabold">
                  ${qbState.treeMode !== 'unit' ? `<option value="전체" ${qbState.publisher === '전체' ? 'selected' : ''}>출판사 선택 (전체)</option>` : ''}
                  ${availablePublishers.map(p => `<option value="${_qbEscape(p)}" ${qbState.publisher === p ? 'selected' : ''}>${_qbEscape(p)}</option>`).join('')}
                </select>
              ` : `
                ${courses.length ? `
                  <select onchange="qbSelectCourse(this.value)" class="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold bg-white">
                    ${courses.map(c => `<option value="${c}" ${qbState.course === c ? 'selected' : ''}>${c}</option>`).join('')}
                  </select>` : ''}
                ${availablePublishers.length ? `
                  <select onchange="qbSelectPublisher(this.value)" class="px-2.5 py-1.5 rounded-xl border border-[#00B0E1]/60 bg-[#eefbfe] text-[#1A365D] text-xs font-extrabold">
                    <option value="전체" ${qbState.publisher === '전체' ? 'selected' : ''}>전체 출판사</option>
                    ${availablePublishers.map(p => `<option value="${_qbEscape(p)}" ${qbState.publisher === p ? 'selected' : ''}>${_qbEscape(p)}</option>`).join('')}
                  </select>` : ''}
              `}
            </div>
          </div>

          ${isKor ? `
            <div class="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl border ${qbState.treeMode === 'unit' ? 'bg-[#eefbfe] border-[#00B0E1]/40' : (qbState.treeMode === 'work' ? 'bg-amber-50/70 border-amber-200' : 'bg-slate-50 border-slate-200')}">
              <div class="text-[11px] font-extrabold text-[#1A365D]">
                ${qbState.treeMode === 'unit'
                  ? `📘 ${_qbEscape(qbState.publisher)} · ${_qbEscape(qbState.course)} 교과서 단원·소단원`
                  : (qbState.treeMode === 'work'
                    ? `📖 작품별 분류 선택 (단원·출판사와 함께 조합 가능 · 현재: ${_qbEscape(qbState.publisher === '전체' ? '전체 출판사' : qbState.publisher)})`
                    : `📂 출판사별 내용 트리 (현재: ${_qbEscape(qbState.publisher === '전체' ? '전체 출판사' : qbState.publisher)})`)}
              </div>
              ${qbState.treeMode === 'work' ? `
                <input id="qbWorkSearchInput" type="text" value="${_qbEscape(qbState.workSearch)}" oninput="qbSetWorkSearch(this.value)" placeholder="작품명 검색 (예: 소나기, 방문객)" class="px-2.5 py-1 rounded-lg border border-amber-300 bg-white text-[11px] outline-none focus:border-amber-500 w-48">
              ` : (qbState.treeMode === 'unit' ? `
                <div class="flex flex-wrap gap-1">
                  ${availablePublishers.map(p => `
                    <button type="button" onclick="qbSelectPublisher('${_qbEscape(p).replace(/'/g, "\\'")}')" class="px-2 py-0.5 rounded-full text-[10px] font-bold border transition ${qbState.publisher === p ? 'bg-[#1A365D] text-white border-[#1A365D]' : 'bg-white text-slate-600 border-slate-200 hover:border-[#00B0E1]'}">${_qbEscape(p)}</button>
                  `).join('')}
                </div>` : '')}
            </div>
          ` : ''}

          <div class="space-y-2 max-h-[390px] overflow-y-auto pr-1">
            ${majors.map(m => {
              const expanded = qbState.expandedMajors[m.major] !== false;
              const allChecked = m.subs.every(s => qbState.selectedSubs.includes(s));
              const someChecked = m.subs.some(s => qbState.selectedSubs.includes(s));
              const safeMajorAttr = _qbEscape(m.major).replace(/'/g, "\\'");
              return `
                <div class="border border-slate-200 rounded-xl overflow-hidden">
                  <div class="px-3.5 py-2.5 bg-slate-50 flex items-center justify-between gap-2">
                    <label class="flex items-center gap-2 cursor-pointer font-extrabold text-xs text-slate-800">
                      <input type="checkbox" ${allChecked ? 'checked' : ''} onchange="qbToggleMajorAll('${safeMajorAttr}')" class="w-4 h-4 accent-[#00B0E1] rounded">
                      <span>${_qbEscape(m.major)}</span>
                      ${someChecked && !allChecked ? '<span class="text-[10px] text-[#0095C2] font-bold">(일부)</span>' : ''}
                    </label>
                    <button type="button" onclick="qbToggleMajorExpand('${safeMajorAttr}')" class="text-xs font-bold text-slate-400 hover:text-slate-700 px-1">${expanded ? '▲' : '▼'}</button>
                  </div>
                  ${expanded ? `
                    <div class="p-2.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5 bg-white">
                      ${m.subs.map(sub => {
                        const ck = qbState.selectedSubs.includes(sub);
                        const matchCnt = _qbCountSubMatches(sub, basePoolForCounts, unitNodeMap);
                        const safeSubAttr = _qbEscape(sub).replace(/'/g, "\\'");
                        return `
                          <label class="flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs cursor-pointer transition ${
                            ck ? 'bg-[#e8f9fd] border-[#00B0E1] text-[#1A365D] font-bold' : 'border-slate-100 hover:bg-slate-50 text-slate-600'
                          }">
                            <span class="flex items-center gap-2 min-w-0">
                              <input type="checkbox" ${ck ? 'checked' : ''} onchange="qbToggleSub('${safeSubAttr}')" class="w-3.5 h-3.5 accent-[#00B0E1] shrink-0">
                              <span class="truncate" title="${_qbEscape(sub)}">${_qbEscape(sub)}</span>
                            </span>
                            <span class="px-1.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${matchCnt > 0 ? (ck ? 'bg-[#00B0E1] text-white' : 'bg-slate-100 text-slate-600') : 'bg-slate-50 text-slate-300'}">${matchCnt}</span>
                          </label>`;
                      }).join('')}
                    </div>` : ''}
                </div>`;
            }).join('')}
          </div>
        </div>

        <!-- 우측: 출제 옵션 -->
        <div class="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs flex flex-col justify-between gap-5">
          <div class="space-y-5">
            <div>
              <div class="flex items-center justify-between mb-2">
                <label class="text-xs font-black text-[#1A365D]">최대 문항 수</label>
                <span class="text-sm font-black text-[#00B0E1]">${qbState.targetCount}문항</span>
              </div>
              <div class="flex flex-wrap gap-1.5 mb-2.5">
                ${[5, 10, 15, 20, 25, 30].map(n => `
                  <button onclick="qbState.targetCount=${n};renderQuestionBank()" class="px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
                    qbState.targetCount === n ? 'bg-[#1A365D] text-white border-[#1A365D]' : 'bg-white text-slate-600 border-slate-200 hover:border-[#00B0E1]'
                  }">${n}</button>`).join('')}
              </div>
              <input type="range" min="5" max="50" step="1" value="${qbState.targetCount}" oninput="qbState.targetCount=parseInt(this.value,10);renderQuestionBank()" class="w-full accent-[#00B0E1]">
            </div>

            <div>
              <label class="block text-xs font-black text-[#1A365D] mb-2">난이도 선택 (다중 가능)</label>
              <div class="grid grid-cols-4 gap-1.5">
                ${QB_LEVELS.map(lv => {
                  const active = qbState.selectedLevels.includes(lv);
                  return `<button onclick="qbToggleLevel('${lv}')" class="py-2 rounded-xl text-xs font-extrabold border transition ${
                    active ? 'bg-[#00B0E1] text-white border-[#00B0E1]' : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
                  }">${lv}</button>`;
                }).join('')}
              </div>
            </div>

            <div>
              <label class="block text-xs font-black text-[#1A365D] mb-2">문항 유형</label>
              <div class="grid grid-cols-3 gap-1.5">
                ${['전체', '객관식', '서술형'].map(t => `
                  <button onclick="qbState.typeFilter='${t}';renderQuestionBank()" class="py-2 rounded-xl text-xs font-bold border transition ${
                    qbState.typeFilter === t ? 'bg-[#1A365D] text-white border-[#1A365D]' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                  }">${t}</button>`).join('')}
              </div>
            </div>

            <div>
              <label class="block text-xs font-black text-[#1A365D] mb-2">문항 출처 필터 (기출 · 변형)</label>
              <div class="grid grid-cols-3 gap-1.5">
                ${[
                  { id: '전체', label: '전체 (기출+변형)' },
                  { id: '학교기출', label: '학교 기출만' },
                  { id: '쌍둥이변형', label: '변형만' }
                ].map(o => `
                  <button onclick="qbState.sourceTypeFilter='${o.id}';renderQuestionBank()" class="py-2 px-1 rounded-xl text-[11px] font-extrabold border transition ${
                    qbState.sourceTypeFilter === o.id ? 'bg-violet-600 text-white border-violet-600' : 'bg-white text-slate-600 border-slate-200 hover:border-violet-300'
                  }">${o.label}</button>`).join('')}
              </div>
            </div>

            <div>
              <label class="block text-xs font-black text-[#1A365D] mb-2">변형 자동 묶음 출제</label>
              <div class="grid grid-cols-4 gap-1.5">
                ${[
                  { v: 0, label: '개별' },
                  { v: 1, label: '+변형1' },
                  { v: 2, label: '+변형2' },
                  { v: 3, label: '+변형3' }
                ].map(o => `
                  <button onclick="qbState.twinBundle=${o.v};renderQuestionBank()" class="py-2 rounded-xl text-[11px] font-extrabold border transition ${
                    qbState.twinBundle === o.v ? 'bg-[#0D9488] text-white border-[#0D9488]' : 'bg-white text-slate-600 border-slate-200 hover:border-teal-300'
                  }">${o.label}</button>`).join('')}
              </div>
              <p class="mt-1.5 text-[11px] text-slate-500 leading-snug bg-teal-50/70 border border-teal-100 rounded-lg px-2.5 py-1.5">
                ${qbState.twinBundle === 0
                  ? '기출·변형 문항을 묶지 않고 조건에 맞는 문항을 개별로 선택해 출제합니다.'
                  : `기출 1문항마다 같은 유형의 유사 변형 문항 <b>${qbState.twinBundle}개</b>를 자동으로 짝지어 함께 출제합니다.`}
              </p>
            </div>

            <div>
              <label class="block text-xs font-black text-[#1A365D] mb-2">배열 방식</label>
              <select onchange="qbState.sortMode=this.value" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white">
                <option value="balanced" ${qbState.sortMode === 'balanced' ? 'selected' : ''}>단원 균등 분배</option>
                <option value="level" ${qbState.sortMode === 'level' ? 'selected' : ''}>난이도순 (하 → 상)</option>
                <option value="random" ${qbState.sortMode === 'random' ? 'selected' : ''}>무작위 섞기</option>
              </select>
            </div>
          </div>

          <div class="pt-4 border-t border-slate-100 space-y-3">
            <div class="flex items-center justify-between text-xs px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200">
              <span class="font-bold text-slate-600">${usingBuiltin ? '체험 기출·변형 연결됨' : '문제은행 DB 매칭'}</span>
              <span class="font-black text-[#0D9488]">기출 ${pool.filter(q => !(q.source_type === '쌍둥이변형' || q.twin_index > 0)).length} · 변형 ${pool.filter(q => (q.source_type === '쌍둥이변형' || q.twin_index > 0)).length}</span>
            </div>
            <button onclick="qbGoToStep2()" class="w-full py-3.5 rounded-2xl bg-[#1A365D] hover:bg-[#13294b] text-white text-sm font-black shadow-md transition">
              2단계: 문항 구성·교체 →
            </button>
          </div>
        </div>
      </div>
    </div>`;
}

function _qbRenderStep2() {
  const qs = qbState.draftQuestions;
  const activeQ = qs[qbState.activeQIdx];
  const all = _qbGetLoadedRows(qbState.subject, qbState.grade);
  const usedIds = new Set(qs.map(q => q.id));
  const isAdm = typeof isAdminUser === 'function' && isAdminUser();

  let cands = [];
  if (qbState.candidateTab === 'twins' && activeQ) {
    cands = _qbGetTwinsFor(activeQ, all);
    if (qbState.candidateSearch) {
      const s = qbState.candidateSearch.toLowerCase();
      cands = cands.filter(q => `${q.stem} ${q.unit || ''} ${q.passage || ''}`.toLowerCase().includes(s));
    }
  } else {
    cands = all.filter(q => {
      if (qbState.candidateSearch) {
        const s = qbState.candidateSearch.toLowerCase();
        if (!`${q.stem} ${q.unit || ''} ${q.passage || ''}`.toLowerCase().includes(s)) return false;
      }
      if (qbState.candidateTab === 'same' && activeQ && activeQ.unit) {
        return q.unit === activeQ.unit;
      }
      if (qbState.candidateTab === 'hard') {
        return q.type === '서술형' || q.level === '상' || q.level === '중상';
      }
      return true;
    });
    if (!cands.length) cands = all;
    cands = cands.slice(0, 30);
  }

  return `
    <div class="space-y-4">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <!-- 좌측: 선택된 문항 -->
        <div class="lg:col-span-6 bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden flex flex-col max-h-[680px]">
          <div class="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div class="text-xs font-black text-[#1A365D]">선택된 문항 (${qs.length})</div>
            <div class="flex items-center gap-1.5">
              <button onclick="qbSortDraftByLevel()" class="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-bold hover:border-[#00B0E1]">난이도순</button>
              <button onclick="qbShuffleDraft()" class="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-bold hover:border-[#00B0E1]">섞기</button>
              <button onclick="qbState.showAllSolInStep2=!qbState.showAllSolInStep2;renderQuestionBank()" class="px-2.5 py-1 rounded-lg border text-[11px] font-bold ${qbState.showAllSolInStep2 ? 'bg-teal-600 text-white border-teal-600' : 'border-slate-200 bg-white'}">해설</button>
            </div>
          </div>
          <div class="flex-1 overflow-y-auto p-3 space-y-2.5">
            ${(() => {
              const pRanges = [];
              let ri = 0;
              while (ri < qs.length) {
                const pt = String(qs[ri].passage || '').trim();
                let re = ri;
                if (pt) {
                  while (re + 1 < qs.length && String(qs[re + 1].passage || '').trim() === pt) re++;
                }
                for (let k = ri; k <= re; k++) pRanges[k] = { start: ri, end: re, hasPassage: !!pt };
                ri = re + 1;
              }
              return qs.map((q, i) => {
                const sel = i === qbState.activeQIdx;
                const lc = QB_LEVEL_COLORS[q.level] || QB_LEVEL_COLORS['중'];
                const pr = pRanges[i] || { start: i, end: i, hasPassage: false };
                const isSetFirst = pr.hasPassage && i === pr.start;
                const isSetCont = pr.hasPassage && i > pr.start;
                const rangeLabel = pr.end > pr.start
                  ? `[${String(pr.start + 1).padStart(2, '0')}~${String(pr.end + 1).padStart(2, '0')}]`
                  : `[${String(pr.start + 1).padStart(2, '0')}]`;
                const passageHtml = isSetFirst
                  ? `<div class="mb-1.5 px-2 py-1 rounded-md bg-[#f0fbff] border border-[#00B0E1]/40 text-[10.5px] text-[#0F3D56] truncate"><span class="font-extrabold text-[#007CA1] mr-1">📄 공통 지문 ${rangeLabel}</span>${_qbEscape(String(q.passage).replace(/\s+/g, ' ').slice(0, 48))}${String(q.passage).length > 48 ? '…' : ''}</div>`
                  : (isSetCont
                    ? `<div class="mb-1.5 px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200 text-[10px] font-bold text-slate-500">↳ ${String(pr.start + 1).padStart(2, '0')}번 공통 지문 공유</div>`
                    : '');
                return `
                  <div onclick="qbState.activeQIdx=${i};renderQuestionBank()" class="p-3.5 rounded-xl border-2 cursor-pointer transition ${
                    sel ? 'border-[#00B0E1] bg-[#eefbfe]/60' : (isSetCont ? 'border-slate-200 border-l-4 border-l-[#00B0E1]/50 bg-white hover:border-slate-300' : 'border-slate-200 bg-white hover:border-slate-300')
                  }">
                    <div class="flex items-center justify-between gap-2 mb-1.5">
                      <div class="flex items-center gap-1.5">
                        <span class="text-xs font-black text-[#1A365D]">${String(i + 1).padStart(2, '0')}번</span>
                        ${_qbSourceBadge(q)}
                        <span class="px-1.5 py-0.5 rounded text-[10px] font-bold border ${lc.chip}">${_qbEscape(q.level)}</span>
                        <span class="text-[10px] text-slate-400 font-semibold truncate max-w-[120px]">${_qbEscape(q.unit || '')}</span>
                      </div>
                      <div class="flex items-center gap-1" onclick="event.stopPropagation()">
                        ${isAdm ? `<button onclick="openQBankQuestionEditor('${_qbEscape(q.id)}', { source: 'qbank' })" class="px-1.5 h-6 rounded border border-[#00B0E1]/40 bg-[#eefbfe] text-[#0095C2] hover:bg-[#00B0E1] hover:text-white text-[10px] font-extrabold transition" title="문항 글씨·그림 수정">✏️ 수정</button>` : ''}
                        <button onclick="qbMoveDraftQ(${i}, -1)" ${i === 0 ? 'disabled' : ''} class="w-6 h-6 rounded border border-slate-200 bg-white text-[10px] disabled:opacity-30">↑</button>
                        <button onclick="qbMoveDraftQ(${i}, 1)" ${i === qs.length - 1 ? 'disabled' : ''} class="w-6 h-6 rounded border border-slate-200 bg-white text-[10px] disabled:opacity-30">↓</button>
                        <button onclick="qbDeleteDraftQ(${i})" class="w-6 h-6 rounded border border-slate-200 bg-white text-rose-500 hover:bg-rose-50 text-[10px]" title="삭제">✕</button>
                      </div>
                    </div>
                    ${(q.publisher || q.work_title) ? `<div class="mb-1 flex flex-wrap items-center gap-1">${q.publisher ? `<span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-blue-50 text-blue-700 border border-blue-200">${_qbEscape(q.publisher)}</span>` : ''}${q.work_title ? `<span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-amber-50 text-amber-800 border border-amber-200">📖 ${_qbEscape(q.work_title)}</span>` : ''}</div>` : ''}
                    ${passageHtml}
                    <div class="text-xs text-slate-800 leading-relaxed line-clamp-3">${_qbEscape(q.stem)}</div>
                    ${q.image_url ? `<img src="${_qbEscape(q.image_url)}" class="mt-2 max-h-24 object-contain rounded border border-slate-100">` : ''}
                    ${qbState.showAllSolInStep2 ? `<div class="mt-2 p-2 rounded-lg bg-teal-50 text-[11px] text-teal-900"><b>정답 ${_qbEscape(q.answer)}</b> · ${_qbEscape(q.explanation).slice(0, 120)}</div>` : ''}
                  </div>`;
              }).join('');
            })()}
          </div>
        </div>

        <!-- 우측: 후보 탐색 & 교체/추가 -->
        <div class="lg:col-span-6 bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden flex flex-col max-h-[680px]">
          <div class="px-4 py-3 bg-slate-50 border-b border-slate-200 space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex flex-wrap items-center gap-1">
                ${[
                  { id: 'twins', label: '✨ 변형 3문항' },
                  { id: 'same', label: '같은 단원' },
                  { id: 'all', label: '과목 전체' },
                  { id: 'hard', label: '서술형·고난도' }
                ].map(t => `<button onclick="qbState.candidateTab='${t.id}';renderQuestionBank()" class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition ${
                  qbState.candidateTab === t.id ? (t.id === 'twins' ? 'bg-violet-600 text-white' : 'bg-[#1A365D] text-white') : 'text-slate-600 hover:bg-slate-200/70'
                }">${t.label}</button>`).join('')}
              </div>
              <span class="text-[11px] font-bold text-[#0095C2]">${qbState.activeQIdx + 1}번 교체 대상</span>
            </div>
            <input id="qbCandSearchInput" type="text" value="${_qbEscape(qbState.candidateSearch)}" oninput="qbState.candidateSearch=this.value;_qbRenderKeepFocus('qbCandSearchInput')" placeholder="키워드·단원 검색..." class="w-full px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs outline-none focus:border-[#00B0E1]">
          </div>
          <div class="flex-1 overflow-y-auto p-3 space-y-2.5">
            ${cands.map(c => {
              const lc = QB_LEVEL_COLORS[c.level] || QB_LEVEL_COLORS['중'];
              const inUse = usedIds.has(c.id);
              return `
                <div class="p-3.5 rounded-xl border border-slate-200 bg-white hover:border-[#00B0E1]/60 transition">
                  <div class="flex items-center justify-between gap-2 mb-1.5">
                    <div class="flex items-center gap-1.5 min-w-0">
                      ${_qbSourceBadge(c)}
                      <span class="px-1.5 py-0.5 rounded text-[10px] font-bold border ${lc.chip}">${_qbEscape(c.level)}</span>
                      <span class="text-[10px] text-slate-500 font-semibold truncate">${_qbEscape(c.unit || '')}</span>
                      ${inUse ? '<span class="text-[10px] text-teal-600 font-bold">수록됨</span>' : ''}
                    </div>
                    <div class="flex items-center gap-1 shrink-0">
                      ${isAdm ? `<button onclick="openQBankQuestionEditor('${_qbEscape(c.id)}', { source: 'qbank' })" class="px-2 py-1 rounded-lg border border-slate-200 hover:border-[#00B0E1] hover:text-[#0095C2] bg-white text-slate-600 text-[10px] font-bold transition" title="문항 글씨·그림 수정">✏️</button>` : ''}
                      <button onclick="qbReplaceWithCandidate('${c.id}')" class="px-2.5 py-1 rounded-lg bg-[#e8f9fd] hover:bg-[#00B0E1] text-[#0095C2] hover:text-white text-[11px] font-extrabold transition">교체</button>
                      <button onclick="qbAddCandidate('${c.id}')" class="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-900 hover:text-white text-slate-700 text-[11px] font-extrabold transition">+ 추가</button>
                    </div>
                  </div>
                  ${c.publisher ? `<div class="mb-1"><span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-blue-50 text-blue-700 border border-blue-200">${_qbEscape(c.publisher)}</span></div>` : ''}
                  ${c.passage ? `<div class="mb-1.5 px-2 py-1 rounded-md bg-slate-50 border border-slate-200 text-[10.5px] text-slate-600 truncate">📄 지문: ${_qbEscape(String(c.passage).replace(/\s+/g, ' ').slice(0, 55))}${String(c.passage).length > 55 ? '…' : ''}</div>` : ''}
                  <div class="text-xs text-slate-700 leading-relaxed line-clamp-3">${_qbEscape(c.stem)}</div>
                  ${c.image_url ? `<img src="${_qbEscape(c.image_url)}" class="mt-2 max-h-20 object-contain rounded border border-slate-100">` : ''}
                </div>`;
            }).join('')}
          </div>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-3">
        <button onclick="qbState.step=1;renderQuestionBank()" class="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50">← 1단계 조건 수정</button>
        <div class="text-xs font-bold text-slate-500">선택 문항 <span class="text-[#1A365D] font-black text-sm">${qs.length}</span>개</div>
        <button onclick="qbGoToStep3()" class="px-6 py-2.5 rounded-xl bg-[#1A365D] hover:bg-[#13294b] text-white text-xs sm:text-sm font-black shadow-sm">3단계: 시험지 설정·저장 →</button>
      </div>
    </div>`;
}

function _qbUpdateStep3Preview() {
  const el = document.getElementById('qbStep3PreviewPaper');
  if (el && typeof qbRenderStep3PreviewHtml === 'function') {
    el.innerHTML = qbRenderStep3PreviewHtml(qbState);
  }
}

function qbSetPreviewTab(tab) {
  qbState.previewTab = tab;
  renderQuestionBank();
}

function _qbRenderStep3() {
  const designList = (Array.isArray(window.QB_DESIGNS) && window.QB_DESIGNS.length) ? window.QB_DESIGNS : [];
  const activeTheme = typeof getQbDesignTheme === 'function' ? getQbDesignTheme(qbState.design) : { id: qbState.design, name: '1318 스카이 폼' };
  const cols = qbState.columns || 2;
  const tab = qbState.previewTab || 'question';
  const tabs = [
    { id: 'cover', label: '표지', icon: '📄', on: qbState.includeCover !== false },
    { id: 'concept', label: '개념설명', icon: '💡', on: qbState.includeConcept !== false },
    { id: 'question', label: '문제', icon: '📝', on: qbState.outputMode !== 'answers' },
    { id: 'answer', label: '정답·해설', icon: '✅', on: qbState.outputMode !== 'questions' }
  ];
  const brand = typeof window.getBrandLogoConfig === 'function'
    ? window.getBrandLogoConfig()
    : { isCustom: false, logoUrl: './로고.png', academyName: '1318내신닷컴', canManage: false, role: 'guest' };
  const previewHtml = typeof qbRenderStep3PreviewHtml === 'function'
    ? qbRenderStep3PreviewHtml(qbState)
    : '<div class="p-8 text-center text-xs text-slate-400">미리보기 로딩 중…</div>';

  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <!-- 좌측 실시간 4탭 A4 미리보기 -->
      <div class="lg:col-span-5 xl:col-span-5 bg-slate-100/90 rounded-2xl border border-slate-200 p-4">
        <div class="flex items-center justify-between gap-2 mb-3">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="w-2 h-2 rounded-full bg-[#00B0E1] shrink-0"></span>
            <span class="text-xs font-black text-[#1A365D] truncate">실시간 A4 미리보기</span>
          </div>
          <span class="text-[11px] font-bold text-slate-500 shrink-0">${_qbEscape(activeTheme.name)} · ${cols}단</span>
        </div>

        <!-- 4탭 전환 바 (표지 / 개념설명 / 문제 / 정답·해설) -->
        <div class="grid grid-cols-4 gap-1 p-1 rounded-xl bg-white border border-slate-200 mb-3">
          ${tabs.map(tb => `
            <button onclick="qbSetPreviewTab('${tb.id}')" class="px-1.5 py-1.5 rounded-lg text-[11px] font-extrabold transition flex items-center justify-center gap-1 ${
              tab === tb.id
                ? 'bg-[#1A365D] text-white shadow-sm'
                : tb.on
                  ? 'text-slate-600 hover:bg-slate-50'
                  : 'text-slate-300 hover:bg-slate-50'
            }">
              <span class="text-[11px]">${tb.icon}</span>
              <span>${tb.label}</span>
            </button>`).join('')}
        </div>

        <div id="qbStep3PreviewPaper" class="qb-preview-sheet qb-a4-shadow rounded-xl overflow-hidden bg-white mx-auto max-w-[420px]">
          ${previewHtml}
        </div>
        <div class="mt-2.5 text-center text-[10px] font-bold text-slate-400">
          실제 PDF 인쇄 시 문항 길이에 맞춰 A4 여러 페이지로 자동 분할됩니다.
        </div>
      </div>

      <!-- 우측 설정 폼 -->
      <div class="lg:col-span-7 xl:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-5">
        <div class="space-y-3">
          <div>
            <div class="flex items-center justify-between mb-1">
              <label class="text-xs font-black text-[#1A365D]">평가지 제목</label>
              <div class="flex gap-1">
                <button onclick="qbApplyTitlePreset('unit');_qbUpdateStep3Preview()" class="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold">단원명 자동</button>
                <button onclick="qbApplyTitlePreset('date');_qbUpdateStep3Preview()" class="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold">과목·날짜</button>
              </div>
            </div>
            <input id="qbSetTitle" type="text" value="${_qbEscape(qbState.title)}" oninput="qbState.title=this.value;_qbUpdateStep3Preview()" class="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-[#00B0E1] focus:outline-none text-xs font-bold">
          </div>
          <input id="qbSetSubtitle" type="text" value="${_qbEscape(qbState.subtitle)}" oninput="qbState.subtitle=this.value;_qbUpdateStep3Preview()" placeholder="부제목 (예: 2026 1학기 중간고사 대비)" class="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-[#00B0E1] focus:outline-none text-xs">
          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label class="block text-[11px] font-bold text-slate-500 mb-1">학원 / 학교명</label>
              <input id="qbSetAcademy" type="text" value="${_qbEscape(qbState.academy)}" oninput="qbState.academy=this.value;_qbUpdateStep3Preview()" class="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-[#00B0E1] focus:outline-none text-xs">
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-500 mb-1">학생명 / 반</label>
              <input id="qbSetStudent" type="text" value="${_qbEscape(qbState.student)}" oninput="qbState.student=this.value;_qbUpdateStep3Preview()" placeholder="예: 김민수 / 고1 A반" class="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-[#00B0E1] focus:outline-none text-xs">
            </div>
          </div>
          <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="bg-white border border-slate-200 rounded-lg px-2 py-1 shrink-0">
                <img src="${_qbEscape(brand.logoUrl)}" alt="${_qbEscape(brand.academyName || '로고')}" class="h-6 max-w-[96px] object-contain block">
              </div>
              <div class="min-w-0">
                <div class="text-[11px] font-extrabold text-[#1A365D] truncate">${brand.isCustom ? '등록된 학원 로고 적용 중' : '1318내신닷컴 기본 로고 적용 중'}</div>
                <div class="text-[10px] text-slate-500">시험지 표지·하단 인쇄 및 강의모드에 동일하게 반영됩니다.</div>
              </div>
            </div>
            ${brand.canManage
              ? `<button type="button" onclick="openAcademyLogoModal()" class="px-2.5 py-1.5 rounded-lg bg-[#E8F9FD] hover:bg-[#00B0E1] text-[#007CA1] hover:text-white border border-[#00B0E1]/40 text-[11px] font-extrabold transition shrink-0">🏫 학원 로고 변경</button>`
              : (brand.role === 'guest'
                ? `<button type="button" onclick="toggleAuthModal(true, 'register'); setTimeout(() => setAuthRole('academy'), 0);" class="px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#F0FBFF] text-[#0095C2] border border-[#00B0E1]/40 text-[11px] font-bold transition shrink-0">학원으로 가입해 자체 로고 등록</button>`
                : '')
            }
          </div>
        </div>

        <div>
          <div class="flex items-center justify-between mb-2">
            <label class="text-xs font-black text-[#1A365D]">시험지 디자인 (5종 · 디자인 폼 기반)</label>
            <span class="text-[10px] font-bold text-slate-400">표지 · 개념 · 문제 · 해설 일체형</span>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            ${designList.map(d => {
              const selected = activeTheme.id === d.id;
              return `
                <button onclick="qbState.design='${d.id}';renderQuestionBank()" class="qb-design-card p-2 rounded-xl border-2 text-left transition relative ${
                  selected
                    ? 'qb-design-card-active border-[#00B0E1] bg-[#f0fbff]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }">
                  ${selected ? '<span class="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#00B0E1] text-white text-[9px] font-black flex items-center justify-center shadow-xs">✓</span>' : ''}
                  <div class="text-[10.5px] font-black text-slate-900 leading-tight truncate">${d.name}</div>
                  <div class="text-[9px] font-bold text-slate-400 mt-0.5 truncate">${d.badge || ''}</div>
                  ${d.thumb}
                </button>`;
            }).join('')}
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
          <div>
            <label class="block text-[11px] font-bold text-slate-500 mb-1.5">다단 설정 (문제 페이지)</label>
            <div class="flex gap-1.5">
              ${[1, 2, 3].map(c => `<button onclick="qbState.columns=${c};qbState.previewTab='question';renderQuestionBank()" class="flex-1 py-1.5 rounded-lg text-xs font-bold border transition ${qbState.columns === c ? 'bg-[#1A365D] text-white border-[#1A365D]' : 'border-slate-200 hover:border-slate-300'}">${c}단</button>`).join('')}
            </div>
          </div>
          <div>
            <label class="block text-[11px] font-bold text-slate-500 mb-1.5">출력 구성</label>
            <div class="flex gap-1">
              ${[
                { id: 'questions', label: '문제만' },
                { id: 'answers', label: '해설만' },
                { id: 'both', label: '둘 다' }
              ].map(m => `<button onclick="qbState.outputMode='${m.id}';renderQuestionBank()" class="flex-1 py-1.5 rounded-lg text-xs font-bold border transition ${qbState.outputMode === m.id ? 'bg-[#00B0E1] text-white border-[#00B0E1]' : 'border-slate-200 hover:border-slate-300'}">${m.label}</button>`).join('')}
            </div>
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-bold text-slate-600">
            <label class="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" ${qbState.includeCover !== false ? 'checked' : ''} onchange="qbState.includeCover=this.checked;renderQuestionBank()" class="accent-[#00B0E1]"> 표지 포함</label>
            <label class="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" ${qbState.includeConcept !== false ? 'checked' : ''} onchange="qbState.includeConcept=this.checked;renderQuestionBank()" class="accent-[#00B0E1]"> 개념정리 포함</label>
            <label class="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" ${qbState.showLevel ? 'checked' : ''} onchange="qbState.showLevel=this.checked;_qbUpdateStep3Preview()" class="accent-[#00B0E1]"> 난이도 표시</label>
            <label class="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" ${qbState.showUnit ? 'checked' : ''} onchange="qbState.showUnit=this.checked;_qbUpdateStep3Preview()" class="accent-[#00B0E1]"> 단원명 표시</label>
          </div>
          <div class="flex items-center gap-2 text-[11px] font-bold text-slate-500">
            <span>문항 여백</span>
            <input type="range" min="12" max="44" value="${qbState.spacing}" oninput="qbState.spacing=parseInt(this.value,10);_qbUpdateStep3Preview()" class="w-24 accent-[#00B0E1]">
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-3 border-t border-slate-100">
          <button onclick="qbSaveWorkbook('list')" class="py-3 rounded-xl border-2 border-[#1A365D] text-[#1A365D] hover:bg-slate-50 text-xs font-black transition">💾 저장하기</button>
          <button onclick="qbSaveWorkbook('lecture')" class="py-3 rounded-xl bg-[#1A365D] hover:bg-[#122646] text-white text-xs font-black shadow-sm transition">🖥️ 저장 후 강의모드</button>
          <button onclick="qbSaveWorkbook('print')" class="py-3 rounded-xl bg-[#00B0E1] hover:bg-[#0095C2] text-white text-xs font-black shadow-sm transition">🖨️ 인쇄 / PDF</button>
        </div>
        <button onclick="qbState.step=2;renderQuestionBank()" class="w-full py-2 text-xs font-bold text-slate-400 hover:text-slate-700">← 2단계 문항 구성으로 돌아가기</button>
      </div>
    </div>`;
}

function _qbRenderKeepFocus(inputId) {
  const prev = document.getElementById(inputId);
  const pos = prev ? prev.selectionStart : null;
  renderQuestionBank();
  const next = document.getElementById(inputId);
  if (next) {
    next.focus();
    if (pos != null) {
      try { next.setSelectionRange(pos, pos); } catch (_) {}
    }
  }
}

function renderQuestionBank() {
  const root = document.getElementById('appContainer');
  if (!root) return;
  root.innerHTML = `
    <div class="qb-studio-bg">
      ${_qbRenderTopBar()}
      ${qbState.view === 'list'
        ? _qbRenderListView()
        : `<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
            ${_qbRenderStepIndicator()}
            ${qbState.step === 1 ? _qbRenderStep1() : (qbState.step === 2 ? _qbRenderStep2() : _qbRenderStep3())}
          </div>`
      }
    </div>`;
}
