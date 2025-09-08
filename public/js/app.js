// 명리학 기반 동적 운세 분석 시스템

// 천간지지 배열
const HEAVENLY_STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const EARTHLY_BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

// 오행 매핑
const ELEMENT_MAPPING = {
  '甲': '木', '乙': '木', '丙': '火', '丁': '火', '戊': '土', '己': '土',
  '庚': '金', '辛': '金', '壬': '水', '癸': '水',
  '子': '水', '丑': '土', '寅': '木', '卯': '木', '辰': '土', '巳': '火',
  '午': '火', '未': '土', '申': '金', '酉': '金', '戌': '土', '亥': '水'
};

// 오행 상생상극 관계
const ELEMENT_RELATIONS = {
  generation: { '水': '木', '木': '火', '火': '土', '土': '金', '金': '水' },
  conflict: { '金': '木', '木': '土', '土': '水', '水': '火', '火': '金' }
};

// 사용자 명리학 정보 조회
async function getUserBaziProfile() {
  let currentUser = localStorage.getItem('currentUser');
  
  // localStorage에 사용자 정보가 없으면 서버에서 가져오기
  if (!currentUser) {
    console.log('🔄 localStorage에 사용자 정보 없음 - 서버에서 가져오기');
    try {
      const response = await fetch('/api/me', {
        method: 'GET',
        credentials: 'include'
      });
      
      if (response.ok) {
        const userData = await response.json();
        currentUser = JSON.stringify(userData.user);
        localStorage.setItem('currentUser', currentUser);
        localStorage.setItem('authToken', 'cookie-based');
        console.log('✅ 서버에서 사용자 정보 가져옴:', userData.user);
      } else {
        console.log('❌ 서버에서 사용자 정보 가져오기 실패');
        return null;
      }
    } catch (error) {
      console.error('❌ 사용자 정보 가져오기 오류:', error);
      return null;
    }
  }
  
  if (currentUser) {
    try {
      const user = JSON.parse(currentUser);
      console.log('👤 사용자 정보:', user);
      
      // 사용자의 생년월일시 정보로 명리학 프로필 생성
      if (user.birthYear && user.birthMonth && user.birthDay) {
        // 실제 사주 분석 수행
        const baziData = {
          birth_year: user.birthYear,
          birth_month: user.birthMonth,
          birth_day: user.birthDay,
          birth_hour: user.birthHour || 12
        };
        
        console.log('🔮 사주 분석 데이터:', baziData);
        
        // 사주 분석 API 호출
        return await performBaziAnalysisForToday(baziData);
      } else {
        console.log('⚠️ 사용자 생년월일 정보 부족:', {
          birthYear: user.birthYear,
          birthMonth: user.birthMonth,
          birthDay: user.birthDay
        });
      }
    } catch (error) {
      console.error('❌ 사용자 정보 파싱 오류:', error);
    }
  }
  return null;
}

// Today 섹션용 사주 분석 함수
async function performBaziAnalysisForToday(baziData) {
  try {
    console.log('🔮 Today 섹션용 사주 분석 시작:', baziData);
    
    const authToken = localStorage.getItem('authToken');
    const headers = {
      'Content-Type': 'application/json'
    };
    
    // Bearer 토큰이 있으면 추가 (쿠키 기반이 아닌 경우)
    if (authToken && authToken !== 'cookie-based') {
      headers['Authorization'] = `Bearer ${authToken}`;
    }
    
    const response = await fetch('/api/bazi', {
      method: 'POST',
      headers: headers,
      credentials: 'include', // 쿠키 포함
      body: JSON.stringify(baziData)
    });
    
    if (response.ok) {
      const result = await response.json();
      console.log('✅ Today 섹션용 사주 분석 완료:', result);
      return result.result; // 실제 사주 분석 결과 반환
    } else {
      console.error('❌ 사주 분석 API 오류:', response.status);
      return null;
    }
  } catch (error) {
    console.error('❌ 사주 분석 요청 오류:', error);
    return null;
  }
}

