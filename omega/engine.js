// 미등록 — 분기형 이야기 엔진
// 문법: # 배경 | 장소 · == 막 | 부제 · 이름: 대사 · ~ 생각 · > 큰 글자 · [조건] 줄 · @명령
//       ? 질문 / * [조건] 선택지 > 장면(. = 계속) | 효과
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const FAST = /[?&]fast/.test(location.search);
const wait = ms => new Promise(r => setTimeout(r, FAST ? 0 : ms));
const store = { get: (k, v) => { try { return JSON.parse(localStorage.getItem(k)) ?? v; } catch { return v; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const SAVE = 'omega.save.v1', ENDS = 'omega.ends.v1';
const SC = window.OMEGA_SCENES, ENDINGS = window.OMEGA_ENDINGS;

/* ── 사람 ── */
const COL = { 성화: '#c9a24a', 윤호: '#9ec4ee', 민기: '#e0703a', 도현: '#b0b0b8', 지호: '#c0504a', 한박사: '#7fc0b8', 수진: '#9ad07a', 태원: '#b88ad8', 사장: '#a89878', 비서: '#8a8a96' };
const colOf = w => COL[w] || `hsl(${[...w].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7)} 25% 60%)`;
const STATS = [['sh', '박성화', '#c9a24a'], ['mg', '송민기', '#e0703a']];

/* ── 배경: [위, 아래, 네온 글자, 네온 색, 창문] ── */
const BG = {
  room: ['#14110e', '#3a2e22', '', '', 0, '윤호의 원룸'],
  shop: ['#1a1a1c', '#4a4640', '인쇄', '#f0e0a0', 0, '골목 인쇄소'],
  street: ['#0a0c16', '#262a40', '약국', '#60f0a0', 1, '서울 · 밤'],
  subway: ['#101418', '#3a4450', '', '', 0, '지하철'],
  clinic: ['#d8e4ea', '#8aa4b4', '검진', '#3a7ad0', 0, '박화 검진센터'],
  hospital: ['#0c1418', '#2a4a58', 'PH', '#80e0ff', 1, '박화의료원'],
  mansion: ['#0e0a06', '#3a2a12', '朴', '#e0b860', 0, '박씨 저택'],
  gala: ['#120a14', '#4a2a3a', '', '', 0, '자선 갈라'],
  auction: ['#08040a', '#3a0a20', '경매', '#ff3a7a', 0, '지하 경매장'],
  laundry: ['#0c120e', '#2a3a2e', '세탁', '#a0ffc0', 0, '세탁소 뒷방'],
  car: ['#060608', '#1a1a24', '', '', 0, '차 안'],
  pent: ['#0a0c14', '#2a3050', '', '', 1, '펜트하우스'],
  lab: ['#e8f0ee', '#7aa098', '온실', '#2a8a70', 0, '연구동'],
  roof: ['#0a1020', '#2a3050', '', '', 1, '옥상'],
  mgroom: ['#120c08', '#3a2414', '', '', 0, '민기의 집'],
  dawn: ['#1a2440', '#d0a090', '', '', 1, '새벽'],
  black: ['#000', '#000', '', '', 0, ''],
};

/* ── 대본 해석 ── */
function parse(src) {
  const out = [], L = src.split('\n').map(s => s.trim()).filter(s => s && !s.startsWith('//'));
  for (let i = 0; i < L.length; i++) {
    let s = L[i], cond = null, m;
    if ((m = s.match(/^\[([^\]]+)\]\s*(.*)$/))) { cond = m[1]; s = m[2]; }
    let x;
    if (s.startsWith('? ')) {
      const opts = [];
      while (L[i + 1] && L[i + 1].startsWith('* ')) {
        let o = L[++i].slice(2), oc = null, fx = '', to = '.';
        if ((m = o.match(/^\[([^\]]+)\]\s*(.*)$/))) { oc = m[1]; o = m[2]; }
        const p = o.indexOf(' | '); if (p >= 0) { fx = o.slice(p + 3); o = o.slice(0, p); }
        if ((m = o.match(/^(.*?) > (\S+)$/))) { o = m[1]; to = m[2]; }
        opts.push({ t: o.trim(), cond: oc, fx, to });
      }
      x = { k: 'ask', t: s.slice(2), opts };
    } else if (s.startsWith('== ')) { const [a, b] = s.slice(3).split(' | '); x = { k: 'chap', t: a, sub: b || '' }; }
    else if (s.startsWith('# ')) { const [a, b] = s.slice(2).split(' | '); x = { k: 'bg', bg: a.trim(), place: b }; }
    else if (s.startsWith('~ ')) x = { k: 'think', t: s.slice(2) };
    else if (s.startsWith('> ')) x = { k: 'big', t: s.slice(2) };
    else if (s.startsWith('@')) { const sp = s.indexOf(' '); x = { k: 'cmd', c: sp < 0 ? s.slice(1) : s.slice(1, sp), a: sp < 0 ? '' : s.slice(sp + 1) }; }
    else if ((m = s.match(/^([^\s:]{1,6}): (.+)$/))) x = { k: 'say', who: m[1], t: m[2] };
    else x = { k: 'nar', t: s };
    x.cond = cond; out.push(x);
  }
  return out;
}
const cache = {};
const scene = id => cache[id] || (cache[id] = parse(SC[id] || `시스템: 없는 장면 (${id})`));

/* ── 상태 ── */
const fresh = () => ({ scene: 'p0', V: { sh: 0, mg: 20, ev: 0, risk: 10 }, bg: 'black', place: '', chap: '', log: [] });
let G = fresh();
const val = k => G.V[k] || 0;
function test(c) {
  if (!c) return true;
  return c.split('&').every(p => {
    p = p.trim(); const m = p.match(/^(!?)(\w+)\s*(>=|<=|==|>|<)?\s*(-?\d+)?$/); if (!m) return false;
    const v = val(m[2]);
    if (m[3]) { const n = +m[4]; return m[3] === '>=' ? v >= n : m[3] === '<=' ? v <= n : m[3] === '>' ? v > n : m[3] === '<' ? v < n : v === n; }
    return m[1] ? !v : !!v;
  });
}
const NAMES = { sh: '박성화', mg: '송민기', ev: '진실', risk: '노출' };
function apply(fx) {
  if (!fx) return;
  fx.split(/\s+/).filter(Boolean).forEach(f => {
    let m;
    if ((m = f.match(/^(\w+)([+-])(\d+)$/))) {
      const d = m[2] === '+' ? +m[3] : -m[3]; G.V[m[1]] = val(m[1]) + d;
      if (NAMES[m[1]]) floatStat(`${NAMES[m[1]]} ${d > 0 ? '▲' : '▼'}`, m[1], d);
    } else if ((m = f.match(/^(\w+)=(-?\d+)$/))) G.V[m[1]] = +m[2];
    else if (f[0] === '!') G.V[f.slice(1)] = 0;
    else G.V[f] = 1;
  });
}

/* ── 화면 ── */
const root = $('#app');
root.innerHTML = `
<div id="bg"><div class="sky"></div><div class="win"></div><div class="neon"></div><div class="fog"></div><canvas id="rain"></canvas></div>
<div id="hud"><span id="chap"></span><span id="place"></span><span class="hb"><button data-h="stat">관계</button><button data-h="log">기록</button><button data-h="menu">메뉴</button></span></div>
<div id="por"></div><div id="stage"><div id="big"></div><div id="cardv"></div></div>
<div id="box"><div id="who"></div><div id="txt"></div><i id="nx">▼</i></div>
<div id="sheet"></div><div id="toasts"></div><div id="flash"></div>
<div id="panel"></div><div id="cover"></div><button id="skipb" type="button">▶▶ 스킵</button>`;
const bgEl = $('#bg'), box = $('#box'), txt = $('#txt'), who = $('#who'), sheet = $('#sheet'), panelEl = $('#panel'), cover = $('#cover');

/* ── 도트 초상: 눈 깜빡임 · 말할 때 입 ── */
const SPR = window.OMEGA_SPR || {}, PC = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const hexRgb = h => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
function prep(s) {
  const idx = (x, y) => { const c = (s.px[y] || '')[x]; return c && c !== '.' ? PC.indexOf(c) : -1; };
  const rgb = (x, y) => { const i = idx(x, y); return i < 0 ? null : hexRgb(s.pal[i]); };
  const dark = c => c && c[0] + c[1] + c[2] < 170, skinish = c => c && c[0] > 120 && c[0] - c[1] > 18 && c[0] - c[2] > 25;
  const shut = [];
  if (s.blink) s.blink.forEach(([x, y, i]) => shut.push([x, y, i < 0 ? null : hexRgb(s.pal[i])]));
  else for (const [xa, ya, xb, yb] of s.eyes) {
    const mid = (xa + xb) / 2, half = (xb - xa) / 2;
    for (let x = xa; x <= xb; x++) {
      if (dark(rgb(x, ya - 3)) && dark(rgb(x, yb + 3))) continue; // 눈을 가로지르는 머리카락은 남긴다
      let fill = null;
      for (let y = yb + 1; y <= yb + 6 && !fill; y++) { const c = rgb(x, y); if (skinish(c)) fill = c; }
      if (!fill) fill = rgb(xa - 1, yb + 3) || [170, 120, 100];
      for (let y = ya; y <= yb; y++) shut.push([x, y, fill]);
      const t = Math.abs(x - mid) / half, ly = yb - 1 + (t > .75 ? -1 : 0); // 아래로 살짝 휜 속눈썹 선
      shut.push([x, ly, [44, 28, 30]]);
      if (t < .75 && x % 3 === 0) shut.push([x, ly + 1, [90, 60, 58]]);
    }
  }
  s.shut = shut;
  const cv = document.createElement('canvas'); cv.width = s.w; cv.height = s.h; const x = cv.getContext('2d');
  s.px.forEach((row, y) => { for (let i = 0; i < row.length; i++) if (row[i] !== '.') { x.fillStyle = '#' + s.pal[PC.indexOf(row[i])]; x.fillRect(i, y, 1, 1); } });
  s.base = cv;
}
Object.values(SPR).forEach(prep);
const por = window.__por = { who: '', cv: null, blinkAt: 0, blinkEnd: 0, talk: false };
function porDraw(now) {
  const s = SPR[por.who]; if (!s || !por.cv) return;
  const x = por.cv.getContext('2d'); x.clearRect(0, 0, s.w, s.h); x.drawImage(s.base, 0, 0);
  if (now > por.blinkAt) { por.blinkEnd = now + 120; por.blinkAt = now + (Math.random() < .2 ? 280 : 2200 + Math.random() * 3000); }
  if (now < por.blinkEnd) for (const [px, py, c] of s.shut) { if (!c) { x.clearRect(px, py, 1, 1); continue; } x.fillStyle = `rgb(${c})`; x.fillRect(px, py, 1, 1); }
  if (por.talk && Math.floor(now / 140) % 2 === 0) { const [mx, my, mw] = s.mouth; x.fillStyle = '#5a2e2c'; x.fillRect(mx - (mw >> 1) + 1, my, mw - 2, 1); x.fillStyle = '#8a4a44'; x.fillRect(mx - (mw >> 1) + 2, my + 1, mw - 4, 1); }
  requestAnimationFrame(porDraw);
}
window.__setPor = w => setPor(w);
function setPor(w) {
  const p = $('#por');
  if (w === por.who || (!SPR[w] && !por.who)) return;
  if (!SPR[w]) { por.who = ''; p.classList.remove('on'); return; }
  const first = !por.who; por.who = w; const s = SPR[w];
  p.innerHTML = ''; por.cv = document.createElement('canvas'); por.cv.width = s.w; por.cv.height = s.h; p.appendChild(por.cv);
  p.classList.remove('on'); void p.offsetWidth; p.classList.add('on');
  if (first) requestAnimationFrame(porDraw);
}
function setBg(k, place) {
  if (k !== G.bg) setPor('');
  const b = BG[k] || BG.street; G.bg = k;
  $('.sky', bgEl).style.background = `radial-gradient(ellipse at 70% 20%, ${b[3] || b[1]}30, transparent 60%), linear-gradient(180deg, ${b[0]} 0%, ${b[1]} 100%)`;
  $('.win', bgEl).style.opacity = b[4] ? 1 : 0;
  const n = $('.neon', bgEl); n.textContent = b[2]; n.style.color = b[3]; n.style.textShadow = b[3] ? `0 0 8px ${b[3]}, 0 0 28px ${b[3]}, 0 0 60px ${b[3]}88` : 'none';
  bgEl.dataset.k = k;
  if (window.OMEGA_PIXBG && OMEGA_PIXBG.has(k)) { OMEGA_PIXBG.set(bgEl, k); bgEl.classList.add('px'); }
  G.place = place || b[5]; const p = $('#place'); p.textContent = G.place; p.classList.remove('on'); void p.offsetWidth; p.classList.add('on');
}
/* 비 */
const cv = $('#rain'), cx = cv.getContext('2d'); let drops = [];
function rsz() { cv.width = innerWidth; cv.height = innerHeight; drops = Array.from({ length: Math.round(innerWidth / 6) }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, v: 9 + Math.random() * 9, l: 10 + Math.random() * 18 })); }
addEventListener('resize', rsz); rsz();
(function rain() {
  cx.clearRect(0, 0, cv.width, cv.height);
  if (G.V.rain === 1 && ['street', 'roof', 'hospital', 'dawn'].includes(G.bg)) {
    cx.strokeStyle = 'rgba(180,200,230,.28)'; cx.lineWidth = 1; cx.beginPath();
    for (const d of drops) { cx.moveTo(d.x, d.y); cx.lineTo(d.x - 2, d.y + d.l); d.y += d.v; d.x -= .6; if (d.y > cv.height) { d.y = -20; d.x = Math.random() * cv.width; } }
    cx.stroke();
  }
  requestAnimationFrame(rain);
})();

