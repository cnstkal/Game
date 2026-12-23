// 유유키우기 — 화면과 진행. 규칙은 core.js, 대본은 data1·data2, 그림은 art.js
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), C = YU_CORE, S = YU_SCENES, A = YU_ACTS, ART = YU_ART, FAST = /[?&]fast/.test(location.search);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const get = (k, v) => { try { return JSON.parse(localStorage.getItem('yuyu.' + k)) ?? v; } catch { return v; } }, put = (k, v) => { try { localStorage.setItem('yuyu.' + k, JSON.stringify(v)); } catch {} };
const wait = ms => new Promise(r => setTimeout(r, FAST ? 0 : SKIP.on ? Math.min(ms, 12) : ms));
const frags = get('frag', {}), ends = get('ends', {}), seen = get('seen', {}); window.YU_FR = () => Object.keys(frags).length;

$('#app').innerHTML = `<header><b>유유키우기</b><span id="day"></span><button data-u="menu">메뉴</button><button id="x" aria-label="종료">×</button></header>
<main id="view"><canvas id="cv" width="${ART.W * 2}" height="${ART.H * 2}"></canvas><img id="por" alt=""><div id="fly"></div><button id="hand" hidden><canvas width="22" height="22"></canvas><span>왼손등</span></button><button id="skip">건너뛰기</button><div id="pop"></div><div id="stat"></div><div id="white"></div></main>
<section id="pan"></section><div id="ov"></div>`;
const cv = $('#cv'), X = cv.getContext('2d'), P = ART.brush(X), pan = $('#pan'), pop = $('#pop'), ov = $('#ov'), stat = $('#stat');

