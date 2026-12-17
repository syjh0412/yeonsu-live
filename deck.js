/* ============================================================
   연수 슬라이드: 내용 데이터 + 넘기기
   live.js 가 window.DECK 를 써서 강사·참가자 화면을 함께 넘깁니다.
   ============================================================ */
(function(){
const C = window.LIVE_CONFIG || {};
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------------- 내용 ---------------- */
const TONE = ['sun','sun','sun','sky','sky','sky','mint','mint','mint','sun']; // 면 색: 노랑=알아보기, 하늘=따라 하기, 민트=내 수업 만들기
const CH = [['00','입장'],['01','체험'],['02','기초'],['03','첫 웹앱'],['04','덧칠'],['05','전시'],['06','라이브 슬라이드'],['07','답 우체통'],['08','서로 풀기'],['09','마무리']];
const MAGIC = 'HTML 파일 하나로 만들어 줘.';
const magic = t => t.includes('웹앱을 만들어 줘') ? t.replace('웹앱을 만들어 줘', '웹앱을 HTML 파일 하나로 만들어 줘') : t + ' ' + MAGIC;
const FIRST = '30명 중에서 학생 번호 하나를 무작위로 뽑는 웹앱을 HTML 파일 하나로 만들어 줘.';
const FIX = 'HTML 파일 하나로, 전체 코드를 다시 줘.';
const sci = t => C.SCIENCE ? t.replace('(과목) (단원)', '과학 (단원)') : t; // 과학 연수(SCIENCE)면 과목 칸을 미리 '과학'으로
const ESC = sci('(과목) (단원) 내용으로 문제 5개를 풀어야 탈출하는 방탈출 게임 웹앱을 HTML 파일 하나로 만들어 줘. 문을 하나 열 때마다 금고 번호가 하나씩 나오고, 마지막에 그 번호로 금고를 열게 해 줘.');
const ESC2 = '탈출하면 번호·이름·탈출 시간을 내 구글 시트로 보내게 해 줘. 웹 앱 주소는 (여기에 …/exec 주소 붙여 넣기)야. HTML 파일 하나로 전체 코드를 다시 줘.';
const HOME = `내 수업 도구를 모아 보여 주는 메뉴판 홈페이지를 HTML 파일 하나로 만들어 줘.
picker.html(발표자 뽑기), timer.html(수업 타이머), quiz.html(복습 퀴즈)로 가는 큰 카드 버튼을 넣고, 맨 위에 '○○○ 선생님의 수업 도구'라고 써 줘.`;
const QSHOW = sci('(과목) (단원) 수업에 TV로 띄울 라이브 슬라이드 웹앱을 HTML 파일 하나로 만들어 줘. 한 화면에 한 장씩, 마지막에 퀴즈와 정답 공개 버튼을 넣어 줘.');
const QFILL = `슬라이드 내용을 아래 수업 내용으로 채워 줘. 내가 준 내용만 쓰고, 모르는 건 지어내지 말고 ○○로 둬.
(여기에 교과서 핵심, 학습지, 판서 내용을 붙여 넣기)`;
const EXIT = '이 슬라이드 첫 장에서 학생이 번호와 이름을 넣고 입장하게 하고, 퀴즈 답을 내면 내 구글 시트에 한 줄씩 쌓이게 해 줘. Apps Script 코드는 Code.gs 파일로 따로 줘.';
const EXIT2 = '웹 앱 주소는 (여기에 …/exec 주소 붙여 넣기)야. 이 주소로 보내게 고쳐서 HTML 파일 하나로 전체 코드를 다시 줘.';
const KITORDER = '이 자료로 TV에 띄울 라이브 슬라이드 웹앱을 HTML 파일 하나로 만들어 줘. 한 화면에 한 장씩, 마지막에 퀴즈와 정답 공개 버튼을 넣어 줘.';
const KIT = [ // [과목, 제목, 자료] 한 차시용 짧은 자료. 복사하면 주문(KITORDER)이 함께 붙어요.
  ['국어','헷갈리는 맞춤법 3총사',`• '돼'는 '되어'의 준말. '되어'로 바꿔 말이 되면 '돼' (예: 그러면 안 돼 = 안 되어)
• '안'은 '아니'의 준말로 동사 앞에(안 먹다), '않'은 '아니하'의 준말로 '-지 않다'에 써요
• '로서'는 자격(학생으로서), '로써'는 수단·도구(대화로써 해결)
퀴즈 거리: "내일 (봬요/뵈요)" → 봬요 (뵈어요의 준말)`],
  ['영어','콩글리시 탐정단',`• 핸드폰 → cell phone / mobile phone
• 노트북 → laptop
• 셀카 → selfie
• 아이쇼핑 → window shopping
• 파이팅! → You can do it! / Go for it!
퀴즈 거리: 우리말로 쓰는 영어 표현을 보고 원어민이 쓰는 말 맞히기`],
  ['수학','소수(prime) 사냥',`• 소수: 1보다 크고, 1과 자기 자신만으로 나누어떨어지는 수
• 1은 소수가 아니에요
• 2는 짝수 중 유일한 소수
• 에라토스테네스의 체: 2, 3, 5, 7의 배수를 지우면 100까지의 소수가 남아요 (모두 25개)
퀴즈 거리: 91은 소수일까? → 아니요, 7 × 13`],
  ['과학','기체의 압력·온도와 부피',`• 보일 법칙: 온도가 일정할 때 압력이 2배가 되면 부피는 1/2 (반비례)
• 샤를 법칙: 압력이 일정할 때 온도가 높아지면 부피가 커져요
• 생활 예: 높은 산에서 과자 봉지가 부풀어요 / 찌그러진 탁구공을 뜨거운 물에 넣으면 펴져요
퀴즈 거리: 물속 공기 방울은 올라갈수록 커질까 작아질까? → 커져요`],
  ['사회','지구 한 바퀴 시차 계산',`• 지구는 하루(24시간)에 360° 돌아요 → 경도 15°마다 1시간 차이
• 우리나라 표준시는 동경 135° 기준 (런던보다 9시간 빠름)
• 동쪽으로 갈수록 시각이 빨라요
퀴즈 거리: 서울이 오후 3시면 런던(경도 0°)은? → 오전 6시 (서머타임 기간이 아닐 때)`],
  ['역사','훈민정음 탄생 비밀',`• 세종이 1443년에 만들고 1446년에 반포했어요
• 처음엔 28자, 지금은 24자를 써요
• 자음 기본자 ㄱ·ㄴ·ㅁ·ㅅ·ㅇ은 소리 내는 기관의 모양을 본떴어요
• 모음은 하늘(·), 땅(ㅡ), 사람(ㅣ)을 본떴어요
퀴즈 거리: 한글날(10월 9일)은 창제일일까 반포일일까? → 반포일 기준`],
  ['도덕','마음을 전하는 나-전달법',`• 너-전달법: "너 왜 맨날 늦어?" → 상대를 탓해 갈등이 커져요
• 나-전달법: 상황 + 내 감정 + 내 바람
• 예: "약속 시간에 늦으면(상황) 걱정돼(감정). 늦을 땐 미리 연락해 줄래?(바람)"
퀴즈 거리: 문장을 보고 너-전달법인지 나-전달법인지 맞히기`],
  ['음악','빠르기말 달리기',`• Largo(라르고): 아주 느리게
• Andante(안단테): 느리게, 걷는 빠르기로
• Moderato(모데라토): 보통 빠르게
• Allegro(알레그로): 빠르게
• Presto(프레스토): 매우 빠르게
퀴즈 거리: 느린 것부터 순서대로 놓기`],
  ['미술','색의 3속성',`• 색상: 빨강, 노랑, 파랑처럼 색을 구별하는 이름
• 명도: 밝고 어두운 정도
• 채도: 맑고 탁한 정도
• 무채색(흰색·회색·검정)은 명도만 있어요
• 보색: 색상환에서 마주 보는 색 (예: 빨강 ↔ 청록)
퀴즈 거리: 회색에도 채도가 있을까? → 없어요`],
  ['체육','생명을 구하는 심폐소생술',`• 반응 확인 → 119 신고 + 자동심장충격기(AED) 요청
• 가슴 압박: 가슴 중앙을 분당 100~120회, 약 5cm 깊이(성인)
• 압박 후 가슴이 완전히 올라오게
• AED가 오면 음성 안내를 따라요
퀴즈 거리: 1분에 몇 번 눌러야 할까? → 100~120회`],
  ['기술가정','식품 표시 읽기',`• 2023년부터 '유통기한' 대신 '소비기한'을 표시해요 (보관 방법을 지키면 먹어도 되는 기한)
• 영양성분표의 %는 1일 영양성분 기준치에 대한 비율
• 보관 방법(냉장·냉동)을 지켜야 소비기한이 의미가 있어요
퀴즈 거리: 우유 팩에서 소비기한과 보관 방법 찾기`],
  ['정보','손가락으로 이진수',`• 컴퓨터는 0과 1 두 가지로 모든 것을 나타내요
• 이진수 자리값: 오른쪽부터 1, 2, 4, 8, 16
• 5 = 4 + 1 → 101
• 비트 8개 = 1바이트
• 한 손 손가락 5개로 0부터 31까지 셀 수 있어요
퀴즈 거리: 이진수 1010은 십진수로? → 10`],
  ['중국어','성조 하나로 뜻이 바뀌어요',`• 중국어 표준어에는 성조가 4개 있어요 (가볍게 읽는 경성도 있어요)
• 1성 mā 높고 평평하게 → 妈 (엄마)
• 2성 má 아래에서 위로 → 麻 (삼, 마)
• 3성 mǎ 내려갔다 올라가게 → 马 (말)
• 4성 mà 위에서 뚝 떨어지게 → 骂 (꾸짖다)
퀴즈 거리: 妈妈骂马 (māma mà mǎ) 는 무슨 뜻? → 엄마가 말을 꾸짖어요`],
  ['한문','그림에서 태어난 한자',`• 상형: 사물의 모양을 본떠 만든 글자 → 日(날 일), 月(달 월), 山(메 산), 木(나무 목), 水(물 수)
• 木이 둘이면 林(수풀 림), 셋이면 森(빽빽할 삼)
• 회의: 뜻을 합친 글자 → 人(사람) + 木(나무) = 休(쉴 휴), 사람이 나무에 기대 쉬어요
퀴즈 거리: 日 + 月 = ? → 明(밝을 명)`],
  ['진로와 직업','나의 흥미 유형 찾기 (홀랜드)',`• 홀랜드 흥미 유형은 6가지, 머리글자를 따서 RIASEC
• 현실형(R): 손으로 만들고 고치기 · 탐구형(I): 궁금한 걸 파고들기
• 예술형(A): 표현하고 상상하기 · 사회형(S): 돕고 가르치기
• 진취형(E): 이끌고 설득하기 · 관습형(C): 정리하고 계획대로
퀴즈 거리: "친구에게 설명해 주는 게 즐겁다"는 어느 유형? → 사회형(S)`]
];
const SCI_KIT = [ // 과학 연수(config SCIENCE: true)에서는 교과 자료를 과학 단원으로 바꿔 보여 줘요.
  ['물리','전기 회로와 옴의 법칙',`• 옴의 법칙: 전압(V) = 전류(I) × 저항(R)
• 저항이 일정하면 전압을 2배로 올릴 때 전류도 2배 (비례)
• 직렬 연결: 어디서나 전류가 같아요 / 병렬 연결: 갈래마다 걸리는 전압이 같아요
• 생활 예: 집 안 전기 기구는 병렬이라 하나를 꺼도 나머지는 켜져 있어요
퀴즈 거리: 저항 2Ω에 6V 전압을 걸면 전류는? → 3A`],
  ['화학','기체의 압력·온도와 부피',`• 보일 법칙: 온도가 일정할 때 압력이 2배가 되면 부피는 1/2 (반비례)
• 샤를 법칙: 압력이 일정할 때 온도가 높아지면 부피가 커져요
• 생활 예: 높은 산에서 과자 봉지가 부풀어요 / 찌그러진 탁구공을 뜨거운 물에 넣으면 펴져요
퀴즈 거리: 물속 공기 방울은 올라갈수록 커질까 작아질까? → 커져요`],
  ['화학','상태 변화와 열에너지',`• 열을 흡수: 융해(고체→액체), 기화(액체→기체), 승화(고체→기체)
• 열을 방출: 응고(액체→고체), 액화(기체→액체), 승화(기체→고체)
• 생활 예: 여름날 마당에 물을 뿌리면 시원해요(기화열 흡수)
• 생활 예: 이글루 안에 물을 뿌리면 따뜻해져요(응고열 방출)
퀴즈 거리: 찬 음료 컵 바깥에 맺히는 물방울은 어떤 상태 변화? → 액화`],
  ['생명과학','광합성',`• 식물이 빛에너지를 이용해 양분(포도당)을 만드는 과정
• 이산화 탄소 + 물 → (빛, 엽록체) → 포도당 + 산소
• 광합성에 영향을 주는 것: 빛의 세기, 이산화 탄소 농도, 온도
• 만든 포도당은 녹말로 바뀌어 잎에 잠시 저장돼요 (아이오딘 반응으로 확인)
퀴즈 거리: 광합성이 일어나는 세포 속 장소는? → 엽록체`],
  ['지구과학','별의 밝기와 거리',`• 등급이 작을수록 밝은 별 (1등급 차이 = 약 2.5배 밝기 차이)
• 겉보기 등급: 지구에서 눈에 보이는 밝기
• 절대 등급: 모든 별을 10pc(약 32.6광년) 거리에 두었다고 할 때의 밝기
• 겉보기 등급 < 절대 등급이면 10pc보다 가까운 별
퀴즈 거리: 1등성은 6등성보다 몇 배 밝을까? → 약 100배`],
  ['지구과학','달의 위상 변화',`• 달은 스스로 빛을 내지 않고 햇빛을 반사해요
• 약 한 달(29.5일)마다 삭 → 상현 → 망(보름) → 하현 → 삭
• 상현달: 오른쪽 반이 밝아요 / 하현달: 왼쪽 반이 밝아요 (우리나라에서 볼 때)
• 보름달은 해 질 무렵 동쪽에서 떠서 밤새 보여요
퀴즈 거리: 보름달일 때 달은 지구에서 보아 태양의 어느 쪽에 있을까? → 정반대쪽`]
];
if (C.SCIENCE) KIT.splice(0, KIT.length, ...SCI_KIT);
const SHOW = [
  ['효과음','정답 공개를 누르면 짧은 효과음이 나게 해 줘.'],
  ['키보드로 넘기기','화살표·스페이스로 넘기고 F를 누르면 전체 화면이 되게 해 줘.'],
  ['생각 타이머','생각 질문 장에 30초 타이머를 크게 보여 줘.'],
  ['그림으로','설명 장마다 내용을 간단한 그림(도식)으로 그려 넣어 줘.'],
  ['폭죽','마지막 퀴즈 정답이 나오면 폭죽이 터지게 해 줘.']
];
const PLAN = [
  ['0–10', '웹앱 구경과 원리', '00 · 01 · 02'],
  ['10–30', '첫 웹앱: 한 줄 주문과 덧칠', '03 · 04'],
  ['30–55', 'GitHub Pages로 전시하기', '05 함께 · 첫 전시회'],
  ['55–60', '쉬는 시간 ☕', '', 'rest'],
  ['60–85', '내 수업 라이브 슬라이드', '06 주문 · 내용 · 덧칠'],
  ['85–100', '학생 입장 · 답 우체통 달기', '07 구글 시트'],
  ['100–112', '걸고 서로 퀴즈 풀기', '08 전시회'],
  ['112–120', '연수 만족도 · 마무리', '09 출구 카드']
];
const DEMOS = [ // 강사가 무료 Gemini에 한 줄만 보내 만든 앱 (공유 링크)
  ['https://share.gemini.google/1jJpVMHXQ3vX','수업 타이머','수업 타이머 웹앱 만들어줘','apps/gemini-timer.html'],
  ['https://share.gemini.google/8eYopWKCz1qj','발표자 뽑기','발표자 뽑기 웹앱 만들어줘','apps/gemini-presenter.html'],
  ['https://share.gemini.google/r6JYGUKwVJ1n','모둠 편성기','모둠 편성기 웹앱 만들어줘','apps/gemini-groups.html'],
  ['https://share.gemini.google/t4CB9WqmyIfv','우리 반 퀴즈','우리반 퀴즈 앱 만들어줘','apps/gemini-quiz.html']
];
const MAP = [
  ['📝','주문하기','프롬프트 보내기'],['🖌️','덧칠하기','말로 고치기'],['🖼️','액자에 넣기','index.html로 저장'],
  ['🗄️','보관함에 맡기기','GitHub에 올리기'],['🧱','벽에 걸기','Pages 켜기 = 배포'],['🗺️','위치 알리기','주소·QR 나누기'],['🔄','바꿔 걸기','고쳐서 다시 올리기']
];
const CMP = [ // 2026-12 기준, 무료 계정. 바뀔 수 있어요. [이름, 색, 강사 시연?, [[항목, 상태(o/s/x), 설명]...], 이럴 때]
  ['Claude', '#d97757', true, [
    ['앱 바로 보기', 'o', '오른쪽 아티팩트 창'],
    ['코드 가져가기', 'o', '오른쪽 위 <b>내보내기</b> → 파일'],
    ['무료 공유 링크', 'x', '링크 공유는 유료부터']], '디자인·완성도, 강사 시연'],
  ['Gemini', '#4f8cff', false, [
    ['앱 바로 보기', 'o', '<b>캔버스</b> 켜고 주문'],
    ['코드 가져가기', 'o', '캔버스 위 <b>코드</b> → 전체 복사'],
    ['무료 공유 링크', 'o', '생겨요 (위아래 Gemini 간판)']], '학교 구글 계정, 바로 링크'],
  ['ChatGPT', '#10a37f', false, [
    ['앱 바로 보기', 's', '코드 블록의 미리 보기'],
    ['코드 가져가기', 'o', '코드 블록 <b>복사</b> 버튼'],
    ['무료 공유 링크', 's', '읽기 전용 정도']], '평소 쓰던 AI, 설명 듣기']
];
const ST = {o:['돼요','ok'], s:['일부','so'], x:['유료','no']};
const CLASS = [
  ['우리 반 제목','제목을 "3학년 2반 발표자 뽑기"로 바꿔 줘.'],
  ['우리 반 인원','우리 반은 27명이야. 처음부터 27명으로 해 줘.'],
  ['결석 빼기','결석한 번호를 눌러서 빼 둘 수 있게 해 줘.'],
  ['여러 반','1반, 2반처럼 반을 골라 쓰고, 창을 닫아도 기억하게 해 줘.'],
  ['모둠 대표','한 번에 4명을 뽑아서 모둠 대표로 보여 줘.']
];
const DESIGN = [
  ['우리 학교 색','우리 학교 색인 초록과 흰색으로 바꿔 줘.'],
  ['TV용 크게','교실 TV에서 뒷자리까지 보이게 번호를 두 배로 크게 해 줘.'],
  ['전체 화면','전체 화면 버튼을 넣어 줘.'],
  ['밤 모드','어두운 화면으로 바꾸는 버튼을 넣어 줘.'],
  ['휴대폰에서도','휴대폰에서도 잘 보이게 해 줘.']
];
const FEAT = [
  ['당첨 폭죽','번호가 뽑히면 폭죽이 터지게 해 줘.'],
  ['두근두근 북소리','뽑기 전에 북소리가 점점 빨라지다가 멈추게 해 줘.'],
  ['뽑힌 순서','뽑힌 순서를 아래에 적고, 복사 버튼도 넣어 줘.'],
  ['발표 타이머','번호가 뽑히면 1분 발표 타이머가 바로 시작되게 해 줘.'],
  ['칭찬 한 마디','뽑힌 번호 아래에 "오늘의 주인공!" 같은 응원 문구가 무작위로 나오게 해 줘.']
];
const LIB = [
  ['국어','맞춤법 OX 퀴즈','중학교 1학년이 자주 틀리는 맞춤법 10개로 O/X 퀴즈 웹앱을 만들어 줘. 고르면 바로 정답과 짧은 설명을 보여 주고 마지막에 점수를 보여 줘.'],
  ['국어','오늘의 낱말 카드',"낱말과 뜻을 줄마다 '낱말 | 뜻'으로 입력하면, 카드를 눌러 뒤집으며 뜻을 확인하는 웹앱을 만들어 줘. 섞기 버튼도 넣어 줘."],
  ['수학','연산 연습 생성기','정수의 덧셈과 뺄셈 문제를 무작위로 10개 만들어 주는 웹앱을 만들어 줘. 난이도(숫자 범위)를 고를 수 있고, 답을 입력하면 채점해 줘.'],
  ['수학','확률 실험실','동전 던지기와 주사위 던지기를 10번, 100번, 1000번 해 보고 결과를 막대그래프로 보여 주는 웹앱을 만들어 줘. 횟수가 늘수록 확률에 가까워지는 걸 볼 수 있게.'],
  ['영어','단어 플래시카드',"영어 단어와 뜻을 줄마다 '단어 | 뜻'으로 입력하면 플래시카드로 연습하는 웹앱을 만들어 줘. 스피커 버튼을 누르면 브라우저 음성으로 단어를 읽어 줘."],
  ['사회','연표 순서 맞추기','사건과 연도를 줄마다 입력하면, 사건 카드를 섞어 보여 주고 학생이 순서대로 끌어다 놓아 맞추는 웹앱을 만들어 줘.'],
  ['과학','상태 변화 시뮬레이션','온도 슬라이더를 움직이면 물 입자 그림이 얼음, 물, 수증기 상태로 움직임이 바뀌는 웹앱을 만들어 줘. 입자 사이 거리와 속도가 달라지게.'],
  ['예체능','메트로놈과 박자 연습','BPM을 고르면 박자에 맞춰 소리와 불빛이 깜빡이는 메트로놈 웹앱을 만들어 줘. 2/4, 3/4, 4/4 박자를 고를 수 있게.'],
  ['담임','자리 배치표','학생 번호를 넣고 줄 수와 칸 수를 고르면 자리를 무작위로 배치해 교탁 기준 그림으로 보여 주는 웹앱을 만들어 줘. 인쇄 버튼도 넣어 줘.'],
  ['담임','모둠 편성기','학생 수와 모둠 수를 입력하면 번호를 무작위로 모둠에 나눠 색깔 카드로 보여 주는 웹앱을 만들어 줘. 모둠 사이 인원 차이는 1명 이하로.'],
  ['기능','도장판과 등급',"과제를 하나 끝낼 때마다 '참 잘했어요' 도장이 찍히고 폭죽과 소리가 나게 해 줘. 도장 개수에 따라 등급(견습 → 화가 → 작가)이 올라가게 하고, 창을 닫아도 기억하게 해 줘."],
  ['기능','저장 기능 더하기','지금 웹앱에 입력한 내용이 브라우저(localStorage)에 저장되어 창을 닫았다 열어도 남게 해 줘.'],
  ['기능','타이머 더하기','지금 웹앱 위쪽에 1분, 3분, 5분 타이머를 작게 넣어 줘. 끝나면 소리가 나게.'],
  ['기능','인쇄 모드',"'인쇄' 버튼을 넣고, 인쇄할 때는 버튼과 입력 칸은 빼고 결과만 나오게 해 줘."],
  ['기능','엑셀에서 붙여넣기','엑셀에서 복사한 표를 붙여 넣으면 줄과 칸을 알아서 나눠 읽게 해 줘.'],
  ['기능','학생 입장 · 답 우체통 (구글 시트)', EXIT],
  ['기능','우체통 주소 넣기', EXIT2],
  ['심화','구글 시트로 응답 받기','내 퀴즈 웹앱에서 학생이 다 풀면 번호, 점수, 제출 시간이 구글 시트에 한 줄씩 쌓이게 하고 싶어.\n1. 구글 시트 Apps Script에 붙여넣을 코드(doPost)를 줘.\n2. 웹 앱으로 배포하는 방법을 순서대로 쉽게 알려 줘.\n3. 배포 주소를 알려 주면 퀴즈 코드를 어떻게 고칠지도 알려 줘.']
];
const SUBJ = [0, 2, 4, 5, 6, 8]; // 06 장에 보여 줄 교과 주문서
const ERR = [
  ['AI가 React나 여러 파일로 만들었어요','"HTML 파일 하나로, 전체 코드를 다시 줘."'],
  ['시트: 제출해도 시트에 안 쌓여요','가장 흔한 원인: 배포 → 배포 관리에서 액세스 권한이 "모든 사용자"인지 확인("Google 계정이 있는 모든 사용자"는 안 돼요). 그다음 주소 끝이 /exec인지, 학교 계정이면 개인 구글 계정으로.'],
  ['시트: "확인되지 않은 앱" 경고가 떠요','코드와 요청하는 권한을 확인한 뒤 고급 → (프로젝트)(으)로 이동 → 허용.'],
  ['시트: ▶ 실행을 눌렀더니 postData 오류가 나요','정상이에요. 이 코드는 앱이 편지를 보낼 때만 일해요. ▶ 실행 말고, 배포한 뒤 앱에서 직접 내 보면 시트에 쌓여요.'],
  ['시트: 코드를 고쳤는데 그대로예요','배포 관리 → ✏️ 수정 → 버전: 새 버전 → 배포. "새 배포"를 누르면 주소가 바뀌어요.'],
  ['코드가 중간에 끊겼어요','"이어서 계속 써 줘." 그래도 끊기면 "생략 없이 전체 코드를 다시 줘."'],
  ['버튼을 눌러도 아무 일이 없어요',"\"'뽑기' 버튼을 눌러도 아무 변화가 없어. 고쳐 줘.\" 빨간 오류 문구가 있으면 그대로 붙여 넣기."],
  ['화면이 하얗게만 나와요','"HTML 파일 하나로, 전체 코드를 다시 줘." (파일이 여러 개이거나 React·import가 있거나 끝이 </html>이 아니면 하얗게 나와요)'],
  ['저장한 파일의 한글이 깨져요','메모장 저장 때 인코딩을 UTF-8로. 그래도 깨지면 "meta charset UTF-8을 넣어 줘."'],
  ['저장한 index.html이 어디 있는지 모르겠어요','무료 검색 프로그램 Everything(voidtools.com, 윈도우)에 index.html을 치면 컴퓨터 전체에서 1초 만에 찾아요. 바로가기(.lnk)가 너무 많이 뜨면: Ctrl+P → Indexes > Exclude → 맨 아래 Exclude files 칸에 *.lnk → OK (여러 개는 *.lnk;*.tmp). 이번 검색에서만 빼려면 검색어 뒤에 !*.lnk. 메뉴 줄이 안 보이면 Alt.'],
  ['교과서·학습지 PDF가 커서 AI에 안 올라가요','PDF 용량 줄이기 웹 도구(sciencej1.cafe24.com/html5/pdf/kjspdf.html)에서 줄인 뒤 다시 넣어요. 필요한 쪽만 남기면 더 가벼워지고 AI도 더 정확해요. 학생 개인정보가 든 파일은 넣지 않아요.'],
  ['파일이 메모장으로 열려요',"파일 형식을 '모든 파일'로, 이름 끝이 .html인지 확인. index.html.txt가 되면 안 돼요."],
  ['고치다가 더 나빠졌어요','"방금 수정 전으로 되돌려 줘." Claude는 아티팩트 위 버전 화살표로도 되돌려요.'],
  ['사용량 한도에 걸렸어요','지금까지의 코드를 복사해 다른 AI에 붙여 넣고 "이 코드에서 이어서 고칠 거야." 또는 03 구경 장의 강사 완성본 받기.'],
  ['Gemini 공유 링크를 지우고 싶어요','Gemini 설정 및 도움말 → 내 공개 링크에서 지워요. 대화를 지워도 링크는 따로 남을 수 있어요. 지운 뒤 시크릿 창에서 열어 확인.'],
  ['GitHub 계정이 없어요','github.com → Sign up → Continue with Google. 구글 계정으로 가입하면 이메일 인증 코드 없이 바로 시작해요. 사용자 이름(영어)은 내 주소가 되니 짧게.'],
  ['GitHub에서 404가 나와요','보통 몇 분, 길면 10분쯤 걸려요. 기다린 뒤 새로 고침. 파일 이름이 소문자 index.html인지, Pages에서 main이 저장됐는지 확인.'],
  ['바꾼 내용이 주소에 안 보여요','같은 이름으로 다시 올렸는지 확인하고 Ctrl+F5. 반영까지 보통 몇 분, 최대 10분쯤.'],
  ['GitHub가 끝내 안 돼요','비상구 Netlify Drop: app.netlify.com/drop 상자에 폴더째 끌어다 놓기 → 이메일 인증 → 공유 창에서 Public.'],
  ['말로 설명하기 어려워요','화면을 캡처해 첨부하고 "빨간 동그라미 부분을 이렇게 고쳐 줘." 캡처는 무료 Snipaste(snipaste.com, 개인 무료)가 편해요: F1로 원하는 부분만 잡고 Ctrl+C → AI 창에 Ctrl+V. F3을 누르면 캡처한 화면이 맨 위에 붙어 떠 있어서, 오류 화면이나 참고 화면을 보면서 작업할 수 있어요.']
];

/* ---------------- 복사·알림 ---------------- */
const STAMP = "과제를 하나 끝낼 때마다 '참 잘했어요' 도장이 찍히고 폭죽과 소리가 나게 해 줘. 도장 개수에 따라 등급(견습 → 화가 → 작가)이 올라가게 하고, 창을 닫아도 기억하게 해 줘.";
const DOWN = '이 웹앱을 HTML 파일로 내려받게 해 줘. 파일 이름은 index.html로 해 줘.';
const TEXTS = {motion: '지금 슬라이드 맨 앞에 기체의 성질 인트로를 모션 그래픽으로 넣어 줘. 바뀐 부분만 말고 HTML 파일 하나로 전체 코드를 다시 줘.', ghsign: 'https://github.com/signup', fname: 'index.html', down: DOWN, first: FIRST, home: HOME, fix: FIX, esc: ESC, esc2: ESC2, exit: EXIT, exit2: EXIT2, qshow: QSHOW, qfill: QFILL, stamp: STAMP};
Object.assign(TEXTS, { // 09 선물: 조승재 선생님 스킬로 만드는 한 줄 주문
  skHub: 'lesson-hub 스킬로 우리 반 과학 수업 입구 페이지를 만들어 줘. 학년은 (2학년), 단원과 차시는 아래와 같아.\n(여기에 단원·차시 목록이나 진도표 붙여 넣기)',
  skBoard: 'lecture-board 스킬로 첨부한 학습지에 맞춘 칠판 강의 화면을 만들어 줘. 주제는 (단원 이름), 중학교 (학년)이야.',
  skDesign: '첨부한 DESIGN.md 디자인으로 지금 웹앱을 다시 입혀 줘. 내용과 기능은 그대로 두고, HTML 파일 하나로 전체 코드를 다시 줘.'
});
KIT.forEach((k, i) => TEXTS['k' + i] = `[${k[0]}] ${k[1]}\n${k[2]}\n\n${KITORDER}`);
let toastT;
function toast(m){ const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 1800); }
async function copyText(text){
  try { await navigator.clipboard.writeText(text); toast('복사했어요. AI 대화창에 붙여 넣으세요'); }
  catch(e){ const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch(_){} ta.remove(); toast(ok ? '복사했어요. AI 대화창에 붙여 넣으세요' : '복사가 막혔어요. 글을 드래그해 복사해 주세요'); }
}
const card = (key, title, text, sub) => { TEXTS[key] = text; return `<button class="pc" data-copy="${key}">${sub ? `<small>${esc(sub)}</small>` : ''}<b>${esc(title)}</b><p>${esc(text.split('\n')[0])}</p><span class="cp">복사</span></button>`; };

/* ---------------- 장 채우기 ---------------- */
$('brand').textContent = (C.BRAND || (C.SCHOOL ? C.SCHOOL.replace(/학교$/, '') + ' ' : '')) + '웹앱 갤러리';
$('coverKick').textContent = (C.SCHOOL ? C.SCHOOL + ' ' : '') + '선생님들을 위한 ' + (C.MINUTES || 120) + '분';
document.querySelectorAll('.slide[data-cfg]').forEach(e => { if (!C[e.dataset.cfg]) e.remove(); }); // 설정이 켜진 주소에서만 보이는 장
if (C.PLACE) document.querySelectorAll('[data-meta]').forEach(e => e.dataset.meta = e.dataset.meta.replace('우리 학교 전시회', '우리 ' + C.PLACE + ' 전시회'));
if (C.OPEN){ const t = document.querySelector('#stage .ticket span'); if (t) t.textContent = '🔓 번호 없이 자유롭게 보기'; } // 자유 보기 주소
if (C.REVIEW) document.querySelectorAll('a[href="review.html"]').forEach(a => { a.href = C.REVIEW; a.textContent = '📘 한눈에 복습'; a.dataset.qr = '한눈에 복습'; }); // 주소별 복습 페이지
document.title = (C.SCHOOL ? C.SCHOOL + ' ' : '') + (C.TITLE || '웹앱 만들기 연수');
$('plan').innerHTML = PLAN.map(p => `<div class="${p[3] || ''}"><span class="t">${p[0]}</span><span class="w">${esc(p[1])}<small>${esc(p[2])}</small></span></div>`).join('');
$('demoWall').innerHTML = DEMOS.map((d, i) => d[3]
  ? `<button data-demo="${i}"><div class="frame live"><iframe src="${d[3]}" tabindex="-1" loading="lazy" title="${esc(d[1])}"></iframe><span class="go">▶ 크게 열기</span></div><q class="say">🗣️ ${esc(d[2])}</q><b>${esc(d[1])}</b></button>`
  : `<a href="${d[0]}" target="_blank" rel="noopener"><div class="frame gq"><small>🗣️ 내가 한 말</small><q>${esc(d[2])}</q><em>무료 Gemini · 한 줄</em><span class="go">▶ 눌러 보기</span></div><b>${esc(d[1])}</b></a>`).join('');
$('metaMap').innerHTML = MAP.map(m => `<div class="m"><div class="frame">${m[0]}</div><b>${esc(m[1])}</b><span>${esc(m[2])}</span></div>`).join('');
if ($('fixTxt')) $('fixTxt').textContent = FIX;
$('exitTxt').textContent = EXIT; $('exit2Txt').textContent = EXIT2;
$('homeTxt').textContent = HOME;
$('qshowTxt').textContent = QSHOW;
if ($('escTxt')) $('escTxt').textContent = ESC;
$('stampTxt').textContent = STAMP;
$('kitOrder').textContent = KITORDER;
$('kitCards').innerHTML = KIT.map((k, i) => `<div class="kc" data-kit="${i}" role="button" tabindex="0"><small>${esc(k[0])}</small><b>${esc(k[1])}</b><span class="cp" data-copy="k${i}">자료+주문 복사</span></div>`).join('');
function openKit(i){ const k = KIT[i]; $('kbS').textContent = k[0]; $('kbT').textContent = k[1]; $('kbB').textContent = k[2]; $('kbCp').dataset.copy = 'k' + i; $('kitBig').classList.remove('hidden'); }
$('kbX').onclick = () => $('kitBig').classList.add('hidden');
$('kitBig').addEventListener('click', e => { if (e.target.id === 'kitBig') $('kitBig').classList.add('hidden'); });
$('qfillTxt').textContent = QFILL;
$('showCards').innerHTML = SHOW.map((d, i) => card('q' + i, d[0], d[1])).join('');
$('aiCmp').innerHTML = CMP.map(([n, c, me, rows, when]) => `<div class="aic${me ? ' me' : ''}">
  <div class="aih"><i style="background:${c}"></i>${n}${me ? '<small>강사 시연</small>' : ''}</div>
  ${rows.map(([k, st, t]) => `<div class="air"><span class="aik">${k}</span><span class="aist ${ST[st][1]}">${ST[st][0]}</span><p>${t}</p></div>`).join('')}
  <div class="aiw">👍 ${when}</div></div>`).join('');
$('classCards').innerHTML = CLASS.map((d, i) => card('c' + i, d[0], d[1])).join('');
$('designCards').innerHTML = DESIGN.map((d, i) => card('d' + i, d[0], d[1])).join('');
$('featCards').innerHTML = FEAT.map((d, i) => card('f' + i, d[0], d[1])).join('');
$('subjCards').innerHTML = SUBJ.map(i => card('s' + i, LIB[i][1], magic(LIB[i][2]), LIB[i][0])).join('');

/* ---------------- 서랍: 자료실 / 막혔어요 ---------------- */
let drawer = null, libCat = '전체';
function openDrawer(kind){
  drawer = kind; $('drawer').classList.remove('hidden'); $('dBody').scrollTop = 0;
  document.querySelectorAll('[data-drawer]').forEach(b => b.classList.toggle('on', b.dataset.drawer === kind));
  if (kind === 'lib'){
    $('dTitle').textContent = '📚 주문서 자료실 · 복사하면 주문서엔 "HTML 파일 하나로"가 들어 있어요';
    const cats = ['전체', ...new Set(LIB.map(x => x[0])), '교과 자료'];
    $('dChips').innerHTML = cats.map(c => `<button data-cat="${esc(c)}" class="${c === libCat ? 'on' : ''}">${esc(c)}</button>`).join('');
    if (libCat === '교과 자료'){ $('dBody').innerHTML = KIT.map((k, i) => `<button class="pc" data-copy="k${i}"><small>${esc(k[0])}</small><b>${esc(k[1])}</b><p>${esc(k[2])}</p><span class="cp">자료+주문 복사</span></button>`).join(''); return; }
    $('dBody').innerHTML = LIB.map((x, i) => [x, i]).filter(([x]) => libCat === '전체' || x[0] === libCat).map(([x, i]) => card('L' + i, x[1], (x[0] === '기능' || x[0] === '심화' ? x[2] : magic(x[2])), x[0])).join('');
  } else {
    $('dTitle').textContent = '🛟 막혔을 때 · 코드를 고치지 말고 그대로 말하세요';
    $('dChips').innerHTML = '';
    $('dBody').innerHTML = ERR.map(e => `<div class="err"><b>${esc(e[0])}</b><p>${esc(e[1])}</p></div>`).join('');
  }
}
const closeDrawer = () => { drawer = null; $('drawer').classList.add('hidden'); document.querySelectorAll('[data-drawer]').forEach(b => b.classList.remove('on')); };

/* ---------------- 주소·QR ---------------- */
function updUrl(){
  const id = $('ghId').value.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
  const repo = $('ghRepo').value.trim().replace(/[^A-Za-z0-9._-]/g, '');
  const url = 'https://' + (id || '아이디') + '.github.io/' + (repo ? repo + '/' : '');
  $('ghUrl').textContent = url;
  $('qr').innerHTML = ''; $('qrHint').classList.toggle('hidden', !!id);
  if (id && window.QRCode) new QRCode($('qr'), {text:url, width:380, height:380, correctLevel: QRCode.CorrectLevel.M});
}
$('ghId').addEventListener('input', updUrl); $('ghRepo').addEventListener('input', updUrl);
$('ghCopy').onclick = () => copyText($('ghUrl').textContent);

/* ---------------- 클릭 모음 ---------------- */
async function stepCode(i){ const r = await fetch('steps/step' + (i + 1) + '.html'); if (!r.ok) throw new Error('load'); return r.text(); }
document.addEventListener('click', async e => {
  const t = e.target;
  const cp = t.closest('[data-copy]'); if (cp){ copyText(TEXTS[cp.dataset.copy] || ''); return; }
  const kc = t.closest('[data-kit]'); if (kc){ openKit(+kc.dataset.kit); return; }
  if (t.closest('[data-go-next]')){ go(cur + 1); return; }
  const gi = t.closest('[data-go-id]'); if (gi){ const k = slides.findIndex(x => x.id === gi.dataset.goId); if (k >= 0){ toolsBack = cur; go(k); } return; }
  if (t.closest('[data-go-tools]')){ const k = slides.findIndex(x => x.id === 'toolsSlide'); if (k >= 0){ toolsBack = cur; go(k); } return; }
  if (t.closest('[data-go-back]')){ go(toolsBack != null ? toolsBack : cur - 1); toolsBack = null; return; }
  const df = t.closest('[data-demo-file]'); if (df){ $('vTitle').textContent = df.dataset.title || '완성 예시'; $('vFrame').src = df.dataset.demoFile; $('viewer').classList.toggle('cmp', df.hasAttribute('data-big')); $('viewer').classList.remove('hidden'); return; }
  const dm = t.closest('[data-demo]'); if (dm){ const d = DEMOS[+dm.dataset.demo]; $('vTitle').textContent = d[1] + ' · "' + d[2] + '"'; $('vFrame').src = d[3]; $('viewer').classList.remove('hidden'); return; }
  const dr = t.closest('[data-drawer]'); if (dr){ drawer === dr.dataset.drawer ? closeDrawer() : openDrawer(dr.dataset.drawer); return; }
  const ct = t.closest('[data-cat]'); if (ct){ libCat = ct.dataset.cat; openDrawer('lib'); return; }
  const co = t.closest('[data-code]'); if (co){ try { copyText(await stepCode(+co.dataset.code)); } catch(_){ toast('코드를 불러오지 못했어요'); } return; }
  const fl = t.closest('[data-file]'); if (fl){
    try { const r = await fetch(fl.dataset.file); if (!r.ok) throw 0; const txt = await r.text();
      if (fl.dataset.fmode === 'copy') { copyText(txt); return; }
      const u = URL.createObjectURL(new Blob([txt], {type:'text/html'})); const a = document.createElement('a'); a.href = u; a.download = 'index.html'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); toast('index.html을 내려받았어요'); }
    catch(_){ toast('불러오지 못했어요'); }
    return;
  }
  const dn = t.closest('[data-down]'); if (dn){
    try { const txt = await stepCode(+dn.dataset.down); const u = URL.createObjectURL(new Blob([txt], {type:'text/html'})); const a = document.createElement('a'); a.href = u; a.download = 'index.html'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); toast('index.html을 내려받았어요'); }
    catch(_){ toast('내려받기가 막혔어요. 완성 코드 복사를 써 주세요'); }
    return;
  }
});
$('vClose').onclick = () => { $('viewer').classList.add('hidden'); $('viewer').classList.remove('cmp'); $('vFrame').src = 'about:blank'; $('vAlt').innerHTML = ''; };
$('dClose').onclick = closeDrawer;

