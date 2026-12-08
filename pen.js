/* 판서 도구 (강사 화면 ?host 전용)
   펜 · 형광펜 · 레이저 · 스포트라이트 · 돋보기 · 모두 지우기
   화면 위에 덧그리는 층이라 슬라이드 내용은 바뀌지 않아요. 장을 넘기면 판서는 지워져요. */
(() => {
const host = new URLSearchParams(location.search).has('host') || location.hash === '#host';
if (!host) return;

const TOOLS = [
  ['pen', '✏️', '펜'],
  ['hl', '🖍️', '형광펜'],
  ['laser', '🔴', '레이저'],
  ['spot', '🔦', '조명'],
  ['zoom', '🔍', '돋보기'],
];
const COLORS = ['#e53935', '#1e63d6', '#1d2340'];

const wrap = document.createElement('div');
wrap.id = 'penBar';
wrap.innerHTML = `<button class="pb-main" id="pbMain" title="판서 도구 (P)">✏️<small>판서</small></button>
  <div class="pb-tools hidden" id="pbTools">
    ${TOOLS.map(t => `<button data-pt="${t[0]}" title="${t[2]}">${t[1]}<small>${t[2]}</small></button>`).join('')}
    <div class="pb-cols">${COLORS.map((c, i) => `<i data-pc="${c}" style="background:${c}"${i ? '' : ' class="on"'}></i>`).join('')}</div>
    <button data-pt="clear" title="모두 지우기">🧽<small>지우기</small></button>
    <button data-pt="off" title="닫기 (Esc)">✕<small>닫기</small></button>
  </div>`;
document.body.appendChild(wrap);

const cv = document.createElement('canvas'); cv.id = 'penCv'; document.body.appendChild(cv);
const lz = document.createElement('canvas'); lz.id = 'penLz'; document.body.appendChild(lz);
const sp = document.createElement('div'); sp.id = 'penSpot'; document.body.appendChild(sp);
const x = cv.getContext('2d'), lx = lz.getContext('2d');
const fitEl = document.getElementById('fit');

let tool = null, color = COLORS[0], down = false, last = null, trail = [], zoomed = false;

function size(){
  const r = devicePixelRatio || 1;
  [cv, lz].forEach(c => { const keep = c === cv && c.width ? c.toDataURL() : null;
    c.width = innerWidth * r; c.height = innerHeight * r; c.style.width = innerWidth + 'px'; c.style.height = innerHeight + 'px';
    c.getContext('2d').setTransform(r, 0, 0, r, 0, 0);
    if (keep){ const im = new Image(); im.onload = () => x.drawImage(im, 0, 0, innerWidth, innerHeight); im.src = keep; } });
}
size(); addEventListener('resize', size);

function setTool(t){
  if (t === 'clear'){ x.clearRect(0, 0, innerWidth, innerHeight); return; }
  if (t === 'off' || t === tool) t = null;
  tool = t;
  if (tool !== 'zoom') unzoom();
  document.body.dataset.pen = tool || '';
  wrap.querySelectorAll('[data-pt]').forEach(b => b.classList.toggle('on', b.dataset.pt === tool));
  sp.style.display = tool === 'spot' ? 'block' : 'none';
}
function open(on){ $t.classList.toggle('hidden', !on); $m.classList.toggle('on', on); if (!on) setTool(null); }
const $t = document.getElementById('pbTools'), $m = document.getElementById('pbMain');
$m.onclick = () => open($t.classList.contains('hidden'));
wrap.addEventListener('click', e => {
  const b = e.target.closest('[data-pt]'); if (b) setTool(b.dataset.pt === 'off' ? (open(false), 'off') : b.dataset.pt);
  const c = e.target.closest('[data-pc]');
  if (c){ color = c.dataset.pc; wrap.querySelectorAll('[data-pc]').forEach(i => i.classList.toggle('on', i === c)); if (tool !== 'pen' && tool !== 'hl') setTool('pen'); }
});

const zEls = [fitEl, cv];
function unzoom(){ if (!zoomed) return; zoomed = false; zEls.forEach(el => { el.style.transition = 'transform .35s'; el.style.transform = ''; }); }
function zoomAt(px, py){
  if (zoomed){ unzoom(); return; }
  zoomed = true; zEls.forEach(el => { el.style.transformOrigin = px + 'px ' + py + 'px'; el.style.transition = 'transform .35s'; el.style.transform = 'scale(2)'; });
}

const pt = e => ({x: e.clientX, y: e.clientY});
function line(a, b){
  x.save();
  if (tool === 'hl'){ x.globalAlpha = .35; x.lineWidth = 26; x.strokeStyle = '#ffd84d'; }
  else { x.lineWidth = 5; x.strokeStyle = color; }
  x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); x.restore();
}
let stroke = [], snap = null; // 형광펜은 한 획을 모아 그려서 겹쳐도 진해지지 않아요

cv.addEventListener('pointerdown', e => {
  if (!tool) return; e.preventDefault();
  if (tool === 'zoom'){ zoomAt(e.clientX, e.clientY); return; }
  if (tool === 'pen' || tool === 'hl'){ down = true; last = pt(e); cv.setPointerCapture(e.pointerId);
    if (tool === 'hl'){ const r = devicePixelRatio || 1; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); snap = x.getImageData(0, 0, cv.width, cv.height); x.restore(); x.setTransform(r, 0, 0, r, 0, 0); stroke = [last]; } }
});
cv.addEventListener('pointermove', e => {
  const p = pt(e);
  if (tool === 'spot') sp.style.setProperty('--x', p.x + 'px'), sp.style.setProperty('--y', p.y + 'px');
  if (tool === 'laser'){ trail.push({...p, t: performance.now()}); }
  if (!down) return;
  if (tool === 'pen'){ line(last, p); last = p; }
  if (tool === 'hl'){ stroke.push(p); const r = devicePixelRatio || 1; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.putImageData(snap, 0, 0); x.restore(); x.setTransform(r, 0, 0, r, 0, 0);
    x.save(); x.globalAlpha = .35; x.lineWidth = 26; x.strokeStyle = '#ffd84d'; x.lineCap = x.lineJoin = 'round';
    x.beginPath(); stroke.forEach((q, i) => i ? x.lineTo(q.x, q.y) : x.moveTo(q.x, q.y)); x.stroke(); x.restore(); }
});
addEventListener('pointerup', () => { down = false; });

