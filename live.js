/* ============================================================
   실시간 연동 층
   - 참가자: 번호 입장, 강사 따라 이동, 다 했어요, 도와주세요, 앞을 봐 주세요, 이해도 체크
   - 강사(주소 끝 ?host): 함께 이동, 가리기, 이해도 체크, 현황판
   설정은 config.js 한 곳에 있습니다.
   ============================================================ */
(function(){
const C = window.LIVE_CONFIG || {};
const FULL_TITLE = [C.SCHOOL, C.TITLE].filter(Boolean).join(' ');
const SEATS = C.SEATS || 30;
const params = new URLSearchParams(location.search);
const isHost = params.has('host') || location.hash === '#host';
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const now = () => Date.now();
const toast = m => (window.siteToast ? window.siteToast(m) : null);

/* 연수 진행 단계 (홈페이지 메뉴와 연결). sec: 홈페이지 구역, sub: 03의 발표자 뽑기 단계 */
const STEPS = [
  {sec:'s1', t:'웹앱 체험하기',        d:'예시 앱을 눌러 보고, 오늘 만들 크기 느껴 보기'},
  {sec:'s3', sub:0, t:'① 번호 뽑기',   d:'공통 프롬프트로 첫 웹앱 만들기'},
  {sec:'s3', sub:1, t:'② 학생 수 입력', d:'우리 반 학생 수만큼만 뽑히게 덧칠하기'},
  {sec:'s3', sub:2, t:'③ 중복 방지',    d:'한 번 뽑힌 번호는 다시 안 나오게'},
  {sec:'s3', sub:3, t:'④ 룰렛과 소리',  d:'두근두근 돌아가는 효과 더하기'},
  {sec:'s3', sub:4, t:'⑤ 학급별 저장',  d:'반마다 따로 기억하게 하기'},
  {sec:'s4', t:'디자인·기능 고치기',   d:'색·글꼴·원하는 기능 한 가지 더하기'},
  {sec:'s5', t:'index.html로 저장',    d:'완성한 그림을 액자에 넣기'},
  {sec:'s5', t:'GitHub에 올리기',      d:'보관함에 맡기고 일지에 서명(Commit)'},
  {sec:'s5', t:'Pages 켜기',           d:'전시장 벽에 걸기'},
  {sec:'s5', t:'내 주소 열어 보기',    d:'아이디.github.io/저장소이름/ 이 열리면 성공!'},
  {sec:'s6', t:'나만의 홈페이지 (선택)', d:'여러 앱을 한 홈페이지로 묶기'}
];
const GROUP = {s1:'01 웹앱 체험', s3:'03 첫 웹앱 · 발표자 뽑기', s4:'04 업그레이드', s5:'05 인터넷에 배포하기', s6:'06 나만의 홈페이지'};
const SEC_NAME = {top:'처음', s1:'01 웹앱 체험', s2:'02 웹앱의 기초', s3:'03 첫 웹앱', s4:'04 업그레이드', s5:'05 배포하기', s6:'06 나만의 홈페이지', s7:'07 프롬프트 자료실', s8:'08 오류 해결', more:'더 배우기'};
const ANS = {done:'다 만들었어요', doing:'하는 중이에요', lost:'모르겠어요'};
const LOOK_PRESETS = ['앞을 봐 주세요', '잠깐 손 떼고 화면 봐 주세요', '쉬는 시간이에요 ☕ 5분 뒤에 만나요'];

function stageOf(sec, sub){
  if (sec === 's1') return 0;
  if (sec === 's3') return sub == null ? 1 : (sub >= 5 ? 7 : 1 + sub);
  if (sec === 's4') return 6;
  if (sec === 's5') return 7;
  if (sec === 's6') return 11;
  return null;
}
const stepName = i => i < 0 ? '시작 전' : STEPS[i] ? STEPS[i].t : '';
const pct = s => Math.round(((s.step ?? -1) + 1) / STEPS.length * 100);

/* ---------------- 저장 장치: Firebase 또는 체험 모드 ---------------- */
function showErr(e){
  let b = $('lvErr');
  if (!b){ b = document.createElement('div'); b.id = 'lvErr'; b.className = 'lv-err'; b.onclick = () => b.remove(); document.body.appendChild(b); }
  const perm = /permission/i.test((e && (e.code || e.message)) || '');
  b.textContent = perm
    ? (isHost ? '저장이 거절됐어요(권한). 강사 로그인을 확인해 주세요. (눌러서 닫기)' : '저장이 거절됐어요. 번호를 다시 골라 주세요. (눌러서 닫기)')
    : '저장하지 못했어요: ' + ((e && e.message) || e) + ' (눌러서 닫기)';
}

function demoStore(){
  const KEY = 'live-demo-' + C.ROOM, subs = [];
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch(e){ return {}; } };
  const get = (o, p) => p.split('/').filter(Boolean).reduce((a, k) => a == null ? undefined : a[k], o);
  const fire = () => { const r = read(); subs.forEach(s => s.cb(get(r, s.p) ?? null)); };
  function put(p, v){
    const r = read(), ks = p.split('/').filter(Boolean); let o = r;
    for (let i = 0; i < ks.length - 1; i++){ if (typeof o[ks[i]] !== 'object' || o[ks[i]] === null) o[ks[i]] = {}; o = o[ks[i]]; }
    if (v == null) delete o[ks[ks.length - 1]]; else o[ks[ks.length - 1]] = v;
    try { localStorage.setItem(KEY, JSON.stringify(r)); } catch(e){}
    fire(); return Promise.resolve();
  }
  addEventListener('storage', e => { if (e.key === KEY) fire(); });
  let uid; try { uid = sessionStorage.lvuid || (sessionStorage.lvuid = 'u' + Math.random().toString(36).slice(2, 9)); } catch(e){ uid = 'u' + Math.random().toString(36).slice(2, 9); }
  return { mode:'demo', uid, ready: Promise.resolve(),
    on(p, cb){ subs.push({p, cb}); cb(get(read(), p) ?? null); },
    set: put, update(p, o){ Object.entries(o).forEach(([k, v]) => put(p + '/' + k, v)); return Promise.resolve(); },
    remove: p => put(p, null), presence(){}, startAnon(){},
    isTeacher: async () => true, hostLogin: async () => true, email: () => '' };
}

function fbStore(){
  firebase.initializeApp(C.FIREBASE);
  const db = firebase.database(), auth = firebase.auth();
  const base = 'training/' + C.ROOM;
  const ref = p => db.ref(base + '/' + p);
  const warn = e => { showErr(e); throw e; };
  const st = { mode:'live', uid:null };
  st.ready = new Promise(res => auth.onAuthStateChanged(u => { if (u){ st.uid = u.uid; res(); } }));
  st.startAnon = () => auth.currentUser ? null : auth.signInAnonymously().catch(showErr);
  st.on = (p, cb) => ref(p).on('value', s => cb(s.val()));
  st.set = (p, v) => ref(p).set(v).catch(warn);
  st.update = (p, o) => ref(p).update(o).catch(warn);
  st.remove = p => ref(p).remove().catch(warn);
  st.presence = p => db.ref('.info/connected').on('value', s => {
    if (!s.val()) return;
    ref(p).onDisconnect().update({online:false});
    ref(p).update({online:true, at: firebase.database.ServerValue.TIMESTAMP}).catch(() => {});
  });
  // 강사인지 확인: 방 전체를 읽어 보고, 규칙이 허락하면 강사입니다.
  st.isTeacher = async () => {
    const u = auth.currentUser; if (!u || u.isAnonymous) return false;
    try { await db.ref(base).once('value'); return true; } catch(e){ return false; }
  };
  st.hostLogin = async () => {
    if (await st.isTeacher()) return true;
    await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
    return st.isTeacher();
  };
  st.email = () => (auth.currentUser && auth.currentUser.email) || '';
  return st;
}

let store, seats = {}, control = {}, answers = {};

/* ---------------- 공통 화면 조각 ---------------- */
function mount(html){ const d = document.createElement('div'); d.innerHTML = html.trim(); const el = d.firstChild; document.body.appendChild(el); return el; }
function badgeHtml(){ return store.mode === 'live' ? '<span class="lv-badge live">● 실시간</span>' : '<span class="lv-badge">체험 모드</span>'; }

function lookLayer(){
  mount(`<div class="lv-look lv-hidden" id="lvLook"><div class="e">👀</div><h2 id="lvLookMsg">앞을 봐 주세요</h2><p>강사 선생님이 화면을 열어 주면 다시 이어서 할 수 있어요.</p></div>`);
}
function markHere(){
  document.querySelectorAll('nav.top a').forEach(a => a.classList.toggle('lv-here', !!control.sec && a.getAttribute('href') === '#' + control.sec));
}
function goSec(sec, sub){
  const el = document.getElementById(sec); if (el) el.scrollIntoView({behavior:'smooth', block:'start'});
  if (sec === 's3' && sub != null && window.siteShowStep) window.siteShowStep(Math.min(sub, 5));
}

/* ================= 참가자 ================= */
let myNum = null, follow = true, lastMove = null;
const SAVE = 'live-me-' + C.ROOM;

function participantUI(){
  document.body.classList.add('lv-on');
  lookLayer();
  mount(`<div class="lv-bar" id="lvBar">
    <div class="lv-num" id="lvNum">?</div>
    <div class="lv-mid"><small id="lvWho">번호를 골라 입장해 주세요</small><b id="lvNext"></b></div>
    <button class="lv-b y lv-hidden" id="lvDone">다 했어요</button>
    <button class="lv-b" id="lvList">내 진행</button>
    <button class="lv-b lv-hidden" id="lvHelp">🙋 도와주세요</button>
    <button class="lv-b" id="lvFollow" title="강사 화면을 따라 자동으로 이동">따라가기 켬</button>
    <button class="lv-b w" id="lvJoinOpen">번호로 입장</button>
    ${badgeHtml()}
  </div>`);
  mount(`<div class="lv-modal lv-hidden" id="lvJoin"><div class="lv-card">
    <p class="lv-note" style="color:var(--blue);font-weight:700">${esc((C.SCHOOL ? C.SCHOOL + ' ' : '') + '선생님들, 반갑습니다 👋')}</p>
    <h2>내 번호를 눌러 주세요</h2>
    <p class="lv-note">자리에 붙은 번호를 고르면 됩니다. 회색 번호는 이미 다른 선생님이 들어온 자리예요.</p>
    <div class="lv-seats" id="lvSeats"></div>
    <div class="lv-row"><input id="lvName" maxlength="10" placeholder="이름 (선택, 예: 김선생)"><button class="lv-b y" id="lvJoinBtn" disabled>입장하기</button></div>
    <p class="lv-note" id="lvJoinMsg" style="margin-top:8px"></p>
    <button class="lv-b" id="lvSkip" style="margin-top:10px;background:var(--panel);color:var(--ink)">먼저 둘러보기</button>
  </div></div>`);
  mount(`<div class="lv-modal lv-hidden" id="lvSteps"><div class="lv-card">
    <div class="lv-row" style="justify-content:space-between;align-items:center"><h2 style="margin:0">내 진행</h2><button class="lv-b" id="lvStepsX">닫기</button></div>
    <p class="lv-note">한 단계를 마치면 <b>다 했어요</b>를 눌러 주세요. 강사 화면에 바로 보입니다. 단계 이름을 누르면 그 설명으로 갑니다.</p>
    <ul class="lv-steps" id="lvStepList"></ul>
  </div></div>`);
  mount(`<div class="lv-modal lv-hidden" id="lvCheck"><div class="lv-card" style="text-align:center">
    <p class="lv-note">강사 선생님의 질문</p><h2 id="lvCheckQ"></h2>
    <div class="lv-ans">
      <button class="a-done" data-a="done">✅ 다 만들었어요</button>
      <button class="a-doing" data-a="doing">⏳ 하는 중이에요</button>
      <button class="a-lost" data-a="lost">❓ 모르겠어요</button>
    </div>
    <p class="lv-note" style="margin-top:10px">답을 바꾸고 싶으면 다른 버튼을 누르면 됩니다.</p>
  </div></div>`);
  mount(`<div class="lv-follow lv-hidden" id="lvFollowPill"><span id="lvFollowTx"></span><button id="lvFollowGo">이동</button></div>`);

  let pick = null;
  const openJoin = () => { $('lvJoin').classList.remove('lv-hidden'); renderPick(); };
  function renderPick(){
    $('lvSeats').innerHTML = '';
    for (let n = 1; n <= SEATS; n++){
      const s = seats[n], taken = s && s.uid !== store.uid;
      const b = document.createElement('button');
      b.className = 'lv-seat' + (taken ? ' taken' : '') + (pick === n ? ' pick' : '');
      b.innerHTML = n + (s && s.name ? `<small>${esc(s.name)}</small>` : '');
      b.onclick = () => {
        if (taken){ $('lvJoinMsg').textContent = `${n}번은 이미 입장한 자리예요. 내 번호가 맞다면 강사에게 "${n}번 자리 비워 주세요"라고 말해 주세요.`; return; }
        pick = n; $('lvJoinBtn').disabled = false; $('lvJoinMsg').textContent = n + '번으로 입장합니다.'; renderPick();
      };
      $('lvSeats').appendChild(b);
    }
  }
  $('lvJoinOpen').onclick = openJoin;
  $('lvSkip').onclick = () => $('lvJoin').classList.add('lv-hidden');
  $('lvJoinBtn').onclick = async () => {
    if (!pick) return;
    const prev = seats[pick], name = $('lvName').value.trim();
    try {
      await store.set('seats/' + pick, {uid: store.uid, name, step: prev && prev.uid === store.uid ? (prev.step ?? -1) : -1, help:false, online:true, at: now()});
    } catch(e){ $('lvJoinMsg').textContent = '입장하지 못했어요. 다른 번호를 고르거나 강사에게 알려 주세요.'; return; }
    try { localStorage.setItem(SAVE, JSON.stringify({n: pick})); } catch(e){}
    enter(pick);
  };
  function enter(n){
    myNum = n; store.presence('seats/' + n);
    $('lvJoin').classList.add('lv-hidden');
    renderBar(); renderOverlays();
    if (control.sec) goSec(control.sec, control.sub);
  }

  $('lvList').onclick = () => { renderSteps(); $('lvSteps').classList.remove('lv-hidden'); };
  $('lvStepsX').onclick = () => $('lvSteps').classList.add('lv-hidden');
  $('lvSteps').onclick = e => { if (e.target.id === 'lvSteps') $('lvSteps').classList.add('lv-hidden'); };
  $('lvDone').onclick = () => { const s = seats[myNum]; if (!s) return; const i = (s.step ?? -1) + 1; if (i < STEPS.length){ store.update('seats/' + myNum, {step:i, help:false, at: now()}); toast('잘하셨어요! ' + STEPS[i].t + ' 완료'); } };
  $('lvHelp').onclick = () => { const s = seats[myNum]; if (s) store.update('seats/' + myNum, {help: !s.help, at: now()}); };
  $('lvFollow').onclick = () => {
    follow = !follow; $('lvFollow').textContent = follow ? '따라가기 켬' : '따라가기 끔';
    if (follow && control.sec){ goSec(control.sec, control.sub); $('lvFollowPill').classList.add('lv-hidden'); }
  };
  $('lvFollowGo').onclick = () => { goSec(control.sec, control.sub); $('lvFollowPill').classList.add('lv-hidden'); };
  document.querySelectorAll('#lvCheck [data-a]').forEach(b => b.onclick = () => {
    const ck = control.check; if (ck && myNum != null) store.set(`answers/${ck.id}/${myNum}`, b.dataset.a);
  });

  function renderBar(){
    const s = myNum != null ? seats[myNum] : null;
    const joined = !!s;
    $('lvNum').textContent = joined ? myNum : '?';
    $('lvJoinOpen').classList.toggle('lv-hidden', joined);
    $('lvDone').classList.toggle('lv-hidden', !joined);
    $('lvHelp').classList.toggle('lv-hidden', !joined);
    if (!joined){ $('lvWho').textContent = '번호를 골라 입장해 주세요'; $('lvNext').textContent = control.stage != null ? '지금: ' + stepName(control.stage) : ''; return; }
    const cur = s.step ?? -1, next = cur + 1;
    $('lvWho').textContent = `${myNum}번 ${s.name || ''} 선생님 · ${STEPS.length}단계 중 ${cur + 1}단계 완료`;
    $('lvNext').textContent = next < STEPS.length ? '다음: ' + STEPS[next].t : '모든 단계 완료! 🎉';
    $('lvDone').disabled = next >= STEPS.length;
    $('lvHelp').textContent = s.help ? '🙋 요청 중 (취소)' : '🙋 도와주세요';
    $('lvHelp').classList.toggle('r', !!s.help);
  }
  function renderSteps(){
    const s = seats[myNum], cur = s ? (s.step ?? -1) : -1, ul = $('lvStepList'); ul.innerHTML = '';
    let last = null;
    STEPS.forEach((st, i) => {
      if (st.sec !== last){ last = st.sec; ul.insertAdjacentHTML('beforeend', `<li class="g">${esc(GROUP[st.sec])}</li>`); }
      const li = document.createElement('li');
      li.className = (i <= cur ? 'done' : '') + (i === cur + 1 ? ' cur' : '');
      li.innerHTML = `<div class="ck">${i <= cur ? '✓' : ''}</div><div class="tx"><a href="#${st.sec}" style="color:inherit;font-weight:700">${esc(st.t)}</a><span>${esc(st.d)}</span></div>`;
      li.querySelector('a').onclick = () => { $('lvSteps').classList.add('lv-hidden'); if (st.sub != null && window.siteShowStep) window.siteShowStep(st.sub); };
      if (s && i === cur + 1){ const b = document.createElement('button'); b.className = 'lv-b y'; b.textContent = '다 했어요'; b.onclick = () => { store.update('seats/' + myNum, {step:i, help:false, at: now()}); }; li.appendChild(b); }
      else if (s && i === cur){ const b = document.createElement('button'); b.className = 'lv-b'; b.style.cssText = 'background:var(--panel);color:var(--ink)'; b.textContent = '되돌리기'; b.onclick = () => store.update('seats/' + myNum, {step:i - 1, at: now()}); li.appendChild(b); }
      ul.appendChild(li);
    });
  }
  function renderOverlays(){
    const look = control.look && control.look.on;
    $('lvLook').classList.toggle('lv-hidden', !look);
    if (look) $('lvLookMsg').textContent = control.look.text || '앞을 봐 주세요';
    const ck = control.check, show = !look && ck && ck.open && myNum != null && seats[myNum];
    $('lvCheck').classList.toggle('lv-hidden', !show);
    if (show){
      $('lvCheckQ').textContent = ck.q;
      const mine = answers[ck.id] && answers[ck.id][myNum];
      document.querySelectorAll('#lvCheck [data-a]').forEach(b => b.classList.toggle('sel', b.dataset.a === mine));
    }
  }
  function onMove(){
    markHere();
    const key = control.sec ? control.sec + '|' + (control.sub ?? '') + '|' + (control.moveAt || '') : null;
    if (!key || key === lastMove) return;
    const first = lastMove === null; lastMove = key;
    if (follow){ goSec(control.sec, control.sub); if (!first) toast('강사 선생님을 따라 ' + (SEC_NAME[control.sec] || '') + '(으)로 왔어요'); }
    else { $('lvFollowTx').textContent = '강사 선생님은 지금 ' + (SEC_NAME[control.sec] || '') + '에 있어요'; $('lvFollowPill').classList.remove('lv-hidden'); }
  }

  let first = true;
  store.on('seats', v => {
    seats = v || {};
    if (first){ first = false;
      let saved = null; try { saved = JSON.parse(localStorage.getItem(SAVE) || 'null'); } catch(e){}
      if (saved && seats[saved.n] && seats[saved.n].uid === store.uid) enter(saved.n); else openJoin();
    }
    if (myNum != null && !(seats[myNum] && seats[myNum].uid === store.uid)){
      myNum = null; try { localStorage.removeItem(SAVE); } catch(e){}
      openJoin(); $('lvJoinMsg').textContent = '자리가 비워졌어요. 번호를 다시 골라 주세요.';
    }
    if (!$('lvJoin').classList.contains('lv-hidden')) renderPick();
    if (!$('lvSteps').classList.contains('lv-hidden')) renderSteps();
    renderBar(); renderOverlays();
  });
  store.on('control', v => { control = v || {}; renderBar(); renderOverlays(); onMove(); });
  store.on('answers', v => { answers = v || {}; renderOverlays(); });
}

/* ================= 강사 ================= */
let together = true;

function hostUI(){
  document.body.classList.add('lv-on');
  mount(`<div class="lv-bar" id="lvHBar">
    <div class="lv-num" style="background:var(--coral);color:#fff;font-size:13px">강사</div>
    <div class="lv-mid"><small id="lvHWho">${esc(FULL_TITLE)}</small><b id="lvHNow">강사 로그인이 필요해요</b></div>
    <button class="lv-b y" id="lvLogin">강사 로그인</button>
    <span id="lvHCtl" class="lv-hidden" style="display:contents">
      <button class="lv-b" id="lvTogether" title="메뉴·단계를 누르면 참가자 화면도 함께 이동">함께 이동 켬</button>
      <button class="lv-b" id="lvHere">📍 모두 여기로</button>
      <button class="lv-b" id="lvLookBtn">👀 화면 가리기</button>
      <button class="lv-b" id="lvCheckBtn">✋ 이해도 체크</button>
      <button class="lv-b y" id="lvDashBtn">📊 현황</button>
    </span>
    ${badgeHtml()}
  </div>`);
  mount(`<div class="lv-modal lv-hidden" id="lvCk"><div class="lv-card">
    <div class="lv-row" style="justify-content:space-between;align-items:center"><h2 style="margin:0">✋ 이해도 체크</h2><button class="lv-b" id="lvCkX">닫기</button></div>
    <p class="lv-note">질문을 보내면 참가자 화면에 "다 만들었어요 / 하는 중이에요 / 모르겠어요"가 뜹니다.</p>
    <div class="lv-presets" id="lvCkPre"></div>
    <div class="lv-row"><input id="lvCkQ" placeholder="질문"><button class="lv-b y" id="lvCkSend">보내기</button></div>
    <div id="lvCkLive" class="lv-hidden" style="margin-top:14px">
      <h3 id="lvCkLiveQ" style="margin:0 0 8px;font-size:16px"></h3>
      <div class="lv-tally" id="lvTally1"></div>
      <button class="lv-b r" id="lvCkClose" style="margin-top:10px;width:100%">참가자 화면에서 질문 닫기</button>
    </div>
  </div></div>`);
  mount(`<div class="lv-modal lv-hidden" id="lvLk"><div class="lv-card">
    <h2>👀 앞을 봐 주세요</h2>
    <div class="lv-presets" id="lvLkPre"></div>
    <div class="lv-row"><input id="lvLkTx" value="앞을 봐 주세요"><button class="lv-b y" id="lvLkSend">가리기</button></div>
    <button class="lv-b" id="lvLkX" style="margin-top:10px;background:var(--panel);color:var(--ink)">취소</button>
  </div></div>`);
  mount(`<div class="lv-dash lv-hidden" id="lvDash">
    <div class="lv-dhead"><div><h2>참가자 현황</h2><span class="lv-note" id="lvCount"></span></div>
      <div class="lv-row"><button class="lv-b" id="lvFake" style="background:var(--panel);color:var(--ink)">가짜 참가자 채우기</button><button class="lv-b" id="lvReset" style="background:var(--panel);color:var(--ink)">새로 시작(모두 비우기)</button><button class="lv-b y" id="lvDashX">홈페이지로 돌아가기</button></div></div>
    <div class="lv-panel lv-hidden" id="lvTallyP" style="margin-bottom:12px"><h3 id="lvTallyQ"></h3><div class="lv-tally" id="lvTally2"></div></div>
    <div class="lv-dgrid">
      <div class="lv-panel"><h3>자리 <span class="lv-note" style="font-weight:400">카드를 누르면 도움 해결·자리 비우기</span></h3><div class="lv-grid" id="lvGrid"></div></div>
      <div style="display:flex;flex-direction:column;gap:12px">
        <div class="lv-panel"><h3>입장 주소</h3><div class="lv-qr"><div id="lvQr"></div><div class="u" id="lvUrl"></div></div></div>
        <div class="lv-panel"><h3>지금 함께 하는 단계</h3><select id="lvStage" style="width:100%;font:inherit;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--ink)"></select>
          <h3 style="margin-top:14px">단계별 인원</h3><div class="lv-dist" id="lvDist"></div></div>
      </div>
    </div>
  </div>`);
  lookLayer(); // 강사 화면에서는 가리지 않지만 자리만 만들어 둠
}

function hostStart(){
  $('lvLogin').classList.add('lv-hidden'); $('lvHCtl').classList.remove('lv-hidden');
  const url = location.origin + location.pathname;
  $('lvUrl').textContent = url.replace(/^https?:\/\//, '');
  try { if (window.QRCode) new QRCode($('lvQr'), {text:url, width:160, height:160, correctLevel: QRCode.CorrectLevel.M}); } catch(e){}

  const move = (sec, sub) => {
    if (!together) return;
    store.update('control', {sec, sub: sub == null ? null : sub, stage: stageOf(sec, sub) ?? (control.stage ?? null), moveAt: now()});
  };
  // 메뉴를 누르면 함께 이동
  document.querySelectorAll('nav.top a').forEach(a => a.addEventListener('click', () => {
    const sec = a.getAttribute('href').slice(1); if (!sec) return;
    move(sec, sec === 's3' ? (control.sec === 's3' ? control.sub : null) : null);
  }));
  // 03의 단계를 누르면 함께 이동
  const ladder = $('ladder');
  if (ladder) ladder.addEventListener('click', e => { const b = e.target.closest('button'); if (b) move('s3', +b.dataset.i); });
  $('lvHere').onclick = () => {
    const secs = [...document.querySelectorAll('header#top, section.sec')];
    let best = 'top', bestD = Infinity;
    secs.forEach(s => { const d = Math.abs(s.getBoundingClientRect().top - 70); if (s.getBoundingClientRect().top < innerHeight * .5 && d < bestD){ bestD = d; best = s.id; } });
    const wasTogether = together; together = true; move(best, best === 's3' ? (control.sub ?? null) : null); together = wasTogether;
    toast('모두 ' + (SEC_NAME[best] || best) + '(으)로 이동했어요');
  };
  $('lvTogether').onclick = () => { together = !together; $('lvTogether').textContent = together ? '함께 이동 켬' : '함께 이동 끔'; };

  // 가리기
  $('lvLkPre').innerHTML = LOOK_PRESETS.map(t => `<button>${esc(t)}</button>`).join('');
  $('lvLkPre').onclick = e => { const b = e.target.closest('button'); if (b) $('lvLkTx').value = b.textContent; };
  $('lvLookBtn').onclick = () => {
    if (control.look && control.look.on) store.set('control/look', {on:false, text: control.look.text || ''});
    else $('lvLk').classList.remove('lv-hidden');
  };
  $('lvLkSend').onclick = () => { store.set('control/look', {on:true, text: $('lvLkTx').value.trim() || '앞을 봐 주세요'}); $('lvLk').classList.add('lv-hidden'); };
  $('lvLkX').onclick = () => $('lvLk').classList.add('lv-hidden');

  // 이해도 체크
  const presets = () => {
    const st = control.stage != null ? STEPS[control.stage] : null;
    return [st ? `'${st.t}' 다 만드셨나요?` : '지금 단계 다 만드셨나요?', '지금 설명 이해되셨나요?', '내 주소가 열렸나요?', '공통 프롬프트로 첫 화면이 나왔나요?'];
  };
  $('lvCheckBtn').onclick = () => {
    $('lvCkPre').innerHTML = presets().map(t => `<button>${esc(t)}</button>`).join('');
    if (!$('lvCkQ').value) $('lvCkQ').value = presets()[0];
    $('lvCk').classList.remove('lv-hidden');
  };
  $('lvCkPre').onclick = e => { const b = e.target.closest('button'); if (b) $('lvCkQ').value = b.textContent; };
  $('lvCkSend').onclick = () => { const q = $('lvCkQ').value.trim() || presets()[0]; store.set('control/check', {id:'c' + now(), q, open:true, at: now()}); };
  $('lvCkClose').onclick = () => { store.update('control/check', {open:false}); $('lvCkQ').value = ''; };
  $('lvCkX').onclick = () => $('lvCk').classList.add('lv-hidden');

  // 현황판
  $('lvDashBtn').onclick = () => $('lvDash').classList.remove('lv-hidden');
  $('lvDashX').onclick = () => $('lvDash').classList.add('lv-hidden');
  $('lvStage').innerHTML = '<option value="">(정하지 않음)</option>' + STEPS.map((s, i) => `<option value="${i}">${esc(s.t)}</option>`).join('');
  $('lvStage').onchange = e => store.update('control', {stage: e.target.value === '' ? null : +e.target.value});
  let arm = 0;
  $('lvReset').onclick = () => {
    if (now() - arm > 4000){ arm = now(); $('lvReset').textContent = '정말 모두 지울까요? 한 번 더 누르기'; setTimeout(() => $('lvReset').textContent = '새로 시작(모두 비우기)', 4000); return; }
    arm = 0; $('lvReset').textContent = '새로 시작(모두 비우기)';
    store.remove('seats'); store.remove('answers'); store.set('control', {look:{on:false}});
  };
  if (store.mode === 'demo'){
    $('lvFake').onclick = () => {
      const nm = ['김','이','박','최','정','강','조','윤','장','임'];
      for (let n = 1; n <= 24; n++){ if (seats[n]) continue;
        store.set('seats/' + n, {uid:'fake' + n, name: nm[n % 10] + '선생', step: Math.floor(Math.random() * 8) - 1, help: Math.random() < .12, online:true, at: now()}); }
    };
  } else $('lvFake').classList.add('lv-hidden');

  store.on('seats', v => { seats = v || {}; renderHost(); });
  store.on('control', v => { control = v || {}; renderHost(); markHere(); });
  store.on('answers', v => { answers = v || {}; renderHost(); });
}

function tallyHtml(ck, list){
  const a = answers[ck.id] || {}, c = {done:0, doing:0, lost:0};
  Object.values(a).forEach(x => { if (c[x] != null) c[x]++; });
  const none = Math.max(0, list.length - c.done - c.doing - c.lost);
  return {html:`<div class="a-done">다 만들었어요<b>${c.done}</b></div><div class="a-doing">하는 중이에요<b>${c.doing}</b></div><div class="a-lost">모르겠어요<b>${c.lost}</b></div><div class="t-none">아직 답 안 함<b>${none}</b></div>`, c, none, a};
}

function renderHost(){
  const list = Object.entries(seats).filter(([n]) => +n >= 1 && +n <= SEATS);
  const online = list.filter(([, s]) => s.online !== false).length;
  const helps = list.filter(([, s]) => s.help).length;
  const ck = control.check, open = ck && ck.open;
  const t = open ? tallyHtml(ck, list) : null;

  // 아래 띠
  const look = control.look && control.look.on;
  $('lvLookBtn').textContent = look ? '🙈 화면 다시 열기' : '👀 화면 가리기';
  $('lvLookBtn').className = 'lv-b' + (look ? ' r' : '');
  $('lvHNow').textContent = `입장 ${online}/${SEATS}` + (helps ? ` · 🙋 ${helps}명` : '') + (open ? ` · 체크 ${list.length - t.none}/${list.length} (모르겠어요 ${t.c.lost})` : '') + (control.sec ? ` · 지금 ${SEC_NAME[control.sec] || ''}` : '');
  $('lvDashBtn').textContent = '📊 현황' + (helps ? ` 🙋${helps}` : '');

  // 체크 창
  $('lvCkLive').classList.toggle('lv-hidden', !open);
  $('lvTallyP').classList.toggle('lv-hidden', !open);
  if (open){ $('lvCkLiveQ').textContent = 'Q. ' + ck.q; $('lvTally1').innerHTML = t.html; $('lvTallyQ').textContent = 'Q. ' + ck.q; $('lvTally2').innerHTML = t.html; }
  $('lvCkSend').textContent = open ? '새 질문 보내기' : '보내기';

  // 현황판
  $('lvCount').textContent = `입장 ${online} / ${SEATS}명` + (helps ? ` · 도움 요청 ${helps}명` : '');
  $('lvStage').value = control.stage ?? '';
  const cnt = Array(STEPS.length + 1).fill(0);
  list.forEach(([, s]) => cnt[(s.step ?? -1) + 1]++);
  const max = Math.max(1, ...cnt);
  $('lvDist').innerHTML = [['시작 전', cnt[0], -1], ...STEPS.map((s, i) => [s.t, cnt[i + 1], i])].map(([nm, v, i]) =>
    `<div class="r${control.stage === i ? ' cur' : ''}"><span>${esc(nm)}</span><i style="width:${v / max * 100}%;${v ? '' : 'background:transparent'}"></i><b>${v || ''}</b></div>`).join('');
  const g = $('lvGrid'); g.innerHTML = '';
  for (let n = 1; n <= SEATS; n++){
    const s = seats[n], d = document.createElement('div');
    if (!s){ d.className = 'lv-sc empty'; d.innerHTML = `<div class="n">${n}</div><div class="st">빈 자리</div>`; g.appendChild(d); continue; }
    const a = open ? t.a[n] : null;
    d.className = 'lv-sc' + (a ? ' ' + a : '') + (s.help ? ' help' : '') + (s.online === false ? ' off' : '');
    d.innerHTML = `${s.help ? '<div class="lv-hand">🙋</div>' : ''}<div><span class="n">${n}</span><span class="nm">${esc(s.name || '')}</span></div>
      <div class="st">${esc(stepName(s.step ?? -1))}${a ? ' · ' + ANS[a] : ''}${s.online === false ? ' · 나감' : ''}</div><div class="pb"><i style="width:${pct(s)}%"></i></div>`;
    d.onclick = e => seatMenu(e, n, s);
    g.appendChild(d);
  }
}

function seatMenu(e, n, s){
  document.querySelectorAll('.lv-menu').forEach(m => m.remove());
  const m = document.createElement('div'); m.className = 'lv-menu';
  m.style.left = Math.min(e.clientX, innerWidth - 190) + 'px'; m.style.top = Math.min(e.clientY, innerHeight - 150) + 'px';
  const add = (tx, fn) => { const b = document.createElement('button'); b.textContent = tx; b.onclick = () => { fn(); m.remove(); }; m.appendChild(b); };
  if (s.help) add('✅ 도움 해결', () => store.update('seats/' + n, {help:false}));
  add('🧹 자리 비우기', () => store.remove('seats/' + n));
  add('닫기', () => {});
  document.body.appendChild(m);
  setTimeout(() => document.addEventListener('click', function f(ev){ if (!m.contains(ev.target)){ m.remove(); document.removeEventListener('click', f); } }), 0);
}

async function hostBoot(){
  hostUI();
  if (store.mode === 'demo' || await store.isTeacher()){ hostStart(); return; }
  $('lvLogin').onclick = async () => {
    try {
      if (await store.hostLogin()) hostStart();
      else showErr(new Error((store.email() || '이 계정') + '은(는) 강사 계정이 아니에요. Firebase 규칙에 적은 이메일로 로그인해 주세요.'));
    } catch(e){ showErr(e); }
  };
}

/* ---------------- 시작 ---------------- */
(async function boot(){
  if (C.SCHOOL || C.TITLE) document.title = FULL_TITLE;
  try { store = (C.FIREBASE && window.firebase) ? fbStore() : demoStore(); }
  catch(e){ store = demoStore(); }
  if (store.mode === 'live'){
    if (isHost) await Promise.race([store.ready, new Promise(r => setTimeout(r, 1500))]);
    else { store.startAnon(); await store.ready; }
  }
  if (isHost) hostBoot(); else participantUI();
})();
})();