/* ── 화면 ── */
let room = '', bgc = null, act = [], G = null, tok = 0, shakeT = 0, skip = false;
const FLOOR = 166, SEAT = { home: 142, night: 142, real: 144, river: 164, studio: 152, bridge: 150 };
function setRoom(k) { if (k === room) return; room = k; bgc = document.createElement('canvas'); bgc.width = ART.W; bgc.height = ART.H; ART.BG[k][0](ART.brush(bgc.getContext('2d'))); act = []; if (k !== 'bridge') window.YU_BRIDGE = 0; }
function setActs(a) { act = a.split(' ').filter(Boolean).map(s => { const [n, x, pose] = s.split(':'), o = act.find(q => q.n === n); return { n, x: o && !FAST && !skip ? o.x : +x, tx: +x, pose: pose || 'idle', face: o ? o.face : '' }; }); aim(); }
// 화면이 좁을 때 인물이 잘리지 않게 배경을 옆으로 민다
function aim() { const L = act.map(a => a.tx).filter(x => x > 0 && x < 160); if (!L.length) return; const r = cv.getBoundingClientRect(), vw = Math.min(160, 200 * r.width / Math.max(1, r.height)); if (vw > 158) return; const m = (Math.min(...L) + Math.max(...L)) / 2 - vw / 2; cv.style.objectPosition = Math.max(0, Math.min(100, m / (160 - vw) * 100)) + '% 82%'; }
addEventListener('resize', aim);
function draw(t) {
  requestAnimationFrame(draw); if (!room) return;
  X.setTransform(2, 0, 0, 2, 0, 0); X.imageSmoothingEnabled = false; if (t < shakeT) X.translate(Math.random() * 4 - 2 | 0, Math.random() * 4 - 2 | 0);
  X.drawImage(bgc, 0, 0); (ART.BG[room][1] || (() => {}))(P, t);
  [...act].sort((a, b) => (b.pose === 'lie') - (a.pose === 'lie')).forEach((a, i) => {
    const mv = Math.abs(a.tx - a.x) > 1; if (mv) a.x += Math.sign(a.tx - a.x) * Math.min(1.1, Math.abs(a.tx - a.x)); else a.x = a.tx;
    if (a.n === '고양이') return ART.cat(P, a.x, FLOOR + 6, t);
    const hop = mv && ['vest', 'apron', 'bag', 'pj'].includes(a.pose), pose = mv && !hop ? 'walk' : a.pose, fit = G ? G.V.fit : 0, sit = pose === 'sit' || pose === 'read', f = Math.floor(t / (mv ? 170 : pose === 'dance' ? 330 : 620)) + i, blink = (t + i * 900) % 3400 < 130, y = room === 'bridge' ? 144 : sit ? SEAT[room] || FLOOR : pose === 'floor' ? FLOOR + 8 : room === 'stage' ? 160 : FLOOR;
    if (a.n === porWho && pose !== 'carry') return;   // 크게 나온 사람은 꼬마로 또 그리지 않는다
    if (pose === 'lie') { const ly = room === 'bed' ? 122 : 126; ART.put(X, a.x + 2, ly + 16, a.n, 'lie', '', 0, 0, fit, 1); const c = room === 'bed' ? ['#ffb8c4', '#ffd4dc'] : ['#8a6ac0', '#a88ad8'], w = room === 'bed' ? 34 : 30, b = Math.sin(t / 900) > 0 ? 1 : 0; P.box(a.x - 34, ly - 2 - b, w, 20 + b, c[0]); P.r(a.x - 34, ly - 2 - b, w, 4, c[1]); for (let k = 0; k < 3; k++) P.r(a.x - 28 + k * 10, ly + 5 + k % 2 * 5, 3, 3, c[1]); if (!a.face) { const q = (t / 40) % 30; P.r(a.x + 34, ly - 18 - q, 4, 1, '#fff'); P.p(a.x + 36, ly - 17 - q, '#fff'); P.p(a.x + 35, ly - 16 - q, '#fff'); P.r(a.x + 34, ly - 15 - q, 4, 1, '#fff'); } else ART.emote(P, a.x + 26, ly - 14, a.face, t); return; }
    P.x.globalAlpha = .2; P.disc(a.x, y - 1, 13, ART.INK, 3); P.x.globalAlpha = 1;
    if (pose === 'carry') { ART.put(X, a.x - 9, y - 10, '윤호', 'idle', '잠', 0, 1, fit); ART.put(X, a.x, y, a.n, 'walk', a.face, Math.floor(t / 300), 0, 0); return; }
    ART.put(X, a.x, y - (mv && f % 2 ? 1 : 0), a.n, pose, a.face, f % 2, blink, fit, mv && a.tx < a.x);
    if (a.face && !mv) ART.emote(P, a.x + 15 | 0, y - (sit ? 44 : 52), a.face, t);
  });
}
requestAnimationFrame(draw);
{ const h = ART.brush($('#hand canvas').getContext('2d')), M = ['...##.##.......', '..#oo#oo##.....', '..#oo#oo#o#....', '..#oo#oo#o##...', '#.#oo#oo#o#o#..', 'o##oooooooo.o#.', '#oooooooooooo#.', '.#ooooo##oooo#.', '..#oooo##oooo#.', '..#oooooooooo#.', '...#oooooooo#..', '....#oooooo#...', '....#wwwwww#...', '....#wwwwww#...']; M.forEach((l, y) => [...l].forEach((c, x) => { if (c !== '.') h.p(x + 3, y + 4, { '#': ART.INK, o: '#ffe2cc', w: '#6f8fc0' }[c]); })); }
const ICON = { foot: ['.##......', '####.....', '####..##.', '.##..####', '.....####', '.##...##.', '.##......', '......##.', '......##.'], coin: ['..#####..', '.##...##.', '##..#..##', '#..###..#', '#..#.#..#', '#..###..#', '##..#..##', '.##...##.', '..#####..'], broom: ['......##.', '.....##..', '....##...', '...##....', '..###....', '.#####...', '######...', '#.#.#....', '#.#.#....'], book: ['.........', '####.####', '#...#...#', '#.#.#.#.#', '#...#...#', '#.#.#.#.#', '#...#...#', '####.####', '....#....'], phone: ['..#####..', '.#.....#.', '#.......#', '#.......#', '##.....##', '###...###', '###...###', '.##...##.', '.........'], pot: ['..#..#...', '...#..#..', '..#..#...', '#########', '.#######.', '.#######.', '.#######.', '.#######.', '..#####..'], heart: ['.........', '.##...##.', '####.####', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....'], moon: ['...###...', '..###....', '.###.....', '.###...#.', '.###.....', '.####...#', '..#######', '...#####.', '.........'], note: ['...######', '...#....#', '...######', '...#....#', '...#....#', '...#....#', '.###..###', '####.####', '.##...##.'], bed: ['.........', '#........', '#.....##.', '##.######', '#########', '#########', '#.......#', '#.......#', '.........'], door: ['.#######.', '.#.....#.', '.#.....#.', '.#.....#.', '.#...#.#.', '.#.....#.', '.#.....#.', '.#.....#.', '#########'], eye: ['.........', '..#####..', '.#.....#.', '#..###..#', '#..#.#..#', '#..###..#', '.#.....#.', '..#####..', '.........'] };
const svg = k => `<svg viewBox="0 0 9 9" shape-rendering="crispEdges" aria-hidden="true">${ICON[k].map((l, y) => [...l].map((c, x) => c === '#' ? `<rect x="${x}" y="${y}" width="1" height="1"/>` : '').join('')).join('')}</svg>`;

/* ── 누르기 ── */
let tapRes = null, typing = null;
const tap = () => new Promise(r => { if (skip) return setTimeout(r, 12); tapRes = r; });
const go = () => { if (typing) return typing(); const r = tapRes; tapRes = null; if (r) r(); };
$('#app').addEventListener('click', e => { if (e.target.closest('button,#ov,.pw')) return; if (!stat.hidden) { stat.hidden = true; return; } go(); });
addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.target.closest('button') && !ov.className) { e.preventDefault(); go(); } });
// 스킵: 안 본 내용과 엔딩이 갈리는 선택지에서 멈춘다 (../skip.js). 낮·밤에 할 일은 고를 때까지 기다렸다가 이어서 넘긴다
SKIP.open('yuyu');
let asking = null;
const setSkip = b => { skip = SKIP.on = b; $('#skip').classList.toggle('on', b); if (!b) return; SKIP.begin(); if (typing) typing(); go(); if (asking) { const i = skipAsk(...asking); if (i >= 0) $(`[data-i="${i}"]`, pop)?.click(); } else if (pop.className === 'on') $('.btn.hot', pop)?.click(); };
let scanned = false;
function skipAsk(x, L) {
  if (!scanned) { scanned = true; SKIP.scan('yuyu', Object.keys(YU_SCENES), id => [...C.parse(id).flatMap(x => x.k === 'ask' ? [{ ask: x, opts: x.o.map(o => ({ to: o.to || '.', c: o.c, fx: o.fx })), c: x.c0 }] : x.k !== 'cmd' ? [] : x.c === 'end' ? [{ end: x.a, c: x.c0 }] : x.c === 'goto' ? [{ to: x.a, c: x.c0 }] : x.c === 'judge' ? [['endE', 'my>=60'], ['review', 'deal'], ['good', 'avg<=20'], ['endC', x.c0]].slice(x.a ? 2 : 0).map(([to, c]) => ({ to, c })) : []), { end: 'day' }]); }
  const i = SKIP.stop(x) ? -1 : SKIP.pick(x.key || x.t, L.map(o => !o.lock)); if (i < 0) setSkip(false); return i;
}
$('#skip').onclick = () => setSkip(!skip);
function mark(k) { if (!seen[k]) { seen[k] = 1; put('seen', seen); if (skip) setSkip(false); } }