// 레이저: 빨간 점과 사라지는 꼬리
(function laser(){
  lx.clearRect(0, 0, innerWidth, innerHeight);
  if (tool === 'laser'){
    const now = performance.now(); trail = trail.filter(p => now - p.t < 450);
    for (let i = 1; i < trail.length; i++){ const a = trail[i - 1], b = trail[i], k = 1 - (now - b.t) / 450;
      lx.strokeStyle = `rgba(255,40,40,${k * .7})`; lx.lineWidth = 10 * k + 2; lx.lineCap = 'round';
      lx.beginPath(); lx.moveTo(a.x, a.y); lx.lineTo(b.x, b.y); lx.stroke(); }
    const h = trail[trail.length - 1];
    if (h){ lx.fillStyle = 'rgba(255,30,30,.95)'; lx.shadowColor = 'rgba(255,0,0,.9)'; lx.shadowBlur = 18;
      lx.beginPath(); lx.arc(h.x, h.y, 9, 0, 7); lx.fill(); lx.shadowBlur = 0; }
  } else trail = [];
  requestAnimationFrame(laser);
})();

// 장을 넘기면 판서 지우기
let seen = window.DECK ? DECK.cur : 0;
setInterval(() => { if (window.DECK && DECK.cur !== seen){ seen = DECK.cur; x.clearRect(0, 0, innerWidth, innerHeight); unzoom(); } }, 250);

addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('input,textarea,select')) return;
  if (e.key === 'Escape' && (tool || !$t.classList.contains('hidden'))){ open(false); }
  if ((e.key === 'p' || e.key === 'P') && !e.ctrlKey && !e.metaKey){ if ($t.classList.contains('hidden')){ open(true); setTool('pen'); } else open(false); }
});
})();