/* ---------------- 06 세 화가 비교: 같은 주문(과학 라이브 슬라이드 → 인트로 덧칠) 결과 액자 3개, 누르면 크게 ---------------- */
const CMP_AI = [ // [키, 이름, 별명, 색, 한 줄]
  ['claude', 'Claude', '연출가', '#d97757', '개념을 이야기하는 인트로 · 한 장에 핵심만 크게'],
  ['gemini', 'Gemini', '꼼꼼한 수업 도우미', '#4f8cff', '눌러 보는 실험 버튼 · 기능이 많아요'],
  ['chatgpt', 'ChatGPT', '깔끔한 발표 자료', '#10a37f', '정돈된 카드 · 가볍고 반듯해요']
];
const cmpFile = (ai, sub = 'gas2') => 'apps/compare/' + sub + '-' + ai + '.html';
const CMP_SUB = [ // 다른 과목 장: [파일 앞말, 과목, 주제, {AI: 한 줄}]
  ['cpr', '체육', '심폐소생술', {claude:'심전도 선 인트로 · 핵심만 아주 크게', gemini:'박자 메트로놈 · 설명이 빽빽해요', chatgpt:'어두운 의료 느낌 카드 · 가벼워요'}],
  ['hanja', '한문', '그림에서 태어난 한자', {claude:'그림이 글자로 바뀌는 인트로', gemini:'해 뜨는 인트로 · 효과음까지', chatgpt:'글자가 궤도를 도는 인트로 · 퀴즈로 마무리'}]
];
function cmpFit(){ document.querySelectorAll('#cmpGal .cth, #cmpGal2 .cth').forEach(b => { const f = b.querySelector('iframe'); if (f) f.style.transform = `scale(${b.clientWidth / 1600})`; }); }
function cmpShow2(on){
  if (!on){ $('cmpGal2').innerHTML = ''; return; }
  $('cmpGal2').innerHTML = CMP_SUB.map(c => `<div class="crow"><div class="csub"><b>${c[1]}</b><span>${c[2]}</span></div>` + CMP_AI.map(a => `<button class="cfr" data-cmp-ai="${a[0]}" data-cmp-sub="${c[0]}">
    <div class="frame"><div class="cth"><iframe src="${cmpFile(a[0], c[0])}" title="${a[1]}가 만든 ${c[2]}" tabindex="-1"></iframe></div></div>
    <div class="clab"><b>${a[1]}</b><p>${c[3][a[0]]}</p></div></button>`).join('') + '</div>').join('');
  cmpFit();
}
function cmpShow(on){
  if (!on){ $('cmpGal').innerHTML = ''; return; } // 다른 장으로 가면 비워서 가볍게 (돌아오면 인트로가 처음부터)
  $('cmpGal').innerHTML = CMP_AI.map(a => `<button class="cfr" data-cmp-ai="${a[0]}">
    <div class="frame"><div class="cth"><iframe src="${cmpFile(a[0])}" title="${a[1]}가 만든 과학 라이브 슬라이드" tabindex="-1"></iframe></div></div>
    <div class="clab"><b>${a[1]}</b><em style="background:${a[3]}">${a[2]}</em></div><p>${a[4]}</p></button>`).join('');
  cmpFit();
}
function cmpOpen(ai, sub){
  const a = CMP_AI.find(x => x[0] === ai), c = CMP_SUB.find(x => x[0] === sub);
  $('vTitle').textContent = c ? c[1] + ' ' + c[2] + ' · ' + a[1] : a[1] + ' · ' + a[2];
  $('vFrame').src = cmpFile(ai, c ? sub : undefined);
  $('vAlt').innerHTML = CMP_AI.map(x => `<button data-cmp-alt="${x[0]}"${c ? ` data-cmp-sub="${sub}"` : ''} class="${x[0] === ai ? 'on' : ''}">${x[1]}</button>`).join('');
  $('viewer').classList.add('cmp'); $('viewer').classList.remove('hidden');
}
document.addEventListener('click', e => {
  const fr = e.target.closest('[data-cmp-ai]'); if (fr){ cmpOpen(fr.dataset.cmpAi, fr.dataset.cmpSub); return; }
  const al = e.target.closest('[data-cmp-alt]'); if (al){ cmpOpen(al.dataset.cmpAlt, al.dataset.cmpSub); return; }
});
addEventListener('resize', cmpFit);