function floatStat(t, k, d) { const c = (STATS.find(s => s[0] === k) || [])[2] || (k === 'risk' ? '#ff5a6a' : '#d8d8d8'); const f = el('div', 'fstat' + (d < 0 ? ' dn' : ''), esc(t)); f.style.color = c; $('#toasts').appendChild(f); setTimeout(() => f.remove(), 2200); }
function shake() { root.classList.remove('shake'); void root.offsetWidth; root.classList.add('shake'); }
function flash(c = '#fff') { const f = $('#flash'); f.style.background = c; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }

let tapRes = null, typing = false, skip = false;
/* 스킵: 이미 본 줄은 빠르게 넘기고, 선택지·안 본 줄에서 멈춘다 */
let SEEN = new Set(); try { SEEN = new Set(JSON.parse(localStorage.getItem('omega.seen.v1') || '[]')); } catch (e) {}
let seenDirty = false, skipOn = false;
const markSeen = k => { if (!SEEN.has(k)) { SEEN.add(k); seenDirty = true; } };
const flushSeen = () => { if (seenDirty) { seenDirty = false; try { localStorage.setItem('omega.seen.v1', JSON.stringify([...SEEN])); } catch (e) {} } };
setInterval(flushSeen, 1500); addEventListener('pagehide', flushSeen);
function setSkip(v) { skipOn = v; const b = $('#skipb'); b.classList.toggle('on', v); b.textContent = v ? '■ 정지' : '▶▶ 스킵'; if (v && tapRes) advance(); }
$('#skipb').onclick = e => { e.stopPropagation(); setSkip(!skipOn); };
const tap = () => new Promise(r => { if (skipOn) return r(); tapRes = r; });
function advance() { if (typing) { skip = true; return; } if (tapRes) { const r = tapRes; tapRes = null; r(); } }
async function type(t) {
  typing = true; skip = false; txt.textContent = ''; box.classList.add('typing');
  for (let i = 0; i < t.length; i++) { if (skip) { txt.textContent = t; break; } txt.textContent += t[i]; if (FAST) { txt.textContent = t; break; } await wait(t[i] === '.' || t[i] === '…' ? 60 : 22); }
  typing = false; box.classList.remove('typing');
}
async function show(kind, w, t) {
  if (w && (kind === 'say' || kind === 'me')) setPor(w);
  box.className = 'on ' + kind; who.textContent = w || ''; who.style.color = w ? colOf(w) : '';
  box.style.setProperty('--c', w ? colOf(w) : 'transparent');
  G.log.push([kind, w, t]); if (G.log.length > 120) G.log.shift();
  por.talk = (kind === 'say' || kind === 'me') && w === por.who; await type(t); por.talk = false; await tap();
}
async function bigText(t) {
  box.className = ''; const b = $('#big'); b.textContent = t; b.classList.add('on');
  await wait(400); await tap(); b.classList.remove('on'); await wait(300);
}
async function card(t) {
  const [h, body] = t.split(' | '); const c = $('#cardv');
  c.innerHTML = `<div class="doc"><b>${esc(h)}</b>${(body || '').split(' ; ').map(l => `<p>${esc(l)}</p>`).join('')}</div>`;
  c.classList.add('on'); box.className = ''; await wait(300); await tap(); c.classList.remove('on'); await wait(250);
}
async function chapter(t, sub) {
  G.chap = t; $('#chap').textContent = t; box.className = '';
  cover.innerHTML = `<div class="ch"><small>${esc(sub)}</small><b>${esc(t)}</b></div>`; cover.className = 'on chap';
  await wait(900); await tap(); cover.className = ''; await wait(500);
}
function ask(x) {
  return new Promise(res => {
    box.className = 'on ask'; who.textContent = ''; txt.textContent = x.t; box.style.setProperty('--c', '#888');
    sheet.innerHTML = x.opts.map((o, i) => {
      const ok = test(o.cond);
      if (!ok && o.cond && o.cond.includes('secret')) return '';
      return `<button class="opt${ok ? '' : ' lock'}" data-i="${i}" ${ok ? '' : 'disabled'}>${esc(o.t)}${ok ? '' : `<small>${esc(hint(o.cond))}</small>`}</button>`;
    }).join('');
    sheet.className = 'on';
    sheet.onclick = e => { const b = e.target.closest('.opt'); if (!b || b.disabled) return; sheet.className = ''; sheet.onclick = null; const o = x.opts[+b.dataset.i]; G.log.push(['pick', '', '▶ ' + o.t]); res(o); };
  });
}
function hint(c) {
  return c.split('&').map(p => { const m = p.trim().match(/^(!?)(\w+)\s*(>=|>)?\s*(\d+)?$/); if (!m) return ''; const n = NAMES[m[2]]; if (n && m[3]) return `${n} ${m[4]} 이상`; return m[1] ? '' : '아직 모르는 것이 있다'; }).filter(Boolean).join(' · ') || '조건 부족';
}

