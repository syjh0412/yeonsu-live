/* ============================================================
   실시간 연동 층 (슬라이드 위에 얹힘)
   - 참가자: 번호 입장, 강사 따라 넘기기, 다 했어요, 도와주세요, 앞을 봐 주세요, 이해도 체크
   - 강사(주소 끝 ?host): 함께 넘기기, 가리기, 이해도 체크, 현황판
   설정은 config.js, 슬라이드는 deck.js(window.DECK)
   ============================================================ */
(function(){
const C = window.LIVE_CONFIG || {};
const D = window.DECK;
const SEATS = C.SEATS || 30;
const isHost = new URLSearchParams(location.search).has('host') || location.hash === '#host';
const OPEN = !!C.OPEN && !isHost; // 자유 보기(config OPEN): 번호 입장 없이 누구나 모든 장을 넘겨 봐요. 강사 화면(?host)은 그대로
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const now = () => Date.now();
/* 켜고 끄는 버튼: 켜져 있으면 초록 불 + 지금 상태 + '누르면 …', 꺼져 있으면 회색 + 할 일 */
const tgl = (el, on, onTx, onHint, offTx, cls = 'on') => { el.className = 'lv-b lv-tg' + (on ? ' ' + cls : ''); el.innerHTML = on ? `<i></i><span>${onTx}<small>${onHint}</small></span>` : offTx; };

/* 참가자 진행 단계 (슬라이드의 data-live 번호와 같음) */
const STEPS = [
  {g:'01 체험', t:'웹앱 체험하기', d:'예시 앱 눌러 보기'},
  {g:'03 첫 웹앱', t:'한 줄 주문 보내기', d:'번호 뽑기 웹앱 주문'},
  {g:'03 첫 웹앱', t:'구경하고 비교하기', d:'눌러 보고 옆 사람과 비교'},
  {g:'04 덧칠', t:'① 우리 교실에 맞게', d:'제목·인원·결석'},
  {g:'04 덧칠', t:'② 보기 좋게', d:'학교 색·큰 글씨'},
  {g:'04 덧칠', t:'③ 재미 한 스푼', d:'폭죽·북소리·타이머'},
  {g:'05 전시', t:'① 액자에 넣기', d:'index.html로 저장'},
  {g:'05 전시', t:'② 보관함에 맡기기', d:'GitHub에 올리고 Commit'},
  {g:'05 전시', t:'③ 벽에 걸기', d:'Pages 켜기'},
  {g:'05 전시', t:'④ 내 주소 열기', d:'아이디.github.io/저장소/'},
  {g:'05 전시', t:'첫 전시회에 걸기', d:'발표자 뽑기를 우리 전시회 벽에'},
  {g:'06 라이브 슬라이드', t:'라이브 슬라이드 주문하기', d:'과목·단원 한 줄 주문'},
  {g:'06 라이브 슬라이드', t:'내 수업 내용 넣기', d:'교과서·학습지 내용으로'},
  {g:'06 라이브 슬라이드', t:'수업답게 덧칠', d:'효과음·폭죽·그림'},
  {g:'07 답 우체통', t:'학생 입장 · 답 우체통', d:'답이 내 시트에 쌓이게'},
  {g:'08 서로 풀기', t:'걸고 서로 퀴즈 풀기', d:'새 저장소 · 서로의 시트에 답'},
  {g:'08 서로 풀기', t:'슬라이드 전시회에 걸기', d:'내 슬라이드 주소를 전시회 벽에'},
  {g:'08 서로 풀기', t:'나만의 전시관 (선택)', d:'여러 앱을 메뉴판으로'},
  {g:'09 마무리', t:'연수 만족도 남기기', d:'출구 카드 우체통'}
];
/* 도장 수(= 마친 단계 수)에 따른 등급: 갤러리 비유 */
const RANKS = [[0,'🎟️','관람객'],[2,'✏️','주문하는 작가'],[4,'🎨','덧칠하는 작가'],[10,'🖼️','전시 작가'],[15,'📮','우체통 작가'],[17,'👑','갤러리 관장']]; // 선생님=작가, AI=화가. [도장 수, 그림, 이름]: 한 줄 주문 · 덧칠 ① · 내 주소 열기 · 답 우체통 · 슬라이드 전시회
const rankOf = stamps => RANKS.filter(r => stamps >= r[0]).pop();
const stampsOf = s => s ? (s.step ?? -1) + 1 : 0;
const ANS = {done:'다 만들었어요', doing:'하는 중이에요', lost:'모르겠어요'};
const LOOK_PRESETS = ['앞을 봐 주세요', '잠깐 손 떼고 화면 봐 주세요', '쉬는 시간이에요 ☕ 5분 뒤에 만나요'];
const stepName = i => i < 0 ? '시작 전' : STEPS[i] ? STEPS[i].t : '';
const pct = s => Math.round(((s.step ?? -1) + 1) / STEPS.length * 100);

/* ---------------- 저장 장치: Firebase 또는 체험 모드 ---------------- */
function showErr(e){
  let b = $('lvErr');
  if (!b){ b = document.createElement('div'); b.id = 'lvErr'; b.className = 'lv-err'; b.onclick = () => b.remove(); document.body.appendChild(b); }
  const perm = /permission/i.test((e && (e.code || e.message)) || '');
  b.textContent = perm
    ? (isHost ? '저장이 거절됐어요(권한). 강사 로그인을 확인해 주세요. (눌러서 닫기)' : '저장이 거절됐어요. 번호를 다시 골라 주세요. (눌러서 닫기)')
    : ((e && e.message) || String(e)) + ' (눌러서 닫기)';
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
  // 처음 한 번은 저장된 로그인(강사 구글 계정)을 다시 불러올 때까지 기다려요. 그래야 참가자 화면에 갔다 와도 강사 로그인이 안 풀려요.
  st.authed = new Promise(res => { const off = auth.onAuthStateChanged(() => { off(); res(); }); });
  st.startAnon = async () => { await st.authed; if (!auth.currentUser) auth.signInAnonymously().catch(showErr); };
  st.skew = 0; db.ref('.info/serverTimeOffset').on('value', s => { st.skew = s.val() || 0; });
  st.on = (p, cb, err) => ref(p).on('value', s => cb(s.val()), err || (() => {}));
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

/* 구글 시트 기록 (config.js SHEET_URL 이 있을 때만). 실패해도 수업 흐름은 멈추지 않아요. */
function sheetLog(kind, o){
  if (!C.SHEET_URL || !/^https:\/\/script\.google\.com\//.test(C.SHEET_URL)) return;
  try { fetch(C.SHEET_URL, {method:'POST', mode:'no-cors', body: JSON.stringify({kind, room: C.ROOM, ...o})}).catch(() => {}); } catch(e){}
}

let store, seats = {}, control = {}, answers = {}, gallery = {};
const mount = html => { const d = document.createElement('div'); d.innerHTML = html.trim(); const el = d.firstChild; D.stage.appendChild(el); return el; };
const badge = () => { const b = document.createElement('span'); b.className = 'lv-badge' + (store.mode === 'live' ? ' live' : ''); b.textContent = store.mode === 'live' ? '● 실시간' : '체험 모드'; D.topr.appendChild(b);
  const a = document.createElement('a'); a.className = 'lv-switch' + (isHost ? ' host' : '');
  a.href = location.pathname + (isHost ? '' : '?host');
  a.textContent = isHost ? '👥 참가자 화면' : '🔑 강사 화면'; a.title = isHost ? '참가자 화면으로 돌아가기' : '강사 화면으로 (강사 구글 로그인 필요)';
  D.topr.appendChild(a); };
const lookLayer = () => mount(`<div class="lv-look lv-hidden" id="lvLook"><div class="e">👀</div><h2 id="lvLookMsg">앞을 봐 주세요</h2><p>강사 선생님이 화면을 열어 주면 다시 이어서 할 수 있어요.</p></div>`);

/* ================= 도장·축하 ================= */
let ac = null;
function tone(f, d, v = .18, type = 'triangle', at = 0){ try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d); } catch(e){} }
function confetti(long){
  if (long){ [0, 900, 1800].forEach(t => setTimeout(() => confetti.one(true), t)); return; }
  confetti.one(false);
}
confetti.one = function(long){
  const c = document.createElement('canvas'); c.className = 'lv-fx'; document.body.appendChild(c);
  const x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
  const P = Array.from({length:150}, () => ({x: innerWidth / 2, y: innerHeight * .5, vx: (Math.random() - .5) * 22, vy: -Math.random() * 20 - 6, s: Math.random() * 10 + 6, c: ['#ffd84d','#ff6b4a','#4fc3f7','#1f9d55','#b8773b'][Math.floor(Math.random() * 5)]}));
  let f = 0; (function draw(){ x.clearRect(0, 0, c.width, c.height); P.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += long ? .45 : .6; x.fillStyle = p.c; x.fillRect(p.x, p.y, p.s, p.s * .6); }); if (++f < (long ? 170 : 100)) requestAnimationFrame(draw); else c.remove(); })();
};
function celebrate(i, long){
  const before = rankOf(i), after = rankOf(i + 1), up = after[0] !== before[0];
  const el = $('lvStamp'); if (!el) return;
  $('lvStampStep').textContent = STEPS[i].t + ' 완료';
  $('lvStampRank').innerHTML = up ? `등급 UP! ${after[1]} <b>${esc(after[2])}</b>` : `${after[1]} ${esc(after[2])} · 도장 ${i + 1}개`;
  el.classList.remove('lv-hidden', 'go'); void el.offsetWidth; el.classList.add('go');
  tone(523, .15); tone(659, .15, .18, 'triangle', .1); tone(784, .3, .18, 'triangle', .2); if (up) tone(1046, .5, .2, 'triangle', .35);
  confetti(long);
  clearTimeout(celebrate.t); celebrate.t = setTimeout(() => el.classList.add('lv-hidden'), long ? 4200 : up ? 2600 : 1900);
}


