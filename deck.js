/* ============================================================
   연수 슬라이드: 내용 데이터 + 넘기기
   live.js 가 window.DECK 를 써서 강사·참가자 화면을 함께 넘깁니다.
   ============================================================ */
(function(){
const C = window.LIVE_CONFIG || {};
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------------- 내용 ---------------- */
const CH = [['00','입장'],['01','체험'],['02','기초'],['03','첫 웹앱'],['04','덧칠'],['05','전시'],['06','나만의 전시관'],['07','마무리']];
const COND = `[개발 조건]
- HTML, CSS, JavaScript를 하나의 index.html 파일에 작성해 줘.
- React, npm, 외부 API, 서버를 사용하지 마.
- 별도의 프로그램 설치 없이 브라우저에서 실행되게 해 줘.
- GitHub Pages에 바로 배포할 수 있도록 만들어 줘.
- 생략 없이 전체 코드를 제공해 줘.`;
const FIRST = `나는 코딩을 전혀 모르는 학교 교사야.

수업 시간에 사용할 랜덤 발표자 뽑기 웹앱을 만들어 줘.

[기능]
- 학생 수를 입력할 수 있게 해 줘.
- 버튼을 누르면 학생 번호를 무작위로 뽑아 줘.
- 이미 뽑힌 번호는 제외해 줘.
- 초기화 버튼을 만들어 줘.

[디자인]
- 전자칠판에서 잘 보이도록 글씨를 크게 해 줘.
- 깔끔하고 세련된 디자인으로 만들어 줘.`;
const HOME = `내 수업 도구를 모아 보여 주는 메뉴판 홈페이지를 만들어 줘.

[링크할 웹앱]
- picker.html : 발표자 뽑기
- timer.html : 수업 타이머
- quiz.html : 복습 퀴즈

[디자인]
- 큰 카드 모양 버튼으로, 누르면 그 웹앱이 열리게 해 줘.
- 맨 위에 '○○○ 선생님의 수업 도구' 제목.
- 전자칠판과 휴대폰 모두에서 보기 좋게.`;
const PLAN = [
  ['0–10', '내가 만든 웹앱 구경', '00 입장 · 01 체험'],
  ['10–20', '웹앱의 원리와 바이브 코딩', '02 기초'],
  ['20–40', '첫 웹앱: 발표자 뽑기', '03 공통 실습'],
  ['40–55', '디자인·기능 덧칠하기', '04 개별 실습'],
  ['55–60', '쉬는 시간 ☕', '', 'rest'],
  ['60–85', 'GitHub Pages로 전시하기', '05 공통 실습'],
  ['85–105', '나만의 교과 웹앱', '06 선택 실습'],
  ['105–115', '여러 앱을 한 전시실에', '06 강사 시연'],
  ['115–120', '내 주소 나누기', '07 마무리']
];
const DEMOS = [
  ['examples/1-random-picker.html','발표자 뽑기','이름을 넣고 뽑기, 뽑힌 학생 제외'],
  ['examples/2-class-timer.html','수업 타이머','1·3·5·10분, 끝나면 소리'],
  ['examples/3-group-maker.html','모둠 편성기','모둠 수로 나누고 결과 복사'],
  ['examples/4-quiz.html','우리 반 퀴즈','한 줄씩 넣으면 4지선다 퀴즈']
];
const MAP = [
  ['📝','주문하기','프롬프트 보내기'],['🖌️','덧칠하기','말로 고치기'],['🖼️','액자에 넣기','index.html로 저장'],
  ['🗄️','보관함에 맡기기','GitHub에 올리기'],['🧱','벽에 걸기','Pages 켜기 = 배포'],['🗺️','위치 알리기','주소·QR 나누기'],['🔄','바꿔 걸기','고쳐서 다시 올리기']
];
const AIS = {
  Claude: ['claude.ai에서 새 채팅','공통 주문서 붙여 넣고 보내기','오른쪽 아티팩트 창에서 바로 실행','오른쪽 위에서 복사·다운로드','한도에 걸리면 코드를 복사해 Gemini에서 "이 코드에서 이어서 고칠 거야"'],
  Gemini: ['gemini.google.com에서 새 채팅','입력창 + (또는 도구)에서 <b>캔버스 켜기</b>','주문서 붙여 넣고 보내면 오른쪽에 앱 실행','캔버스 오른쪽 위 <b>코드</b> → Ctrl+A → Ctrl+C'],
  ChatGPT: ['chatgpt.com에서 새 채팅','공통 주문서 붙여 넣고 보내기','캔버스로 열리면 미리 보기로 실행','코드 블록 오른쪽 위 복사','끊기면 "이어서 계속 써 줘"']
};
const LAB = [
  {t:'번호 뽑기', h:'가장 작은 그림', p:'30명 중에서 학생 번호 하나를 무작위로 뽑는 웹앱을 만들어 줘. 번호는 화면 가운데에 아주 크게 보여 줘.', tip:'<b>첫 주문이에요.</b> 버튼 하나, 숫자 하나면 충분해요.', first:true},
  {t:'학생 수 입력', h:'우리 반 어디서나', p:'학생 수를 입력하는 칸을 넣고, 입력한 숫자 안에서만 뽑게 해 줘.', tip:'<b>덧칠이에요.</b> 입력 칸 하나로 어느 반에서나 쓰는 앱이 돼요.'},
  {t:'중복 방지', h:'뽑힌 번호는 다시 안 나오게', p:'이미 뽑힌 번호는 다시 안 나오게 하고, 뽑힌 번호를 아래에 순서대로 보여 줘. 처음부터 다시 하는 초기화 버튼도 넣어 줘.', tip:'<b>공통 주문서로 만들었다면</b> 여기까지 이미 되어 있어요.'},
  {t:'룰렛과 소리', h:'두근두근 돌아가게', p:'뽑기를 누르면 숫자가 룰렛처럼 빠르게 바뀌다가 점점 느려지며 멈추게 해 줘. 바뀔 때 똑딱 소리, 멈출 때 딩동 소리가 나게 하고, 소리 켜기 체크박스를 넣어 줘.', tip:'<b>소리가 안 나면</b> 화면을 한 번 클릭한 뒤 다시 눌러 보세요.'},
  {t:'학급별 저장', h:'반마다 따로 기억하게', p:'학급을 여러 개 만들 수 있게 해 줘. 학급마다 학생 수와 뽑힌 번호를 브라우저(localStorage)에 저장해서, 창을 닫았다 열어도 그대로 남게 해 줘.', tip:'<b>저장은 그 컴퓨터의 서랍에만</b> 남아요. 다른 기기와 나누려면 구글 시트 연동(심화).'}
];
const DESIGN = [
  ['색 바꾸기','배경은 진한 남색, 버튼은 노란색으로 바꿔 줘.'],
  ['글씨 크게','뽑힌 번호를 지금보다 두 배 크게 해서 교실 뒤에서도 보이게 해 줘.'],
  ['전체 화면',"'전체 화면' 버튼을 넣어서 누르면 화면 가득 보이게 해 줘."],
  ['축하 효과','번호가 뽑히면 색종이 폭죽이 터지게 해 줘.'],
  ['휴대폰에서도','휴대폰에서도 버튼이 크고 화면이 잘 맞게 해 줘.']
];
const FEAT = [
  ['여러 명 뽑기','한 번에 뽑을 인원 수를 고르는 칸을 넣어 줘.'],
  ['이름으로','번호 대신 학생 이름을 줄마다 붙여 넣으면 이름으로 뽑게 해 줘.'],
  ['제외 번호','결석한 번호를 쉼표로 적으면 그 번호는 빼고 뽑게 해 줘.'],
  ['모둠 뽑기','번호 대신 1모둠~6모둠 중에서 뽑는 모드를 추가해 줘.'],
  ['기록 복사','뽑힌 순서를 한 줄로 복사하는 버튼을 넣어 줘.']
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
  ['기능','저장 기능 더하기','지금 웹앱에 입력한 내용이 브라우저(localStorage)에 저장되어 창을 닫았다 열어도 남게 해 줘.'],
  ['기능','타이머 더하기','지금 웹앱 위쪽에 1분, 3분, 5분 타이머를 작게 넣어 줘. 끝나면 소리가 나게.'],
  ['기능','인쇄 모드',"'인쇄' 버튼을 넣고, 인쇄할 때는 버튼과 입력 칸은 빼고 결과만 나오게 해 줘."],
  ['기능','엑셀에서 붙여넣기','엑셀에서 복사한 표를 붙여 넣으면 줄과 칸을 알아서 나눠 읽게 해 줘.'],
  ['심화','구글 시트로 응답 받기','내 퀴즈 웹앱에서 학생이 다 풀면 번호, 점수, 제출 시간이 구글 시트에 한 줄씩 쌓이게 하고 싶어.\n1. 구글 시트 Apps Script에 붙여넣을 코드(doPost)를 줘.\n2. 웹 앱으로 배포하는 방법을 순서대로 쉽게 알려 줘.\n3. 배포 주소를 알려 주면 퀴즈 코드를 어떻게 고칠지도 알려 줘.']
];
const SUBJ = [0, 2, 4, 5, 6, 8]; // 06 장에 보여 줄 교과 주문서
const ERR = [
  ['AI가 React나 여러 파일로 만들었어요','"React 없이 HTML, CSS, JavaScript를 index.html 하나에 넣어서 다시 만들어 줘."'],
  ['코드가 중간에 끊겼어요','"이어서 계속 써 줘." 그래도 끊기면 "생략 없이 전체 코드를 다시 줘."'],
  ['버튼을 눌러도 아무 일이 없어요',"\"'뽑기' 버튼을 눌러도 아무 변화가 없어. 고쳐 줘.\" 빨간 오류 문구가 있으면 그대로 붙여 넣기."],
  ['화면이 하얗게만 나와요','"미리보기가 하얗게 나와. index.html 하나로 다시 만들어 줘."'],
  ['저장한 파일의 한글이 깨져요','메모장 저장 때 인코딩을 UTF-8로. 그래도 깨지면 "meta charset UTF-8을 넣어 줘."'],
  ['파일이 메모장으로 열려요',"파일 형식을 '모든 파일'로, 이름 끝이 .html인지 확인. index.html.txt가 되면 안 돼요."],
  ['고치다가 더 나빠졌어요','"방금 수정 전으로 되돌려 줘." Claude는 아티팩트 위 버전 화살표로도 되돌려요.'],
  ['사용량 한도에 걸렸어요','지금까지의 코드를 복사해 다른 AI에 붙여 넣고 "이 코드에서 이어서 고칠 거야." 또는 03의 단계별 완성본 받기.'],
  ['GitHub에서 404가 나와요','1~2분 기다린 뒤 새로 고침. 파일 이름이 소문자 index.html인지, Pages에서 main이 저장됐는지 확인.'],
  ['바꾼 내용이 주소에 안 보여요','같은 이름으로 다시 올렸는지 확인하고 Ctrl+F5. 반영까지 1~2분.'],
  ['GitHub가 끝내 안 돼요','비상구 Netlify Drop: app.netlify.com/drop 상자에 폴더째 끌어다 놓기 → 이메일 인증 → 공유 창에서 Public.'],
  ['말로 설명하기 어려워요','화면을 캡처해 첨부하고 "빨간 동그라미 부분을 이렇게 고쳐 줘."']
];

/* ---------------- 복사·알림 ---------------- */
const TEXTS = {first: FIRST + '\n\n' + COND, home: HOME + '\n\n' + COND};
let toastT;
function toast(m){ const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 1800); }
async function copyText(text){
  try { await navigator.clipboard.writeText(text); toast('복사했어요. AI 대화창에 붙여 넣으세요'); }
  catch(e){ const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch(_){} ta.remove(); toast(ok ? '복사했어요. AI 대화창에 붙여 넣으세요' : '복사가 막혔어요. 글을 드래그해 복사해 주세요'); }
}
const withEnd = t => t + ' 전체 코드를 생략 없이 줘.';
const card = (key, title, text, sub) => { TEXTS[key] = text; return `<button class="pc" data-copy="${key}">${sub ? `<small>${esc(sub)}</small>` : ''}<b>${esc(title)}</b><p>${esc(text.split('\n')[0])}</p><span class="cp">복사</span></button>`; };

/* ---------------- 장 채우기 ---------------- */
$('brand').textContent = (C.SCHOOL ? C.SCHOOL.replace(/학교$/, '') + ' ' : '') + '웹앱 갤러리';
$('coverKick').textContent = (C.SCHOOL ? C.SCHOOL + ' ' : '') + '선생님들을 위한 120분';
document.title = (C.SCHOOL ? C.SCHOOL + ' ' : '') + (C.TITLE || '웹앱 만들기 연수');
$('plan').innerHTML = PLAN.map(p => `<div class="${p[3] || ''}"><span class="t">${p[0]}</span><span class="w">${esc(p[1])}<small>${esc(p[2])}</small></span></div>`).join('');
$('demoWall').innerHTML = DEMOS.map((d, i) => `<button data-demo="${i}"><div class="frame"><iframe src="${d[0]}" tabindex="-1" loading="lazy" title="${esc(d[1])}"></iframe></div><b>${esc(d[1])}</b><span>${esc(d[2])}</span></button>`).join('');
$('metaMap').innerHTML = MAP.map(m => `<div class="m"><div class="frame">${m[0]}</div><b>${esc(m[1])}</b><span>${esc(m[2])}</span></div>`).join('');
$('firstTxt').innerHTML = esc(FIRST) + '\n\n<span class="cond">' + esc(COND) + '</span>';
$('homeTxt').innerHTML = esc(HOME) + '\n\n<span class="cond">' + esc(COND) + '</span>';
$('aiCols').innerHTML = Object.entries(AIS).map(([k, v], i) => `<div class="col${i === 0 ? ' me' : ''}"><h3>${k}</h3><div class="who">${i === 0 ? '강사 시연' : '선생님 실습'}</div><ol>${v.map(s => `<li>${s}</li>`).join('')}</ol></div>`).join('');
$('designCards').innerHTML = DESIGN.map((d, i) => card('d' + i, d[0], withEnd(d[1]))).join('');
$('featCards').innerHTML = FEAT.map((d, i) => card('f' + i, d[0], withEnd(d[1]))).join('');
$('subjCards').innerHTML = SUBJ.map(i => card('s' + i, LIB[i][1], LIB[i][2] + '\n\n' + COND, LIB[i][0])).join('');

document.querySelectorAll('.slide.lab').forEach(sec => {
  const i = +sec.dataset.lab, L = LAB[i];
  TEXTS['lab' + i] = L.first ? L.p + '\n\n' + COND : withEnd(L.p);
  sec.dataset.meta = L.first ? '<b>비유</b> 첫 주문서 = 무엇을, 누구를 위해, 어떻게' : '<b>비유</b> 덧칠 = 처음부터 다시 그리지 않고 지금 그림에 더하기';
  sec.innerHTML = `<div class="labg"><div>
    <div class="kick">03 첫 웹앱 · 발표자 뽑기</div>
    <div class="steps6">${['① 번호 뽑기','② 학생 수','③ 중복 방지','④ 룰렛','⑤ 저장','⑥ 전시'].map((s, j) => `<span class="${j < i ? 'done' : j === i ? 'on' : ''}">${s}</span>`).join('')}</div>
    <h2>${esc(L.h)}</h2>
    <div class="order"><span class="tag">${L.first ? '처음 보내는 주문' : '같은 대화에 이어서 주문'}</span><button class="copy" data-copy="lab${i}">복사</button><p>${esc(L.p)}</p></div>
    <p class="tip">${L.tip}</p>
    <div class="row"><button class="pill w" data-code="${i}">완성 코드 복사</button><button class="pill w" data-down="${i}">index.html 내려받기</button></div>
  </div><div class="frame"><iframe src="steps/step${i + 1}.html" title="${i + 1}단계 완성본" loading="lazy"></iframe></div></div>`;
});

/* ---------------- 서랍: 자료실 / 막혔어요 ---------------- */
let drawer = null, libCat = '전체';
function openDrawer(kind){
  drawer = kind; $('drawer').classList.remove('hidden'); $('dBody').scrollTop = 0;
  document.querySelectorAll('[data-drawer]').forEach(b => b.classList.toggle('on', b.dataset.drawer === kind));
  if (kind === 'lib'){
    $('dTitle').textContent = '📚 주문서 자료실 · 복사하면 [개발 조건]이 함께 붙어요';
    const cats = ['전체', ...new Set(LIB.map(x => x[0]))];
    $('dChips').innerHTML = cats.map(c => `<button data-cat="${esc(c)}" class="${c === libCat ? 'on' : ''}">${esc(c)}</button>`).join('');
    $('dBody').innerHTML = LIB.map((x, i) => [x, i]).filter(([x]) => libCat === '전체' || x[0] === libCat).map(([x, i]) => card('L' + i, x[1], x[2] + (x[0] === '기능' || x[0] === '심화' ? '' : '\n\n' + COND), x[0])).join('');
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
  const dm = t.closest('[data-demo]'); if (dm){ const d = DEMOS[+dm.dataset.demo]; $('vTitle').textContent = d[1]; $('vFrame').src = d[0]; $('viewer').classList.remove('hidden'); return; }
  const dr = t.closest('[data-drawer]'); if (dr){ drawer === dr.dataset.drawer ? closeDrawer() : openDrawer(dr.dataset.drawer); return; }
  const ct = t.closest('[data-cat]'); if (ct){ libCat = ct.dataset.cat; openDrawer('lib'); return; }
  const co = t.closest('[data-code]'); if (co){ try { copyText(await stepCode(+co.dataset.code)); } catch(_){ toast('코드를 불러오지 못했어요'); } return; }
  const dn = t.closest('[data-down]'); if (dn){
    try { const txt = await stepCode(+dn.dataset.down); const u = URL.createObjectURL(new Blob([txt], {type:'text/html'})); const a = document.createElement('a'); a.href = u; a.download = 'index.html'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); toast('index.html을 내려받았어요'); }
    catch(_){ toast('내려받기가 막혔어요. 완성 코드 복사를 써 주세요'); }
    return;
  }
});
$('vClose').onclick = () => { $('viewer').classList.add('hidden'); $('vFrame').src = 'about:blank'; };
$('dClose').onclick = closeDrawer;

/* ---------------- 넘기기 ---------------- */
const slides = [...document.querySelectorAll('.slide')];
let cur = 0, here = null; const listeners = [];
function render(){
  slides.forEach((s, j) => s.classList.toggle('on', j === cur));
  const ch = +slides[cur].dataset.ch, hereCh = here == null ? -1 : +slides[here].dataset.ch;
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
addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('input,textarea,select')) return;
  if (e.key === 'Escape'){ $('vClose').click(); closeDrawer(); return; }
  if (e.key === 'ArrowRight' || e.key === 'PageDown'){ e.preventDefault(); go(cur + 1); }
  if (e.key === 'ArrowLeft' || e.key === 'PageUp'){ e.preventDefault(); go(cur - 1); }
});
function fit(){ const s = Math.min(innerWidth / 1920, innerHeight / 1080); $('stage').style.transform = `translate(-50%,-50%) scale(${s})`; }
addEventListener('resize', fit); fit(); render();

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