/* ── 실행 ── */
let tok = 0;
async function play(id, pos = 0) {
  const my = ++tok; G.scene = id; if (pos === 0) save();
  const st = scene(id);
  for (let i = pos; i < st.length; i++) {
    if (my !== tok) return;
    const x = st[i]; if (!test(x.cond)) continue;
    const key = id + ':' + i, seen = SEEN.has(key);
    if (skipOn && ['say', 'think', 'nar', 'big', 'chap'].includes(x.k) || skipOn && x.k === 'cmd' && (x.c === 'card' || x.c === 'wait')) {
      if (seen) { if (x.k === 'chap') { G.chap = x.t; $('#chap').textContent = x.t; } if (x.k === 'say' || x.k === 'think' || x.k === 'nar') { G.log.push([x.k === 'think' ? 'think' : x.k === 'nar' ? 'nar' : (x.who === '윤호' ? 'me' : 'say'), x.who || '', x.t]); if (G.log.length > 120) G.log.shift(); } continue; }
      setSkip(false);
    }
    if (x.k === 'ask' || x.k === 'cmd' && x.c === 'end') setSkip(false);
    if (['say', 'think', 'nar', 'big', 'chap'].includes(x.k) || x.k === 'cmd' && (x.c === 'card' || x.c === 'wait')) markSeen(key);
    if (x.k === 'bg') setBg(x.bg, x.place);
    else if (x.k === 'chap') await chapter(x.t, x.sub);
    else if (x.k === 'say') await show(x.who === '윤호' ? 'me' : 'say', x.who, x.t);
    else if (x.k === 'think') await show('think', '', x.t);
    else if (x.k === 'nar') await show('nar', '', x.t);
    else if (x.k === 'big') await bigText(x.t);
    else if (x.k === 'ask') {
      const o = await ask(x); if (my !== tok) return; apply(o.fx);
      if (o.to !== '.') return play(o.to);
    } else if (x.k === 'cmd') {
      const a = x.a;
      if (x.c === 'goto') return play(a);
      if (x.c === 'if') { const [c, t] = a.split(' > '); if (test(c)) return play(t.trim()); }
      else if (x.c === 'fx') apply(a);
      else if (x.c === 'shake') shake();
      else if (x.c === 'flash') flash(a || '#fff');
      else if (x.c === 'rain') G.V.rain = a === 'off' ? 0 : 1;
      else if (x.c === 'card') await card(a);
      else if (x.c === 'wait') { box.className = ''; await wait(+a || 800); }
      else if (x.c === 'end') return ending(a);
    }
  }
}
async function ending(k) {
  const E = ENDINGS.find(e => e.k === k); const got = store.get(ENDS, {}); got[k] = Date.now(); store.set(ENDS, got); localStorage.removeItem(SAVE);
  box.className = '';
  cover.innerHTML = `<div class="end" style="--c:${E.col}"><small>${E.secret ? 'SECRET ENDING' : 'ENDING ' + E.k}</small><b>${esc(E.t)}</b><p>${esc(E.line)}</p>
  <div class="eb"><button data-e="title">처음으로</button><button data-e="list">엔딩 목록</button></div></div>`;
  cover.className = 'on endv';
  cover.onclick = e => { const b = e.target.closest('[data-e]'); if (!b) return; cover.onclick = null; if (b.dataset.e === 'list') endList(true); else title(); };
}