// 날짜별 천간지지 계산
function calculateDailyStemsBranches(targetDate) {
  const year = targetDate.getFullYear();
  const month = targetDate.getMonth() + 1;
  const day = targetDate.getDate();
  
  // 간단한 천간지지 계산 (실제로는 복잡한 공식 필요)
  const yearStem = HEAVENLY_STEMS[(year - 4) % 10];
  const yearBranch = EARTHLY_BRANCHES[(year - 4) % 12];
  const monthStem = HEAVENLY_STEMS[(month - 1) % 10];
  const monthBranch = EARTHLY_BRANCHES[(month - 1) % 12];
  const dayStem = HEAVENLY_STEMS[(day - 1) % 10];
  const dayBranch = EARTHLY_BRANCHES[(day - 1) % 12];
  
  return {
    year: { stem: yearStem, branch: yearBranch },
    month: { stem: monthStem, branch: monthBranch },
    day: { stem: dayStem, branch: dayBranch }
  };
}

// 오행 강도 계산
function calculateElementStrength(userBazi, dailyBazi) {
  console.log('🔍 calculateElementStrength 호출됨, userBazi:', userBazi);
  console.log('🔍 userBazi 구조:', JSON.stringify(userBazi, null, 2));
  
  const elements = { '木': 0, '火': 0, '土': 0, '金': 0, '水': 0 };
  
  // 사용자 사주 오행
  if (userBazi) {
    console.log('🔍 userBazi.year:', userBazi.year);
    console.log('🔍 userBazi.month:', userBazi.month);
    console.log('🔍 userBazi.day:', userBazi.day);
    console.log('🔍 userBazi.hour:', userBazi.hour);
    
    // pillars 구조 확인
    if (userBazi.pillars) {
      console.log('🔍 userBazi.pillars:', userBazi.pillars);
      console.log('🔍 userBazi.pillars.year:', userBazi.pillars.year);
      console.log('🔍 userBazi.pillars.month:', userBazi.pillars.month);
      console.log('🔍 userBazi.pillars.day:', userBazi.pillars.day);
      console.log('🔍 userBazi.pillars.hour:', userBazi.pillars.hour);
    }
    
    // pillars 구조 사용
    const pillars = userBazi.pillars || userBazi;
    const userElements = [
      ELEMENT_MAPPING[pillars.year.stem], ELEMENT_MAPPING[pillars.year.branch],
      ELEMENT_MAPPING[pillars.month.stem], ELEMENT_MAPPING[pillars.month.branch],
      ELEMENT_MAPPING[pillars.day.stem], ELEMENT_MAPPING[pillars.day.branch],
      ELEMENT_MAPPING[pillars.hour.stem], ELEMENT_MAPPING[pillars.hour.branch]
    ];
    
    userElements.forEach(element => {
      if (elements[element] !== undefined) {
        elements[element] += 1;
      }
    });
  }
  
  // 당일 오행 추가
  const dailyElements = [
    ELEMENT_MAPPING[dailyBazi.year.stem], ELEMENT_MAPPING[dailyBazi.year.branch],
    ELEMENT_MAPPING[dailyBazi.month.stem], ELEMENT_MAPPING[dailyBazi.month.branch],
    ELEMENT_MAPPING[dailyBazi.day.stem], ELEMENT_MAPPING[dailyBazi.day.branch]
  ];
  
  dailyElements.forEach(element => {
    if (elements[element] !== undefined) {
      elements[element] += 0.5; // 당일 오행은 가중치 낮게
    }
  });
  
  return elements;
}