/* ================= 우리 전시회 (모두의 앱 주소 벽) =================
   training/{ROOM}/gallery/{번호}/a0~a4 = {title, url, name, at}
   참가자: 내 번호 칸에만 걸기·떼기 / 강사: 모두 떼기 가능, 누르면 큰 QR */
const GAL_STEP = {pick: STEPS.findIndex(x => x.t === '첫 전시회에 걸기'), slide: STEPS.findIndex(x => x.t === '슬라이드 전시회에 걸기')};
const hallOf = a => a && a.hall === 'pick' ? 'pick' : 'slide';
const GAL_MAX = 5;
function normUrl(u){
  u = String(u || '').trim().replace(/\s+/g, '');
  if (!u) return '';
  if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
  u = u.replace(/^http:\/\//i, 'https://');
  try { const x = new URL(u); if (!/\./.test(x.hostname)) return ''; return x.href.slice(0, 200); } catch(e){ return ''; }
}
const safeUrl = u => /^https:\/\/[^\s"'<>]+$/.test(u || '') ? u : '';
function qrInto(el, text, size){ el.innerHTML = ''; try { if (window.QRCode) new QRCode(el, {text, width:size, height:size, correctLevel: QRCode.CorrectLevel.M}); } catch(e){} }
const seenGal = new Set(); let galFirst = true;
function galleryInit(){
  const halls = [...document.querySelectorAll('.gal[data-hall]')];
  if (!halls.length) return;
  halls.forEach(el => {
    const hall = el.dataset.hall, q = c => el.querySelector(c);
    if (isHost || OPEN){ q('.gfm').classList.add('hidden'); q('.ghost').classList.remove('hidden'); }
    if (OPEN) q('.ghost .lead').innerHTML = '연수 때 선생님들이 건 작품이에요. 누르면 <b>새 탭</b>으로 열려요.';
    const msg = (t, c) => { q('.gMsg').textContent = t; q('.gMsg').className = 'gmsg gMsg' + (c ? ' ' + c : ''); };
    if (!isHost) q('.gSend').onclick = async () => {
      const s = myNum != null ? seats[myNum] : null;
      if (!s){ msg('먼저 아래 띠의 "번호로 입장"을 눌러 주세요.', 'bad'); return; }
      const title = q('.gTitle').value.trim(), url = normUrl(q('.gUrl').value);
      if (!title){ msg('작품 이름을 적어 주세요.', 'bad'); return; }
      if (!url){ msg('주소를 확인해 주세요. 예: ' + q('.gUrl').placeholder, 'bad'); return; }
      const mine = gallery[myNum] || {};
      if (Object.values(mine).some(g => g && g.url === url && hallOf(g) === hall)){ msg('이미 걸린 주소예요.', 'bad'); return; }
      let k = -1; for (let i = 0; i < GAL_MAX; i++) if (!mine['a' + i]){ k = i; break; }
      if (k < 0){ msg(`한 사람은 두 전시회 합쳐 ${GAL_MAX}점까지 걸 수 있어요. 내 작품의 ✕로 하나를 떼어 주세요.`, 'bad'); return; }
      const rec = {title, url, name: s.name || '', at: now()}; if (hall === 'pick') rec.hall = 'pick';
      try { await store.set(`gallery/${myNum}/a${k}`, rec); }
      catch(e){ msg('걸지 못했어요. 새로 고침 뒤 다시 해 주세요.', 'bad'); return; }
      sheetLog(hall === 'pick' ? '첫 전시회' : '전시회', {num: myNum, name: s.name || '', title, url});
      q('.gTitle').value = ''; q('.gUrl').value = '';
      msg('전시회에 걸렸어요! 🎉 옆 선생님 작품도 눌러 보세요.', 'ok');
      const cur = s.step ?? -1, gs = GAL_STEP[hall];
      if (cur + 1 === gs){ store.update('seats/' + myNum, {step: gs, help:false, at: now()}); celebrate(gs, true); }
      else stampOnly('전시회에 걸었어요', true);
    };
    q('.gTour').onclick = () => { galItems = hallItems(hall); openBig(0); galTour(true); };
  });
  const closeBig = () => { galTour(false); $('galBig').classList.add('hidden'); };
  $('galBigX').onclick = closeBig;
  $('galBig').onclick = e => { if (e.target === $('galBig')) closeBig(); };
  $('galBigPrev').onclick = () => openBig(galIdx - 1);
  $('galBigNext').onclick = () => openBig(galIdx + 1);
  $('galBigPlay').onclick = () => galTour(!galTimer);
  if (!isHost) ['galBigPrev','galBigNext','galBigPlay'].forEach(k => $(k).classList.add('hidden'));
  store.on('gallery', v => { gallery = v || {}; renderGallery(); });
}
function stampOnly(text, long){
  const el = $('lvStamp'); if (!el) return;
  const s = myNum != null ? seats[myNum] : null, n = stampsOf(s), r = rankOf(n);
  $('lvStampStep').textContent = text; $('lvStampRank').innerHTML = `${r[1]} ${esc(r[2])} · 도장 ${n}개`;
  el.classList.remove('lv-hidden', 'go'); void el.offsetWidth; el.classList.add('go');
  tone(523, .15); tone(659, .15, .18, 'triangle', .1); tone(784, .3, .18, 'triangle', .2); confetti(long);
  clearTimeout(celebrate.t); celebrate.t = setTimeout(() => el.classList.add('lv-hidden'), long ? 4200 : 1900);
}
function hallItems(hall){
  const items = [];
  Object.entries(gallery).forEach(([n, g]) => Object.entries(g || {}).forEach(([k, a]) => { if (a && safeUrl(a.url) && hallOf(a) === hall) items.push({n, k, ...a}); }));
  return items.sort((a, b) => (a.at || 0) - (b.at || 0));
}
function renderGallery(){
  document.querySelectorAll('.gal[data-hall]').forEach(el => renderHall(el, el.dataset.hall));
  galFirst = false;
}
function renderHall(el, hall){
  const wall = el.querySelector('.gwall'), items = hallItems(hall), cnt = el.querySelector('.gCount'), tour = el.querySelector('.gTour');
  if (cnt) cnt.textContent = `지금까지 ${items.length}점 · ${new Set(items.map(i => i.n)).size}명`;
  if (tour) tour.disabled = !items.length;
  wall.classList.toggle('dense', items.length > 9 && items.length <= 16);
  wall.classList.toggle('tiny', items.length > 16);
  if (!items.length){ wall.innerHTML = '<p class="gempty">아직 걸린 그림이 없어요.<br>첫 작품을 걸어 주세요!</p>'; return; }
  wall.innerHTML = '';
  const qs = items.length > 16 ? 0 : items.length > 9 ? 84 : 104;
  items.forEach(a => {
    const id = a.n + '/' + a.k + '/' + a.at, mine = !isHost && myNum != null && String(myNum) === a.n;
    const d = document.createElement('div');
    d.className = 'frame gcard' + (!galFirst && !seenGal.has(id) ? ' new' : '');
    seenGal.add(id);
    d.innerHTML = `${qs ? '<div class="q"></div>' : `<div class="nb">${esc(a.n)}</div>`}<div class="tx"><div class="t">${esc(a.title)}</div><div class="w">${esc(a.n)}번 ${esc(a.name || '')} 선생님</div></div>`;
    if (qs) qrInto(d.querySelector('.q'), a.url, qs);
    d.onclick = e => {
      if (e.target.closest('.x')) return;
      if (isHost){ galItems = items; openBig(items.indexOf(a)); } else window.open(a.url, '_blank', 'noopener');
    };
    if (isHost || mine){
      const x = document.createElement('button'); x.className = 'x'; x.textContent = '✕'; x.title = '떼기 (두 번 누르기)';
      x.onclick = () => {
        if (!x.classList.contains('arm')){ x.classList.add('arm'); x.textContent = '떼기?'; setTimeout(() => { x.classList.remove('arm'); x.textContent = '✕'; }, 3000); return; }
        store.remove(`gallery/${a.n}/${a.k}`);
      };
      d.appendChild(x);
    }
    wall.appendChild(d);
  });
}
let galItems = [], galIdx = 0, galTimer = null;
function openBig(i){
  if (!galItems.length) return;
  galIdx = (i + galItems.length) % galItems.length; const a = galItems[galIdx];
  $('galBigT').textContent = a.title; $('galBigWho').textContent = `${a.n}번 ${a.name || ''} 선생님의 작품 · ${galIdx + 1}/${galItems.length}`;
  $('galBigU').textContent = a.url.replace(/^https:\/\//, ''); $('galBigOpen').href = a.url;
  qrInto($('galBigQr'), a.url, 420); $('galBig').classList.remove('hidden');
}
function galTour(on){
  clearInterval(galTimer); galTimer = null;
  $('galBigPlay').textContent = on ? '⏸ 멈추기' : '▶ 차례로';
  if (on){ galTimer = setInterval(() => openBig(galIdx + 1), 12000); }
}

/* ================= 참가자 ================= */
let myNum = null, follow = !/^#\d{1,2}$/.test(location.hash); // 장 번호로 들어오면 혼자 보기
const SAVE = 'live-me-' + C.ROOM;

function participant(){
  badge(); lookLayer();
  D.botl.innerHTML = `<div class="lv-num" id="lvNum">?</div>
    <div class="lv-who" id="lvWhoBox" title="내 진행 보기"><small id="lvWho">번호를 골라 입장해 주세요</small><b id="lvNext"></b></div>
    <button class="lv-b y lv-hidden" id="lvDone">✅ 다 했어요</button>
    <button class="lv-b lv-hidden" id="lvHelp">🙋 도와주세요</button>
    <button class="lv-b k" id="lvJoinOpen">번호로 입장</button>
    <button class="lv-b" id="lvFollow"></button>`;
  mount(`<div class="lv-modal lv-hidden" id="lvJoin"><div class="lv-card">
    <div class="kick">${esc((C.SCHOOL ? C.SCHOOL + ' ' : '') + '선생님들, 반갑습니다 👋')}</div>
    <h2>내 번호를 눌러 주세요</h2>
    <p class="lv-note">자리에 붙은 번호를 고르면 돼요. 회색 번호는 이미 다른 선생님이 들어온 자리예요.</p>
    <div class="lv-seats" id="lvSeats"></div>
    <div class="lv-row"><input id="lvName" maxlength="10" placeholder="이름 (선택, 예: 김선생)"><button class="lv-b y" id="lvJoinBtn" disabled>입장하기</button></div>
    <p class="lv-note" id="lvJoinMsg" style="margin-top:12px;min-height:36px"></p>
    <button class="lv-b" id="lvSkip">먼저 둘러보기</button>
  </div></div>`);
  mount(`<div class="lv-modal lv-hidden" id="lvSteps"><div class="lv-card">
    <div class="lv-row" style="justify-content:space-between"><h2 style="margin:0">내 진행</h2><button class="lv-b" id="lvStepsX">닫기</button></div>
    <p class="lv-note">한 단계를 마치면 <b>다 했어요</b>. 강사 화면에 바로 보여요. 단계 이름을 누르면 그 장으로 가요.</p>
    <div class="lv-board" id="lvBoard"></div>
    <ul class="lv-steps" id="lvStepList"></ul>
    <div class="lv-row" style="justify-content:flex-end;margin-top:14px"><button class="lv-b" id="lvLeave">🚪 이 번호에서 나가기</button></div>
  </div></div>`);
  mount(`<div class="lv-modal lv-hidden" id="lvCheck"><div class="lv-card" style="text-align:center;width:820px">
    <p class="lv-note">강사 선생님의 질문</p><h2 id="lvCheckQ"></h2>
    <div class="lv-ans"><button class="a-done" data-a="done">✅ 다 만들었어요</button><button class="a-doing" data-a="doing">⏳ 하는 중이에요</button><button class="a-lost" data-a="lost">❓ 모르겠어요</button></div>
    <p class="lv-note" style="margin-top:14px">답을 바꾸고 싶으면 다른 버튼을 누르면 돼요.</p>
  </div></div>`);
  mount(`<div class="lv-stamp lv-hidden" id="lvStamp"><div class="ink">참 잘했어요</div><p id="lvStampStep"></p><p class="rk" id="lvStampRank"></p></div>`);
  mount(`<div class="lv-follow lv-hidden" id="lvPill"><span id="lvPillTx"></span><button id="lvPillGo">따라가기</button></div>`);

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
    try { await store.set('seats/' + pick, {uid: store.uid, name, step: prev && prev.uid === store.uid ? (prev.step ?? -1) : -1, help:false, online:true, at: now()}); }
    catch(e){ $('lvJoinMsg').textContent = '입장하지 못했어요. 다른 번호를 고르거나 강사에게 알려 주세요.'; return; }
    try { localStorage.setItem(SAVE, JSON.stringify({n: pick})); } catch(e){}
    enter(pick);
  };
  /* 실제 강사 시트로 보내는 예시 둘: 답 우체통 예시(퀴즈 답 탭), 만족도(만족도 탭). 번호·이름은 미리 채움 */
  const EXS = [['examples/live-slide-quiz.html', 'exitMode', '📮 강사 시트로 가요 · 학생이 되어 입장하고 풀어 보세요'], ['examples/survey.html', 'surveyMode', '📮 강사 시트로 가요 · 오늘 소감 남기기']];
  function exitSrc(){
    if (!C.SHEET_URL) return;
    const s = myNum != null ? seats[myNum] : null;
    const q = 'sheet=' + encodeURIComponent(C.SHEET_URL) + (myNum != null ? '&num=' + myNum + '&name=' + encodeURIComponent((s && s.name) || '') : '');
    EXS.forEach(([file, modeId, tx]) => {
      document.querySelectorAll(`iframe[src^="${file}"]`).forEach(f => { const u = file + '?' + q; if (f.getAttribute('src') !== u) f.src = u; });
      const m = $(modeId); if (m){ m.className = 'exmode real'; m.textContent = tx; }
    });
  }
  exitSrc();
  addEventListener('message', e => {
    const d = e.data; if (e.origin !== location.origin || !d || myNum == null || !seats[myNum]) return;
    if (d.type === 'quiz-answer'){ store.update('seats/' + myNum, {quiz: {score: +d.score || 0, at: now()}}); stampOnly('답을 냈어요 📮'); }
    if (d.type === 'survey'){ store.update('seats/' + myNum, {survey: {good: String(d.good || '').slice(0, 100), mood: String(d.mood || '').slice(0, 20), at: now()}}); stampOnly('소감을 남겼어요 💌'); }
  });
  function enter(n){ myNum = n; setTimeout(exitSrc, 0); sheetLog('입장', {num: n, name: (seats[n] && seats[n].name) || $('lvName').value.trim()}); store.presence('seats/' + n); $('lvJoin').classList.add('lv-hidden'); renderBar(); renderOverlays(); }

  const openSteps = () => { renderSteps(); $('lvSteps').classList.remove('lv-hidden'); };
  $('lvWhoBox').onclick = () => { if (myNum != null) openSteps(); else openJoin(); };
  $('lvNum').onclick = () => { if (myNum != null) openSteps(); else openJoin(); };
  // 번호에서 나가기: 한 번 더 눌러야 나가요. 나가면 자리를 비우고 다시 번호 고르기
  let leaveT = null;
  $('lvLeave').onclick = async () => {
    const b = $('lvLeave');
    if (!leaveT){ b.textContent = '한 번 더 누르면 나가요 (도장도 함께 지워져요)'; b.classList.add('r'); leaveT = setTimeout(() => { leaveT = null; b.textContent = '🚪 이 번호에서 나가기'; b.classList.remove('r'); }, 4000); return; }
    clearTimeout(leaveT); leaveT = null; b.textContent = '🚪 이 번호에서 나가기'; b.classList.remove('r');
    const n = myNum; if (n == null) return;
    myNum = null; try { localStorage.removeItem(SAVE); } catch(e){}
    $('lvSteps').classList.add('lv-hidden');
    try { await store.remove('seats/' + n); } catch(e){}
    renderBar(); renderOverlays(); openJoin(); $('lvJoinMsg').textContent = n + '번에서 나왔어요. 새 번호를 골라 주세요.';
  };
  $('lvStepsX').onclick = () => $('lvSteps').classList.add('lv-hidden');
  $('lvDone').onclick = () => { const s = seats[myNum]; if (!s) return; const i = (s.step ?? -1) + 1; if (i < STEPS.length){ store.update('seats/' + myNum, {step:i, help:false, at: now()}); celebrate(i); sheetLog('진행', {num: myNum, name: s.name || '', step: STEPS[i].t}); } };
  $('lvHelp').onclick = () => { const s = seats[myNum]; if (s) store.update('seats/' + myNum, s.help ? {help:false} : {help:true, helpAt: now()}); };
  const setFollow = on => {
    follow = on; tgl($('lvFollow'), on, '강사 따라가는 중', '누르면 혼자 보기', '🔗 강사 따라가기');
    if (on && control.slide != null) D.go(control.slide, true);
    pill();
  };
  $('lvFollow').onclick = () => setFollow(!follow);
  tgl($('lvFollow'), follow, '강사 따라가는 중', '누르면 혼자 보기', '🔗 강사 따라가기');
  $('lvPillGo').onclick = () => setFollow(true);
  // 내가 직접 넘기면 따라가기를 잠깐 끔
  D.onMove(i => { if (follow && control.slide != null && i !== control.slide) setFollow(false); else pill(); });
  function pill(){
    const show = !follow && control.slide != null && control.slide !== D.cur;
    $('lvPill').classList.toggle('lv-hidden', !show);
    if (show) $('lvPillTx').textContent = `강사 선생님은 ${D.chName(control.slide)} · ${control.slide + 1}장에 있어요`;
  }
  let answeredId = null; // 답을 고르면 그 질문 창은 닫아요 (강사가 새 질문을 보내면 다시 떠요)
  document.querySelectorAll('#lvCheck [data-a]').forEach(b => b.onclick = () => {
    const ck = control.check; if (!ck || myNum == null) return;
    store.set(`answers/${ck.id}/${myNum}`, b.dataset.a);
    answeredId = ck.id; $('lvCheck').classList.add('lv-hidden'); D.toast('답을 보냈어요. 고마워요!');
  });

  function renderBar(){
    const s = myNum != null ? seats[myNum] : null, joined = !!s;
    $('lvNum').textContent = joined ? myNum : '?';
    $('lvJoinOpen').classList.toggle('lv-hidden', joined);
    $('lvDone').classList.toggle('lv-hidden', !joined);
    $('lvHelp').classList.toggle('lv-hidden', !joined);
    if (!joined){ $('lvWho').textContent = '번호를 골라 입장해 주세요'; $('lvNext').textContent = '번호로 입장 →'; return; }
    const cur = s.step ?? -1, next = cur + 1;
    const rk = rankOf(cur + 1);
    $('lvWho').textContent = `${myNum}번 ${s.name || ''} 선생님 · ${rk[1]} ${rk[2]} · 도장 ${cur + 1}/${STEPS.length}`;
    $('lvNext').textContent = next < STEPS.length ? '다음: ' + STEPS[next].t : '모두 완료! 🎉';
    $('lvDone').disabled = next >= STEPS.length;
    $('lvHelp').textContent = s.help ? '🙋 요청 중 (취소)' : '🙋 도와주세요';
    $('lvHelp').className = 'lv-b' + (s.help ? ' r' : '');
  }
  function renderSteps(){
    const s = seats[myNum], cur = s ? (s.step ?? -1) : -1, ul = $('lvStepList'); ul.innerHTML = '';
    const rk = rankOf(cur + 1), nx = RANKS.find(r => r[0] > cur + 1);
    $('lvBoard').innerHTML = `<div class="rk">${rk[1]} <b>${esc(rk[2])}</b>${nx ? `<span>도장 ${nx[0] - cur - 1}개 더 모으면 ${nx[1]} ${esc(nx[2])}</span>` : '<span>최고 등급이에요!</span>'}</div>
      <div class="pg"><b>${cur + 1}/${STEPS.length} 완료</b><div class="pb"><i style="width:${pct(s || {})}%"></i></div><b>${pct(s || {})}%</b></div>
      <div class="st">${STEPS.map((x, i) => `<i class="${i <= cur ? 'on' : ''}" title="${esc(x.t)}">${i <= cur ? '참' : i + 1}</i>`).join('')}</div>`;
    let last = null;
    STEPS.forEach((st, i) => {
      if (st.g !== last){ last = st.g; ul.insertAdjacentHTML('beforeend', `<li class="g">${esc(st.g)}</li>`); }
      const li = document.createElement('li');
      li.className = (i <= cur ? 'done' : '') + (i === cur + 1 ? ' cur' : '');
      li.innerHTML = `<div class="ck">${i <= cur ? '✓' : ''}</div><div class="tx">${esc(st.t)}<span>${esc(st.d)}</span></div>`;
      li.querySelector('.tx').onclick = () => { $('lvSteps').classList.add('lv-hidden'); const k = D.slideOfLive(i); if (k >= 0) D.go(k); };
      if (s && i === cur + 1){ const b = document.createElement('button'); b.className = 'lv-b y'; b.textContent = '다 했어요'; b.onclick = () => { store.update('seats/' + myNum, {step:i, help:false, at: now()}); celebrate(i); sheetLog('진행', {num: myNum, name: (seats[myNum] && seats[myNum].name) || '', step: STEPS[i].t}); }; li.appendChild(b); }
      else if (s && i === cur){ const b = document.createElement('button'); b.className = 'lv-b'; b.textContent = '되돌리기'; b.onclick = () => store.update('seats/' + myNum, {step:i - 1, at: now()}); li.appendChild(b); }
      ul.appendChild(li);
    });
  }
  function renderOverlays(){
    const look = control.look && control.look.on;
    $('lvLook').classList.toggle('lv-hidden', !look);
    if (look) $('lvLookMsg').textContent = control.look.text || '앞을 봐 주세요';
    const ck = control.check, show = !look && ck && ck.open && myNum != null && seats[myNum] && answeredId !== ck.id;
    $('lvCheck').classList.toggle('lv-hidden', !show);
    if (show){
      $('lvCheckQ').textContent = ck.q;
      const mine = answers[ck.id] && answers[ck.id][myNum];
      document.querySelectorAll('#lvCheck [data-a]').forEach(b => b.classList.toggle('sel', b.dataset.a === mine));
    }
  }
  let lastMove = null;
  function onControl(){
    D.setHere(control.slide ?? null);
    const key = control.slide != null ? control.slide + '|' + (control.moveAt || '') : null;
    if (key && key !== lastMove){ lastMove = key; if (follow) D.go(control.slide, true); }
    pill();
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
  store.on('control', v => { control = v || {}; renderOverlays(); onControl(); });
  store.on('answers', v => { answers = v || {}; renderOverlays(); });
}

/* ================= 강사 ================= */
let together = true;

function hostUI(){
  badge();
  D.botl.innerHTML = `<div class="lv-num host">강사</div>
    <button class="lv-b y" id="lvLogin">🔑 강사 구글 로그인</button><div class="lv-who" id="lvLoginTip"><small>강사 계정으로 로그인하면</small><b>함께 넘기기 · 현황판이 열려요</b></div>
    <span id="lvHCtl" class="lv-hidden" style="display:contents">
      <button class="lv-b" id="lvTogether"></button>
      <button class="lv-b" id="lvLookBtn">👀 가리기</button>
      <button class="lv-b" id="lvCheckBtn">✋ 체크</button>
      <button class="lv-b" id="lvTmBtn">⏱ 타이머</button>
      <button class="lv-b y" id="lvDashBtn">📊 현황</button>
      <div class="lv-who"><small id="lvHNow">입장 0/${SEATS}</small><b id="lvHNow2"></b></div>
    </span>`;
  mount(`<div class="lv-modal lv-hidden" id="lvCk"><div class="lv-card">
    <div class="lv-row" style="justify-content:space-between"><h2 style="margin:0">✋ 이해도 체크</h2><button class="lv-b" id="lvCkX">닫기</button></div>
    <p class="lv-note">보내면 참가자 화면에 "다 만들었어요 / 하는 중이에요 / 모르겠어요"가 떠요.</p>
    <div class="lv-presets" id="lvCkPre"></div>
    <div class="lv-row"><input id="lvCkQ" placeholder="질문"><button class="lv-b y" id="lvCkSend">보내기</button></div>
    <div id="lvCkLive" class="lv-hidden" style="margin-top:24px">
      <h3 id="lvCkLiveQ" style="font:var(--hw) 32px var(--head);margin:0 0 12px"></h3>
      <div class="lv-tally" id="lvTally1"></div>
      <button class="lv-b r" id="lvCkClose" style="margin-top:16px;width:100%">참가자 화면에서 질문 닫기</button>
    </div>
  </div></div>`);
  mount(`<div class="lv-modal lv-hidden" id="lvLk"><div class="lv-card">
    <h2>👀 앞을 봐 주세요</h2>
    <div class="lv-presets" id="lvLkPre"></div>
    <div class="lv-row"><input id="lvLkTx" value="앞을 봐 주세요"><button class="lv-b y" id="lvLkSend">가리기</button></div>
    <button class="lv-b" id="lvLkX" style="margin-top:16px">취소</button>
  </div></div>`);
  mount(`<div class="lv-dash lv-hidden" id="lvDash">
    <div class="lv-dhead"><div><h2>참가자 현황</h2><span class="lv-note" id="lvCount"></span></div>
      <div class="lv-row"><button class="lv-b" id="lvSheetTest">🧪 시트 연결 시험</button><button class="lv-b" id="lvFake">가짜 참가자 채우기</button><button class="lv-b" id="lvReset">새로 시작(모두 비우기)</button><button class="lv-b y" id="lvDashX">슬라이드로 돌아가기</button></div></div>
    <div class="lv-panel lv-hidden" id="lvTallyP" style="margin-bottom:20px"><h3 id="lvTallyQ"></h3><div class="lv-tally" id="lvTally2"></div></div>
    <div class="lv-dgrid">
      <div class="lv-panel"><h3>자리 <span class="lv-note" style="font-size:19px">카드를 누르면 도움 해결·자리 비우기</span></h3><div class="lv-grid" id="lvGrid"></div></div>
      <div style="display:flex;flex-direction:column;gap:20px">
        <div class="lv-panel"><h3>누가 어디서 막혔나</h3><div class="lv-stuck" id="lvStuck"></div></div>
        <div class="lv-panel"><h3>입장 주소</h3><div class="lv-qr"><div id="lvQr"></div><div class="u" id="lvUrl"></div></div></div>
        <div class="lv-panel"><h3>단계별 인원</h3><div class="lv-dist" id="lvDist"></div></div>
      </div>
    </div>
  </div>`);
}

function hostStart(){
  boardInit(); timerInit();
  $('lvLogin').classList.add('lv-hidden'); $('lvLoginTip').classList.add('lv-hidden'); $('lvHCtl').classList.remove('lv-hidden');
  const url = location.origin + location.pathname;
  $('lvUrl').textContent = url.replace(/^https?:\/\//, '');
  try { if (window.QRCode) new QRCode($('lvQr'), {text:url, width:170, height:170, correctLevel: QRCode.CorrectLevel.M}); } catch(e){}

  const send = i => store.update('control', {slide:i, stage: D.liveOf(i) ?? (control.stage ?? null), moveAt: now()});
  D.onMove(i => { if (together) send(i); });
  $('lvTogether').onclick = () => {
    together = !together;
    tgl($('lvTogether'), together, '함께 넘기는 중', '누르면 멈춤', '🔗 함께 넘기기 시작');
    if (together) send(D.cur);
  };
  tgl($('lvTogether'), true, '함께 넘기는 중', '누르면 멈춤', '🔗 함께 넘기기 시작');

  $('lvLkPre').innerHTML = LOOK_PRESETS.map(t => `<button>${esc(t)}</button>`).join('');
  $('lvLkPre').onclick = e => { const b = e.target.closest('button'); if (b) $('lvLkTx').value = b.textContent; };
  $('lvLookBtn').onclick = () => {
    if (control.look && control.look.on) store.set('control/look', {on:false, text: control.look.text || ''});
    else $('lvLk').classList.remove('lv-hidden');
  };
  $('lvLkSend').onclick = () => { store.set('control/look', {on:true, text: $('lvLkTx').value.trim() || '앞을 봐 주세요'}); $('lvLk').classList.add('lv-hidden'); };
  $('lvLkX').onclick = () => $('lvLk').classList.add('lv-hidden');

  const presets = () => {
    const st = control.stage != null ? STEPS[control.stage] : null;
    return [st ? `'${st.t}' 다 만드셨나요?` : '지금 단계 다 만드셨나요?', '지금 설명 이해되셨나요?', '내 주소가 열렸나요?', '첫 화면이 나왔나요?'];
  };
  $('lvCheckBtn').onclick = () => {
    $('lvCkPre').innerHTML = presets().map(t => `<button>${esc(t)}</button>`).join('');
    if (!(control.check && control.check.open)) $('lvCkQ').value = presets()[0];
    $('lvCk').classList.remove('lv-hidden');
  };
  $('lvCkPre').onclick = e => { const b = e.target.closest('button'); if (b) $('lvCkQ').value = b.textContent; };
  $('lvCkSend').onclick = () => { const q = $('lvCkQ').value.trim() || presets()[0]; store.set('control/check', {id:'c' + now(), q, open:true, at: now()}); };
  $('lvCkClose').onclick = () => store.update('control/check', {open:false});
  $('lvCkX').onclick = () => $('lvCk').classList.add('lv-hidden');

  $('lvSheetTest').onclick = () => {
    if (!C.SHEET_URL){ D.toast('config.js에 SHEET_URL이 비어 있어요'); return; }
    sheetLog('시험', {name: '강사', step: '연결 시험 ' + new Date().toLocaleTimeString()});
    D.toast("보냈어요. 새 탭에 '시험 탭: 1줄 이상'이 보이면 성공!");
    setTimeout(() => window.open(C.SHEET_URL, '_blank', 'noopener'), 2500);
  };
  $('lvDashBtn').onclick = () => $('lvDash').classList.toggle('lv-hidden');
  $('lvDashX').onclick = () => $('lvDash').classList.add('lv-hidden');
  let arm = 0;
  $('lvReset').onclick = () => {
    if (now() - arm > 4000){ arm = now(); $('lvReset').textContent = '정말 모두 지울까요? 한 번 더'; setTimeout(() => $('lvReset').textContent = '새로 시작(모두 비우기)', 4000); return; }
    arm = 0; $('lvReset').textContent = '새로 시작(모두 비우기)';
    store.remove('seats'); store.remove('answers'); store.remove('gallery'); store.set('control', {look:{on:false}, slide: D.cur, moveAt: now()});
  };
  if (store.mode === 'demo'){
    $('lvFake').onclick = () => {
      const nm = ['김','이','박','최','정','강','조','윤','장','임'];
      for (let n = 1; n <= 24; n++){ if (seats[n]) continue;
        store.set('seats/' + n, {uid:'fake' + n, name: nm[n % 10] + '선생', step: Math.floor(Math.random() * 8) - 1, help: Math.random() < .12, helpAt: now() - Math.floor(Math.random() * 6e5), online:true, at: now() - Math.floor(Math.random() * 9e5)}); }
    };
  } else $('lvFake').classList.add('lv-hidden');

  store.on('seats', v => { seats = v || {}; renderHost(); });
  let firstCtl = true;
  store.on('control', v => {
    control = v || {};
    if (firstCtl){ firstCtl = false; if (control.slide == null) send(D.cur); else D.go(control.slide, true); }
    renderHost();
  });
  store.on('answers', v => { answers = v || {}; renderHost(); });
  galleryInit();
  // 강사 시연: 출구 카드 예시가 강사 시트로 실제 전송
  if (C.SHEET_URL){
    [['examples/live-slide-quiz.html', 'exitMode', "📮 진짜 강사 시트로 가요 · '퀴즈 답' 탭"], ['examples/survey.html', 'surveyMode', "📮 진짜 강사 시트로 가요 · '만족도' 탭"]].forEach(([file, id, tx]) => {
      document.querySelectorAll(`iframe[src="${file}"]`).forEach(f => f.src = file + '?sheet=' + encodeURIComponent(C.SHEET_URL));
      const m = $(id); if (m){ m.className = 'exmode real'; m.textContent = tx; }
    });
    ['exitSheet', 'surveySheet'].forEach(id => { const sh = $(id); if (sh) sh.classList.add('livebox'); });
  }
}

function tally(ck, list){
  // 지금 접속한 자리 + 이미 답한 자리만 셉니다 (예전에 들어왔다 나간 자리는 빼요)
  const a = answers[ck.id] || {}, c = {done:0, doing:0, lost:0};
  Object.values(a).forEach(x => { if (c[x] != null) c[x]++; });
  const who = list.filter(([n, s]) => s.online !== false || a[n]);
  const none = Math.max(0, who.length - c.done - c.doing - c.lost);
  return {html:`<div class="a-done">다 만들었어요<b>${c.done}</b></div><div class="a-doing">하는 중이에요<b>${c.doing}</b></div><div class="a-lost">모르겠어요<b>${c.lost}</b></div><div class="t-none">아직 답 안 함<b>${none}</b></div>`, c, none, a, n: who.length};
}

function renderHost(){
  const list = Object.entries(seats).filter(([n]) => +n >= 1 && +n <= SEATS);
  const online = list.filter(([, s]) => s.online !== false).length;
  const helps = list.filter(([, s]) => s.help).length;
  const ck = control.check, open = ck && ck.open, t = open ? tally(ck, list) : null;
  const look = control.look && control.look.on;
  tgl($('lvLookBtn'), look, '화면 가리는 중', '누르면 다시 열기', '👀 화면 가리기', 'warn');
  tgl($('lvCheckBtn'), open, '체크 받는 중', '누르면 결과 보기', '✋ 이해도 체크');
  $('lvHNow').textContent = `입장 ${online}/${SEATS}` + (helps ? ` · 🙋 ${helps}명` : '');
  $('lvHNow2').textContent = open ? `체크 ${t.n - t.none}/${t.n} · 모르겠어요 ${t.c.lost}` : (control.stage != null ? '지금: ' + stepName(control.stage) : '');
  $('lvDashBtn').textContent = '📊 현황' + (helps ? ` 🙋${helps}` : '');

  $('lvCkLive').classList.toggle('lv-hidden', !open);
  $('lvTallyP').classList.toggle('lv-hidden', !open);
  if (open){ $('lvCkLiveQ').textContent = 'Q. ' + ck.q; $('lvTally1').innerHTML = t.html; $('lvTallyQ').textContent = 'Q. ' + ck.q; $('lvTally2').innerHTML = t.html; }
  $('lvCkSend').textContent = open ? '새 질문 보내기' : '보내기';

  $('lvCount').textContent = `입장 ${online} / ${SEATS}명` + (helps ? ` · 도움 요청 ${helps}명` : '') + (control.stage != null ? ' · 지금 ' + stepName(control.stage) : '');
  const cnt = Array(STEPS.length + 1).fill(0);
  list.forEach(([, s]) => cnt[(s.step ?? -1) + 1]++);
  const max = Math.max(1, ...cnt);
  $('lvDist').innerHTML = [['시작 전', cnt[0], -1], ...STEPS.map((s, i) => [s.t, cnt[i + 1], i])].map(([nm, v, i]) =>
    `<div class="r${control.stage === i ? ' cur' : ''}"><span>${esc(nm)}</span><i style="width:${v / max * 100}%;${v ? '' : 'background:transparent'}"></i><b>${v || ''}</b></div>`).join('');
  renderExits(list);
  renderStuck(list);
  const g = $('lvGrid'); g.innerHTML = '';
  for (let n = 1; n <= SEATS; n++){
    const s = seats[n], d = document.createElement('div');
    if (!s){ d.className = 'lv-sc empty'; d.innerHTML = `<div class="n">${n}</div><div class="st">빈 자리</div>`; g.appendChild(d); continue; }
    const a = open ? t.a[n] : null;
    d.className = 'lv-sc' + (a ? ' ' + a : '') + (s.help ? ' help' : '') + (s.online === false ? ' off' : '');
    d.innerHTML = `${s.help ? '<div class="lv-hand">🙋</div>' : ''}<div><span class="n">${n}</span><span class="nm">${esc(s.name || '')}</span></div><div class="rkt">${rankOf(stampsOf(s))[1]} ${esc(rankOf(stampsOf(s))[2])} · 도장 ${stampsOf(s)}</div>
      <div class="st">${esc(stepName(s.step ?? -1))}${a ? ' · ' + ANS[a] : ''}${s.online === false ? ' · 나감' : ''}</div><div class="pb"><i style="width:${pct(s)}%"></i></div>`;
    d.onclick = e => seatMenu(e, n, s);
    g.appendChild(d);
  }
}

/* 강사 현황판: 도움 요청(무슨 단계에서, 몇 분째)과 지금 단계보다 뒤처진 선생님 */
function renderStuck(list){
  const el = $('lvStuck'); if (!el) return;
  const mins = t => t ? Math.max(0, Math.floor((now() - t) / 60000)) : null;
  const who = (n, s) => `<b>${esc(n)}번</b> ${esc(s.name || '')}`;
  const nextOf = s => STEPS[(s.step ?? -1) + 1] ? STEPS[(s.step ?? -1) + 1].t : '모두 완료';
  const helps = list.filter(([, s]) => s.help).sort((a, b) => (a[1].helpAt || 0) - (b[1].helpAt || 0));
  const st = control.stage;
  const behind = st != null ? list.filter(([, s]) => !s.help && s.online !== false && (s.step ?? -1) + 1 < st).sort((a, b) => (a[1].step ?? -1) - (b[1].step ?? -1)) : [];
  const rows = [
    ...helps.map(([n, s]) => { const m = mins(s.helpAt); return `<div class="h" data-n="${esc(n)}">🙋 ${who(n, s)} · '${esc(nextOf(s))}' 하는 중${m != null ? ` · <em>${m}분째</em>` : ''}</div>`; }),
    ...behind.slice(0, 6).map(([n, s]) => { const m = mins(s.at); return `<div class="b" data-n="${esc(n)}">⏳ ${who(n, s)} · '${esc(nextOf(s))}' 단계${m != null ? ` · 마지막 도장 ${m}분 전` : ''}</div>`; })
  ];
  if (behind.length > 6) rows.push(`<div class="more">뒤처진 선생님 ${behind.length - 6}명 더</div>`);
  el.innerHTML = rows.length ? rows.join('') : '<p class="ok">✅ 도움 요청도, 뒤처진 선생님도 없어요.</p>';
  el.querySelectorAll('[data-n]').forEach(d => d.onclick = e => { const n = d.dataset.n; if (seats[n]) seatMenu(e, n, seats[n]); });
}
setInterval(() => { if (isHost && !$('lvDash')?.classList.contains('lv-hidden')) renderHost(); }, 30000);

/* 강사 TV: 들어온 답·만족도 수와 최근 것 (참가자 자리 기록의 quiz · survey) */
function renderExits(list){
  if (!C.SHEET_URL) return;
  const q = $('exitSheet');
  if (q){
    const ex = list.filter(([, s]) => s.quiz).sort((a, b) => b[1].quiz.at - a[1].quiz.at);
    q.innerHTML = `<b>📮 들어온 답 <span class="cnt">${ex.length}</span>장</b> <small>전체는 강사 시트 '퀴즈 답' 탭</small>` +
      (ex.length ? `<table>${ex.slice(0, 3).map(([n, s]) => `<tr><td>${esc(n)}번 ${esc(s.name || '')}</td><td>${s.quiz.score} / 3점</td></tr>`).join('')}</table>` : '<p class="wait">아직 없어요. 참가자 화면에서 내면 여기에 떠요.</p>');
  }
  const v = $('surveySheet');
  if (v){
    const ex = list.filter(([, s]) => s.survey && s.survey.good).sort((a, b) => b[1].survey.at - a[1].survey.at);
    v.innerHTML = `<b>📮 남겨 주신 소감 <span class="cnt">${ex.length}</span>장</b> <small>전체는 강사 시트 '만족도' 탭</small>` +
      (ex.length ? `<table>${ex.slice(0, 3).map(([n, s]) => `<tr><td>${esc((s.survey.mood || '').split(' ')[0])}</td><td>${esc(s.survey.good)}</td></tr>`).join('')}</table>` : '<p class="wait">아직 없어요.</p>');
  }
}

function seatMenu(e, n, s){
  D.stage.querySelectorAll('.lv-menu').forEach(m => m.remove());
  const r = D.stage.getBoundingClientRect(), k = r.width / 1920;
  const m = document.createElement('div'); m.className = 'lv-menu';
  m.style.left = Math.min((e.clientX - r.left) / k, 1640) + 'px'; m.style.top = Math.min((e.clientY - r.top) / k, 900) + 'px';
  const add = (tx, fn) => { const b = document.createElement('button'); b.textContent = tx; b.onclick = () => { fn(); m.remove(); }; m.appendChild(b); };
  if (s.help) add('✅ 도움 해결', () => store.update('seats/' + n, {help:false}));
  add('🧹 자리 비우기', () => store.remove('seats/' + n));
  add('닫기', () => {});
  D.stage.appendChild(m);
  setTimeout(() => document.addEventListener('click', function f(ev){ if (!m.contains(ev.target)){ m.remove(); document.removeEventListener('click', f); } }), 0);
}

/* ---------------- 반가워요 낙서판 (모두 함께 그리기) ----------------
   training/{ROOM}/board/{uid}/{id} = {c 색, w 굵기, p "x,y x,y …" 또는 e 스티커, x, y, at}
   내 것만 쓰고 지울 수 있고, 강사는 모두 지울 수 있어요. */
function boardInit(){
  const cv = $('wbCv'); if (!cv || boardInit.done) return; boardInit.done = true;
  const x = cv.getContext('2d'), W = cv.width, H = cv.height;
  const COLS = ['#1d2340', '#e53935', '#1e63d6', '#1f9d55', '#f59e0b', '#a855f7'], SIZES = [4, 9, 18], EMO = ['👋', '😊', '❤️', '⭐', '🎉', '👍'];
  let col = COLS[0], size = SIZES[1], emo = null, board = {}, drawing = null, mine = [];
  $('wbCols').innerHTML = COLS.map((c, i) => `<i data-c="${c}" style="background:${c}"${i ? '' : ' class="on"'}></i>`).join('');
  $('wbSizes').innerHTML = SIZES.map((w, i) => `<i data-w="${w}"${i === 1 ? ' class="on"' : ''}><b style="width:${w + 4}px;height:${w + 4}px"></b></i>`).join('');
  $('wbEmo').innerHTML = EMO.map(e => `<button data-e="${e}" title="눌러서 붙이기">${e}</button>`).join('');
  const pick = (box, el) => box.querySelectorAll('i,button').forEach(b => b.classList.toggle('on', b === el));
  $('wbCols').onclick = e => { const i = e.target.closest('[data-c]'); if (!i) return; col = i.dataset.c; emo = null; pick($('wbCols'), i); pick($('wbEmo'), null); };
  $('wbSizes').onclick = e => { const i = e.target.closest('[data-w]'); if (!i) return; size = +i.dataset.w; pick($('wbSizes'), i); };
  $('wbEmo').onclick = e => { const b = e.target.closest('[data-e]'); if (!b) return; emo = emo === b.dataset.e ? null : b.dataset.e; pick($('wbEmo'), emo ? b : null); };
  if (isHost){ const b = document.createElement('button'); b.className = 'pill w'; b.id = 'wbClear'; b.textContent = '🧹 모두 지우기';
    b.onclick = () => { if (confirm('낙서판을 모두 지울까요?')) store.remove('board'); }; $('wbBar').appendChild(b); }

  function stroke(o){
    if (o.t){ note(o); return; }
    if (o.e){ x.font = (o.s || 64) + 'px system-ui, "Apple Color Emoji", "Segoe UI Emoji"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(o.e, o.x, o.y); return; }
    const pts = String(o.p || '').split(' ').map(t => t.split(',').map(Number)).filter(a => a.length === 2 && !isNaN(a[0]));
    if (!pts.length) return;
    x.strokeStyle = o.c || '#1d2340'; x.fillStyle = o.c || '#1d2340'; x.lineWidth = o.w || 6; x.lineCap = x.lineJoin = 'round';
    if (pts.length === 1){ x.beginPath(); x.arc(pts[0][0], pts[0][1], (o.w || 6) / 2, 0, 7); x.fill(); return; }
    x.beginPath(); pts.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.stroke();
  }
  function note(o){
    const t = String(o.t).slice(0, 40), c = o.c || '#1d2340';
    x.font = '600 34px Pretendard, system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const w = Math.min(W - 20, x.measureText(t).width + 44), h = 62, l = Math.max(10, Math.min(W - w - 10, o.x - w / 2)), tp = Math.max(10, Math.min(H - h - 10, o.y - h / 2));
    x.save(); x.shadowColor = 'rgba(0,0,0,.12)'; x.shadowBlur = 10; x.shadowOffsetY = 3;
    x.fillStyle = '#fff6c9'; x.beginPath(); x.roundRect ? x.roundRect(l, tp, w, h, 12) : x.rect(l, tp, w, h); x.fill(); x.restore();
    x.strokeStyle = c; x.lineWidth = 3; x.beginPath(); x.roundRect ? x.roundRect(l, tp, w, h, 12) : x.rect(l, tp, w, h); x.stroke();
    x.fillStyle = c; x.fillText(t, l + w / 2, tp + h / 2 + 1);
  }
  function redraw(){
    x.clearRect(0, 0, W, H);
    const all = []; Object.values(board || {}).forEach(u => Object.values(u || {}).forEach(o => o && all.push(o)));
    all.sort((a, b) => (a.at || 0) - (b.at || 0)).forEach(stroke);
    if (drawing) stroke(drawing);
    const people = Object.keys(board || {}).length; $('wbN').textContent = people ? `✍️ ${people}명이 인사했어요` : '';
  }
  const pos = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * W), Math.round((e.clientY - r.top) / r.height * H)]; };
  const uid = () => store.uid || 'host';
  const push = o => { const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 5); mine.push(id); store.set(`board/${uid()}/${id}`, o); };
  cv.addEventListener('pointerdown', e => {
    e.preventDefault(); const [px, py] = pos(e);
    const tx = $('wbTx').value.trim();
    if (tx){ push({t: tx.slice(0, 40), c: col, x: px, y: py, at: Date.now()}); $('wbTx').value = ''; $('wbTx').classList.remove('on'); return; }
    if (emo){ push({e: emo, x: px, y: py, s: 64, at: Date.now()}); return; }
    drawing = {c: col, w: size, p: px + ',' + py, at: Date.now()}; cv.setPointerCapture(e.pointerId); redraw();
  });
  cv.addEventListener('pointermove', e => {
    if (!drawing) return; const [px, py] = pos(e);
    if (drawing.p.length > 5800) return;
    const last = drawing.p.slice(drawing.p.lastIndexOf(' ') + 1).split(',').map(Number);
    if (Math.abs(last[0] - px) + Math.abs(last[1] - py) < 3) return;
    drawing.p += ' ' + px + ',' + py; stroke({...drawing, p: last.join(',') + ' ' + px + ',' + py});
  });
  const end = () => { if (!drawing) return; const d = drawing; drawing = null; push(d); };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  // 확대·축소 (내 화면에서만): 캔버스를 키우고 상자 안에서 스크롤·끌어서 둘러보기
  const ZS = [1, 1.5, 2, 3]; let zi = 0, pan = false;
  function zoom(d){
    const v = $('wbV'), cx = (v.scrollLeft + v.clientWidth / 2) / cv.offsetWidth, cy = (v.scrollTop + v.clientHeight / 2) / cv.offsetHeight;
    zi = Math.max(0, Math.min(ZS.length - 1, zi + d)); const z = ZS[zi];
    $('helloBoard').classList.toggle('wbzoom', z > 1);
    cv.style.width = W * z + 'px'; cv.style.height = H * z + 'px';
    v.scrollLeft = cx * cv.offsetWidth - v.clientWidth / 2; v.scrollTop = cy * cv.offsetHeight - v.clientHeight / 2;
    $('wbZn').textContent = Math.round(z * 100) + '%';
    $('wbPan').classList.toggle('lv-hidden', z === 1); if (z === 1){ pan = false; $('wbPan').classList.remove('on'); cv.classList.remove('pan'); }
  }
  $('wbZi').onclick = () => zoom(1); $('wbZo').onclick = () => zoom(-1);
  $('wbPan').onclick = () => { pan = !pan; $('wbPan').classList.toggle('on', pan); cv.classList.toggle('pan', pan); };
  cv.addEventListener('pointerdown', e => {
    if (!pan) return; e.stopImmediatePropagation(); e.preventDefault();
    const v = $('wbV'), sx = e.clientX, sy = e.clientY, l = v.scrollLeft, t = v.scrollTop, k = v.getBoundingClientRect().width / v.offsetWidth || 1;
    const mv = ev => { v.scrollLeft = l - (ev.clientX - sx) / k; v.scrollTop = t - (ev.clientY - sy) / k; };
    const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); };
    addEventListener('pointermove', mv); addEventListener('pointerup', up);
  }, true);
  $('wbUndo').onclick = () => { const id = mine.pop(); if (id) store.remove(`board/${uid()}/${id}`); };
  $('wbTx').addEventListener('input', () => { const on = !!$('wbTx').value.trim(); $('wbTx').classList.toggle('on', on); if (on){ emo = null; pick($('wbEmo'), null); } });
  $('wbTx').addEventListener('keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); if ($('wbTx').value.trim()) D.toast('이제 판에서 붙일 곳을 눌러 주세요 👆'); } });
  store.on('board', v => { board = v || {}; const m = board[uid()]; mine = m ? Object.keys(m).sort((a, b) => (m[a].at || 0) - (m[b].at || 0)) : []; redraw(); }, e => { showErr(e); $('wbN').textContent = '⚠️ 낙서판 연결이 막혔어요. 새로 고침해 주세요.'; });
}