/* ── 말하기 ── */
let porT = 0, porWho = '';
const PC = Array.from({ length: 94 }, (_, i) => String.fromCharCode(33 + i)).filter(c => !'.,"\\<'.includes(c)).join('');
// 도트 데이터를 그림으로: 빈 옆줄은 잘라 낸다. 표정마다 눈 뜬 것(o)과 감은 것(c)
function shot(s, face) {
  s.im = s.im || {}; if (s.im[face]) return s.im[face];
  const x0 = Math.min(...s.px.map(r => r.search(/[^.]/)).filter(v => v >= 0)), x1 = Math.max(...s.px.map(r => r.search(/\.*$/)));
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = x1 - x0; c.height = s.h;
  const dots = (y, i, t) => { for (let k = 0; k < t.length; k++) if (t[k] !== '.') { x.fillStyle = '#' + s.pal[PC.indexOf(t[k])]; x.fillRect(i + k - x0, y, 1, 1); } };
  const runs = z => { for (const r of z ? z.split(' ') : []) { const [y, i, t] = r.split(','); dots(+y, +i, t); } };
  const f = s.f[face]; s.px.forEach((r, y) => dots(y, 0, r)); runs(f[0]); const o = c.toDataURL(); runs(f[1]); return s.im[face] = { o, c: c.toDataURL() };
}
function portrait(n, face) {
  const s = YU_SPR[n], p = $('#por'); clearInterval(porT); porWho = s ? n : ''; if (!s) { p.className = ''; return; }
  const i = shot(s, s.f[face] ? face : '기본'); p.src = i.o; p.className = 'on'; porT = setInterval(() => { p.src = i.c; setTimeout(() => { if (p.src === i.c) p.src = i.o; }, 130); }, 3600);
}
const fill = t => t.replace('{avg}', C.avg(G.V));
async function line(x) {
  const t = fill(x.t), my = tok; mark(x.key);
  if (x.k === 'say') { const a = act.find(q => q.n === x.who); act.forEach(q => q.face = q === a ? x.face : ''); portrait(x.who, x.face); } else if (x.k !== 'think') portrait('');
  G.log.push([x.k === 'say' ? x.who : x.k === 'think' ? '성화' : '', t]); if (G.log.length > 160) G.log.shift();
  pan.className = x.k; pan.innerHTML = `${x.k === 'say' ? `<b class="who w-${x.who}">${x.who}</b>` : ''}<p></p><i class="nx"></i>`; const p = $('p', pan);
  if (skip || FAST) p.textContent = t; else await new Promise(r => { let i = 0; p.innerHTML = `<span></span><span class="gh">${esc(t)}</span>`; const [a, b] = p.children, h = setInterval(() => { i++; a.textContent = t.slice(0, i); b.textContent = t.slice(i); if (i >= t.length) typing(); }, 24); typing = () => { clearInterval(h); typing = null; p.textContent = t; r(); }; });
  if (my === tok) { pan.classList.add('ok'); await tap(); }
}
const blank = () => { pan.className = 'empty'; pan.innerHTML = ''; };
async function sys(x) { mark(x.key); G.log.push(['', '[' + fill(x.t) + ']']); pop.innerHTML = `<div class="pw"><div class="pt">알림</div><p>${esc(fill(x.t)) || '&nbsp;'}</p><button class="btn hot">확인</button></div>`; pop.className = 'on'; await new Promise(r => { if (skip) return setTimeout(r, 30); $('button', pop).onclick = r; }); pop.className = ''; }
async function big(x) { mark(x.key); G.log.push(['', x.t]); blank(); pop.innerHTML = `<div class="bigt">${esc(fill(x.t))}</div>`; pop.className = 'on'; await tap(); pop.className = ''; }
async function card(a, k) { mark(k); const [h, b] = a.split(/ \| (.*)/s), L = b.split(' ;; '), [ti, ...r] = [h]; blank(); pop.innerHTML = `<div class="pw doc"><div class="pt">${esc(ti)}</div>${L.map(l => `<p>${esc(l).replace(/\[(.)\]/g, '<em>$1</em>')}</p>`).join('')}<button class="btn hot">닫기</button></div>`; pop.className = 'on'; await new Promise(r => { if (skip) return setTimeout(r, 30); $('button', pop).onclick = r; }); pop.className = ''; }
function choose(q, opts, note = '', x = null) {
  if (skip && x) { const i = skipAsk(x, opts); if (i >= 0) { G.log.push(['', '▶ ' + opts[i].t]); return Promise.resolve(opts[i]); } }
  return new Promise(res => { asking = x && [x, opts];
    pop.innerHTML = `<div class="pw ask"><div class="pt">${esc(q || '선택')}</div>${note ? `<small>${esc(note)}</small>` : ''}${opts.map((o, i) => `<button class="btn" data-i="${i}" ${o.lock ? 'disabled' : ''}>${esc(o.t)}${o.lock ? `<small>${esc(o.lock)}</small>` : ''}</button>`).join('')}</div>`;
    pop.className = 'on'; pop.onclick = e => { const b = e.target.closest('[data-i]'); if (!b || b.disabled) return; pop.className = ''; pop.onclick = asking = null; const o = opts[+b.dataset.i]; if (x) SKIP.note(x.key || x.t, +b.dataset.i); G.log.push(['', '▶ ' + o.t]); res(o); };
  });
}
const NM = { st: '스트레스', fa: '피로도', an: '불안감', ob: '집착도' };
function gain(D) { if (!D || skip) return; const L = []; if (G.V.hand && !G.V.unk) C.STATS.forEach(k => { if (D[k]) L.push([`${NM[k]} ${D[k] > 0 ? '+' : ''}${D[k]}`, D[k] > 0 ? 'bad' : 'good']); }); if (D.won) L.push([`${D.won > 0 ? '+' : ''}${D.won}만 원`, D.won > 0 ? 'good' : 'bad']); L.forEach(([t, c], i) => { const e = document.createElement('div'); e.className = c; e.textContent = t; e.style.animationDelay = i * .12 + 's'; $('#fly').appendChild(e); setTimeout(() => e.remove(), 2200 + i * 120); }); hud(); }