// 용신/희신/기신/구신 분석
function analyzeTenGods(userBazi, dailyBazi) {
  if (!userBazi) return null;
  
  // pillars 구조 사용
  const pillars = userBazi.pillars || userBazi;
  const dayStem = pillars.day.stem;
  const dayElement = ELEMENT_MAPPING[dayStem];
  
  const tenGods = {
    yongshin: [], // 용신 (도움되는 오행)
    heeshin: [],  // 희신 (좋은 오행)
    gishin: [],   // 기신 (나쁜 오행)
    gushin: []    // 구신 (가장 나쁜 오행)
  };
  
  // 오행 관계에 따른 십신 분류
  Object.keys(ELEMENT_MAPPING).forEach(stem => {
    const element = ELEMENT_MAPPING[stem];
    const relation = getElementRelation(dayElement, element);
    
    if (relation === 'generation') {
      tenGods.yongshin.push(element);
    } else if (relation === 'conflict') {
      tenGods.gishin.push(element);
    } else if (element === dayElement) {
      tenGods.heeshin.push(element);
    } else {
      tenGods.gushin.push(element);
    }
  });
  
  return tenGods;
}

// 오행 관계 확인
function getElementRelation(dayElement, targetElement) {
  if (ELEMENT_RELATIONS.generation[dayElement] === targetElement) {
    return 'generation';
  } else if (ELEMENT_RELATIONS.conflict[dayElement] === targetElement) {
    return 'conflict';
  }
  return 'neutral';
}

// 날짜별 운세 분석
function analyzeDailyFortune(dayIndex, userBazi) {
  // 사용자 명리학 정보가 없으면 기본 분석 반환
  if (!userBazi) {
    const dayNames = ['오늘', '내일', '모레', '3일 후', '4일 후', '5일 후', '6일 후'];
    const dayName = dayNames[dayIndex];
    
    return {
      text: `🔐 ${dayName}의 개인 맞춤 운세를 보려면 로그인해주세요.\n\n✨ 로그인하시면 실제 생년월일시를 바탕으로 한 정확한 명리학 분석을 받을 수 있습니다.`,
      score: 0,
      luckyColor: "로그인 필요",
      luckyNumber: "로그인 필요",
      elementStrength: { '木': 0, '火': 0, '土': 0, '金': 0, '水': 0 }
    };
  }
  
  const today = new Date();
  const targetDate = new Date(today);
  targetDate.setDate(today.getDate() + dayIndex);
  
  const dailyBazi = calculateDailyStemsBranches(targetDate);
  const elementStrength = calculateElementStrength(userBazi, dailyBazi);
  const tenGods = analyzeTenGods(userBazi, dailyBazi);
  
  // 운세 점수 계산
  let score = 50; // 기본 점수
  
  if (tenGods) {
    // 용신 오행이 강하면 점수 상승
    tenGods.yongshin.forEach(element => {
      score += elementStrength[element] * 2;
    });
    
    // 희신 오행이 강하면 점수 상승
    tenGods.heeshin.forEach(element => {
      score += elementStrength[element] * 1;
    });
    
    // 기신 오행이 강하면 점수 하락
    tenGods.gishin.forEach(element => {
      score -= elementStrength[element] * 2;
    });
    
    // 구신 오행이 강하면 점수 하락
    tenGods.gushin.forEach(element => {
      score -= elementStrength[element] * 3;
    });
  }
  
  // 점수를 0-100 범위로 제한
  score = Math.max(0, Math.min(100, score));
  
  // 운세 텍스트 생성
  const fortuneText = generateFortuneText(score, elementStrength, tenGods, dayIndex);
  
  // 행운 색상과 숫자 계산
  const luckyColor = calculateLuckyColor(elementStrength);
  const luckyNumber = calculateLuckyNumber(elementStrength);
  
  return {
    score: Math.round(score),
    text: fortuneText,
    luckyColor: luckyColor,
    luckyNumber: luckyNumber,
    elementStrength: elementStrength,
    tenGods: tenGods
  };
}

