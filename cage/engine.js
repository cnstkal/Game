// 새장 — 분기형 이야기 엔진
// 문법: # 배경 | 장소 · == 막 | 부제 · 이름: 대사 · ~ 생각 · > 큰 글자 · [조건] 줄 · @명령
//       ? 질문 / * [조건] 선택지 > 장면(. = 계속) | 효과
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const FAST = /[?&]fast/.test(location.search);
const wait = ms => new Promise(r => setTimeout(r, FAST ? 0 : SKIP.on ? Math.min(ms, 16) : ms));
const store = { get: (k, v) => { try { return JSON.parse(localStorage.getItem(k)) ?? v; } catch { return v; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const SAVE = 'cage.save.v1', ENDS = 'cage.ends.v1';
const SC = window.CAGE_SCENES, ENDINGS = window.CAGE_ENDINGS;

/* ── 사람 ── */
const COL = { 성화: '#d0454c', 윤호: '#8fb4e8', 민기: '#e08a3a', 우영: '#5fc7a0', 첸웨이: '#b9a6e0', 린: '#7fb8c0', 차오: '#c878c8', 라우: '#9a9a78', 아파이: '#c06a50', 량숙: '#c8a870', 진혁: '#a8a8b4', 할머니: '#b89878', 회장: '#e0c060' };
const colOf = w => COL[w] || `hsl(${[...w].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7)} 25% 60%)`;
const STATS = [['sh', '박성화', '#d0454c'], ['mg', '송민기', '#e08a3a'], ['wy', '정우영', '#5fc7a0']];

/* ── 배경 이름 (그림은 pixbg.js) ── */
const BG = { pier: '부두', street: '새장 · 거리', market: '웻마켓', mansion: '복락맨션', room: '9층 B호', lantern: '홍등루', hollow: '구덩이', pharmacy: '약방', ninth: '9층', roof: '옥상', tea: '찻집', qiao: '차오 마담의 방', fire: '불타는 거리', busan: '부산항', dawn: '새벽', black: '' };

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
const fresh = () => ({ scene: 'p0', V: { sh: 0, mg: 0, wy: 0, ev: 0, dark: 0 }, bg: 'black', place: '', chap: '', log: [] });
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
const NAMES = { sh: '박성화', mg: '송민기', wy: '정우영', ev: '단서', dark: '물듦' };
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
<div id="bg"><div class="fog"></div><canvas id="rain"></canvas></div><div id="por"></div>
<div id="hud"><span id="chap"></span><span id="place"></span><span class="hb"><button data-h="stat">관계</button><button data-h="log">기록</button><button data-h="menu">메뉴</button></span></div>
<div id="stage"><div id="big"></div><div id="cardv"></div></div>
<div id="box"><div id="who"></div><div id="txt"></div><i id="nx">▼</i></div>
<div id="sheet"></div><div id="toasts"></div><div id="flash"></div>
<div id="panel"></div><div id="cover"></div><button id="skipb" type="button">▶▶ 스킵</button>`;
const bgEl = $('#bg'), box = $('#box'), txt = $('#txt'), who = $('#who'), sheet = $('#sheet'), panelEl = $('#panel'), cover = $('#cover');

function setBg(k, place) {
  if (k !== G.bg) setPor('');
  G.bg = k; bgEl.dataset.k = k; CAGE_PIXBG.set(bgEl, k);
  G.place = place || BG[k] || ''; const p = $('#place'); p.textContent = G.place; p.classList.remove('on'); void p.offsetWidth; p.classList.add('on');
}
/* ── 도트 초상 ── 말하는 사람을 띄운다. 그림이 없는 사람이 말하면 비운다 */
const SPR = window.CAGE_SPR || {}, por = window.__por = { who: '' };
for (const [k, s] of Object.entries(SPR)) { s.el = (s.b ? ['', '_b'] : ['']).map((v, i) => { const m = new Image(); m.src = `spr/${s.src}${v}.webp`; m.alt = i ? '' : k; if (i) { m.className = 'bl'; m.style.left = s.b[0] / s.w * 100 + '%'; m.style.top = s.b[1] / s.h * 100 + '%'; m.onload = () => { m.style.width = m.naturalWidth / s.w * 100 + '%'; }; } return m; }); }
function setPor(w) {
  if (!SPR[w]) w = ''; if (w === por.who) return; por.who = w; const p = $('#por');
  p.classList.remove('on'); if (!w) return;
  p.replaceChildren(...SPR[w].el); void p.offsetWidth; p.classList.add('on');
}
/* 비 */
const cv = $('#rain'), cx = cv.getContext('2d'); let drops = [];
function rsz() { cv.width = innerWidth; cv.height = innerHeight; drops = Array.from({ length: Math.round(innerWidth / 6) }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, v: 9 + Math.random() * 9, l: 10 + Math.random() * 18 })); }
addEventListener('resize', rsz); rsz();
(function rain() {
  cx.clearRect(0, 0, cv.width, cv.height);
  if (G.V.rain !== 0 && CAGE_PIXBG.outdoor(G.bg)) {
    cx.strokeStyle = 'rgba(180,200,230,.28)'; cx.lineWidth = 1; cx.beginPath();
    for (const d of drops) { cx.moveTo(d.x, d.y); cx.lineTo(d.x - 2, d.y + d.l); d.y += d.v; d.x -= .6; if (d.y > cv.height) { d.y = -20; d.x = Math.random() * cv.width; } }
    cx.stroke();
  }
  requestAnimationFrame(rain);
})();

function floatStat(t, k, d) { if (skipOn) return; const c = (STATS.find(s => s[0] === k) || [])[2] || (k === 'dark' ? '#9a7aaa' : '#d8d8d8'); const f = el('div', 'fstat' + (d < 0 ? ' dn' : ''), esc(t)); f.style.color = c; const T = $('#toasts'); T.appendChild(f); while (T.children.length > 3) T.firstChild.remove(); setTimeout(() => f.remove(), 2200); }
function shake() { root.classList.remove('shake'); void root.offsetWidth; root.classList.add('shake'); }
function flash(c = '#fff') { const f = $('#flash'); f.style.background = c; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }

let tapRes = null, typing = false, skip = false;
/* 스킵: 안 본 내용과 엔딩이 갈리는 선택지에서 멈춘다 (../skip.js) */
SKIP.open('cage', 'cage.seen.v1');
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
async function show(kind, w, t) {
  if (w) setPor(w);
  box.className = 'on ' + kind; who.textContent = w || ''; who.style.color = w ? colOf(w) : '';
  box.style.setProperty('--c', w ? colOf(w) : 'transparent');
  G.log.push([kind, w, t]); if (G.log.length > 120) G.log.shift();
  await type(t); await tap();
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
const PASS = x => ['say', 'think', 'nar', 'big', 'chap'].includes(x.k) || x.k === 'cmd' && (['card', 'wait', 'shake', 'flash'].includes(x.c));
// 스킵 중 한 줄: 글자만 스치듯 보여 주고 기록에 남긴다
async function quick(x) {
  if (x.k === 'chap') { G.chap = x.t; $('#chap').textContent = x.t; }
  else if (x.k === 'say' || x.k === 'think' || x.k === 'nar') { const k = x.who === '윤호' ? 'me' : x.k; box.className = 'on ' + k; who.textContent = x.who || ''; who.style.color = x.who ? colOf(x.who) : ''; txt.textContent = x.t; G.log.push([k, x.who || '', x.t]); if (G.log.length > 120) G.log.shift(); } else return;
  await wait(16);
}
let scanned = false;
function skipAsk(x, key) {
  if (!scanned) { scanned = true; SKIP.scan('cage', Object.keys(SC), id => scene(id).map(x => x.k === 'ask' ? { ask: x, opts: x.opts.map(o => ({ to: o.to, c: o.cond, fx: o.fx })), c: x.cond } : x.k !== 'cmd' ? null : x.c === 'end' ? { end: x.a, c: x.cond } : x.c === 'goto' ? { to: x.a, c: x.cond } : x.c === 'if' ? { to: x.a.split(' > ')[1].trim(), c: x.a.split(' > ')[0] } : null).filter(Boolean)); }
  const i = SKIP.stop(x) ? -1 : SKIP.pick(key, x.opts.map(o => test(o.cond))); if (i < 0) { setSkip(false); return null; }
  if (!asking) G.log.push(['pick', '', '▶ ' + x.opts[i].t]); return x.opts[i];
}
let tok = 0;
async function play(id, pos = 0) {
  const my = ++tok; G.scene = id; if (pos === 0) save();
  const st = scene(id);
  for (let i = pos; i < st.length; i++) {
    if (my !== tok) return;
    const x = st[i]; if (!test(x.cond)) continue;
    const key = id + ':' + i;
    if (PASS(x)) { if (skipOn && SKIP.saw(key)) { await quick(x); continue; } if (skipOn && !['wait', 'shake', 'flash'].includes(x.c)) setSkip(false); SKIP.mark(key); }
    if (x.k === 'cmd' && x.c === 'end') setSkip(false);
    if (x.k === 'bg') setBg(x.bg, x.place);
    else if (x.k === 'chap') await chapter(x.t, x.sub);
    else if (x.k === 'say') await show(x.who === '윤호' ? 'me' : 'say', x.who, x.t);
    else if (x.k === 'think') await show('think', '', x.t);
    else if (x.k === 'nar') await show('nar', '', x.t);
    else if (x.k === 'big') await bigText(x.t);
    else if (x.k === 'ask') {
      let o = skipOn && skipAsk(x, key); if (!o) { asking = [x, key]; o = await ask(x); if (my !== tok) return; asking = null; } SKIP.note(key, x.opts.indexOf(o)); apply(o.fx);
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
  const E = ENDINGS.find(e => e.k === k); const got = store.get(ENDS, {}); got[k] = Date.now(); store.set(ENDS, got); localStorage.removeItem(SAVE); flushSeen();
  box.className = ''; setPor('');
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
const relWord = v => v >= 60 ? '벗어날 수 없다' : v >= 35 ? '깊이 얽혔다' : v >= 15 ? '신경 쓰인다' : v > -10 ? '낯선 사람' : '적의';
function statPanel() {
  const rows = STATS.map(([k, n, c]) => { const v = val(k); return `<div class="rel" style="--c:${c}"><div><b>${n}</b><small>${relWord(v)}</small></div><i><s style="width:${Math.max(0, Math.min(100, v))}%"></s></i></div>`; }).join('');
  const d = val('dark');
  panel('관계', rows + `<div class="meta"><span>단서 <b>${val('ev')}</b></span><span>물듦 <b>${d >= 40 ? '깊다' : d >= 20 ? '스며든다' : d > 0 ? '조금' : '없다'}</b></span></div>
  <p class="note">단서는 진실에 닿을 수 있는지를, 물듦은 당신이 새장을 얼마나 닮아 가는지를 뜻한다.</p>`);
}
function logPanel() { panel('기록', G.log.map(([k, w, t]) => `<p class="lg ${k}">${w ? `<b style="color:${colOf(w)}">${esc(w)}</b> ` : ''}${esc(t)}</p>`).join('') || '<p class="note">아직 아무것도 없다.</p>'); }
function endList(fromEnd) {
  const got = store.get(ENDS, {});
  panel(`엔딩 ${Object.keys(got).length} / ${ENDINGS.length}`, ENDINGS.map(e => `<div class="en${got[e.k] ? ' got' : ''}" style="--c:${e.col}"><b>${got[e.k] ? esc(e.t) : (e.secret ? '???' : '잠긴 엔딩')}</b><small>${got[e.k] ? esc(e.line) : esc(e.hint)}</small></div>`).join(''));
  if (fromEnd) panelEl.addEventListener('click', function f() { if (!panelEl.classList.contains('on')) { panelEl.removeEventListener('click', f); title(); } });
}

root.addEventListener('click', e => {
  const h = e.target.closest('[data-h]');
  if (h) { e.stopPropagation(); const k = h.dataset.h; if (k === 'stat') statPanel(); else if (k === 'log') logPanel(); else if (confirm('타이틀로 돌아갈까요? 진행은 막이 시작된 장면부터 이어집니다.')) title(); return; }
  if (e.target.closest('#skipb')) return;
  if (e.target.closest('#sheet,#panel,#cover')) { if (cover.classList.contains('chap')) advance(); return; }
  advance();
});
addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { if (!sheet.classList.contains('on') && !panelEl.classList.contains('on')) { e.preventDefault(); advance(); } } });

/* ── 저장 / 타이틀 ── */
function save() { store.set(SAVE, { scene: G.scene, V: G.V, bg: G.bg, place: G.place, chap: G.chap, log: G.log.slice(-40) }); }
function title() { asking = null; setSkip(false);
  tok++; tapRes = null; setSkip(false); sheet.className = ''; panelEl.className = ''; box.className = '';
  const sv = store.get(SAVE, null), got = store.get(ENDS, {});
  setPor(''); setBg('street'); G.V.rain = 1; $('#chap').textContent = ''; $('#place').textContent = '';
  cover.innerHTML = `<div class="ta"><img class="t2" src="spr/yunho.webp" alt=""><img class="t1" src="spr/seonghwa.webp" alt=""></div><div class="title">
    <small>홍콩 누아르 · 분기형 이야기</small>
    <h1>새장</h1><p class="sub">사람을 삼키는 도시</p>
    <p class="tag">비 내리는 구룡의 미로, 사람들이 '새장'이라 부르는 구역.<br>갈 곳 없는 사내가 그 안으로 들어간다. 나가는 문은, 아직 아무도 찾지 못했다.</p>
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