/* ================= 타이머 (강사가 꺼내면 모두의 화면 오른쪽 위에) =================
   control/timer = {mode:'down'|'up', dur, start, acc, run} · 시간 = acc + (run ? 지금 - start : 0) */
function timerInit(){
  if (timerInit.done) return; timerInit.done = true;
  const T = () => Date.now() + (store.skew || 0);
  let tm = null, rang = false;
  const box = mount(`<div class="lv-tm lv-hidden${isHost ? ' host' : ''}" id="lvTm">
    <small id="lvTmLab"></small><b id="lvTmNum">00:00</b>
    ${isHost ? `<span class="lv-tmc"><button id="lvTmPlay" title="멈춤/이어서">⏸</button><button id="lvTmRe" title="처음부터">↺</button><button id="lvTmX" title="닫기">✕</button></span>` : ''}
  </div>`);
  const fmt = ms => { const t = Math.floor(Math.abs(ms) / 1000), m = Math.floor(t / 60), sx = t % 60; return String(m).padStart(2, '0') + ':' + String(sx).padStart(2, '0'); };
  const el = () => tm ? (tm.acc || 0) + (tm.run ? T() - tm.start : 0) : 0;
  function tick(){
    if (!tm){ box.classList.add('lv-hidden'); return; }
    box.classList.remove('lv-hidden');
    const e = el(), down = tm.mode === 'down', left = down ? tm.dur - e : e;
    $('lvTmNum').textContent = (down && left < 0 ? '+' : '') + fmt(down ? (left < 0 ? -left : left + 999) : left);
    $('lvTmLab').textContent = down ? (left < 0 ? '⏰ 시간이 됐어요' : (tm.run ? '남은 시간' : '⏸ 멈춤')) : (tm.run ? '⏱ 흐르는 시간' : '⏸ 멈춤');
    box.classList.toggle('warn', down && left >= 0 && left < 60000);
    box.classList.toggle('over', down && left < 0);
    if (isHost){ $('lvTmPlay').textContent = tm.run ? '⏸' : '▶'; }
    if (isHost && down && tm.run && left < 0 && !rang){ rang = true; [0, .35, .7].forEach(a => tone(880, .25, .25, 'square', a)); }
  }
  setInterval(tick, 250);
  // 끌어서 옮기기 (내 화면에서만)
  box.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    const sc = box.getBoundingClientRect().width / box.offsetWidth || 1, sx = e.clientX, sy = e.clientY, l = box.offsetLeft, t = box.offsetTop;
    box.setPointerCapture(e.pointerId);
    const mv = ev => { box.style.left = (l + (ev.clientX - sx) / sc) + 'px'; box.style.top = (t + (ev.clientY - sy) / sc) + 'px'; box.style.right = 'auto'; };
    const up = () => { box.removeEventListener('pointermove', mv); box.removeEventListener('pointerup', up); };
    box.addEventListener('pointermove', mv); box.addEventListener('pointerup', up);
  });
  store.on('control/timer', v => { tm = v && v.mode ? v : null; if (!tm || !(tm.mode === 'down' && el() > tm.dur)) rang = false; tick(); });
  if (!isHost) return;
  const put = o => store.set('control/timer', o);
  mount(`<div class="lv-modal lv-hidden" id="lvTmP"><div class="lv-card" style="width:820px">
    <div class="lv-row" style="justify-content:space-between"><h2 style="margin:0">⏱ 타이머</h2><button class="lv-b" id="lvTmPX">닫기</button></div>
    <p class="lv-note">고르면 바로 시작해요. 모든 참가자 화면 오른쪽 위에도 함께 보여요.</p>
    <div class="lv-presets" id="lvTmPre">${[1, 3, 5, 7, 10, 15].map(m => `<button data-m="${m}">${m}분</button>`).join('')}</div>
    <div class="lv-row"><input id="lvTmMin" type="number" min="1" max="120" value="8" style="width:140px"><span class="lv-note" style="margin:0">분</span><button class="lv-b y" id="lvTmGo">이 시간으로 시작</button></div>
    <div class="lv-row" style="margin-top:18px"><button class="lv-b" id="lvTmUp" style="width:100%">⏱ 그냥 시작 (흐르는 시간 재기)</button></div>
  </div></div>`);
  const down = m => { put({mode:'down', dur: Math.round(m * 60000), start: T(), acc: 0, run: true}); $('lvTmP').classList.add('lv-hidden'); };
  $('lvTmBtn').onclick = () => $('lvTmP').classList.remove('lv-hidden');
  $('lvTmPX').onclick = () => $('lvTmP').classList.add('lv-hidden');
  $('lvTmPre').onclick = e => { const b = e.target.closest('[data-m]'); if (b) down(+b.dataset.m); };
  $('lvTmGo').onclick = () => { const m = +$('lvTmMin').value; if (m > 0) down(Math.min(m, 180)); };
  $('lvTmUp').onclick = () => { put({mode:'up', dur: 0, start: T(), acc: 0, run: true}); $('lvTmP').classList.add('lv-hidden'); };
  $('lvTmPlay').onclick = () => { if (!tm) return; put(tm.run ? {...tm, acc: el(), run: false} : {...tm, start: T(), run: true}); };
  $('lvTmRe').onclick = () => { if (tm) put({...tm, start: T(), acc: 0, run: true}); };
  $('lvTmX').onclick = () => store.remove('control/timer');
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