// 운세 텍스트 생성
function generateFortuneText(score, elementStrength, tenGods, dayIndex) {
  // 문학적인 날짜 표현
  const dayNames = ['오늘', '내일', '모레', '3일 후', '4일 후', '5일 후', '6일 후'];
  const dayName = dayNames[dayIndex];
  
  // 날짜별 문학적 수식어
  const dayModifiers = [
    '이 순간', '새로운 아침', '다가오는 날', '기다리는 시간', '희망의 날', '꿈꾸는 시간', '미래의 순간'
  ];
  const dayModifier = dayModifiers[dayIndex];
  
  // 가장 강한 오행 찾기
  const strongestElement = Object.keys(elementStrength).reduce((a, b) => 
    elementStrength[a] > elementStrength[b] ? a : b
  );
  
  const elementNames = {
    '木': '나무',
    '火': '불', 
    '土': '흙',
    '金': '금',
    '水': '물'
  };
  
  const elementEmojis = {
    '木': '🌳',
    '火': '🔥',
    '土': '🏔️', 
    '金': '💎',
    '水': '🌊'
  };
  
  const elementName = elementNames[strongestElement] || '알 수 없음';
  const elementEmoji = elementEmojis[strongestElement] || '❓';
  
  // 개성있는 운세 메시지 생성
  let mainMessage = '';
  let adviceMessage = '';
  let personalityMessage = '';
  
  if (score >= 85) {
    mainMessage = `🌟 ${dayName} ${dayModifier}, ${elementEmoji} ${elementName} 기운이 아름답게 피어나는 황금의 시간입니다.`;
    adviceMessage = '모든 일이 순조롭게 흘러갈 것이니 마음껏 꿈을 펼쳐보세요.';
    personalityMessage = '당신의 내면에서 빛나는 에너지가 세상을 밝게 비출 것입니다.';
  } else if (score >= 70) {
    mainMessage = `✨ ${dayName} ${dayModifier}, ${elementEmoji} ${elementName} 기운이 부드럽게 흐르는 좋은 시간입니다.`;
    adviceMessage = '자연스럽게 행동하면 좋은 기운이 따라올 것입니다.';
    personalityMessage = '마음의 평화를 찾으며 조화롭게 나아가세요.';
  } else if (score >= 55) {
    mainMessage = `⚖️ ${dayName} ${dayModifier}, ${elementEmoji} ${elementName} 기운이 고요히 머무는 평온한 시간입니다.`;
    adviceMessage = '천천히, 차분하게 걸어가시면 됩니다.';
    personalityMessage = '작은 기쁨들이 모여 큰 행복을 만들어갈 것입니다.';
  } else if (score >= 40) {
    mainMessage = `🌙 ${dayName} ${dayModifier}, ${elementEmoji} ${elementName} 기운이 조심스럽게 움직이는 신중한 시간입니다.`;
    adviceMessage = '마음을 차분히 하고 깊이 생각해보세요.';
    personalityMessage = '조급하지 말고 자연의 흐름을 따라가시면 됩니다.';
  } else if (score >= 25) {
    mainMessage = `🌊 ${dayName} ${dayModifier}, ${elementEmoji} ${elementName} 기운이 조용히 쉬어가는 휴식의 시간입니다.`;
    adviceMessage = '무리하지 말고 마음의 여유를 찾아보세요.';
    personalityMessage = '때로는 멈춰서 내면의 목소리에 귀 기울이는 것도 좋습니다.';
  } else {
    mainMessage = `🌿 ${dayName} ${dayModifier}, ${elementEmoji} ${elementName} 기운이 은은하게 잠들어 있는 고요한 시간입니다.`;
    adviceMessage = '조용히 지내며 마음의 평정을 찾아보세요.';
    personalityMessage = '새로운 시작을 위한 준비의 시간으로 여기시면 됩니다.';
  }
  
  // 용신/희신 정보 추가 (부드러운 표현)
  let tenGodsMessage = '';
  if (tenGods) {
    if (tenGods.yongshin && tenGods.yongshin.length > 0) {
      const yongshinElements = tenGods.yongshin.map(e => elementNames[e]).join(', ');
      tenGodsMessage += `💎 용신 ${yongshinElements} 기운이 따뜻하게 감싸주고 있습니다. `;
    }
    if (tenGods.heeshin && tenGods.heeshin.length > 0) {
      const heeshinElements = tenGods.heeshin.map(e => elementNames[e]).join(', ');
      tenGodsMessage += `✨ 희신 ${heeshinElements} 기운이 부드럽게 어우러지고 있습니다.`;
    }
  }
  
  // 오행별 문학적이고 부드러운 조언
  const elementAdvice = {
    '木': `🌱 ${elementName} 기운의 당신, 오늘은 창의적인 영감이 마음속에 피어나는 날입니다. 새로운 아이디어들이 꽃잎처럼 펼쳐질 것입니다.`,
    '火': `🔥 ${elementName} 기운의 당신, 마음속 열정이 부드럽게 타오르는 날입니다. 자연스러운 에너지로 세상을 밝게 비춰보세요.`,
    '土': `🏔️ ${elementName} 기운의 당신, 오늘은 마음의 안정이 깊이 뿌리내리는 날입니다. 기다림의 아름다움을 느껴보세요.`,
    '金': `💎 ${elementName} 기운의 당신, 정리와 계획이 마음의 평화를 가져다주는 날입니다. 체계적인 마음가짐이 빛을 발할 것입니다.`,
    '水': `🌊 ${elementName} 기운의 당신, 직감의 물결이 마음을 씻어주는 날입니다. 깊은 사색 속에서 진실을 발견해보세요.`
  };
  
  const elementAdviceText = elementAdvice[strongestElement] || "오늘은 특별한 기운이 감돌고 있습니다.";
  
  // 문학적인 마무리 메시지
  const closingMessages = [
    "마음의 평화를 찾아가는 여정이 되길 바랍니다.",
    "작은 행복들이 모여 큰 기쁨이 되기를 기원합니다.",
    "자연의 흐름을 따라 조화롭게 나아가시길 바랍니다.",
    "내면의 빛이 세상을 밝게 비추기를 기원합니다.",
    "새로운 시작의 희망이 가득한 하루가 되기를 바랍니다.",
    "마음의 여유를 찾아가는 아름다운 시간이 되길 바랍니다.",
    "꿈과 희망이 함께하는 특별한 순간이 되기를 기원합니다."
  ];
  const closingMessage = closingMessages[dayIndex];
  
  return `${mainMessage}\n\n${personalityMessage}\n\n${tenGodsMessage}\n\n${elementAdviceText}\n\n💡 조언: ${adviceMessage}\n\n🌸 ${closingMessage}`;
}