/* ── 장면 ── */
async function run(id) {
  const my = tok;
  while (id) {
    let nx = null;
    for (const x of C.parse(id)) {
      if (!C.test(G.V, x.c0)) continue;
      if (x.k === 'sys') await sys(x); else if (x.k === 'big') await big(x);
      else if (x.k === 'ask') { const L = x.o.filter(o => C.test(G.V, o.c) || !(o.c || '').includes('secret')).map(o => ({ ...o, lock: C.test(G.V, o.c) ? '' : o.c.includes('won') ? '잔액이 부족합니다' : '조건이 맞지 않습니다' })); const o = await choose(x.t, L, '', x); if (my !== tok) return 'stop'; gain(C.apply(G.V, o.fx)); if (o.to) { nx = o.to; break; } }
      else if (x.k === 'cmd') {
        const a = x.a; if (x.c === 'goto') { nx = a; break; } if (x.c === 'judge') { nx = C.judge(G.V, a); break; } if (x.c === 'end') { await ending(a); return 'end'; }
        if (x.c === 'room') { if (room !== a && !skip && !FAST) { $('#white').className = 'fade'; await wait(180); setRoom(a); setTimeout(() => $('#white').className = '', 30); } else setRoom(a); } else if (x.c === 'set') setActs(a);
        else if (x.c === 'move') { const [n, q] = a.split(':'), o = act.find(p => p.n === n); if (o) { o.tx = +q; aim(); o.pose = o.pose === 'sit' ? 'idle' : o.pose; if (FAST || skip) o.x = +q; else { blank(); await wait(Math.min(1300, Math.abs(o.tx - o.x) * 15)); } } }
        else if (x.c === 'face') { const [n, q] = a.split(':'), o = act.find(p => p.n === n); if (o) o.face = q; } else if (x.c === 'fx') gain(C.apply(G.V, a)); else if (x.c === 'shake') { shakeT = performance.now() + 420; await wait(200); }
        else if (x.c === 'flash') { blank(); $('#white').className = 'on'; await wait(620); act = []; setTimeout(() => $('#white').className = '', FAST ? 0 : 260); } else if (x.c === 'wait') { blank(); await wait(900); } else if (x.c === 'card') await card(a, x.key); else if (x.c === 'setup') await setup();
        else if (x.c === 'game') { mark(x.key); if (skip) { G.V[a.startsWith('salt') ? 'taste' : 'step'] = a.startsWith('salt') ? 3 : 10; continue; } ov.className = 'on'; const [g, h] = a.split(' '), v = await YU_MINI[g]({ el: ov, alive: () => my === tok, hard: h === '2' }); if (my !== tok) return 'stop'; G.V[g === 'salt' ? 'taste' : 'step'] = v; ov.className = ''; ov.innerHTML = ''; }
        else if (x.c === 'frag') { if (!frags[a]) { frags[a] = 1; put('frag', frags); await sys({ key: 'frag' + a, t: `단서를 찾았습니다. ${YU_FRAGS[a][0]} (${YU_FR()}/5)` }); } } else if (x.c === 'bridge') { blank(); window.YU_BRIDGE = performance.now(); await wait(2600); }
      } else await line(x);
      if (my !== tok) return 'stop';
    }
    id = nx;
  }
}
async function setup() {
  const n = Object.keys(ends).length, V = G.V;
  const a = await choose("원하는 '유유'를 골라 주세요!", [{ t: '대학생' }, { t: '연습생', lock: '확장팩 구매가 필요합니다' }, { t: '정체불명', lock: n >= 2 ? '' : '엔딩을 두 개 이상 보면 열립니다', unk: 1 }], '루트 진행 중에는 바꿀 수 없습니다. 신중하게 선택해 주세요.'); if (a.unk) V.unk = 1;
  const b = await choose("'유유'의 의상을 지정해 주세요!", ['캐주얼', '미니멀', '스트릿', '잠옷'].map((t, i) => ({ t, i })), '메뉴의 옷장에서 언제든 바꿀 수 있습니다.'); V.fit = b.i; window.YU_FIT = b.i;
  const c = await choose("원하는 '나'를 지정해 주세요!", [{ t: '룸메이트', r: 'r1' }, { t: '소꿉친구', r: 'r2', fx: 'lv+4 ob+0' }, { t: '옆집 형', r: 'r3', fx: 'won+3 an+4' }, { t: '남자친구', lock: '다른 플레이어가 사용 중입니다' }], '루트 진행 중에는 바꿀 수 없습니다.'); V[c.r] = 1; C.apply(V, c.fx);
}