/* ── 패널 ── */
function panel(h, body) {
  panelEl.innerHTML = `<div class="pin"><div class="ph"><b>${h}</b><button data-x>닫기</button></div><div class="pb">${body}</div></div>`;
  panelEl.className = 'on'; panelEl.onclick = e => { if (e.target === panelEl || e.target.closest('[data-x]')) { panelEl.className = ''; panelEl.onclick = null; } };
  const pb = $('.pb', panelEl); pb.scrollTop = pb.scrollHeight;
}
const relWord = v => v >= 60 ? '서로를 안다' : v >= 35 ? '마음이 기운다' : v >= 15 ? '신경 쓰인다' : v > -10 ? '경계' : '적의';
function statPanel() {
  const rows = STATS.map(([k, n, c]) => { const v = val(k); return `<div class="rel" style="--c:${c}"><div><b>${n}</b><small>${relWord(v)}</small></div><i><s style="width:${Math.max(0, Math.min(100, v))}%"></s></i></div>`; }).join('');
  const d = val('risk');
  panel('관계', rows + `<div class="meta"><span>진실 <b>${val('ev')}</b></span><span>노출 <b>${d >= 70 ? '위험' : d >= 45 ? '높음' : d >= 25 ? '주의' : '낮음'}</b></span></div>
  <p class="note">진실은 이 세계의 구조에 얼마나 닿았는지를, 노출은 당신이 오메가라는 사실이 얼마나 새어 나갔는지를 뜻한다.</p>`);
}
function logPanel() { panel('기록', G.log.map(([k, w, t]) => `<p class="lg ${k}">${w ? `<b style="color:${colOf(w)}">${esc(w)}</b> ` : ''}${esc(t)}</p>`).join('') || '<p class="note">아직 아무것도 없다.</p>'); }
function endList(fromEnd) {
  const got = store.get(ENDS, {});
  panel(`엔딩 ${Object.keys(got).length} / ${ENDINGS.length}`, ENDINGS.map(e => `<div class="en${got[e.k] ? ' got' : ''}" style="--c:${e.col}"><b>${got[e.k] ? esc(e.t) : (e.secret ? '???' : '잠긴 엔딩')}</b><small>${got[e.k] ? esc(e.line) : esc(e.hint)}</small></div>`).join(''));
  if (fromEnd) panelEl.addEventListener('click', function f() { if (!panelEl.classList.contains('on')) { panelEl.removeEventListener('click', f); title(); } });
}