// 행운 색상 계산 - 더 다양하고 개성있게
function calculateLuckyColor(elementStrength) {
  const maxElement = Object.keys(elementStrength).reduce((a, b) => 
    elementStrength[a] > elementStrength[b] ? a : b
  );
  
  const colorMap = {
    '木': ['초록', '연두', '민트', '올리브', '포레스트', '라임', '에메랄드'],
    '火': ['빨강', '주황', '분홍', '코랄', '토마토', '체리', '로즈'],
    '土': ['노랑', '베이지', '골드', '머스타드', '크림', '샌드', '앰버'],
    '金': ['흰색', '은색', '회색', '플래티넘', '실버', '펄', '아이보리'],
    '水': ['파랑', '네이비', '청록', '터콰이즈', '아쿠아', '사파이어', '인디고']
  };
  
  const colors = colorMap[maxElement] || ['보라', '자주', '라벤더', '바이올렛', '마젠타', '푸시아', '퍼플'];
  
  // 랜덤하게 색상 선택 (날짜 기반으로 일관성 유지)
  const today = new Date();
  const dayOfYear = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24));
  const colorIndex = dayOfYear % colors.length;
  
  return colors[colorIndex];
}

// 행운 숫자 계산
function calculateLuckyNumber(elementStrength) {
  const maxElement = Object.keys(elementStrength).reduce((a, b) => 
    elementStrength[a] > elementStrength[b] ? a : b
  );
  
  const numberMap = {
    '木': [3, 8, 13, 18, 23, 28, 33, 38],
    '火': [2, 7, 12, 17, 22, 27, 32, 37],
    '土': [5, 10, 15, 20, 25, 30, 35, 40],
    '金': [4, 9, 14, 19, 24, 29, 34, 39],
    '水': [1, 6, 11, 16, 21, 26, 31, 36]
  };
  
  const numbers = numberMap[maxElement] || [7, 8, 17, 18, 27, 28, 37, 38];
  
  // 날짜 기반으로 일관성 유지하면서 선택
  const today = new Date();
  const dayOfYear = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24));
  const numberIndex = dayOfYear % numbers.length;
  
  return numbers[numberIndex];
}

