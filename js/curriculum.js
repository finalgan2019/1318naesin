/**
 * 1318내신닷컴 - 2022 개정 교육과정 국어·영어 출판사별 단원 데이터
 */

const CURRICULUM_DATA = {
  '국어': {
    // 중1~중3: 출판사별 1학기 / 2학기 단원
    '중1': {
      '비상교육(박영민)': {
        '1학기': ['1단원 문학과 매체로 여는 소통의 창', '2단원 안 보이던 것도 보이는 지혜', '3단원 다채로운 우리말 어휘', '4단원 나를 돌아보는 내 마음의 거울'],
        '2학기': ['1단원 정보의 숲에서 길을 찾기', '2단원 단어는 나누어 보고, 매체는 견주어 보고', '3단원 갈등을 딛고 크는 우리들', '4단원 문제를 풀어내는 슬기로운 방법']
      },
      '비상교육(박현숙)': {
        '1학기': ['1단원 문학과 삶에서 만나는 의미', '2단원 정보를 판단하는 힘', '3단원 세상을 담는 언어, 우리를 잇는 매체', '4단원 갈등을 푸는 지혜'],
        '2학기': ['1단원 마음을 비추는 글', '2단원 다채로운 단어', '3단원 삶을 가꾸는 글의 힘', '4단원 소통하며 이해하는 삶']
      },
      '천재교육(노)': {
        '1학기': ['1단원 문학과의 만남', '2단원 바람직한 언어생활', '3단원 세상을 이해하는 힘', '4단원 갈등을 넘어'],
        '2학기': ['1단원 성찰하며 성장하며', '2단원 소통의 열쇠', '3단원 단어의 세계', '4단원 글에 담긴 세상']
      },
      '천재교육(정)': {
        '1학기': ['1단원 문학과 표현', '2단원 요약과 정보 전달', '3단원 슬기로운 언어생활', '4단원 성장하는 우리'],
        '2학기': ['1단원 갈등과 토의', '2단원 추론하며 읽고 듣기', '3단원 단어의 세계', '4단원 매체의 이해와 주장']
      },
      '미래엔': {
        '1학기': ['1단원 문학의 감동', '2단원 핵심 파악하며 읽기', '3단원 언어와 인간', '4단원 배려하는 대화'],
        '2학기': ['1단원 상상의 날개', '2단원 매체 읽기의 눈', '3단원 어휘의 양상', '4단원 설득의 힘']
      },
      '동아출판': {
        '1학기': ['1단원 문학의 이해', '2단원 요약과 정리', '3단원 언어의 본질과 기능', '4단원 공감적 듣기'],
        '2학기': ['1단원 삶의 이야기', '2단원 매체와 소통', '3단원 어휘와 표현', '4단원 타당한 주장']
      },
      '지학사': {
        '1학기': ['1단원 문학의 표현', '2단원 읽기의 전략', '3단원 국어의 기초', '4단원 대화의 예절'],
        '2학기': ['1단원 문학과 삶', '2단원 매체 활용', '3단원 어휘의 확장', '4단원 설득 글쓰기']
      },
      '창비': {
        '1학기': ['1단원 문학의 숨결', '2단원 깊이 읽기', '3단원 말과 글의 본질', '4단원 마음을 여는 대화'],
        '2학기': ['1단원 세상과 문학', '2단원 매체 비평', '3단원 우리말 어휘', '4단원 함께 쓰는 글']
      },
      '교학사': {
        '1학기': ['1단원 문학의 아름다움', '2단원 요약하며 읽기', '3단원 언어의 특성', '4단원 공감하며 듣기'],
        '2학기': ['1단원 문학의 공감', '2단원 매체 읽기', '3단원 어휘의 분류', '4단원 설득하는 글']
      }
    },
    '중2': {
      '비상교육(박영민)': {
        '1학기': ['1단원 세상을 향한 시선과 목소리', '2단원 예리하게 읽고, 배려하며 쓰고', '3단원 우리가 소통하는 방법', '4단원 의미 있는 경험, 나만의 표현'],
        '2학기': ['1단원 나의 즐거운 국어생활', '2단원 서로를 잇는 이해와 소통', '3단원 세상과 주고받는 말과 글', '4단원 매체로 보는 세상']
      },
      '비상교육(박현숙)': {
        '1학기': ['1단원 능동적으로 읽는 힘', '2단원 표현을 바라보는 다양한 시선', '3단원 설명과 논리로 나누는 생각', '4단원 소통하며 성장하는 우리'],
        '2학기': ['1단원 함께 살아가는 즐거움', '2단원 빛나는 우리 말글살이', '3단원 세상을 담아내는 창', '4단원 창의적인 발상, 표현하는 재미']
      },
      '천재교육(노)': {
        '1학기': ['1단원 문학을 펼치면', '2단원 소통으로 여는 세상', '3단원 나와 세상의 연결 고리', '4단원 표현의 빛깔'],
        '2학기': ['1단원 세상과 만나는 시간', '2단원 분석의 즐거움', '3단원 탐구하고 성찰하는 언어생활', '4단원 다채로운 글의 세계']
      },
      '천재교육(정)': {
        '1학기': ['1단원 보는 이와 말하는 이', '2단원 설명과 이해', '3단원 상황에 맞는 표현', '4단원 개성적 발상과 표현'],
        '2학기': ['1단원 세상을 담은 글', '2단원 점검하고 조정하고', '3단원 음운 체계와 문자 체계', '4단원 논증과 매체']
      },
      '미래엔': {
        '1학기': ['1단원 다시 쓰는 문학', '2단원 설명 전략', '3단원 올바른 국어생활', '4단원 원활한 소통'],
        '2학기': ['1단원 풍자의 세계', '2단원 추론적 읽기', '3단원 품사 탐구', '4단원 매체 제작']
      },
      '동아출판': {
        '1학기': ['1단원 문학의 변용', '2단원 설명하는 글', '3단원 발음과 표기법', '4단원 대화의 전략'],
        '2학기': ['1단원 시와 소설의 풍자', '2단원 논리적 읽기', '3단원 품사의 분류', '4단원 보고와 발표']
      },
      '지학사': {
        '1학기': ['1단원 문학의 해석', '2단원 설명과 이해', '3단원 표준 발음법', '4단원 듣기·말하기'],
        '2학기': ['1단원 해학과 풍자', '2단원 추론 읽기', '3단원 품사와 어휘', '4단원 매체 글쓰기']
      },
      '창비': {
        '1학기': ['1단원 문학 다시 읽기', '2단원 알기 쉽게 설명하기', '3단원 바른 말 바른 글', '4단원 소통의 기술'],
        '2학기': ['1단원 웃음 속의 진실', '2단원 따져보며 읽기', '3단원 우리말 품사', '4단원 매체와 표현']
      },
      '교학사': {
        '1학기': ['1단원 문학의 재구성', '2단원 설명 방법', '3단원 발음과 맞춤법', '4단원 대화의 원리'],
        '2학기': ['1단원 풍자와 해학', '2단원 추론적 읽기', '3단원 품사의 이해', '4단원 보고서 작성']
      }
    },
    '중3': {
      '비상교육': {
        '1학기': ['1단원 문학의 가치', '2단원 주장과 근거 평가', '3단원 음운 체계와 변동', '4단원 토론과 설득'],
        '2학기': ['1단원 고전 문학의 멋', '2단원 통합적 읽기', '3단원 문장의 짜임', '4단원 성찰하는 글쓰기']
      },
      '천재교육(노)': {
        '1학기': ['1단원 너와 나, 함께하는 삶', '2단원 세상을 여는 힘', '3단원 슬기로운 언어생활', '4단원 연결하고 공유하고'],
        '2학기': ['1단원 고전의 지혜', '2단원 문제 해결적 읽기', '3단원 문장 구조와 표현', '4단원 발표와 성찰']
      },
      '천재교육(정)': {
        '1학기': ['1단원 독서와 공동체', '2단원 설득과 토론', '3단원 문장과 글쓰기', '4단원 해석과 매체'],
        '2학기': ['1단원 문학과 삶의 성찰', '2단원 논증과 비판적 읽기', '3단원 국어의 규범과 음운', '4단원 소통과 매체 문화']
      },
      '미래엔': {
        '1학기': ['1단원 시대를 읽는 문학', '2단원 논증 평가', '3단원 음운 체계', '4단원 합리적 토론'],
        '2학기': ['1단원 고전과 오늘', '2단원 창의적 읽기', '3단원 문장의 짜임새', '4단원 성찰과 소통']
      },
      '동아출판': {
        '1학기': ['1단원 문학의 의미', '2단원 근거의 타당성', '3단원 음운과 변동', '4단원 토론의 절차'],
        '2학기': ['1단원 고전 문학 감상', '2단원 통합적 독서', '3단원 문장 성분과 짜임', '4단원 성찰적 글쓰기']
      },
      '지학사': {
        '1학기': ['1단원 문학과 사회', '2단원 설득과 평가', '3단원 국어의 음운론', '4단원 토론 전략'],
        '2학기': ['1단원 고전의 재발견', '2단원 독서와 문제 해결', '3단원 문법과 문장', '4단원 발표와 글쓰기']
      },
      '창비': {
        '1학기': ['1단원 문학으로 세상 보기', '2단원 주장 따져 읽기', '3단원 말소리의 원리', '4단원 함께 하는 토론'],
        '2학기': ['1단원 고전 문학의 즐거움', '2단원 깊이 있는 읽기', '3단원 문장의 구조', '4단원 나를 돌아보는 글']
      },
      '교학사': {
        '1학기': ['1단원 문학의 가치', '2단원 주장과 근거', '3단원 음운 체계', '4단원 토론하기'],
        '2학기': ['1단원 고전 문학', '2단원 통합적 읽기', '3단원 문장의 짜임', '4단원 성찰과 발표']
      }
    },
    // 고1: 공통국어1 / 공통국어2 (2022 개정 9개 출판사)
    '고1': {
      '비상(강호영)': {
        '공통국어1': ['1단원 소통으로 커지는 세상', '2단원 문학이 그린 네 가지 색깔', '3단원 일상을 보는 예리한 눈', '4단원 빛나는 언어생활', '5단원 생각의 힘을 키우는 설득'],
        '공통국어2': ['1단원 한국 문학의 흐름과 성찰', '2단원 논증과 매체 비평', '3단원 문법 요소와 국어사', '4단원 설득과 소통의 화법·작문']
      },
      '비상(박영민)': {
        '공통국어1': ['1단원 네 가지 빛깔로 만나는 문학', '2단원 품격을 높이는 언어생활', '3단원 소통으로 엮는 삶', '4단원 세상을 밝히는 논증의 기술'],
        '공통국어2': ['1단원 한국 문학의 흐름과 성찰', '2단원 논증과 매체 비평', '3단원 문법 요소와 국어사', '4단원 설득과 소통의 화법·작문']
      },
      '미래엔(신유식)': {
        '공통국어1': ['1단원 문학의 향기', '2단원 따뜻한 말과 글', '3단원 올바른 언어생활', '4단원 민주 시민의 대화'],
        '공통국어2': ['1단원 한국 문학의 흐름과 성찰', '2단원 논증과 매체 비평', '3단원 문법 요소와 국어사', '4단원 설득과 소통의 화법·작문']
      },
      '동아(최두호)': {
        '공통국어1': ['1단원 함께 나누는 국어', '2단원 문학의 네 가지 갈래', '3단원 논리적인 말과 글', '4단원 올바른 국어 생활'],
        '공통국어2': ['1단원 한국 문학의 흐름과 성찰', '2단원 논증과 매체 비평', '3단원 문법 요소와 국어사', '4단원 설득과 소통의 화법·작문']
      },
      '창비': {
        '공통국어1': ['1단원 문학 소통과 개성적 표현', '2단원 슬기로운 국어생활', '3단원 세상과 만나는 말과 글', '4단원 문학의 갈래', '5단원 함께 읽고 더불어 살아가기'],
        '공통국어2': ['1단원 한국 문학의 흐름과 성찰', '2단원 논증과 매체 비평', '3단원 문법 요소와 국어사', '4단원 설득과 소통의 화법·작문']
      },
      '천재(김수학)': {
        '공통국어1': ['1단원 함께 소통하는 기쁨', '2단원 삶을 비추는 언어', '3단원 문학의 네 가지 빛깔', '4단원 마음을 움직이는 말과 글'],
        '공통국어2': ['1단원 한국 문학의 흐름과 성찰', '2단원 논증과 매체 비평', '3단원 문법 요소와 국어사', '4단원 설득과 소통의 화법·작문']
      },
      '천재(김종철)': {
        '공통국어1': ['1단원 함께 나누는 언어', '2단원 품격 있는 언어생활', '3단원 문학의 여러 얼굴', '4단원 읽고 사고하고 표현하고'],
        '공통국어2': ['1단원 한국 문학의 흐름과 성찰', '2단원 논증과 매체 비평', '3단원 문법 요소와 국어사', '4단원 설득과 소통의 화법·작문']
      },
      '해냄에듀': {
        '공통국어1': ['1단원 만남과 설렘', '2단원 문학으로 만나는 다양한 삶', '3단원 더 나은 세상을 위하여', '4단원 슬기로운 언어생활'],
        '공통국어2': ['1단원 한국 문학의 흐름과 성찰', '2단원 논증과 매체 비평', '3단원 문법 요소와 국어사', '4단원 설득과 소통의 화법·작문']
      },
      '지학사': {
        '공통국어1': ['1단원 문학의 다채로움을 즐기는 생활', '2단원 다변화 시대, 나의 길 찾기', '3단원 바르고 슬기로운 우리말 사용', '4단원 논리적으로 소통하는 힘', '5단원 언어와 매체를 활용한 표현'],
        '공통국어2': ['1단원 한국 문학의 흐름과 성찰', '2단원 논증과 매체 비평', '3단원 문법 요소와 국어사', '4단원 설득과 소통의 화법·작문']
      }
    },
    // 고2: 문학 / 독서와 작문 / 화법과 언어 (서브과목 -> 출판사 -> 단원)
    '고2': {
      '문학': {
        '비상교육': ['1단원 문학의 본질과 기능', '2단원 서정·서사·극·교술 갈래', '3단원 한국 문학의 전개', '4단원 문학과 삶·세계'],
        '천재교육': ['1단원 문학의 수용과 생산', '2단원 문학의 갈래별 탐구', '3단원 한국 문학의 역사와 성격', '4단원 문학과 현대 사회'],
        '미래엔': ['1단원 문학의 가치와 즐거움', '2단원 갈래에 따른 문학 감상', '3단원 한국 문학의 흐름과 비평', '4단원 문학으로 여는 세상'],
        '신사고': ['1단원 문학의 이해', '2단원 서정·서사 문학의 감상', '3단원 극·교술 및 한국 문학사', '4단원 문학의 창조적 수용'],
        '창비': ['1단원 문학이란 무엇인가', '2단원 네 갈래 문학의 깊이', '3단원 한국 문학의 어제와 오늘', '4단원 문학과 공동체'],
        '해냄에듀': ['1단원 문학의 본질', '2단원 갈래별 작품 감상', '3단원 한국 문학의 전통과 계승', '4단원 문학의 주체적 수용'],
        '지학사': ['1단원 문학과 인간', '2단원 문학 갈래의 이해', '3단원 한국 문학의 전개', '4단원 문학과 매체'],
        '동아출판': ['1단원 문학의 기능', '2단원 갈래별 감상과 비평', '3단원 한국 문학의 변천', '4단원 문학의 생활화']
      },
      '독서와 작문': {
        '비상교육': ['1단원 독서와 작문의 본질', '2단원 사실적·추론적·비판적 독서', '3단원 정보 전달·설득·성찰 작문', '4단원 주제 통합적 독서와 작문'],
        '천재교육': ['1단원 읽고 쓰는 삶의 힘', '2단원 분야별 글 읽기와 이해', '3단원 목적에 따른 글쓰기', '4단원 융합 독서와 작문'],
        '미래엔': ['1단원 독서와 작문의 기초', '2단원 깊이 있는 독해 전략', '3단원 논리적이고 창의적인 쓰기', '4단원 매체 시대의 독서와 작문'],
        '신사고': ['1단원 독서와 작문의 원리', '2단원 인문·사회·과학·예술 독서', '3단원 작문의 과정과 윤리', '4단원 통합적 읽기와 쓰기'],
        '창비': ['1단원 읽기와 쓰기의 만남', '2단원 비판적 독해와 성찰', '3단원 설득과 공감의 글쓰기', '4단원 세상과 소통하는 독서·작문'],
        '지학사': ['1단원 독서와 작문의 이해', '2단원 영역별 독서', '3단원 유형별 작문', '4단원 독서·작문 프로젝트']
      },
      '화법과 언어': {
        '비상교육': ['1단원 화법과 언어의 본질', '2단원 음운·단어·문장·담화', '3단원 대화·토론·협상·발표', '4단원 국어의 규범과 변천'],
        '천재교육': ['1단원 말과 언어의 탐구', '2단원 국어 음운과 품사·문장', '3단원 상황과 목적에 맞는 화법', '4단원 바른 국어 생활과 국어사'],
        '미래엔': ['1단원 화법과 언어의 원리', '2단원 국어 문법의 체계', '3단원 소통과 설득의 화법', '4단원 언어문화와 국어의 역사'],
        '신사고': ['1단원 언어와 화법의 이해', '2단원 음운·형태·통사·의미', '3단원 공적 말하기와 대화', '4단원 국어 규범과 매체 언어'],
        '창비': ['1단원 말하기와 우리말', '2단원 우리말 문법의 깊이', '3단원 민주적 토론과 협상', '4단원 국어의 변화와 언어 예절'],
        '지학사': ['1단원 화법과 언어의 기초', '2단원 국어 문법 탐구', '3단원 효과적인 화법 전략', '4단원 국어 규범과 역사']
      }
    }
  },

  '영어': {
    '중1': {
      '동아출판(윤)': {
        '1학기': ['Lesson 1. Welcome to My World', 'Lesson 2. Enjoy Your Hobby', 'Lesson 3. Healthy Habits', 'Lesson 4. Nature Around Us'],
        '2학기': ['Lesson 5. Different Cultures', 'Lesson 6. Smart Future', 'Lesson 7. Inspiring Stories', 'Lesson 8. Save the Earth']
      },
      '동아출판(이)': {
        '1학기': ['Lesson 1. My New School', 'Lesson 2. Fun Daily Life', 'Lesson 3. Food & Health', 'Lesson 4. Animals & Nature'],
        '2학기': ['Lesson 5. World Festivals', 'Lesson 6. Science in Life', 'Lesson 7. Warm Hearts', 'Lesson 8. Green Planet']
      },
      '천재교육(이)': {
        '1학기': ['Lesson 1. Hello, Middle School!', 'Lesson 2. My Favorite Things', 'Lesson 3. Good Habits', 'Lesson 4. Together in Nature'],
        '2학기': ['Lesson 5. Around the Globe', 'Lesson 6. Future Technology', 'Lesson 7. Great Ideas', 'Lesson 8. Our Environment']
      },
      '천재교육(정)': {
        '1학기': ['Lesson 1. New Friends', 'Lesson 2. After School', 'Lesson 3. Stay Healthy', 'Lesson 4. Wonderful Earth'],
        '2학기': ['Lesson 5. Travel & Culture', 'Lesson 6. Digital World', 'Lesson 7. Helping Others', 'Lesson 8. Eco Life']
      },
      '미래엔': {
        '1학기': ['Lesson 1. Start Happy', 'Lesson 2. My Special Day', 'Lesson 3. Eat Well, Live Well', 'Lesson 4. Love Nature'],
        '2학기': ['Lesson 5. Global Village', 'Lesson 6. Future Life', 'Lesson 7. Kindness Matters', 'Lesson 8. Clean Earth']
      },
      '비상교육': {
        '1학기': ['Lesson 1. Express Yourself', 'Lesson 2. Happy Moments', 'Lesson 3. Body & Mind', 'Lesson 4. Green World'],
        '2학기': ['Lesson 5. Culture Trip', 'Lesson 6. Smart Tech', 'Lesson 7. Stories of Hope', 'Lesson 8. Earth First']
      },
      'YBM(박)': {
        '1학기': ['Lesson 1. New Beginnings', 'Lesson 2. Hobbies & Fun', 'Lesson 3. Healthy Living', 'Lesson 4. Nature Friends'],
        '2학기': ['Lesson 5. World Foods', 'Lesson 6. Future Science', 'Lesson 7. Dream Big', 'Lesson 8. Protect Nature']
      },
      'YBM(송)': {
        '1학기': ['Lesson 1. Meet My Class', 'Lesson 2. Weekend Plans', 'Lesson 3. Stay Fit', 'Lesson 4. Amazing Nature'],
        '2학기': ['Lesson 5. Global Friends', 'Lesson 6. Tech & Us', 'Lesson 7. Share & Care', 'Lesson 8. Go Green']
      },
      '능률(김)': {
        '1학기': ['Lesson 1. My School Life', 'Lesson 2. What I Love', 'Lesson 3. Healthy Choices', 'Lesson 4. Living with Nature'],
        '2학기': ['Lesson 5. World Cultures', 'Lesson 6. Tomorrow World', 'Lesson 7. True Courage', 'Lesson 8. Eco-Friendly']
      },
      '능률(양)': {
        '1학기': ['Lesson 1. Open Your Mind', 'Lesson 2. Daily Joy', 'Lesson 3. Health First', 'Lesson 4. Earth & Life'],
        '2학기': ['Lesson 5. Around the World', 'Lesson 6. AI & Future', 'Lesson 7. Small Steps', 'Lesson 8. Save Our Home']
      },
      '지학사': {
        '1학기': ['Lesson 1. Hello Everyone', 'Lesson 2. My Free Time', 'Lesson 3. Good Health', 'Lesson 4. Nature & Us'],
        '2학기': ['Lesson 5. Cultural Mix', 'Lesson 6. Future City', 'Lesson 7. Helpful Hands', 'Lesson 8. Green Future']
      }
    },
    '중2': {
      '동아출판(윤)': {
        '1학기': ['Lesson 1. Expressing Yourself', 'Lesson 2. Food & Culture', 'Lesson 3. Smart Living', 'Lesson 4. Understanding Differences'],
        '2학기': ['Lesson 5. Environment & Us', 'Lesson 6. World Festivals', 'Lesson 7. Creative Thinking', 'Lesson 8. Looking Ahead']
      },
      '미래엔': {
        '1학기': ['Lesson 1. My Voice', 'Lesson 2. Tasty Stories', 'Lesson 3. Digital Life', 'Lesson 4. Respect Others'],
        '2학기': ['Lesson 5. Eco Action', 'Lesson 6. Global Heritage', 'Lesson 7. Problem Solving', 'Lesson 8. Future Dreams']
      },
      '비상교육': {
        '1학기': ['Lesson 1. Connect with Others', 'Lesson 2. World Kitchen', 'Lesson 3. Tech in Daily Life', 'Lesson 4. Diverse World'],
        '2학기': ['Lesson 5. Green Earth', 'Lesson 6. Festivals & Art', 'Lesson 7. New Ideas', 'Lesson 8. Next Step']
      },
      '천재교육(이)': {
        '1학기': ['Lesson 1. Talk & Share', 'Lesson 2. Culture on a Plate', 'Lesson 3. Smart Choices', 'Lesson 4. Together We Grow'],
        '2학기': ['Lesson 5. Save Our Planet', 'Lesson 6. World Traditions', 'Lesson 7. Think Outside', 'Lesson 8. Bright Tomorrow']
      },
      'YBM(박)': {
        '1학기': ['Lesson 1. Speak Up', 'Lesson 2. Food Journey', 'Lesson 3. Living Smart', 'Lesson 4. Open Hearts'],
        '2학기': ['Lesson 5. Nature Care', 'Lesson 6. Cultural Wonders', 'Lesson 7. Creative Minds', 'Lesson 8. Future Ready']
      },
      '능률(김)': {
        '1학기': ['Lesson 1. Know Yourself', 'Lesson 2. Taste the World', 'Lesson 3. Tech & Society', 'Lesson 4. Beyond Borders'],
        '2학기': ['Lesson 5. Earth Matters', 'Lesson 6. Art & Culture', 'Lesson 7. Innovation', 'Lesson 8. Your Future']
      }
    },
    '중3': {
      '동아출판(윤)': {
        '1학기': ['Lesson 1. Communication & Empathy', 'Lesson 2. Science in Everyday Life', 'Lesson 3. Art & Imagination', 'Lesson 4. Global Citizenship'],
        '2학기': ['Lesson 5. History & Heritage', 'Lesson 6. AI & Digital Society', 'Lesson 7. Challenges & Growth', 'Lesson 8. High School Ahead']
      },
      '미래엔': {
        '1학기': ['Lesson 1. True Communication', 'Lesson 2. Wonders of Science', 'Lesson 3. Creative Arts', 'Lesson 4. World Citizens'],
        '2학기': ['Lesson 5. Lessons from History', 'Lesson 6. Digital Future', 'Lesson 7. Overcoming Limits', 'Lesson 8. New Chapter']
      },
      '비상교육': {
        '1학기': ['Lesson 1. Listen & Connect', 'Lesson 2. Everyday Science', 'Lesson 3. Power of Art', 'Lesson 4. One World'],
        '2학기': ['Lesson 5. Past & Present', 'Lesson 6. AI World', 'Lesson 7. Never Give Up', 'Lesson 8. Ready to Fly']
      },
      '천재교육(이)': {
        '1학기': ['Lesson 1. Empathy First', 'Lesson 2. Science Around Us', 'Lesson 3. Art & Life', 'Lesson 4. Global Community'],
        '2학기': ['Lesson 5. Our Heritage', 'Lesson 6. Smart Technology', 'Lesson 7. Growing Stronger', 'Lesson 8. Looking Forward']
      },
      'YBM(박)': {
        '1학기': ['Lesson 1. Meaningful Talk', 'Lesson 2. Science & Discovery', 'Lesson 3. Imagination', 'Lesson 4. Together in the World'],
        '2학기': ['Lesson 5. History Matters', 'Lesson 6. Future Tech', 'Lesson 7. Courage to Try', 'Lesson 8. Next Journey']
      },
      '능률(김)': {
        '1학기': ['Lesson 1. Bridge of Words', 'Lesson 2. Scientific Minds', 'Lesson 3. Art Inspires', 'Lesson 4. Global Responsibility'],
        '2학기': ['Lesson 5. Timeless Stories', 'Lesson 6. Living with AI', 'Lesson 7. Rise Above', 'Lesson 8. Step Into Tomorrow']
      }
    },
    // 고1: 공통영어1 / 공통영어2
    '고1': {
      '능률(김)': {
        '공통영어1': ['Lesson 1. New Beginnings', 'Lesson 2. Empathy & Cooperation', 'Lesson 3. Environment & Ecology', 'Lesson 4. Science & Innovation'],
        '공통영어2': ['Lesson 5. Culture & Diversity', 'Lesson 6. Media Literacy', 'Lesson 7. Economy & Society', 'Lesson 8. Future & Career']
      },
      '능률(양)': {
        '공통영어1': ['Lesson 1. Start Your Journey', 'Lesson 2. Better Together', 'Lesson 3. Nature & Balance', 'Lesson 4. Tech & Change'],
        '공통영어2': ['Lesson 5. Cultural Harmony', 'Lesson 6. Critical Thinking', 'Lesson 7. Smart Economy', 'Lesson 8. Design Your Future']
      },
      'YBM(박)': {
        '공통영어1': ['Lesson 1. Welcome to High School', 'Lesson 2. Power of Kindness', 'Lesson 3. Green Solutions', 'Lesson 4. Future Science'],
        '공통영어2': ['Lesson 5. Global Cultures', 'Lesson 6. Digital Citizens', 'Lesson 7. Social Value', 'Lesson 8. Dream & Career']
      },
      'YBM(한)': {
        '공통영어1': ['Lesson 1. Fresh Start', 'Lesson 2. Shared Values', 'Lesson 3. Save the Planet', 'Lesson 4. Creative Tech'],
        '공통영어2': ['Lesson 5. World Heritage', 'Lesson 6. Media & Truth', 'Lesson 7. Fair Society', 'Lesson 8. Path Ahead']
      },
      '천재교육(이)': {
        '공통영어1': ['Lesson 1. New Horizons', 'Lesson 2. Helping Hands', 'Lesson 3. Eco Living', 'Lesson 4. Innovation'],
        '공통영어2': ['Lesson 5. Diverse Voices', 'Lesson 6. Information Age', 'Lesson 7. Community', 'Lesson 8. Tomorrow']
      },
      '비상교육(홍)': {
        '공통영어1': ['Lesson 1. Step Forward', 'Lesson 2. Together We Can', 'Lesson 3. Earth & Us', 'Lesson 4. Science Wonders'],
        '공통영어2': ['Lesson 5. Culture Connect', 'Lesson 6. Smart Media', 'Lesson 7. Global Economy', 'Lesson 8. Future Goals']
      },
      '미래엔': {
        '공통영어1': ['Lesson 1. Open the Door', 'Lesson 2. Empathy Matters', 'Lesson 3. Sustainable World', 'Lesson 4. Tech Revolution'],
        '공통영어2': ['Lesson 5. Art & Culture', 'Lesson 6. Media & Society', 'Lesson 7. Economics in Life', 'Lesson 8. Career Path']
      },
      '동아출판(이)': {
        '공통영어1': ['Lesson 1. Aim High', 'Lesson 2. Cooperation', 'Lesson 3. Green Future', 'Lesson 4. Digital Innovation'],
        '공통영어2': ['Lesson 5. Global Culture', 'Lesson 6. Critical Media', 'Lesson 7. Society & Law', 'Lesson 8. Your Calling']
      },
      '지학사': {
        '공통영어1': ['Lesson 1. New Chapter', 'Lesson 2. Care & Share', 'Lesson 3. Nature Care', 'Lesson 4. Science & Life'],
        '공통영어2': ['Lesson 5. Cultural Bridge', 'Lesson 6. News & Media', 'Lesson 7. Shared Economy', 'Lesson 8. Future Plan']
      },
      '금성출판사': {
        '공통영어1': ['Lesson 1. Begin Again', 'Lesson 2. Warm Community', 'Lesson 3. Ecology', 'Lesson 4. Smart World'],
        '공통영어2': ['Lesson 5. World Arts', 'Lesson 6. Digital Literacy', 'Lesson 7. Social Issues', 'Lesson 8. Career Vision']
      }
    },
    // 고2: 영어1 / 영어2 / 독해와 작문
    '고2': {
      '영어1': {
        '능률(김)': ['Lesson 1. The Power of Attitude', 'Lesson 2. Embracing Diversity', 'Lesson 3. Protecting Nature', 'Lesson 4. History & Heritage'],
        '비상교육': ['Lesson 1. A New Perspective', 'Lesson 2. Culture & Society', 'Lesson 3. Science & Ethics', 'Lesson 4. Global Issues'],
        '미래엔': ['Lesson 1. Beyond Limits', 'Lesson 2. Living Together', 'Lesson 3. Eco Innovation', 'Lesson 4. Art & Humanities'],
        'YBM(박)': ['Lesson 1. Growth Mindset', 'Lesson 2. Cultural Tapestry', 'Lesson 3. Sustainable Earth', 'Lesson 4. Future Tech'],
        '천재교육(이)': ['Lesson 1. Think Deeply', 'Lesson 2. Human Connection', 'Lesson 3. Environment', 'Lesson 4. Ideas That Changed Us'],
        '동아출판': ['Lesson 1. Path to Success', 'Lesson 2. Global Citizens', 'Lesson 3. Nature & Science', 'Lesson 4. Culture & Art']
      },
      '영어2': {
        '능률(김)': ['Lesson 1. Literature & Life', 'Lesson 2. Economy & Choice', 'Lesson 3. Psychology & Mind', 'Lesson 4. AI & Humanity'],
        '비상교육': ['Lesson 1. Critical Reading', 'Lesson 2. Society & Justice', 'Lesson 3. Technology & Future', 'Lesson 4. Global Cooperation'],
        '미래엔': ['Lesson 1. Deep Insights', 'Lesson 2. Behavioral Economics', 'Lesson 3. Science Frontiers', 'Lesson 4. World Literature'],
        'YBM(박)': ['Lesson 1. Understanding Minds', 'Lesson 2. Global Economy', 'Lesson 3. Digital Era', 'Lesson 4. Cultural Heritage'],
        '천재교육(이)': ['Lesson 1. Humanities & Art', 'Lesson 2. Social Issues', 'Lesson 3. Future Innovation', 'Lesson 4. One World'],
        '동아출판': ['Lesson 1. Reading the World', 'Lesson 2. Ethics & Law', 'Lesson 3. Science & Society', 'Lesson 4. Tomorrow']
      },
      '독해와 작문': {
        '능률(김)': ['Lesson 1. Academic Reading Skills', 'Lesson 2. Argumentative Writing', 'Lesson 3. Humanities & Social Texts', 'Lesson 4. Science & Essay Writing'],
        '비상교육': ['Lesson 1. Logical Reading', 'Lesson 2. Paragraph & Essay Structure', 'Lesson 3. Critical Analysis', 'Lesson 4. Persuasive Writing'],
        '미래엔': ['Lesson 1. Discourse Analysis', 'Lesson 2. Summary & Paraphrasing', 'Lesson 3. Research & Report Writing', 'Lesson 4. Creative Composition'],
        'YBM(박)': ['Lesson 1. Reading Strategies', 'Lesson 2. Structured Writing', 'Lesson 3. Topic-Based Reading', 'Lesson 4. Opinion Essays'],
        '천재교육': ['Lesson 1. Deep Comprehension', 'Lesson 2. Writing with Evidence', 'Lesson 3. Global Topics', 'Lesson 4. Practical Writing']
      }
    }
  },
  '통합과학': {
    '고1': {
      '전 출판사 공통(2022 개정)': {
        '통합과학1': ['1단원 과학의 기초', '2단원 물질과 규칙성', '3단원 시스템과 상호작용']
      }
    }
  },
  '중등과학': {
    '중1': {
      '전 출판사 공통(2022 개정)': {
        '1학기': [
          '1단원 과학과 인류의 지속가능한 삶',
          '2단원 생물의 구성과 다양성',
          '3단원 열',
          '4단원 물질의 상태 변화'
        ],
        '2학기': [
          '5단원 힘의 작용',
          '6단원 기체의 성질',
          '7단원 태양계'
        ]
      }
    },
    '중2': {
      '전 출판사 공통(2022 개정)': {
        '1학기': [
          '1단원 물질의 특성',
          '2단원 지권의 변화',
          '3단원 빛과 파동',
          '4단원 물질의 구성'
        ],
        '2학기': [
          '5단원 식물과 에너지',
          '6단원 동물과 에너지',
          '7단원 전기와 자기',
          '8단원 별과 우주'
        ]
      }
    }
  }
};