root.addEventListener('click', e => {
  if (e.target.closest('#skipb')) return;
  const h = e.target.closest('[data-h]');
  if (h) { e.stopPropagation(); const k = h.dataset.h; if (k === 'stat') statPanel(); else if (k === 'log') logPanel(); else if (confirm('타이틀로 돌아갈까요? 진행은 마지막 장면부터 이어집니다.')) title(); return; }
  if (e.target.closest('#sheet,#panel,#cover')) { if (cover.classList.contains('chap')) advance(); return; }
  advance();
});
addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { if (!sheet.classList.contains('on') && !panelEl.classList.contains('on')) { e.preventDefault(); advance(); } } });

/* ── 저장 / 타이틀 ── */
function save() { store.set(SAVE, { scene: G.scene, V: G.V, bg: G.bg, place: G.place, chap: G.chap, log: G.log.slice(-40) }); }
function title() {
  tok++; tapRes = null; setSkip(false); sheet.className = ''; panelEl.className = ''; box.className = '';
  if (!store.get('omega.adult', false)) {
    setBg('black');
    cover.innerHTML = `<div class="gate"><div class="g19">19</div><h2>청소년 이용불가</h2>
      <p>이 게임은 <b>만 19세 이상</b>만 이용할 수 있습니다.</p>
      <p class="gw">성적 묘사 · 폭력과 유혈 · 차별, 감금, 생식 강요 등 심리적으로 불편할 수 있는 내용이 포함되어 있습니다.</p>
      <div class="tb"><button data-g="y">만 19세 이상입니다</button><button data-g="n">나가기</button></div></div>`;
    cover.className = 'on titlev gatev';
    cover.onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; if (b.dataset.g === 'y') { store.set('omega.adult', true); cover.onclick = null; title(); } else location.href = '../'; };
    return;
  }
  const sv = store.get(SAVE, null), got = store.get(ENDS, {});
  setBg('street'); G.V.rain = 1; $('#chap').textContent = ''; $('#place').textContent = '';
  cover.innerHTML = `<div class="title">
    <small>디스토피아 오메가버스 · 분기형 이야기</small>
    <h1>미등록</h1><p class="sub">마지막 오메가</p>
    <p class="tag">오메가가 사라진 세상. 정윤호의 서류에는 '베타'라고 적혀 있다.<br>그 한 줄의 거짓말이, 지금까지 그를 살려 왔다.</p>
    <div class="tb">${sv ? '<button data-t="cont">이어하기</button>' : ''}<button data-t="new">처음부터</button><button data-t="ends">엔딩 ${Object.keys(got).length} / ${ENDINGS.length}</button><a href="../">게임 목록</a></div>
  </div>`;
  cover.className = 'on titlev';
  cover.onclick = e => {
    const b = e.target.closest('[data-t]'); if (!b) return; const t = b.dataset.t;
    if (t === 'ends') return endList();
    if (t === 'new' && sv && !confirm('저장된 진행이 지워집니다. 처음부터 할까요?')) return;
    cover.onclick = null; cover.className = '';
    if (t === 'cont') { G = { ...fresh(), ...sv }; setBg(G.bg, G.place); $('#chap').textContent = G.chap; play(G.scene); }
    else { G = fresh(); play('p0'); }
  };
}
title();
})();