// 로그인 필요 메시지 표시
function showLoginRequiredMessage() {
  const todaySection = document.getElementById('today');
  if (todaySection) {
    todaySection.innerHTML = `
      <div class="login-required-message" style="text-align: center; padding: 40px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 15px; margin: 20px;">
        <div style="font-size: 4rem; margin-bottom: 20px;">🔐</div>
        <h2 style="font-size: 1.8rem; margin-bottom: 15px; font-weight: 600;">로그인이 필요합니다</h2>
        <p style="font-size: 1.1rem; margin-bottom: 25px; opacity: 0.9; line-height: 1.6;">
          개인 맞춤 명리학 분석을 받으려면<br>
          로그인해주세요.
        </p>
        <button onclick="changeSection('login')" 
                style="background: rgba(255,255,255,0.2); 
                       border: 2px solid white; 
                       color: white; 
                       padding: 12px 30px; 
                       border-radius: 25px; 
                       font-size: 1rem; 
                       font-weight: 600; 
                       cursor: pointer; 
                       transition: all 0.3s ease;
                       backdrop-filter: blur(10px);"
                onmouseover="this.style.background='rgba(255,255,255,0.3)'"
                onmouseout="this.style.background='rgba(255,255,255,0.2)'">
          로그인하기
        </button>
        <div style="margin-top: 20px; font-size: 0.9rem; opacity: 0.8;">
          ✨ 로그인하시면 7일간의 개인 맞춤 운세를 확인할 수 있습니다
        </div>
      </div>
    `;
  }
}

// Today 섹션 표시
async function showTodaySection() {
  hideAllSections();
  document.getElementById('today').style.display = 'block';
  document.body.setAttribute('data-section', 'today');
  
  // 로그인 상태 확인 (localStorage와 쿠키 모두 확인)
  const currentUser = localStorage.getItem('currentUser');
  const authToken = localStorage.getItem('authToken');
  
  console.log('🔍 로그인 상태 확인:', {
    currentUser: currentUser ? '있음' : '없음',
    authToken: authToken ? '있음' : '없음'
  });
  
  // localStorage에 토큰이 없으면 서버에서 사용자 정보 확인
  if (!currentUser || !authToken) {
    console.log('🔄 localStorage에 토큰 없음 - 서버에서 사용자 정보 확인');
    try {
      const response = await fetch('/api/me', {
        method: 'GET',
        credentials: 'include' // 쿠키 포함
      });
      
      if (response.ok) {
        const userData = await response.json();
        console.log('✅ 서버에서 사용자 정보 확인됨:', userData);
        
        // localStorage에 사용자 정보 저장
        localStorage.setItem('currentUser', JSON.stringify(userData.user));
        localStorage.setItem('authToken', 'cookie-based'); // 쿠키 기반임을 표시
        
        // 7일간의 날짜 설정
        setWeekDates();
        
        // 명리학 분석 데이터 로드
        await loadTodayAnalysis();
        return;
      } else {
        console.log('❌ 서버에서도 사용자 정보 없음 - 로그인 필요');
        showLoginRequiredMessage();
        return;
      }
    } catch (error) {
      console.error('❌ 사용자 정보 확인 오류:', error);
      showLoginRequiredMessage();
      return;
    }
  }
  
  console.log('✅ 로그인된 상태 - Today 섹션 분석 표시');
  
  // 7일간의 날짜 설정
  setWeekDates();
  
  // 명리학 분석 데이터 로드
  await loadTodayAnalysis();
}