/* ── 하루 ── */
const PH = { am: '아침', noon: '낮', night: '밤' };
function hud() { $('#day').textContent = G && G.d ? `${G.d}일째 ${PH[G.ph]} · ${G.V.won}만 원` : ''; $('#hand').hidden = !(G && G.V.hand); }
const save = () => put('save', { d: G.d, ph: G.ph, V: G.V, log: G.log.slice(-60) });
async function menu(ph) {
  portrait(''); act.forEach(a => a.face = ''); const L = C.acts(G.V, ph), wk = L[0][0] === 'wait'; pan.className = 'menu'; pan.innerHTML = `<h2>${wk ? '윤호가 아직 안 들어왔다' : ph === 'noon' ? '낮에 할 일' : '밤에 할 일'}<span>${14 - G.d ? `${14 - G.d}일 남음` : ''}</span></h2><div class="ac">${L.map(([k, no]) => { const a = A[k] || ['기다린다', '선택창이 뜨지 않습니다', '', '', 'moon']; return `<button class="btn a-${k}" data-k="${k}" ${no ? 'disabled' : ''}>${svg(a[4])}<b>${k === 'book' && !G.V.book ? '책장' : a[0]}</b><small>${no || (k === 'book' && !G.V.book ? '설명서 5만 원' : a[1])}</small></button>`; }).join('')}</div>`; pan.scrollTop = 0;
  return new Promise(r => pan.onclick = e => { const b = e.target.closest('[data-k]'); if (!b || b.disabled) return; e.stopPropagation(); pan.onclick = null; r(b.dataset.k); });
}
async function doAct(ph) { const my = tok, night = ph === 'night'; setRoom(night ? 'night' : 'home'); setActs(night && !G.V.lock ? '윤호:104 성화:56' : '성화:56'); const k = await menu(ph); if (my !== tok) return 'stop'; const [id, fx, half] = C.act(G.V, k), r = await run(id); if (r) return r; gain(C.apply(G.V, fx, half)); await wait(500); }
async function dayCard() { if (skip) return; ov.className = 'on day'; ov.innerHTML = `<div><b>${G.d}일째</b><div class="cal">${Array.from({ length: 14 }, (_, i) => `<i class="${i + 1 < G.d ? 'p' : i + 1 === G.d ? 'n' : ''}">${i + 1}</i>`).join('')}</div></div>`; await wait(1300); ov.className = ''; ov.innerHTML = ''; }
async function play() {
  const my = ++tok; pop.className = ''; ov.className = ''; ov.innerHTML = ''; stat.hidden = true; document.body.classList.remove('ti'); window.YU_FIT = G.V.fit || 0;
  const step = async f => { const r = await f(); return my !== tok || r; };
  if (!G.d) { hud(); if (await step(() => run('p0'))) return; G.d = 1; G.ph = 'night'; }
  for (;;) {
    save(); hud();
    if (G.ph === 'am') { await dayCard(); if (my !== tok) return; if (await step(() => run('d' + G.d))) return; G.ph = G.d === 2 ? 'night' : 'noon'; }
    else if (G.ph === 'noon') { if (await step(() => doAct('noon'))) return; G.ph = 'night'; }
    else { const n = C.NIGHT[G.d]; if (await step(() => n ? run(n) : doAct('night'))) return; C.drift(G.V); G.d++; G.ph = 'am'; }
  }
}