/* '다 했어요'는 단계가 걸린 장(data-live)에서만 보이고 반짝여요. 강사 화면엔 위쪽에 안내 띠 */
function doneHintInit(){
  const tag = isHost ? mount('<div class="lv-steptag lv-hidden" id="lvStepTag"></div>') : null;
  let last = null;
  const tick = () => {
    const L = D.liveOf ? D.liveOf(D.cur) : null, key = D.cur + ':' + L + ':' + (myNum != null && seats[myNum] ? seats[myNum].step : '');
    if (key === last) return; last = key;
    if (isHost){
      tag.classList.toggle('lv-hidden', L == null || !STEPS[L]);
      if (L != null && STEPS[L]) tag.innerHTML = `✅ 이 장을 마치면 <b>'다 했어요'</b> 안내 · ${esc(STEPS[L].t)}`;
      return;
    }
    const s = myNum != null ? seats[myNum] : null, next = s ? (s.step ?? -1) + 1 : -1;
    const on = !!s && L != null && L >= next && next < STEPS.length;   // 단계가 걸린 장에서만 '다 했어요'를 보여요 (지나온 단계를 빠뜨렸으면 다음 장에서도 누를 수 있게)
    const b = $('lvDone'); if (!b) return;
    b.classList.toggle('lv-off', !on);
    b.classList.toggle('nudge', on);
    b.dataset.tip = on ? `'${STEPS[next].t}' 마치면 눌러요` : '';
  };
  setInterval(tick, 500); tick();
}

/* 자유 보기: 번호 입장·따라가기·다 했어요 없이, 아래 띠엔 넘기는 방법만 */
function openView(){
  badge();
  D.botl.innerHTML = `<div class="lv-who"><small>번호 입력 없이 자유롭게 보세요</small><b>← → 키나 아래 단추로 넘겨요</b></div>`;
}

/* ---------------- 시작 ---------------- */
(async function boot(){
  if (!D) return;
  try { store = (C.FIREBASE && window.firebase) ? fbStore() : demoStore(); }
  catch(e){ store = demoStore(); }
  if (store.mode === 'live'){
    if (isHost) await Promise.race([store.authed, new Promise(r => setTimeout(r, 5000))]);
    else { store.startAnon(); await store.ready; }
  }
  if (isHost){ await hostBoot(); doneHintInit(); }
  else if (OPEN){ openView(); galleryInit(); boardInit(); }
  else { participant(); galleryInit(); boardInit(); timerInit(); doneHintInit(); }
})();
})();