// 7일간의 날짜 설정
function setWeekDates() {
  const today = new Date();
  const dayCards = document.querySelectorAll('.day-card');
  
  dayCards.forEach((card, index) => {
    const targetDate = new Date(today);
    targetDate.setDate(today.getDate() + index);
    
    const dateElement = card.querySelector('.day-date');
    const month = targetDate.getMonth() + 1;
    const date = targetDate.getDate();
    const day = ['일', '월', '화', '수', '목', '금', '토'][targetDate.getDay()];
    
    dateElement.textContent = `${month}/${date} (${day})`;
  });
}

// 명리학 분석 데이터 로드
async function loadTodayAnalysis() {
  console.log('🔮 Today 섹션 분석 시작');
  
  try {
    const userBazi = await getUserBaziProfile();
    
    if (userBazi && userBazi.pillars) {
      console.log('✅ 사용자 사주 정보 로드됨:', userBazi);
      // 사용자 명리학 정보가 있는 경우
      for (let i = 0; i < 7; i++) {
        const analysis = analyzeDailyFortune(i, userBazi);
        updateDayCard(i, analysis);
      }
    } else {
      console.log('⚠️ 사주 정보 없음 - 기본 분석 표시');
      // 명리학 정보가 없는 경우 기본 분석
      showDefaultTodayAnalysis();
    }
  } catch (error) {
    console.error('❌ Today 섹션 분석 오류:', error);
    showDefaultTodayAnalysis();
  }
}

// 일별 카드 업데이트
function updateDayCard(dayIndex, analysis) {
  const dayCard = document.querySelector(`[data-day="${dayIndex}"]`);
  const analysisText = dayCard.querySelector('.analysis-text');
  const luckyColor = dayCard.querySelector('.lucky-color');
  const luckyNumber = dayCard.querySelector('.lucky-number');
  const elements = dayCard.querySelectorAll('.element');
  
  // 분석 텍스트 업데이트
  analysisText.textContent = analysis.text;
  luckyColor.textContent = `행운의 색: ${analysis.luckyColor}`;
  luckyNumber.textContent = `행운의 숫자: ${analysis.luckyNumber}`;
  
  // 오행 바 업데이트
  const elementNames = ['木', '火', '土', '金', '水'];
  elements.forEach((element, index) => {
    const elementName = elementNames[index];
    const strength = analysis.elementStrength[elementName] / 8; // 정규화
    element.style.opacity = Math.max(0.3, strength);
    element.style.transform = `scaleY(${Math.max(0.3, strength)})`;
  });
  
  // 운세 점수에 따른 카드 색상 변경
  if (analysis.score >= 80) {
    dayCard.style.borderColor = 'rgba(76, 175, 80, 0.6)';
  } else if (analysis.score >= 60) {
    dayCard.style.borderColor = 'rgba(33, 150, 243, 0.6)';
  } else if (analysis.score >= 40) {
    dayCard.style.borderColor = 'rgba(255, 193, 7, 0.6)';
  } else if (analysis.score >= 20) {
    dayCard.style.borderColor = 'rgba(255, 152, 0, 0.6)';
  } else {
    dayCard.style.borderColor = 'rgba(244, 67, 54, 0.6)';
  }
}

// 기본 분석 데이터 표시 (로그인하지 않은 경우)
function showDefaultTodayAnalysis() {
  // 로그인하지 않은 경우 로그인 필요 메시지 표시
  showLoginRequiredMessage();
}

// 기존 함수들 유지
function hideAllSections() {
  const sections = document.querySelectorAll('.section');
  sections.forEach(section => {
    section.style.display = 'none';
  });
}

function toggleDropdown(dropdownId) {
  const dropdown = document.getElementById(dropdownId);
  const content = dropdown.querySelector('.dropdown-content');
  content.style.display = content.style.display === 'block' ? 'none' : 'block';
}

// 메뉴 클릭 이벤트
document.addEventListener('DOMContentLoaded', function() {
  const todayLinks = document.querySelectorAll('a[data-section="today"]');
  todayLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      showTodaySection();
    });
  });
});