/* ── 엔딩 · 창 ── */
async function ending(k) {
  const e = YU_ENDINGS.find(e => e[0] === k), nw = !ends[k]; ends[k] = 1; put('ends', ends); try { localStorage.removeItem('yuyu.save'); } catch {} setSkip(false); blank(); await wait(500); tok++;
  const n = Object.keys(ends).length; ov.className = 'on endv'; ov.innerHTML = `<div class="pw"><div class="pt">엔딩 ${k}${nw ? ' · 새로 찾음' : ''}</div><h2>${esc(e[1])}</h2><p>${esc(e[2])}</p>${nw && n === 2 ? "<p class=\"nw\">'정체불명' 유유가 열렸습니다.</p>" : ''}<button class="btn hot" data-u="title">처음으로</button><button class="btn" data-u="ends">엔딩 목록 ${n}/6</button></div>`;
}
const sheet = (h, b) => { ov.className = 'on sh'; ov.innerHTML = `<div class="pw"><div class="pt">${h}</div><div class="bd">${b}</div><button class="btn hot" data-u="close">닫기</button></div>`; };
function title() { tok++; asking = null; setSkip(false); pop.className = ''; ov.className = ''; ov.innerHTML = ''; stat.hidden = true; G = null; room = ''; setRoom('home'); setActs('윤호:106:apron 성화:52'); act[0].face = '웃음'; document.body.classList.add('ti'); hud(); portrait(''); const sv = get('save', null); pan.className = 'tt'; pan.innerHTML = `<h1>유유키우기</h1><p>14일 안에 엔딩을 보면 나갈 수 있다. 문제는 윤호가 찌개에 소금을 두 컵 넣는다는 것이다.</p><div class="tb">${sv ? `<button class="btn hot" data-u="cont">이어하기 · ${sv.d}일째</button>` : ''}<button class="btn ${sv ? '' : 'hot'}" data-u="new">새 게임</button><button class="btn" data-u="ends">엔딩 ${Object.keys(ends).length}/6</button><button class="btn" data-u="list">게임 목록</button></div>`; }
const U = {
  new() { G = { d: 0, ph: 'am', V: C.start(), log: [] }; play(); },
  cont() { const s = get('save', null); if (!s) return; G = s; room = ''; setRoom('home'); play(); },
  title, list() { location.href = '../'; },
  menu() { if (!G) return U.ends(); ov._b = ov.className ? 1 : 0; if (ov._b) return; sheet('메뉴', '<div class="tb"><button class="btn" data-u="log">지난 대화</button><button class="btn" data-u="fit">옷장</button><button class="btn" data-u="frag">단서</button><button class="btn" data-u="ends">엔딩</button><button class="btn" data-u="title">타이틀로</button><button class="btn" data-u="list">게임 목록</button></div><p class="nt">하루의 아침, 낮, 밤이 시작될 때마다 자동으로 저장됩니다.</p>'); },
  log() { sheet('지난 대화', G.log.map(([w, t]) => `<p class="lg">${w ? `<b>${w}</b> ` : ''}${esc(t)}</p>`).join('') || '<p>아직 없다.</p>'); const b = $('.bd', ov); b.scrollTop = b.scrollHeight; },
  fit() { sheet('옷장', `<div class="tb">${['캐주얼', '미니멀', '스트릿', '잠옷'].map((t, i) => `<button class="btn ${G.V.fit === i ? 'hot' : ''}" data-u="wear" data-i="${i}">${t}</button>`).join('')}</div>`); },
  wear(b) { G.V.fit = window.YU_FIT = +b.dataset.i; U.fit(); },
  frag() { sheet(`단서 ${YU_FR()}/5`, Object.entries(YU_FRAGS).map(([k, [t, d]]) => `<p class="lg">${frags[k] ? `<b>${t}</b><br>${d}` : '<b>???</b><br>아직 찾지 못했다.'}</p>`).join('') + '<p class="nt">단서는 처음부터 다시 해도 사라지지 않습니다.</p>'); },
  ends() { ov._t = !G; sheet('엔딩', YU_ENDINGS.map(e => `<p class="lg"><b>${ends[e[0]] ? esc(e[1]) : e[5] ? '???' : '잠긴 엔딩'}</b><br>${esc(ends[e[0]] ? e[2] : e[3])}</p>`).join('')); },
  close() { if ($('.endv')) return; ov.className = ''; ov.innerHTML = ''; if (G && !localStorage.getItem('yuyu.save') && G.d >= 14) title(); },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-u]'); if (b) U[b.dataset.u](b); });
