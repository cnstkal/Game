// 로맨스 VN 엔진 — 「널 사랑할 수밖에 없는 이유」·「하나코쨩이 살아있다?」 공용. 게임별 설정은 각 폴더의 config.js
// 문법: # 배경 | 장소 · == 막 | 부제 · 이름: 대사 · ~ 생각 · > 큰 글자 · [조건] 줄 · @명령
//       ? 질문 / * [조건] 선택지 > 장면(. = 계속) | 효과 · ?8 질문 = 8초 제한(시간이 다 되면 마지막 선택지)
//       이름(표정): 대사 — 웃음·부끄·놀람·시무룩·삐짐·눈물, 이름♥: 는 부끄와 같다 · @chat 상대 / <- 받은 톡 / -> 보낸 톡 · @reason 키 · @pick 개수 질문
//       게임별 미니게임은 window.RS_GAMES = { 이름: async (도구, 인자) => {} } 로 넣고 @이름 으로 부른다
//       짧은 연출은 window.RS_FX = { 이름: async ({ $, esc, tap, wait }, 인자) => {} } (스킵할 때는 지나간다)
//       @photo 직캠 게임 · @claw 인형뽑기 · @polaroid / @manga 그림 카드 · @pov 시점
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const FAST = /[?&]fast/.test(location.search);
const wait = ms => new Promise(r => setTimeout(r, FAST ? 0 : SKIP.on ? Math.min(ms, 16) : ms));
const store = { get: (k, v) => { try { return JSON.parse(localStorage.getItem(k)) ?? v; } catch { return v; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const ID = window.RS_CFG.id, SAVE = ID + '.save.v1', ENDS = ID + '.ends.v1';
const ROUTES = window.RS_CFG.routes; // 결말이 하나인 게임: 지나온 길을 모은다
const routeGot = () => { const g = store.get(ID + '.routes.v1', {}); return ROUTES.filter(r => g[r[0]]).length; }, endBtn = () => ROUTES ? `지나온 길 ${routeGot()} / ${ROUTES.length}` : `엔딩 ${Object.keys(store.get(ENDS, {})).length} / ${ENDINGS.length}`;
const SC = window.RS_SCENES, ENDINGS = window.RS_ENDINGS;

const C = window.RS_CFG, COL = C.colors, STATS = C.stats, NAMES = C.names, BG = C.places, REASONS = window.RS_REASONS || [], GAMES = window.RS_GAMES || {}, FXS = window.RS_FX || {};
const colOf = w => COL[w] || `hsl(${[...w].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7)} 38% 42%)`;

/* ── 대본 해석 ── */
function parse(src) {
  const out = [], L = src.split('\n').map(s => s.trim()).filter(s => s && !s.startsWith('//'));
  for (let i = 0; i < L.length; i++) {
    let s = L[i], cond = null, m;
    if ((m = s.match(/^\[([\w!&<>= ]+)\]\s*(.*)$/))) { cond = m[1]; s = m[2]; }
    let x;
    if ((m = s.match(/^\?(\d*) /))) {
      const opts = [], limit = +m[1] || 0; s = s.slice(m[0].length);
      while (L[i + 1] && !L[i + 1].startsWith('* ')) out.push(...parse(L[++i])); // 질문과 선택지 사이의 대사
      while (L[i + 1] && L[i + 1].startsWith('* ')) {
        let o = L[++i].slice(2), oc = null, fx = '', to = '.';
        if ((m = o.match(/^\[([\w!&<>= ]+)\]\s*(.*)$/))) { oc = m[1]; o = m[2]; }
        const p = o.indexOf(' | '); if (p >= 0) { fx = o.slice(p + 3); o = o.slice(0, p); }
        if ((m = o.match(/^(.*?) > (\S+)$/))) { o = m[1]; to = m[2]; }
        opts.push({ t: o.trim(), cond: oc, fx, to });
      }
      x = { k: 'ask', t: s, opts, limit };
    } else if (s.startsWith('== ')) { const [a, b] = s.slice(3).split(' | '); x = { k: 'chap', t: a, sub: b || '' }; }
    else if (s.startsWith('# ')) { const [a, b] = s.slice(2).split(' | '); x = { k: 'bg', bg: a.trim(), place: b }; }
    else if (s.startsWith('<- ')) x = { k: 'cin', t: s.slice(3) };
    else if (s.startsWith('-> ')) x = { k: 'cout', t: s.slice(3) };
    else if (s.startsWith('~ ')) x = { k: 'think', t: s.slice(2) };
    else if (s.startsWith('> ')) x = { k: 'big', t: s.slice(2) };
    else if (s.startsWith('@')) { const sp = s.indexOf(' '); x = { k: 'cmd', c: sp < 0 ? s.slice(1) : s.slice(1, sp), a: sp < 0 ? '' : s.slice(sp + 1) }; }
    else if ((m = s.match(/^([^\s:♥(]{1,6})(?:\(([^)\s]+)\))?(♥?): (.+)$/))) x = { k: 'say', who: m[1], face: m[2] || (m[3] ? '부끄' : '기본'), t: m[4] };
    else x = { k: 'nar', t: s };
    x.cond = cond; out.push(x);
  }
  return out;
}
const cache = {};
const scene = id => cache[id] || (cache[id] = parse(SC[id] || `시스템: 없는 장면 (${id})`));

/* ── 상태 ── */
const fresh = () => ({ scene: 'p0', V: { ...C.start }, bg: 'black', place: '', chap: '', log: [] });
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
<div id="bg"><div class="fog"></div><canvas id="rain"></canvas></div>
<div id="hud"><span id="chap"></span><span id="place"></span><span class="hb"><button data-h="book">${C.bookBtn}</button><button data-h="stat">관계</button><button data-h="log">기록</button><button data-h="menu">메뉴</button></span></div>
<div id="por"></div><div id="chat"></div><div id="stage"><div id="big"></div><div id="cardv"></div></div>
<div id="box"><div id="who"></div><div id="txt"></div><i id="nx">▼</i></div>
<div id="sheet"></div><div id="toasts"></div><div id="flash"></div>
<div id="panel"></div><div id="cover"></div><button id="skipb" type="button">▶▶ 스킵</button>`;
const bgEl = $('#bg'), box = $('#box'), txt = $('#txt'), who = $('#who'), sheet = $('#sheet'), panelEl = $('#panel'), cover = $('#cover');

/* ── 도트 초상: 표정 · 눈 깜빡임 · 말할 때 입 ── */
const SPR = window.RS_SPR || {}, PC = Array.from({ length: 94 }, (_, i) => String.fromCharCode(33 + i)).filter(c => !'.,"\\<'.includes(c)).join('');
const newCv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function prepPx(s) {
  const paint = (x, runs) => { for (const r of runs ? runs.split(' ') : []) { const [y, x0, t] = r.split(','); for (let i = 0; i < t.length; i++) { x.fillStyle = '#' + s.pal[PC.indexOf(t[i])]; x.fillRect(+x0 + i, +y, 1, 1); } } };
  const over = (from, runs) => { const c = newCv(s.w, s.h), x = c.getContext('2d'); if (from) x.drawImage(from, 0, 0); paint(x, runs); return c; };
  s.base = over(null, s.px.map((row, y) => row.split(/(\.+)/).reduce(([o, x], t) => [t && t[0] !== '.' ? o + ` ${y},${x},${t}` : o, x + t.length], ['', 0])[0]).join('').trim());
  s.face = {}; for (const [k, [d, b, t]] of Object.entries(s.f)) { const n = over(s.base, d); s.face[k] = { n, b: over(n, b), t: over(n, t) }; }
}
// 그림 파일로 된 캐릭터: 바탕 + 눈 감은 조각 + 볼 붉어진 조각. 표정은 머리 위 기호로 보여 준다
const loadImg = u => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = u; });
async function prepImg(s) {
  const get = (k, at) => at ? loadImg(`spr/${s.src}${k}.webp`) : null;
  const [n, b, r] = await Promise.all([get('', 1), get('_b', s.b), get('_r', s.r)]);
  const mk = (...l) => { const c = newCv(s.w, s.h), x = c.getContext('2d'); for (const [i, p] of l) if (i) x.drawImage(i, ...p); return c; };
  const f = red => { const l = [[n, [0, 0]], [red && r, s.r]], k = mk(...l); return { n: k, t: k, b: b ? mk(...l, [b, s.b]) : k }; };
  const a = f(false), z = f(true); s.face = { 기본: a, 웃음: a, 놀람: a, 시무룩: a, 부끄: z, 삐짐: z, 눈물: z };
}
const EMO = {
  웃음: ['#e8883a', ['..aaaaa', '..a...a', '..a...a', '..a...a', 'aaa.aaa', 'aaa.aaa']],
  부끄: ['#e8506e', ['.aa.aa.', 'aaaaaaa', 'aaaaaaa', '.aaaaa.', '..aaa..', '...a...']],
  놀람: ['#e0463c', ['aa', 'aa', 'aa', 'aa', '..', 'aa', 'aa']],
  시무룩: ['#8a8496', ['aa.aa.aa', 'aa.aa.aa']],
  삐짐: ['#d8382e', ['..a...a..', '..a...a..', 'aa.....aa', '.........', 'aa.....aa', '..a...a..', '..a...a..']],
  눈물: ['#4a9ae0', ['..a..', '..a..', '.aaa.', 'aaaaa', 'aaaaa', '.aaa.']],
};
function emote(k) {
  const o = $('#por .emo'); if (o) o.remove(); const s = SPR[por.who], e = EMO[k]; if (!e || !s || !(s.src || s.emo)) return;
  const [col, rows] = e, w = rows[0].length, h = rows.length, c = newCv(17, 16), x = c.getContext('2d'); c.className = 'emo';
  const q = (f, a, b, w, h) => { x.fillStyle = f; x.fillRect(a, b, w, h); };
  q('#4a3440', 2, 0, 13, 13); q('#4a3440', 1, 1, 15, 11); q('#4a3440', 0, 2, 17, 9); q('#4a3440', 3, 13, 4, 1); q('#4a3440', 3, 14, 2, 1);
  q('#fff', 2, 1, 13, 11); q('#fff', 1, 2, 15, 9); q('#fff', 4, 12, 2, 1);
  rows.forEach((r, j) => [...r].forEach((t, i) => { if (t === 'a') q(col, Math.round((17 - w) / 2) + i, Math.round((13 - h) / 2) + j, 1, 1); }));
  $('#por').appendChild(c);
}
for (const s of Object.values(SPR)) s.ready = s.src ? prepImg(s).catch(() => {}) : Promise.resolve(prepPx(s));
const por = window.__por = { who: '', cv: null, blinkAt: 0, blinkEnd: 0, talk: false, face: '기본' };
const sprOf = w => (C.sprite ? C.sprite(w, G.V, G.bg) : w);
function porDraw(now) {
  const s = SPR[por.who]; if (!s || !por.cv) return; if (!s.face) return requestAnimationFrame(porDraw);
  if (now > por.blinkAt) { por.blinkEnd = now + 130; por.blinkAt = now + (Math.random() < .2 ? 300 : 2200 + Math.random() * 3000); }
  const f = s.face[por.face] || s.face['기본'], img = now < por.blinkEnd ? f.b : por.talk && Math.floor(now / 130) % 2 === 0 ? f.t : f.n;
  if (img !== por.img) { por.img = img; const x = por.cv.getContext('2d'); x.clearRect(0, 0, s.w, s.h); x.drawImage(img, 0, 0); }
  requestAnimationFrame(porDraw);
}
const HOP = { 놀람: 'hop', 삐짐: 'shk', 웃음: 'hop' };
function setFace(k) {
  if (SPR[por.who] && (SPR[por.who].src || SPR[por.who].emo)) { if (k !== '기본' || por.face !== k) emote(k); }
  if (por.face === k) return; por.face = k; const c = por.cv; if (!c) return;
  c.classList.remove('hop', 'shk'); if (HOP[k]) { void c.offsetWidth; c.classList.add(HOP[k]); }
}
window.__setPor = w => setPor(w);
function setPor(name) {
  const p = $('#por'), w = sprOf(name);
  if (w === por.who || (!SPR[w] && !por.who)) return;
  if (!SPR[w]) { por.who = ''; p.classList.remove('on'); return; }
  const first = !por.who; por.who = w; const s = SPR[w];
  p.innerHTML = ''; por.cv = document.createElement('canvas'); por.cv.width = s.w; por.cv.height = s.h; por.img = null; p.appendChild(por.cv);
  p.classList.remove('on'); void p.offsetWidth; p.classList.add('on');
  if (first) requestAnimationFrame(porDraw);
}
function setBg(k, place) {
  if (k !== G.bg) setPor('');
  G.bg = k;
  bgEl.dataset.k = k;
  RS_PIXBG.set(bgEl, k);
  G.place = place || BG[k] || ''; const p = $('#place'); p.textContent = G.place; p.classList.remove('on'); void p.offsetWidth; p.classList.add('on');
}
/* 비 */
const cv = $('#rain'), cx = cv.getContext('2d'); let drops = [];
function rsz() { cv.width = innerWidth; cv.height = innerHeight; drops = Array.from({ length: Math.round(innerWidth / 6) }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, v: 9 + Math.random() * 9, l: 10 + Math.random() * 18 })); }
addEventListener('resize', rsz); rsz();
(function rain() {
  cx.clearRect(0, 0, cv.width, cv.height);
  if (G.V.rain === 1 && RS_PIXBG.outdoor(G.bg)) {
    cx.strokeStyle = 'rgba(180,200,230,.28)'; cx.lineWidth = 1; cx.beginPath();
    for (const d of drops) { cx.moveTo(d.x, d.y); cx.lineTo(d.x - 2, d.y + d.l); d.y += d.v; d.x -= .6; if (d.y > cv.height) { d.y = -20; d.x = Math.random() * cv.width; } }
    cx.stroke();
  }
  requestAnimationFrame(rain);
})();

function floatStat(t, k, d) { if (skipOn) return; const c = (STATS.find(s => s[0] === k) || [])[2] || '#6a6478'; const f = el('div', 'fstat' + (d < 0 ? ' dn' : ''), esc(t)); f.style.color = c; $('#toasts').appendChild(f); setTimeout(() => f.remove(), 2200); }
function shake() { root.classList.remove('shake'); void root.offsetWidth; root.classList.add('shake'); }
function flash(c = '#fff') { const f = $('#flash'); f.style.background = c; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }

let tapRes = null, typing = false, skip = false;
/* 스킵: 안 본 내용과 엔딩이 갈리는 선택지에서 멈춘다 (../skip.js) */
SKIP.open(ID, ID + '.seen.v1');
let skipOn = false, asking = null;
function setSkip(v) { skipOn = SKIP.on = v; if (v) SKIP.begin(); const b = $('#skipb'); b.classList.toggle('on', v); b.textContent = v ? '■ 정지' : '▶▶ 스킵'; if (v) { advance(); if (asking) { const o = skipAsk(...asking); if (o) $(`.opt[data-i="${asking[0].opts.indexOf(o)}"]`, sheet).click(); } } }
$('#skipb').onclick = e => { e.stopPropagation(); setSkip(!skipOn); };
const tap = () => new Promise(r => { if (skipOn) return r(); tapRes = r; });
function advance() { if (typing) { skip = true; return; } if (tapRes) { const r = tapRes; tapRes = null; r(); } }
async function type(t) {
  typing = true; skip = false; txt.textContent = ''; box.classList.add('typing');
  for (let i = 0; i < t.length; i++) { if (skip) { txt.textContent = t; break; } txt.textContent += t[i]; if (FAST) { txt.textContent = t; break; } await wait(t[i] === '.' || t[i] === '…' ? 60 : 22); }
  typing = false; box.classList.remove('typing');
}
async function show(kind, w, t, face = '기본') {
  if (w && (kind === 'say' || kind === 'me')) { if (chatOn && !SPR[sprOf(w)]) ; else if (!chatOn) { setPor(w); setFace(face); } }
  box.className = 'on ' + kind; who.textContent = w || ''; who.style.color = w ? colOf(w) : '';
  box.style.setProperty('--c', w ? colOf(w) : 'transparent');
  G.log.push([kind, w, t]); if (G.log.length > 120) G.log.shift();
  por.talk = (kind === 'say' || kind === 'me') && sprOf(w) === por.who; await type(t); por.talk = false; await tap();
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
    const H = x.opts.map((o, i) => {
      const ok = test(o.cond);
      if (!ok && o.cond && o.cond.includes('secret')) return '';
      return `<button class="opt${ok ? '' : ' lock'}" data-i="${i}" ${ok ? '' : 'disabled'}>${esc(o.t)}${ok ? '' : `<small>${esc(hint(o.cond))}</small>`}</button>`;
    });
    // 다섯 개가 넘으면 고를 수 있는 것부터 보여 준다
    sheet.innerHTML = (H.length > 4 ? [...H.filter(h => !h.includes(' lock')), ...H.filter(h => h.includes(' lock'))] : H).join('');
    sheet.className = 'on'; let tm = 0;
    if (x.limit) { sheet.insertAdjacentHTML('afterbegin', `<div class="tbar"><i style="animation-duration:${x.limit}s"></i></div>`); tm = setTimeout(() => { const l = $$('.opt:not(.lock)', sheet).pop(); if (l && sheet.classList.contains('on')) l.click(); }, x.limit * 1000); }
    sheet.onclick = e => { const b = e.target.closest('.opt'); if (!b || b.disabled) return; clearTimeout(tm); sheet.className = ''; sheet.onclick = null; const o = x.opts[+b.dataset.i]; G.log.push(['pick', '', '▶ ' + o.t]); res(o); };
  });
}
function hint(c) {
  return c.split('&').map(p => { const m = p.trim().match(/^(!?)(\w+)\s*(>=|>)?\s*(\d+)?$/); if (!m) return ''; const n = NAMES[m[2]]; if (n && m[3]) return `${n} ${m[4]} 이상`; return m[1] ? '' : '아직 모르는 것이 있다'; }).filter((h, i, a) => h && a.indexOf(h) === i).join(' · ') || '조건 부족';
}

/* ── 카톡 ── */
let chatOn = false; const chatEl = $('#chat');
function chat(name) {
  chatOn = !!name; chatEl.className = name ? 'on' : ''; if (!name) return;
  setPor(''); box.className = ''; chatEl.innerHTML = `<div class="kh">${esc(name)}</div><div class="kb"></div>`;
}
function bubble(k, t) {
  const b = $('.kb', chatEl); if (!b) return; const d = el('div', 'km ' + k);
  if (t === '[셀카]') { d.classList.add('pic'); d.appendChild(crop(sprOf('성화'), '웃음')); } else d.textContent = t;
  b.appendChild(d); b.scrollTop = b.scrollHeight; G.log.push(['chat', k === 'cin' ? '받은 톡' : '보낸 톡', t]);
}

/* ── 이유 수첩 ── */
function getReason(key) {
  if (G.V[key]) return; const r = REASONS.find(r => r[0] === key); if (!r) return;
  G.V[key] = 1; const c = C.columns[r[1]]; if (c.count) G.V[c.count] = val(c.count) + 1; if (c.fx) apply(c.fx);
  if (skipOn) return; const f = el('div', 'rtoast', `<small>${esc(c.toast)}</small>${esc(r[2])}`); f.style.setProperty('--c', c.col); $('#toasts').appendChild(f); setTimeout(() => f.remove(), 3400);
}
function reasonPanel() {
  panel(C.bookName, Object.entries(C.columns).map(([k, c]) => { const l = REASONS.filter(r => r[1] === k);
    return `<div class="rc" style="--c:${c.col}"><h4>${esc(c.name)} <small>${l.filter(r => G.V[r[0]]).length} / ${l.length}</small></h4>${l.map(r => `<p class="${G.V[r[0]] ? '' : 'no'}">${G.V[r[0]] ? esc(r[2]) : '아직 모르는 것'}</p>`).join('')}</div>`; }).join(''));
  $('.pb', panelEl).scrollTop = 0;
}
function pick(a) {
  const [, n0, q] = a.match(/^(\d+) (.+)$/), pool = REASONS.filter(r => r[1] === C.pickFrom && G.V[r[0]]), n = Math.min(+n0, pool.length);
  if (!n) return Promise.resolve();
  if (skipOn) { apply(C.pickFx); return Promise.resolve(); }
  return new Promise(res => {
    box.className = 'on ask'; txt.textContent = `${q} (${n}개)`; const on = new Set();
    sheet.innerHTML = pool.map((r, i) => `<button class="opt pk" data-i="${i}">${esc(r[2])}</button>`).join('') + '<button class="opt go" disabled>말한다</button>'; sheet.className = 'on';
    sheet.onclick = async e => {
      const b = e.target.closest('.opt'); if (!b || b.disabled) return;
      if (!b.classList.contains('go')) { const i = b.dataset.i; if (on.has(i)) on.delete(i); else if (on.size < n) on.add(i); b.classList.toggle('sel', on.has(i)); $('.go', sheet).disabled = on.size !== n; return; }
      sheet.className = ''; sheet.onclick = null; const my = tok; apply(C.pickFx);
      for (const i of on) { await show('me', G.V.pov, C.pickLine(pool[i][2]), '부끄'); if (my !== tok) return res(); }
      res();
    };
  });
}

/* ── 그림 카드 ── */
// 얼굴 잘라 쓰기: fx 왼쪽 여백, fw 너비, ar 세로 비율 (캐릭터 그림 크기 기준)
function crop(name, face = '기본', { fx = .12, fw = .76, ar = 1.13, bg = '#cfd8e6' } = {}) {
  const s = SPR[name], c = newCv(10, 10); if (!s) return c;
  const m = s.m || 0, W = s.w - m * 2; fx = (W * fx + m) / s.w; fw = W * fw / s.w;
  c.width = Math.round(s.w * fw); c.height = Math.min(s.h, Math.round(c.width * ar));
  const g = c.getContext('2d'), d = () => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); } if (s.face) g.drawImage(s.face[face].n, -Math.round(s.w * fx), 0); };
  if (s.face) d(); else s.ready.then(d); return c;
}
async function picture(kind, a) {
  const c = $('#cardv'), [t, cap, face, fit = ''] = a.split(' | '); box.className = '';
  if (kind === 'manga') { c.innerHTML = `<div class="manga"><div class="mp"></div><div class="mb">${esc(t)}</div><small>${esc(cap || '')}</small></div>`; $('.mp', c).appendChild(crop('하나코' + fit, face || '웃음', { fx: 0, fw: 1, ar: .92 })); }
  else { c.innerHTML = `<div class="pola"><div class="pp"></div><p>${esc(t)}</p></div>`; const p = $('.pp', c); p.appendChild(crop(sprOf('성화'), cap || '웃음')); if (kind === 'polaroid2') p.appendChild(crop('윤호', '웃음')); }
  c.classList.add('on'); await wait(400); await tap(); c.classList.remove('on'); await wait(250);
}

/* ── 미니게임 ── */
// 미니게임에 등록된 인물 세우기: put(화면, 이름, { x 가운데, y 정수리, w 너비, face 표정, eye 'n' 뜸 'b' 감음, rot 기울기, tint [색, 진하기] })
const frame = (name, face = '기본', eye = 'n') => { const s = SPR[name], f = s && s.face && (s.face[face] || s.face.기본); return f ? f[eye] : null; };
function put(g, name, { x = 75, y = 0, w = 90, face, eye, rot = 0, tint } = {}) {
  let c = typeof name === 'string' ? frame(name, face, eye) : name; if (!c) return;
  if (tint) { const t = newCv(c.width, c.height), q = t.getContext('2d'); q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = tint[1]; q.fillStyle = tint[0]; q.fillRect(0, 0, t.width, t.height); c = t; }
  const h = w * c.height / c.width; g.save(); g.translate(x, y + h); g.rotate(rot); g.imageSmoothingEnabled = w * 2 < c.width * .9; g.imageSmoothingQuality = 'high'; g.drawImage(c, -w / 2, -h, w, h); g.restore();
}
function game(title, tip) { setPor(''); box.className = ''; cover.innerHTML = `<div class="gm"><b>${title}</b><p>${tip}</p><canvas width="300" height="340"></canvas><div class="gs"></div><div class="gb"><button data-m="hit"></button><button data-m="quit">그만하기</button></div></div>`; cover.className = 'on game'; const cv = $('canvas', cover); cv.getContext('2d').scale(2, 2); return cv; }
function photo() {
  return new Promise(res => {
    const cv = game('흑발을 찍어라', '흑발이 가운데 틀 안에 들어왔을 때 셔터를 누르세요. 필름은 여덟 장, 마지막 인사는 놓치지 말 것.'), x = cv.getContext('2d'), P = RS_PIXBG.brush(x);
    const hair = ['#e0383a', '#3a6ae0', '#18161c', '#5af05a', '#f0c838'], T = 20000, t0 = performance.now(), my = tok; let film = 8, hit = 0, best = 0, fl = 0, bx = 75, done = false;
    const hud = () => { $('.gs', cover).textContent = `필름 ${film}장 · 흑발 ${hit}장`; }; hud(); $('[data-m=hit]', cover).textContent = '찰칵';
    const end = () => { if (done) return; done = true; cover.onclick = null; removeEventListener('keydown', key); setTimeout(() => { cover.className = ''; G.V.shots = hit; G.V.best = best; res(); }, 700); };
    const shoot = () => { if (done || film <= 0) return; film--; fl = performance.now(); if (Math.abs(bx - 75) < 15) { hit++; if (performance.now() - t0 > T - 5000) best = 1; } hud(); if (!film) end(); };
    const key = e => { if (e.key === ' ') { e.preventDefault(); shoot(); } }; addEventListener('keydown', key);
    cover.onclick = e => { const b = e.target.closest('[data-m]'); if (b && b.dataset.m === 'quit') end(); else if (b || e.target === cv) shoot(); };
    // 다른 멤버: 리더 그림의 머리색만 바꾼다
    const members = hair.map((h, i) => { if (!i || i === 2) return '리더'; const f = frame('리더'); if (!f) return ''; const c = newCv(174, Math.round(174 * f.height / f.width)), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(f, 0, 0, c.width, c.height); try { const D = g.getImageData(0, 0, c.width, c.height), d = D.data, [r, q, b] = [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16)); for (let k = 0; k < d.length; k += 4) { const m = Math.min(1, Math.max(0, (d[k] / (d[k + 1] + 1) - 1.75) * 2.2)); if (!m || k > d.length * .42) continue; const l = d[k] / 185, z = (r + q + b) / 3; [r, q, b].forEach((v, e) => { d[k + e] = d[k + e] * (1 - m) + (v * .62 + z * .38) * l * m; }); } g.putImageData(D, 0, 0); } catch (e) { return '리더'; } return c; });
    (function fr(now) {
      if (my !== tok) { removeEventListener('keydown', key); return; } if (done && now - fl > 600) return; const t = now - t0, last = t > T - 5000, sway = Math.sin(now / 700) * 5;
      P.grad(0, 105, ['#3a4a8a', '#8a6ac0', '#f09a9a'], 0, 150); P.r(0, 105, 150, 65, '#2a2438'); P.r(0, 105, 150, 2, '#f0d8a0');
      for (let i = 0; i < 6; i++) P.glow(12 + i * 25, 10, 14, ['#ff8a8a', '#ffe08a', '#8ac8ff'][i % 3], .35);
      hair.forEach((h, i) => {
        const me = i === 2; if (last && !me) return;
        const px = 75 + Math.sin(t / (me ? 830 : 700 + i * 170) + i * 1.9) * (me ? 58 : 62) * (last ? .55 : 1) + sway, py = 118 + (i % 3) * 5 - Math.abs(Math.sin(t / 160 + i)) * 4; if (me) bx = px;
        put(x, me ? '성화' : members[i], { x: px, y: py - 62, w: 58, face: me && last ? '웃음' : '기본', rot: Math.sin(t / 260 + i) * .05 });
      });
      P.r(0, 114, 150, 56, '#14101e'); P.r(0, 116, 150, 54, '#3a2f52'); P.r(0, 116, 150, 2, '#f0d8a0'); for (let i = 0; i < 5; i++) { P.r(8 + i * 29, 122, 20, 16, '#14101e'); P.r(10 + i * 29, 124, 16, 12, '#2a2438'); for (const e of [14, 21]) P.disc(e + i * 29, 130, 3, '#5a4e78'); }
      for (let i = 0; i < 15; i++) P.disc(5 + i * 10, 166 + (i % 2) * 3 + Math.sin(now / 200 + i) * 2, 6, '#0c0a14');
      const on = Math.abs(bx - 75) < 15, c = on ? '#5aff8a' : '#ffffff'; for (const [a, b] of [[57, 62], [89, 62], [57, 122], [89, 122]]) { P.r(a, b, 4, 1, c); P.r(a === 57 ? 57 : 92, b === 62 ? 62 : 119, 1, 4, c); }
      P.r(4, 4, Math.max(0, 142 * (1 - t / T)), 2, last ? '#ff5a5a' : '#ffffff'); if (fl && now - fl < 110) P.r(0, 0, 150, 170, '#ffffff');
      if (t > T) end(); requestAnimationFrame(fr);
    })(performance.now());
  });
}
function claw() {
  return new Promise(res => {
    const cv = game('하나코쨩을 구하라', '집게가 하나코쨩 바로 위에 왔을 때 누르세요. 기회는 세 번.'), x = cv.getContext('2d'), P = RS_PIXBG.brush(x), my = tok; let left = 3, drop = 0, cx = 75, got = false, done = false, t0 = performance.now(), dx = 0;
    const tgt = 46 + Math.floor(Math.random() * 60), hud = m => { $('.gs', cover).textContent = m || `남은 기회 ${left}번`; }; hud(); $('[data-m=hit]', cover).textContent = '내린다';
    const end = () => { if (done) return; done = true; cover.onclick = null; removeEventListener('keydown', key); setTimeout(() => { cover.className = ''; G.V.got = got ? 1 : 0; res(); }, 900); };
    const go = () => { if (done || drop || !left) return; left--; drop = performance.now(); dx = cx; }; const key = e => { if (e.key === ' ') { e.preventDefault(); go(); } }; addEventListener('keydown', key);
    cover.onclick = e => { const b = e.target.closest('[data-m]'); if (b && b.dataset.m === 'quit') end(); else if (b || e.target === cv) go(); };
    const doll = (px, py, h, me) => { if (me) { put(x, '하나코', { x: px, y: py - 17, w: 32, face: got ? '웃음' : '기본' }); return; } for (const e of [-5, 5]) { P.disc(px + e, py - 6, 3, '#4a3440'); P.disc(px + e, py - 6, 2, h); } P.disc(px, py, 8, '#4a3440'); P.r(px - 6, py + 6, 12, 9, '#4a3440'); P.r(px - 5, py + 7, 10, 7, h); P.disc(px, py, 7, h); P.disc(px, py + 3, 3, '#fff0e0'); P.p(px - 3, py - 1, '#302028'); P.p(px + 3, py - 1, '#302028'); P.r(px - 1, py + 1, 2, 1, '#302028'); };
    (function fr(now) {
      if (my !== tok) { removeEventListener('keydown', key); return; }
      let y = 34; if (drop) { const d = (now - drop) / 1500; y = 34 + (d < .5 ? d * 2 : 2 - d * 2) * 74; if (d > .5 && !got && Math.abs(dx - tgt) < 7) { got = true; hud('잡았다!'); } if (d >= 1) { drop = 0; y = 34; t0 = now; if (got || !left) end(); if (!got) hud(); } } else if (!done) cx = 75 + Math.sin((now - t0) / (620 - (3 - left) * 60)) * 56;
      const px = drop ? dx : cx; P.grad(0, 170, ['#ffd0e0', '#c8a8f0', '#8aa0f0'], 0, 150); P.r(0, 0, 150, 12, '#ff5a8a'); for (let i = 0; i < 15; i++) P.disc(5 + i * 10, 6, 2, Math.floor(now / 250 + i) % 2 ? '#fff0a0' : '#ffb0c8'); P.r(0, 14, 150, 3, '#706890'); P.r(0, 146, 150, 24, '#5a4a8a');
      [[14, '#e06a6a'], [34, '#6ab0e0'], [118, '#8a6ac0'], [136, '#5ab08a'], [78, '#a07050'], [100, '#e09a4a']].forEach(([a, h], i) => { if (Math.abs(a - tgt) > 9) doll(a, 134 + (i % 2) * 3, h); });
      doll(got ? px : tgt, got ? Math.max(40, y + 20) : 122, '#f3c993', true); P.r(px - 1, 14, 2, y - 14, '#605880'); P.r(px - 6, y, 12, 4, '#e8e4f0'); const o = drop ? 0 : 2; P.r(px - 8 - o, y + 3, 2, 10, '#c8c0d8'); P.r(px + 6 + o, y + 3, 2, 10, '#c8c0d8');
      if (!done || now - t0 < 1000) requestAnimationFrame(fr);
    })(performance.now());
  });
}

new MutationObserver(() => { const t = $('#toasts'), r = $$('.rtoast', t), f = $$('.fstat', t); r.slice(0, -1).concat(f.slice(0, -2)).forEach(e => e.remove()); }).observe($('#toasts'), { childList: true });

/* ── 실행 ── */
// 스킵하면 미니게임은 잘한 것으로 친다
const AUTO = { photo: () => ({ shots: 5, best: 1 }), claw: () => ({ got: 1 }), dish: () => ({ dish: 0 }), run: () => ({}), dodge: a => ({ ['dodge' + a]: 10 }), ...window.RS_AUTO };
const PASS = x => ['say', 'think', 'nar', 'big', 'chap', 'cin', 'cout'].includes(x.k) || x.k === 'cmd' && (FXS[x.c] || ['card', 'wait', 'manga', 'polaroid', 'polaroid2', 'shake', 'flash'].includes(x.c));
// 스킵 중 한 줄: 글자만 스치듯 보여 주고 기록에 남긴다
async function quick(x) {
  if (x.k === 'chap') { G.chap = x.t; $('#chap').textContent = x.t; } else if (x.k === 'cin' || x.k === 'cout') bubble(x.k, x.t);
  else if (x.k === 'say' || x.k === 'think' || x.k === 'nar') { const k = x.who === G.V.pov ? 'me' : x.k; box.className = 'on ' + k; who.textContent = x.who || ''; who.style.color = x.who ? colOf(x.who) : ''; txt.textContent = x.t; G.log.push([k, x.who || '', x.t]); if (G.log.length > 120) G.log.shift(); } else return;
  await wait(16);
}
let scanned = false;
function skipAsk(x, key) {
  if (!scanned) { scanned = true; SKIP.scan(ID, Object.keys(SC), id => scene(id).map(x => x.k === 'ask' ? { ask: x, opts: x.opts.map(o => ({ to: o.to, c: o.cond, fx: o.fx })), c: x.cond } : x.k !== 'cmd' ? null : x.c === 'end' ? { end: x.a, c: x.cond } : x.c === 'goto' ? { to: x.a, c: x.cond } : x.c === 'if' ? { to: x.a.split(' > ')[1].trim(), c: x.a.split(' > ')[0] } : null).filter(Boolean)); }
  const i = SKIP.stop(x) || (ROUTES && x.opts.some(o => ROUTES.some(r => (' ' + (o.fx || '') + ' ').includes(' ' + r[0] + ' ')))) ? -1 : SKIP.pick(key, x.opts.map(o => test(o.cond))); if (i < 0) { setSkip(false); return null; }
  if (!asking) G.log.push(['pick', '', '▶ ' + x.opts[i].t]); return x.opts[i];
}
let tok = 0;
async function play(id, pos = 0) {
  const my = ++tok; G.scene = id; if (pos === 0) save(); chat('');
  const st = scene(id);
  for (let i = pos; i < st.length; i++) {
    if (my !== tok) return;
    const x = st[i]; if (!test(x.cond)) continue;
    const key = id + ':' + i;
    if (PASS(x)) { if (skipOn && SKIP.saw(key)) { await quick(x); continue; } if (skipOn && !['wait', 'shake', 'flash'].includes(x.c)) setSkip(false); SKIP.mark(key); }
    if (x.k === 'cmd' && x.c === 'end') setSkip(false);
    if (x.k === 'cmd' && AUTO[x.c]) { if (skipOn && SKIP.saw(key)) { Object.assign(G.V, AUTO[x.c](x.a)); continue; } setSkip(false); SKIP.mark(key); }
    if (x.k === 'bg') { chat(''); setBg(x.bg, x.place); }
    else if (x.k === 'cin' || x.k === 'cout') { box.className = ''; bubble(x.k, x.t); await wait(x.k === 'cin' ? 500 : 250); await tap(); }
    else if (x.k === 'chap') await chapter(x.t, x.sub);
    else if (x.k === 'say') await show(x.who === G.V.pov ? 'me' : 'say', x.who, x.t, x.face);
    else if (x.k === 'think') await show('think', '', x.t);
    else if (x.k === 'nar') await show('nar', '', x.t);
    else if (x.k === 'big') await bigText(x.t);
    else if (x.k === 'ask') {
      let o = skipOn && skipAsk(x, key); if (!o) { asking = [x, key]; o = await ask(x); if (my !== tok) return; asking = null; } SKIP.note(key, x.opts.indexOf(o)); apply(o.fx); if (ROUTES) { const g = store.get(ID + '.routes.v1', {}); for (const r of ROUTES) if (G.V[r[0]]) g[r[0]] = 1; store.set(ID + '.routes.v1', g); }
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
      else if (x.c === 'pov') { G.V.pov = a; root.dataset.pov = a; }
      else if (x.c === 'chat') chat(a);
      else if (x.c === 'reason') getReason(a);
      else if (x.c === 'manga' || x.c === 'polaroid' || x.c === 'polaroid2') await picture(x.c, a);
      else if (x.c === 'pick') { await pick(a); if (my !== tok) return; }
      else if (x.c === 'photo') { await photo(); if (my !== tok) return; }
      else if (x.c === 'claw') { await claw(); if (my !== tok) return; }
      else if (FXS[x.c]) { box.className = ''; await FXS[x.c]({ $, esc, tap, wait, shake }, a); if (my !== tok) return; }
      else if (GAMES[x.c]) { await GAMES[x.c]({ game, cover, $, brush: RS_PIXBG.brush, put, frame, who: sprOf, alive: () => my === tok, set: (k, v) => { G.V[k] = v; } }, a); if (my !== tok) return; }
      else if (x.c === 'end') return ending(a);
    }
  }
}
async function ending(k) { $('#toasts').innerHTML = '';
  const E = ENDINGS.find(e => e.k === k); const got = store.get(ENDS, {}); got[k] = Date.now(); store.set(ENDS, got); localStorage.removeItem(SAVE);
  box.className = '';
  cover.innerHTML = `<div class="end" style="--c:${E.col}"><small>${ROUTES ? '끝' : E.secret ? 'SECRET ENDING' : 'ENDING ' + E.k}</small><b>${esc(E.t)}</b><p>${esc(E.line)}${ROUTES ? `<br>이번에 지나온 길 ${ROUTES.filter(r => G.V[r[0]]).length} / ${ROUTES.length}` : ''}</p>
  <div class="eb"><button data-e="title">처음으로</button><button data-e="list">${ROUTES ? '지나온 길' : '엔딩 목록'}</button></div></div>`;
  cover.className = 'on endv';
  cover.onclick = e => { const b = e.target.closest('[data-e]'); if (!b) return; cover.onclick = null; if (b.dataset.e === 'list') endList(true); else title(); };
}

/* ── 패널 ── */
function panel(h, body) {
  panelEl.innerHTML = `<div class="pin"><div class="ph"><b>${h}</b><button data-x>닫기</button></div><div class="pb">${body}</div></div>`;
  panelEl.className = 'on'; panelEl.onclick = e => { if (e.target === panelEl || e.target.closest('[data-x]')) { panelEl.className = ''; panelEl.onclick = null; } };
  const pb = $('.pb', panelEl); pb.scrollTop = pb.scrollHeight;
}
function statPanel() {
  panel('관계', STATS.map(([k, n, c, max, word]) => { const v = val(k); return `<div class="rel" style="--c:${c}"><div><b>${n}</b><small>${word(v)}</small></div><i><s style="width:${Math.max(0, Math.min(100, v / max * 100))}%"></s></i></div>`; }).join('') + `<p class="note">${C.statNote}</p>`);
}
function logPanel() { panel('기록', G.log.map(([k, w, t]) => `<p class="lg ${k}">${w ? `<b style="color:${colOf(w)}">${esc(w)}</b> ` : ''}${esc(t)}</p>`).join('') || '<p class="note">아직 아무것도 없다.</p>'); }
function endList(fromEnd) {
  const got = store.get(ENDS, {});
  if (ROUTES) { const g = store.get(ID + '.routes.v1', {}); panel(endBtn(), ROUTES.map(r => `<div class="en${g[r[0]] ? ' got' : ''}" style="--c:#e8a23a"><b>${g[r[0]] ? esc(r[1]) : '아직 안 가 본 길'}</b><small>${esc(r[2])}</small></div>`).join('')); }
  else panel(`엔딩 ${Object.keys(got).length} / ${ENDINGS.length}`, ENDINGS.map(e => `<div class="en${got[e.k] ? ' got' : ''}" style="--c:${e.col}"><b>${got[e.k] ? esc(e.t) : (e.secret ? '???' : '잠긴 엔딩')}</b><small>${got[e.k] ? esc(e.line) : esc(e.hint)}</small></div>`).join(''));
  if (fromEnd) panelEl.addEventListener('click', function f() { if (!panelEl.classList.contains('on')) { panelEl.removeEventListener('click', f); title(); } });
}

root.addEventListener('click', e => {
  if (e.target.closest('#skipb')) return;
  const h = e.target.closest('[data-h]');
  if (h) { e.stopPropagation(); const k = h.dataset.h; if (k === 'stat') statPanel(); else if (k === 'book') reasonPanel(); else if (k === 'log') logPanel(); else if (confirm('타이틀로 돌아갈까요? 진행은 마지막 장면부터 이어집니다.')) title(); return; }
  if (e.target.closest('#sheet,#panel,#cover')) { if (cover.classList.contains('chap')) advance(); return; }
  advance();
});
addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { if (!sheet.classList.contains('on') && !panelEl.classList.contains('on')) { e.preventDefault(); advance(); } } });

/* ── 저장 / 타이틀 ── */
function save() { store.set(SAVE, { scene: G.scene, V: G.V, bg: G.bg, place: G.place, chap: G.chap, log: G.log.slice(-40) }); }
function title() { asking = null; setSkip(false);
  tok++; tapRes = null; setSkip(false); sheet.className = ''; panelEl.className = ''; box.className = '';
  let sv = store.get(SAVE, null); if (sv && !SC[sv.scene]) sv = null;
  G = fresh(); chat(''); setPor(''); setBg(C.titleBg); $('#chap').textContent = ''; $('#place').textContent = '';
  cover.innerHTML = `<div class="title"><div class="ta"></div>${C.title}
    <div class="tb">${sv ? '<button data-t="cont">이어하기</button>' : ''}<button data-t="new">처음부터</button><button data-t="ends">${endBtn()}</button><a href="../">게임 목록</a></div>
  </div>`;
  cover.className = 'on titlev'; C.titleArt($('.ta', cover), crop, SPR);
  cover.onclick = e => {
    const b = e.target.closest('[data-t]'); if (!b) return; const t = b.dataset.t;
    if (t === 'ends') return endList();
    if (t === 'new' && sv && !confirm('저장된 진행이 지워집니다. 처음부터 할까요?')) return;
    cover.onclick = null; cover.className = '';
    if (t === 'cont') { G = { ...fresh(), ...sv }; setBg(G.bg, G.place); $('#chap').textContent = G.chap; root.dataset.pov = G.V.pov || ''; play(G.scene); }
    else { G = fresh(); play('p0'); }
  };
}
title();
})();