/* ---------------- 넘기기 ---------------- */
const slides = [...document.querySelectorAll('.slide')];
let cur = 0, here = null; const listeners = [];
function render(){
  const pg = document.getElementById('pgNo'); if (pg) pg.textContent = (cur + 1) + ' / ' + slides.length;
  slides.forEach((s, j) => s.classList.toggle('on', j === cur));
  const cmpOn = slides[cur].id === 'aiCompare'; if (cmpOn !== !!$('cmpGal').firstChild) cmpShow(cmpOn);
  const cmpOn2 = slides[cur].id === 'aiCompare2'; if (cmpOn2 !== !!$('cmpGal2').firstChild) cmpShow2(cmpOn2);
  const ch = +slides[cur].dataset.ch; $('stage').dataset.tone = TONE[ch] || 'sun';
  const hereCh = here == null ? -1 : +slides[here].dataset.ch;
  $('chips').innerHTML = CH.map((c, j) => `<button class="chip${j === ch ? ' on' : ''}${j === hereCh && here !== cur ? ' here' : ''}" data-chip="${j}"><b>${c[0]}</b>${c[1]}</button>`).join('');
  $('dots').innerHTML = slides.map((s, j) => `<i data-dot="${j}" class="${j === cur ? 'on' : ''}${j === here && here !== cur ? ' here' : ''}" title="${j + 1}장"></i>`).join('');
  $('metaline').innerHTML = slides[cur].dataset.meta || '';
}
function go(i, remote){
  i = Math.max(0, Math.min(slides.length - 1, i));
  if (i === cur && !remote) return;
  cur = i; render();
  if (!remote) listeners.forEach(f => f(cur));
}
$('chips').addEventListener('click', e => { const b = e.target.closest('[data-chip]'); if (b) go(slides.findIndex(s => +s.dataset.ch === +b.dataset.chip)); });
$('dots').addEventListener('click', e => { const b = e.target.closest('[data-dot]'); if (b) go(+b.dataset.dot); });
$('prev').onclick = () => go(cur - 1); $('next').onclick = () => go(cur + 1);
let toolsBack = null;
/* ---------------- 어디서나 큰 QR: 연수 웹앱 주소 + 이 장의 링크 + 직접 넣은 주소 ---------------- */
const absUrl = u => { try { const x = new URL(u, location.href); return /^https?:$/.test(x.protocol) ? x.href : null; } catch(e){ return null; } };
function qrTargets(){
  const home = location.origin + location.pathname, list = [['연수 웹앱 (참가자 입장)', home]];
  const sl = slides[cur], add = (t, u) => { u = absUrl(u); if (u && !list.some(x => x[1] === u)) list.push([String(t || '').trim().slice(0, 30) || u.replace(/^https?:\/\//, ''), u]); };
  sl.querySelectorAll('[data-demo]').forEach(b => { const x = DEMOS[+b.dataset.demo]; if (x) add(x[1] + ' (공유 링크)', x[0]); });
  sl.querySelectorAll('a[href]:not([download])').forEach(a => {
    if (a.href.startsWith('javascript')) return;
    const tool = a.closest('.tool'), nm = tool && tool.querySelector(':scope > b') ? tool.querySelector(':scope > b').textContent.replace(/^\S+\s/, '') : '';
    add(a.dataset.qr || (nm ? nm + ' · ' + a.textContent.replace(/[⬇🌐]/g, '').trim() : a.textContent), a.getAttribute('href'));
  });
  sl.querySelectorAll('[data-demo-file]').forEach(b => add(b.dataset.title || '완성 예시', b.dataset.demoFile));
  sl.querySelectorAll('[data-file]:not([data-fmode])').forEach(b => { if (/\.html?$/.test(b.dataset.file)) add(b.textContent.replace(/받기|index\.html/g, '').trim() || '예시 앱', b.dataset.file); });
  sl.querySelectorAll('iframe[src]').forEach(f => f.closest('[data-demo]') || add(f.title || '예시 앱', f.getAttribute('src').split('?')[0]));
  const gh = sl.querySelector('#ghUrl'); if (gh && $('ghId') && $('ghId').value.trim()) add('내 웹앱 주소', gh.textContent.trim());
  return list;
}
function showQr(t, u){
  $('qrBigT').textContent = t; $('qrBigU').textContent = u.replace(/^https?:\/\//, ''); $('qrGo').href = u;
  const box = $('qrBigCode'); box.innerHTML = '';
  if (window.QRCode) new QRCode(box, {text:u, width:520, height:520, correctLevel: QRCode.CorrectLevel.M}); else box.textContent = u;
  document.querySelectorAll('#qrList button').forEach(b => b.classList.toggle('on', b.dataset.u === u));
}
function openQr(){
  const list = qrTargets();
  $('qrList').innerHTML = list.length > 1 ? list.map(([t, u]) => `<button class="pill w" data-u="${esc(u)}" data-t="${esc(t)}">${esc(t)}</button>`).join('') : '';
  showQr(...list[0]);
  $('qrBig').classList.remove('hidden');
}
$('qrOpen').onclick = openQr;
$('qrList').onclick = e => { const b = e.target.closest('[data-u]'); if (b) showQr(b.dataset.t, b.dataset.u); };
$('qrMake').onclick = () => { let v = $('qrIn').value.trim(); if (!v) return; if (!/^https?:\/\//.test(v)) v = 'https://' + v; const u = absUrl(v); if (u){ showQr('내가 넣은 주소', u); } };
$('qrIn').addEventListener('keydown', e => { if (e.key === 'Enter') $('qrMake').click(); });
$('qrX').onclick = () => $('qrBig').classList.add('hidden');
$('qrBig').onclick = e => { if (e.target === $('qrBig')) $('qrBig').classList.add('hidden'); };

addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('input,textarea,select')) return;
  if (e.key === 'Escape'){ $('vClose').click(); closeDrawer(); $('qrBig').classList.add('hidden'); $('kitBig').classList.add('hidden'); return; }
  if (!$('viewer').classList.contains('hidden')) return; // 크게 보는 중엔 장 넘기지 않기
  if (e.key === 'ArrowRight' || e.key === 'PageDown'){ e.preventDefault(); go(cur + 1); }
  if (e.key === 'ArrowLeft' || e.key === 'PageUp'){ e.preventDefault(); go(cur - 1); }
});
function fit(){ const s = Math.min(innerWidth / 1920, innerHeight / 1080); $('stage').style.transform = `translate(-50%,-50%) scale(${s})`; }
addEventListener('resize', fit); fit(); render();
/* 주소 끝 #15 처럼 장 번호를 붙이면 그 장부터 열기 (혼자 다시 하기 정리본에서 씀) */
const hashSlide = () => { const m = /^#(\d{1,2})$/.exec(location.hash); return m ? +m[1] - 1 : null; };
if (hashSlide() != null) go(hashSlide());
addEventListener('hashchange', () => { if (hashSlide() != null) go(hashSlide()); });

window.DECK = {
  get cur(){ return cur; }, count: slides.length,
  go, onMove: f => listeners.push(f),
  setHere(i){ here = i; render(); },
  liveOf: i => slides[i] && slides[i].dataset.live != null ? +slides[i].dataset.live : null,
  slideOfLive: n => slides.findIndex(s => s.dataset.live != null && +s.dataset.live === n),
  chName: i => { const c = CH[+slides[i].dataset.ch]; return c ? c[0] + ' ' + c[1] : ''; },
  toast, stage: $('stage'), botl: $('botl'), topr: $('topr')
};
})();