$('#x').onclick = () => { if (!G) return U.list(); if (ov.className) return; sheet('종료', '<p>종료할 수 없습니다.</p><p>엔딩을 보면 게임이 종료됩니다.</p><p class="nt">진행은 저장되어 있으니 브라우저는 닫아도 됩니다.</p>'); };
stat.hidden = true;
$('#hand').onclick = () => { if (!stat.hidden) return stat.hidden = true; const V = G.V; stat.hidden = false; stat.innerHTML = `<b>정윤호</b><small>${['캐주얼', '미니멀', '스트릿', '잠옷'][V.fit || 0]}</small>${C.STATS.map(k => `<div class="sr"><span>${NM[k]}</span><i style="--v:${V.unk ? 0 : V[k]}%" class="${V[k] <= 20 && !V.unk ? 'g' : ''}"></i><em>${V.unk ? '?' : V[k]}</em></div>`).join('')}<div class="av">평균 <b>${V.unk ? '?' : C.avg(V)}</b> / 목표 20</div>${V.unk ? `<p>${C.avg(V) <= 20 ? '표정이 아주 편안하다.' : C.avg(V) <= 38 ? '꽤 편해 보인다.' : C.avg(V) <= 55 ? '자꾸 이쪽 눈치를 본다.' : '잠을 못 잔 얼굴이다.'}</p>` : ''}${V.lock ? '<p>숫자가 움직이지 않는다.</p>' : V.my >= 36 ? '<p class="wa">창 뒤에 다른 이름이 비친다. 성화, 집착도 ' + Math.min(99, V.my + 20) + '</p>' : ''}`; };
title(); window.YU_G = () => G;
})();
