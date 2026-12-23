// 잿빛도시 — 이야기 엔진 (지도 돌아다니기 · 관계 · 미니게임 · 엔딩)
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const wait = ms => new Promise(r => setTimeout(r, SKIP.on ? Math.min(ms, 12) : ms));
const pick = a => a[Math.floor(Math.random() * a.length)];
const won = n => (n < 0 ? '-' : '') + '₩' + Math.abs(Math.round(n)).toLocaleString();

/* ───────── 사람들 ───────── */
const CAST = {
  성화: { sin: '교만', col: '#d4a84a', job: '29세 · 실장 · 마약 유통 조직 우두머리', line: '가진 건 다 내 거고, 갖고 싶은 것도 내 거야.' },
  우영: { sin: '질투', col: '#4ac9a0', job: '27세 · 배달부 · 정보 전달', line: '너 어디 갔었는지 나 다 알아.' },
  홍중: { sin: '분노', col: '#d9483b', job: '29세 · 친위대 대장', line: '질서는 맞아야 지켜진다.' },
  여상: { sin: '나태', col: '#8fb0d8', job: '27세 · 보건소 의사', line: '여기선 아무것도 안 해도 돼요.' },
  민기: { sin: '탐욕', col: '#5a8ad9', job: '27세 · 지하 격투장 간판 · 암거래', line: '공짜는 없어. 밥도, 나도.' },
  종호: { sin: '폭식', col: '#9a6ad0', job: '24세 · 빈민가의 주인', line: '배고픈 사람은 뭐든 삼켜.' },
  산: { sin: '색욕', col: '#e05a9a', job: '27세 · 클럽 관리인 · 유흥구역의 주인', line: '웃는 얼굴이 제일 무섭다던데.' },
};
const SIN_ORDER = ['성화', '우영', '홍중', '여상', '민기', '종호', '산'];
const NPC = { 사장: '#a08a6a', 부동산: '#8a8a8a', 친위대원: '#6a6a6a', 취객: '#7a6a5a', 남자: '#7a7a7a', 직원: '#6a6a7a', 아이: '#b0a080', '???': '#555' };

/* ───────── 장소 ───────── */
const BGS = {
  home0: ['#2b2620', '#4a3a2a', '고향 마을'], gate: ['#3a3a40', '#8a7a6a', '서울 검문소'], quar: ['#d8dede', '#8a9898', '격리실'],
  street: ['#3a3d44', '#6a6058', '거리'], realty: ['#5a5244', '#a8987a', '부동산'], shop: ['#2a3040', '#5a7090', '휴대폰 대리점'],
  room: ['#2e2a26', '#5a4e40', '원룸'], noodle: ['#4a3420', '#c08850', '국수집'], gangnam: ['#1a1030', '#d04a8a', '강남'],
  ring: ['#1a0a0a', '#8a2020', '지하 격투장'], grill: ['#3a1a10', '#d07040', '고깃집'], club: ['#0a0a20', '#6a2aaa', '클럽'],
  hotel: ['#1a1610', '#a08a50', '호텔'], cold: ['#0e1418', '#3a4a58', '어딘가 추운 곳'], clinic: ['#dfe8ea', '#9ab8c0', '보건소'],
  slum: ['#1e1a14', '#5a4a30', '빈민가'], guard: ['#141418', '#5a2a2a', '친위대 본부'], wall: ['#2a2a2a', '#c0c0c0', '성벽'],
  depot: ['#1a2420', '#3a8a70', '배달 터미널'], night: ['#0a0a12', '#2a2a40', '밤'], ash: ['#0a0a0a', '#4a4a4a', '재'],
  dawn: ['#2a2430', '#c09080', '새벽'], market: ['#2a2218', '#c8904a', '암시장'], river: ['#1a242a', '#7aa0b0', '한강'], field: ['#3a3a2a', '#a0a070', '고향 들판'],
};

/* ───────── 상태 ───────── */
const SAVE = 'ash.save.v1', ENDS = 'ash.ends.v1';
const fresh = () => ({ day: 1, slot: 0, money: 32000, hp: 80, hum: 60, rel: Object.fromEntries(SIN_ORDER.map(k => [k, 0])), met: {}, flags: {}, items: [], goal: '', scene: 'p1', pos: 0, ok: false, done: {}, log: [] });
let G = fresh();
const store = { get: (k, v) => { try { return JSON.parse(localStorage.getItem(k)) ?? v; } catch { return v; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const SLOTS = ['낮', '저녁', '밤'];

/* ───────── 대본 해석 ───────── */
const SC = window.ASH_SCENES = window.ASH_SCENES || {};
function parse(src) {
  const L = src.split('\n').map(s => s.trim()).filter(s => s && !s.startsWith('//'));
  const out = [];
  for (let i = 0; i < L.length; i++) {
    const s = L[i]; let m;
    if (s.startsWith('? ')) {
      const opts = [];
      while (L[i + 1] && L[i + 1].startsWith('* ')) {
        i++; let t = L[i].slice(2), cond = '';
        if ((m = t.match(/^\[([^\]]+)\]\s*/))) { cond = m[1]; t = t.slice(m[0].length); }
        const [lab, rest = ''] = t.split(' > ');
        const [target, fx = ''] = rest.split(' | ');
        opts.push({ label: lab.trim(), cond, target: (target || '.').trim(), fx: fx.trim() });
      }
      out.push({ t: 'choice', q: s.slice(2), opts });
    }
    else if (s.startsWith('# ')) { const [bg, place] = s.slice(2).split('|').map(x => x.trim()); out.push({ t: 'bg', bg, place: place || (BGS[bg] || [])[2] || '' }); }
    else if (s.startsWith('!')) out.push({ t: 'fx', fx: s.slice(1).trim() });
    else if (s.startsWith('@')) { const [cmd, ...r] = s.slice(1).split(' '); out.push({ t: 'cmd', cmd, arg: r.join(' ') }); }
    else if (s.startsWith('> ')) out.push({ t: 'big', text: s.slice(2) });
    else if (s.startsWith('~ ')) out.push({ t: 'think', text: s.slice(2) });
    else if ((m = s.match(/^([^:\s][^:]{0,5}):\s(.+)$/))) out.push({ t: 'say', who: m[1], text: m[2] });
    else out.push({ t: 'narr', text: s });
  }
  return out;
}
const cache = {};
const scene = id => cache[id] || (cache[id] = parse(SC[id] || `시스템: 없는 장면 (${id})\n@map`));

/* 조건: "성화>=20, flag:x, !flag:y, money>=5000, item:명함, hum>=60, ok, day>=3" */
function test(cond) {
  if (!cond) return true;
  return cond.split(',').map(s => s.trim()).filter(Boolean).every(c => {
    let neg = false; if (c.startsWith('!')) { neg = true; c = c.slice(1); }
    let r;
    if (c === 'ok') r = G.ok;
    else if (c.startsWith('flag:')) r = !!G.flags[c.slice(5)];
    else if (c.startsWith('item:')) r = G.items.includes(c.slice(5));
    else if (c.startsWith('met:')) r = !!G.met[c.slice(4)];
    else if (c.startsWith('done:')) r = !!G.done[c.slice(5)];
    else { const m = c.match(/^(.+?)(>=|<=|>|<|=)(-?\d+)$/); if (!m) return true; const v = val(m[1]), n = +m[3];
      r = m[2] === '>=' ? v >= n : m[2] === '<=' ? v <= n : m[2] === '>' ? v > n : m[2] === '<' ? v < n : v === n; }
    return neg ? !r : r;
  });
}
const val = k => k === 'deep' ? Object.keys(G.flags).filter(f => f.endsWith('_deep')).length : k === 'money' ? G.money : k === 'hp' ? G.hp : k === 'hum' ? G.hum : k === 'day' ? G.day : k === 'slot' ? G.slot : (G.rel[k] ?? 0);
function condLabel(cond) {
  return cond.split(',').map(s => s.trim()).map(c => {
    let m; if ((m = c.match(/^(.+?)>=(\d+)$/))) return `${m[1] === 'deep' ? '깊은 이야기' : m[1] === 'hum' ? '인간성' : m[1] === 'money' ? '돈' : m[1] === 'hp' ? '체력' : m[1]} ${m[1] === 'money' ? won(+m[2]) : m[2]} 이상`;
    if (c.startsWith('item:')) return `「${c.slice(5)}」 필요`; if (c.startsWith('flag:') || c.startsWith('done:')) return '아직 모르는 것이 있다'; if (c.startsWith('!')) return '지금은 안 된다';
    return c;
  }).join(' · ');
}
/* 효과: "money+3000 hp-10 hum-5 성화+10 flag:x -flag:x item:명함 -item:명함 goal:목표 텍스트" */
function apply(fx) {
  if (!fx) return;
  const gi = fx.indexOf('goal:'); if (gi >= 0) { G.goal = fx.slice(gi + 5).trim(); fx = fx.slice(0, gi); goalPing(); }
  fx.split(/\s+/).filter(Boolean).forEach(t => {
    let m;
    if (t.startsWith('flag:')) G.flags[t.slice(5)] = 1;
    else if (t.startsWith('-flag:')) delete G.flags[t.slice(6)];
    else if (t.startsWith('item:')) { const it = t.slice(5).replace(/_/g, ' '); if (!G.items.includes(it)) { G.items.push(it); toast(`「${it}」을(를) 얻었다`, 'item'); } }
    else if (t.startsWith('-item:')) { const it = t.slice(6).replace(/_/g, ' '); G.items = G.items.filter(x => x !== it); toast(`「${it}」을(를) 잃었다`); }
    else if (t.startsWith('met:')) { G.met[t.slice(4)] = 1; }
    else if ((m = t.match(/^(.+?)([+-])(\d+)$/))) {
      const k = m[1], d = (m[2] === '+' ? 1 : -1) * +m[3];
      if (k === 'money') { G.money += d; floatStat(d > 0 ? `+${won(d)}` : won(d), d > 0 ? 'up' : 'down'); }
      else if (k === 'hp') { G.hp = Math.max(0, Math.min(100, G.hp + d)); floatStat(`체력 ${d > 0 ? '+' : ''}${d}`, d > 0 ? 'up' : 'down'); if (d < 0) shake(); }
      else if (k === 'hum') { G.hum = Math.max(0, Math.min(100, G.hum + d)); floatStat(`인간성 ${d > 0 ? '+' : ''}${d}`, d > 0 ? 'hum' : 'down'); }
      else if (k in G.rel) { G.rel[k] = Math.max(0, Math.min(100, G.rel[k] + d)); G.met[k] = 1; floatStat(`${k} ${d > 0 ? '♦' : '◇'}${d > 0 ? '+' : ''}${d}`, 'rel', CAST[k].col); }
    }
  });
  hud();
}

/* ───────── 화면 ───────── */
const root = $('#app');
root.innerHTML = `
  <canvas id="ash"></canvas>
  <div id="bg"></div><div id="scn"></div><div id="vig"></div>
  <header id="hud"><span class="h-day"></span><span class="h-st"><b class="h-hp"></b><b class="h-hum"></b><b class="h-money"></b></span><button id="bRel">관계</button><button id="bBag">가방</button><button id="bMenu">≡</button></header><button id="skipb" type="button">▶▶ 스킵</button>
  <div id="goal"></div>
  <div id="place"></div>
  <main id="stage"></main>
  <section id="box"><div class="who"></div><p class="txt"></p><i class="nx"></i></section>
  <div id="sheet"></div>
  <div id="toasts"></div>`;
const bg = $('#bg'), box = $('#box'), stageEl = $('#stage'), sheet = $('#sheet');

/* 재 내리는 화면 */
(() => {
  const cv = $('#ash'), c = cv.getContext('2d'); let P = [];
  const size = () => { cv.width = innerWidth; cv.height = innerHeight; };
  size(); addEventListener('resize', size);
  for (let i = 0; i < 90; i++) P.push({ x: Math.random(), y: Math.random(), s: .5 + Math.random() * 2, v: .02 + Math.random() * .05, w: Math.random() * 6 });
  const f = t => { c.clearRect(0, 0, cv.width, cv.height);
    for (const p of P) { p.y += p.v * .016; p.x += Math.sin(t / 1400 + p.w) * .0004; if (p.y > 1.02) { p.y = -.02; p.x = Math.random(); }
      c.fillStyle = `rgba(210,205,200,${.15 + p.s / 6})`; c.fillRect(p.x * cv.width, p.y * cv.height, p.s, p.s); }
    requestAnimationFrame(f); };
  requestAnimationFrame(f);
})();

function setBg(k) { if (window.ASH_PIXBG && ASH_PIXBG.has(k)) { bg.style.background = '#000'; bg.dataset.k = k; ASH_PIXBG.set(bg, k); const sc = $('#scn'); sc.dataset.k = k; sc.innerHTML = ''; return; } const b = BGS[k] || BGS.street; bg.style.background = `radial-gradient(ellipse at 50% 30%, ${b[1]}88, transparent 70%), linear-gradient(180deg, ${b[0]}, #050505)`; bg.dataset.k = k;
  const sc = $('#scn'); if (sc.dataset.k !== k) { sc.dataset.k = k; sc.classList.remove('on'); void sc.offsetWidth; sc.innerHTML = window.ASH_SCENERY ? window.ASH_SCENERY(k) : ''; sc.classList.add('on'); } }
function hud() {
  $('.h-day').innerHTML = G.side ? '<b>외전</b>' : `<b>${G.day}일째</b> · ${SLOTS[Math.min(2, G.slot)]}`;
  $('.h-hp').textContent = `체력 ${Math.round(G.hp)}`; $('.h-hp').className = 'h-hp' + (G.hp < 30 ? ' low' : '');
  $('.h-hum').textContent = `인간성 ${Math.round(G.hum)}`; $('.h-hum').className = 'h-hum' + (G.hum < 30 ? ' low' : '');
  $('.h-money').textContent = won(G.money);
  $('#goal').innerHTML = G.goal ? `<b>목표</b> ${esc(G.goal)}` : '';
}
function goalPing() { const g = $('#goal'); g.classList.remove('ping'); void g.offsetWidth; g.classList.add('ping'); }
function floatStat(t, cls, col) { const f = el('div', 'fstat ' + cls, esc(t)); if (col) f.style.color = col; $('#toasts').appendChild(f); setTimeout(() => f.remove(), 2200); }
function toast(t, cls = '') { const f = el('div', 'toast ' + cls, esc(t)); $('#toasts').appendChild(f); setTimeout(() => f.remove(), 2600); }
function shake() { root.classList.remove('shake'); void root.offsetWidth; root.classList.add('shake'); }
function portrait(who, still) {
  const sp = window.ASH_SPRITES && window.ASH_SPRITES[who], c = CAST[who] || (sp && { col: '#e8e4dc' }); if (!c) return '';
  if (sp && still) return `<div class="pt pix" style="--c:${c.col}"><img src="${sp.url}" alt="${esc(who)}" width="${sp.w}" height="${sp.h}"></div>`;
  if (sp) return `<div class="pt pix live" style="--c:${c.col}"><div data-pix="${esc(who)}"></div></div>`;
  return `<div class="pt" style="--c:${c.col}"><svg viewBox="0 0 100 120"><circle cx="50" cy="40" r="22"/><path d="M8 120c4-34 22-50 42-50s38 16 42 50z"/></svg><span>${c.sin}</span></div>`;
}

let tapRes = null, skip = false, skipOn = false, curKey = '';
// 한 번 본 대사 기록(회차를 넘어 유지) — 스킵은 본 대사만 넘기고 처음 보는 대사에서 멈춘다
// 스킵: 안 본 내용과 엔딩이 갈리는 선택지에서 멈춘다 (../skip.js). 지도에서는 갈 곳을 고를 때까지 기다렸다가 이어서 넘긴다
SKIP.open('ash', 'ash_seen');
let asking = null, pend = null;
function setSkip(v) { skipOn = SKIP.on = v; if (v) SKIP.begin(); const b = $('#skipb'); if (b) { b.classList.toggle('on', v); b.textContent = v ? '■ 정지' : '▶▶ 스킵'; }
  if (!v) return; if (typing) skip = true; if (tapRes) advanceDlg(); if (pend) pend(); if (asking) { const i = skipAsk(asking); if (i >= 0) $(`button[data-i="${i}"]`, sheet)?.click(); } else if ($('.map', stageEl)) autoGo(); }
let scanned = false;
function skipAsk(x) {
  if (x.menu) return -1; // 장소에서 할 일은 직접 고른다
  if (!scanned) { scanned = true; SKIP.scan('ash', Object.keys(SC), id => [...scene(id).map(x => x.t === 'choice' ? { ask: x, opts: x.opts.map(o => ({ to: o.target || '.', c: o.cond, fx: o.fx })) } : x.t !== 'cmd' ? null : x.cmd === 'ending' ? { end: x.arg } : x.cmd === 'side' ? { end: 'side' + x.arg } : x.cmd === 'map' || x.cmd === 'sleep' ? { end: 'map' } : x.cmd === 'goto' ? { to: x.arg } : x.cmd === 'if' ? { to: x.arg.split(' > ')[1].trim(), c: x.arg.split(' > ')[0] } : null).filter(Boolean), { end: 'map' }]); }
  const i = SKIP.stop(x) ? -1 : SKIP.pick(curKey, x.opts.map(o => test(o.cond))); if (i < 0) setSkip(false); return i;
}
const tap = () => skipOn ? wait(0) : new Promise(r => { tapRes = r; });
const advanceDlg = () => { if (typing) { skip = true; return; } if (tapRes) { const r = tapRes; tapRes = null; r(); } };
// 대사창뿐 아니라 화면 어디를 눌러도 대사가 넘어간다 (버튼·메뉴·선택지·패널은 제외)
root.addEventListener('click', e => { if (!box.classList.contains('on') || box.classList.contains('ask')) return;
  if (e.target.closest('button, a, input, #hud, #sheet, .big, .card, .pn')) return; advanceDlg(); });
addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && box.classList.contains('on') && !box.classList.contains('ask') && !sheet.classList.contains('on')) { e.preventDefault(); advanceDlg(); } });
let typing = false;
async function type(p, text) {
  typing = true; skip = false; p.textContent = '';
  for (let i = 0; i < text.length; i++) { if (skip) { p.textContent = text; break; } p.textContent += text[i]; await wait(text[i] === ' ' ? 6 : 20); }
  typing = false;
}
async function say(kind, who, text) {
  if (skipOn && !SKIP.saw(curKey)) setSkip(false); SKIP.mark(curKey);
  if (skipOn) { logLine(kind, who, text); await wait(0); return; }
  box.className = 'on ' + kind; const w = $('.who', box);
  const col = CAST[who] ? CAST[who].col : NPC[who] || '#9a9a9a';
  w.innerHTML = who ? `<b style="color:${who === '윤호' ? '#e8e4dc' : col}">${esc(who)}</b>${CAST[who] && !G.met[who] ? '' : CAST[who] ? `<small>${CAST[who].sin}</small>` : ''}` : '';
  const pix = window.ASH_PIX;
  if (!(who && stageEl.dataset.who === who && stageEl.querySelector('.pt'))) { stageEl.innerHTML = portrait(who); stageEl.dataset.who = who || ''; if (pix) pix.mount(stageEl); }
  logLine(kind, who, text);
  if (skipOn) { await wait(0); return; }
  await type($('.txt', box), text);
  await tap();
}
function logLine(kind, who, text) { G.log.push([kind, who, text]); if (G.log.length > 80) G.log.shift(); }

async function choose(step) {
  if (skipOn) { const i = skipAsk(step); if (i >= 0) { logLine('pick', '윤호', step.opts[i].label); return step.opts[i]; } }
  return new Promise(res => { asking = step; const key = curKey;
    box.className = 'on ask'; $('.who', box).innerHTML = ''; $('.txt', box).textContent = step.q;
    sheet.innerHTML = `<div class="ch">${step.opts.map((o, i) => { const ok = test(o.cond); return `<button data-i="${i}" ${ok ? '' : 'disabled'}><span>${esc(o.label)}</span>${!ok ? `<small>${esc(condLabel(o.cond))}</small>` : ''}</button>`; }).join('')}</div>`;
    sheet.className = 'on';
    sheet.onclick = e => { const b = e.target.closest('button[data-i]'); if (!b || b.disabled) return; asking = null; if (!step.menu) SKIP.note(key, +b.dataset.i); sheet.className = ''; sheet.onclick = null; logLine('pick', '윤호', step.opts[+b.dataset.i].label); res(step.opts[+b.dataset.i]); };
  });
}

/* ───────── 실행기 ───────── */
let runTok = 0;
async function play(id, pos = 0) {
  const my = ++runTok;
  G.scene = id; const steps = scene(id);
  for (let i = pos; i < steps.length; i++) {
    if (my !== runTok) return;
    G.pos = i; const s = steps[i]; curKey = id + ':' + i;
    if (s.t === 'bg') { setBg(s.bg); place(s.place); await wait(200); continue; }
    if (s.t === 'fx') { apply(s.fx); continue; }
    if (s.t === 'say') { await say(s.who === '윤호' ? 'me' : 'say', s.who, s.text); continue; }
    if (s.t === 'think') { await say('think', '', s.text); continue; }
    if (s.t === 'narr') { await say('narr', '', s.text); continue; }
    if (s.t === 'big') { await big(s.text); continue; }
    if (s.t === 'choice') {
      const o = await choose(s); apply(o.fx);
      if (o.target && o.target !== '.') return play(o.target);
      continue;
    }
    if (s.t === 'cmd') {
      const { cmd, arg } = s;
      if (cmd === 'goto') return play(arg);
      if (cmd === 'if') { const [c, t] = arg.split(' > '); if (test(c)) return play(t.trim()); continue; }
      if (cmd === 'map') { G.done[id] = 1; return openMap(); }
      if (cmd === 'sleep') { G.done[id] = 1; return sleep(); }
      if (cmd === 'ending') return ending(arg);
      if (cmd === 'card') { const [t, b] = arg.split('|'); await card(t.trim(), (b || '').trim()); continue; }
      if (cmd === 'fade') { await fade(); continue; }
      if (cmd === 'shake') { shake(); continue; }
      if (cmd === 'game') { if (skipOn && !SKIP.saw(curKey)) setSkip(false); SKIP.mark(curKey); if (skipOn) { apply({ serve: 'money+21000', spar: 'money+4000 민기+3' }[arg.split(' ')[0]] || ''); G.ok = true; continue; } const r = await GAMES[arg.split(' ')[0]](arg.split(' ').slice(1).join(' ')); G.ok = !!r; continue; }
      if (cmd === 'done') { G.done[arg] = 1; continue; }
      if (cmd === 'side') return sideEnd(arg);
    }
  }
  G.done[id] = 1; openMap();
}
function place(name) { const p = $('#place'); p.textContent = name; p.classList.remove('on'); void p.offsetWidth; p.classList.add('on'); }
async function big(text) { if (skipOn && !SKIP.saw(curKey)) setSkip(false); SKIP.mark(curKey); if (skipOn) return logLine('narr', '', text); const b = el('div', 'big', esc(text)); root.appendChild(b); box.className = ''; stageEl.innerHTML = ''; await wait(400); await new Promise(r => { if (skipOn) r(); b.onclick = pend = r; }); pend = null; b.classList.add('out'); await wait(400); b.remove(); }
async function fade() { const f = el('div', 'fade'); root.appendChild(f); await wait(900); f.classList.add('out'); await wait(700); f.remove(); }
async function card(t, b) { if (skipOn && !SKIP.saw(curKey)) setSkip(false); SKIP.mark(curKey); if (skipOn) return;
  const c = el('div', 'card', `<div class="cd"><small>${esc(t)}</small><p>${esc(b).replace(/ ; /g, '<br>')}</p><button>확인</button></div>`);
  root.appendChild(c); await new Promise(r => { if (skipOn) r(); $('button', c).onclick = pend = r; }); pend = null; c.remove();
}

/* ───────── 지도 ───────── */
// 장소: 이야기 사건(EVENTS)이 있으면 그게 먼저, 없으면 그 장소의 일거리나 소소한 일
const LOCS = [
  { k: 'room', n: '원룸', x: 22, y: 70, open: () => true, desc: '쉬거나 잠들 수 있다' },
  { k: 'noodle', n: '국수집', x: 38, y: 58, open: () => true, desc: '일해서 돈을 번다' },
  { k: 'clinic', n: '보건소', x: 14, y: 42, open: () => G.flags.clinic, desc: '체력 회복 · 여상' },
  { k: 'slum', n: '빈민가', x: 30, y: 24, open: () => G.flags.slum, desc: '종호의 구역' },
  { k: 'depot', n: '배달 터미널', x: 54, y: 34, open: () => G.flags.depot, desc: '우영이 있다' },
  { k: 'guard', n: '친위대 본부', x: 52, y: 78, open: () => G.flags.guard, desc: '홍중의 사무실' },
  { k: 'gangnam', n: '강남', x: 72, y: 56, open: () => G.flags.gangnam, desc: '시끄럽고, 번쩍인다' },
  { k: 'ring', n: '지하 격투장', x: 82, y: 72, open: () => G.flags.ring, desc: '민기 · 베팅' },
  { k: 'club', n: '클럽', x: 86, y: 40, open: () => G.flags.club, desc: '산의 구역' },
  { k: 'hotel', n: '호텔', x: 70, y: 20, open: () => G.flags.hotel, desc: '성화' },
  { k: 'market', n: '암시장', x: 62, y: 66, open: () => G.day >= 3, desc: '물건 · 소문' },
  { k: 'street', n: '밤거리', x: 47, y: 48, open: () => true, desc: '걷기 · 구경' },
  { k: 'gate', n: '검문소', x: 10, y: 86, open: () => G.day >= 2, desc: '경비 · 탐조등' },
  { k: 'quar', n: '격리소', x: 8, y: 58, open: () => G.day >= 2, desc: '검진 · 휴식' },
  { k: 'realty', n: '부동산', x: 30, y: 88, open: () => true, desc: '전단 · 노인' },
  { k: 'river', n: '강변', x: 37, y: 38, open: () => G.day >= 5 || !!G.done.e_burnday, desc: '이름을 두고 오는 곳' },
  { k: 'wall', n: '성벽', x: 50, y: 8, open: () => G.flags.wallseen, desc: '출입증 없이는 못 들어간다' },
];
function advance() { G.slot++; if (G.slot > 2) { G.slot = 0; G.day++; G.hp = Math.min(100, G.hp + 8); } hud(); }
function sleep() { G.slot = 0; G.day++; G.hp = Math.min(100, G.hp + 25); hud(); save(); toast(`${G.day}일째 아침`); openMap(); }
function nextEvent(loc) {
  return (window.ASH_EVENTS || []).filter(e => e.loc === loc && !G.done[e.id] && test(e.cond)).sort((a, b) => (b.p || 0) - (a.p || 0))[0];
}
// 꼭 봐야 할 사건이 한 곳에만 있으면 스킵이 알아서 간다
function autoGo() { const L = LOCS.filter(l => l.open() && (nextEvent(l.k) || {}).p >= 5); if (L.length === 1) go(L[0].k); }
function openMap() { asking = null;
  runTok++; save(); box.className = ''; stageEl.innerHTML = ''; setBg('night'); hud();
  // 마지막 날: 잿빛의 밤
  if (G.day >= 14 && !G.done.climax) return play('climax');
  if (G.hp <= 0) return play('collapse');
  const pinned = (window.ASH_EVENTS || []).filter(e => !G.done[e.id] && test(e.cond) && e.p >= 5).map(e => e.loc);
  const soft = (window.ASH_EVENTS || []).filter(e => !G.done[e.id] && test(e.cond) && (e.p || 0) < 5).map(e => e.loc);
  const m = el('div', 'map', `<div class="map-h"><b>서울 · ${G.day}일째 ${SLOTS[G.slot]}</b><small>어디로 갈까 · 한 곳에 가면 시간이 흐른다</small></div>
    <div class="map-b"><svg class="roads" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M22 70L38 58L54 34L72 56L82 72M38 58L52 78M38 58L14 42L30 24L54 34L70 20L50 8M72 56L86 40L70 20"/></svg>
    ${LOCS.map(l => { const o = l.open(); const ev = o && pinned.includes(l.k), ev2 = o && !ev && soft.includes(l.k);
      return `<button class="loc${o ? '' : ' lock'}${ev ? ' ev' : ''}${ev2 ? ' ev2' : ''}" data-k="${l.k}" style="left:${l.x}%;top:${l.y}%" ${o ? '' : 'disabled'}><i></i><b>${o ? l.n : '???'}</b>${o ? `<small>${l.desc}</small>` : ''}</button>`; }).join('')}</div>`);
  sheet.innerHTML = ''; sheet.className = '';
  stageEl.innerHTML = ''; stageEl.appendChild(m);
  m.onclick = e => { const b = e.target.closest('.loc'); if (!b || b.disabled) return; go(b.dataset.k); };
  if (skipOn) setTimeout(() => skipOn && m.isConnected && autoGo(), 0);
}
async function go(k) {
  stageEl.innerHTML = '';
  const ev = nextEvent(k);
  if (ev) { G.done[ev.id] = 1; advanceAfter = true; return play(ev.id); }
  // 가끔은 길에서 무슨 일이 생긴다
  G.rday = G.rday || {};
  const fresh2 = r => r.rep ? !(G.rday[r.id] >= G.day - 1) : !G.done[r.id]; // 반복 사건은 이틀에 한 번까지
  const rnd = (window.ASH_RANDOM || []).filter(r => (r.loc === k || r.loc === '*') && fresh2(r) && test(r.cond));
  if (rnd.length && Math.random() < .45) { const r = rnd[Math.floor(Math.random() * rnd.length)]; if (r.rep) G.rday[r.id] = G.day; else G.done[r.id] = 1; advanceAfter = true; return play(r.id); }
  // 일거리 / 소소한 일
  const acts = (window.ASH_ACTS || {})[k] || [];
  const avail = acts.filter(a => test(a.cond));
  setBg(k); place(LOCS.find(l => l.k === k).n);
  if (!avail.length) { curKey = 'none'; await say('narr', '', '별일 없었다.'); advance(); return openMap(); }
  const o = await choose({ menu: 1, q: `${LOCS.find(l => l.k === k).n}에서 뭘 할까`, opts: [...avail.map(a => ({ label: a.label, cond: '', target: a.id })), { label: '돌아간다', cond: '', target: '__back' }] });
  if (o.target === '__back') return openMap();
  if (k === 'room' && o.target === 'act_sleep') return play('act_sleep');
  advanceAfter = true; play(o.target);
}
let advanceAfter = false;

/* ───────── 미니게임 ───────── */
const GAMES = {
  // 국수집 서빙: 주문표에 맞는 그릇을 고른다. 취객이 손을 뻗으면 피한다
  serve() {
    return new Promise(res => {
      const MENU = ['잔치국수', '비빔국수', '소주', '김치'];
      let score = 0, miss = 0, n = 0, order = null, t0 = 0, grab = false;
      const g = el('div', 'mg serve', `<div class="mg-h"><b>국수집 서빙</b><small>주문표에 맞는 걸 눌러요 · 취객이 손을 뻗으면 「피하기」</small></div>
        <div class="ord"></div><div class="bar"><i></i></div><div class="btns">${MENU.map(x => `<button data-m="${x}">${x}</button>`).join('')}</div><button class="dodge" hidden>피하기!</button><div class="sc"></div>`);
      root.appendChild(g); box.className = '';
      const bar = $('.bar i', g), sc = $('.sc', g);
      const next = () => {
        if (n >= 8) return end();
        n++; grab = Math.random() < .3 && n > 2;
        if (grab) { $('.ord', g).innerHTML = '<span class="grab">취객의 손이 다가온다</span>'; $('.dodge', g).hidden = false; order = 'dodge'; }
        else { order = pick(MENU); $('.ord', g).innerHTML = `<span>${n}번 테이블</span><b>${order}</b>`; $('.dodge', g).hidden = true; }
        t0 = performance.now();
      };
      const lim = () => grab ? 1100 : 2200;
      let raf; const tick = () => { const p = (performance.now() - t0) / lim(); bar.style.width = Math.max(0, 100 - p * 100) + '%'; if (p >= 1) { if (grab) { sc.textContent = '…엉덩이를 붙잡혔다'; G.flags.grabbed = (G.flags.grabbed || 0) + 1; shake(); } else sc.textContent = '늦었다'; miss++; next(); } raf = requestAnimationFrame(tick); };
      g.onclick = e => { const b = e.target.closest('button'); if (!b) return;
        const v = b.dataset.m || 'dodge';
        if (v === order) { score++; sc.textContent = grab ? '휙. 피했다' : pick(['좋아', '빠르다', '사장님 흐뭇']); } else { miss++; sc.textContent = '틀렸다'; }
        next(); };
      const end = () => { cancelAnimationFrame(raf); g.remove(); const pay = 3000 * 4 + score * 1500; apply(`money+${pay}`); toast(`일당 ${won(pay)} (팁 ${score}번)`); res(miss <= 2); };
      next(); tick();
    });
  },
  // 격투장 베팅: 빨강 / 파랑. 걸고 보는 것만 가능
  bet(arg) {
    return new Promise(res => {
      if (G.money < 1000) { toast('걸 돈이 없다'); return res(false); }
      const odds = { r: 1.6 + Math.random() * .8, b: 1.4 + Math.random() * 1.2 };
      const g = el('div', 'mg bet', `<div class="mg-h"><b>지하 격투장</b><small>통에 지폐를 넣는다. 이기는 쪽에 건 돈은 배당만큼 돌아온다</small></div>
        <div class="fighters"><div class="f r"><b>붉은 손수건</b><small>배당 ×${odds.r.toFixed(1)}</small><i class="hp"><i></i></i></div><span>VS</span><div class="f b"><b>파란 손수건${arg === 'mingi' ? ' (민기)' : ''}</b><small>배당 ×${odds.b.toFixed(1)}</small><i class="hp"><i></i></i></div></div>
        <div class="amt">${[1000, 5000, 10000].map(a => `<button data-a="${a}" ${G.money < a ? 'disabled' : ''}>${won(a)}</button>`).join('')}</div>
        <div class="side"><button data-s="r" class="r">빨강에 건다</button><button data-s="b" class="b">파랑에 건다</button></div><div class="sc">얼마를 걸까</div>`);
      root.appendChild(g); box.className = '';
      let amt = 0;
      g.onclick = async e => {
        const b = e.target.closest('button'); if (!b || b.disabled) return;
        if (b.dataset.a) { amt = +b.dataset.a; g.querySelectorAll('[data-a]').forEach(x => x.classList.toggle('on', x === b)); $('.sc', g).textContent = `${won(amt)} · 어느 쪽?`; return; }
        if (!b.dataset.s || !amt) return;
        const side = b.dataset.s; g.querySelectorAll('button').forEach(x => x.disabled = true); apply(`money-${amt}`);
        let hr = 100, hb = 100; const fixed = arg === 'mingi' ? 'r' : null;
        while (hr > 0 && hb > 0) { await wait(380); const toR = Math.random() < (fixed ? (fixed === 'r' ? .4 : .6) : .5); const d = 8 + Math.random() * 16;
          if (toR) hr -= d; else hb -= d; $('.f.r .hp i', g).style.width = Math.max(0, hr) + '%'; $('.f.b .hp i', g).style.width = Math.max(0, hb) + '%';
          $('.sc', g).textContent = pick(['퍽!', '가드를 올리라고!', '쓰러진다…!', '관중이 소리친다', '피가 튄다']); g.classList.toggle('hit'); }
        const winner = hr > 0 ? 'r' : 'b', okk = winner === side;
        $('.sc', g).textContent = okk ? `이겼다! ${won(amt * odds[side])} 돌려받음` : '졌다. 사방에서 쌍욕이 날아온다';
        if (okk) apply(`money+${Math.round(amt * odds[side])}`);
        await wait(1600); g.remove(); res(okk);
      };
    });
  },
  // 클럽: 산이 볼 때는 마시는 척, 안 볼 때 바닥에 버린다
  drink() {
    return new Promise(res => {
      let drunk = 0, k = 0, looking = false;
      const g = el('div', 'mg drink', `<div class="mg-h"><b>잔을 버텨라</b><small>산의 눈이 감길 때 「버린다」 · 볼 때는 「마신다」</small></div>
        <div class="eye"><i></i></div><div class="meter"><span>취기</span><i><i></i></i></div><div class="btns"><button data-d="drink">마신다</button><button data-d="dump">몰래 버린다</button></div><div class="sc">잔이 넘치도록 따라진다</div>`);
      root.appendChild(g); box.className = '';
      const eye = $('.eye', g);
      const flip = () => { looking = Math.random() < .55; eye.className = 'eye' + (looking ? ' on' : ''); };
      const iv = setInterval(flip, 900); flip();
      g.onclick = e => { const b = e.target.closest('[data-d]'); if (!b) return; k++;
        if (b.dataset.d === 'drink') { drunk += 18; $('.sc', g).textContent = '목구멍이 탄다'; }
        else if (looking) { drunk += 30; $('.sc', g).textContent = '들켰다. 원샷으로 한 잔 더'; shake(); }
        else { $('.sc', g).textContent = '…들키지 않았다'; }
        $('.meter i i', g).style.width = Math.min(100, drunk) + '%';
        if (drunk >= 100 || k >= 7) { clearInterval(iv); setTimeout(() => { g.remove(); res(drunk < 100); }, 700); } };
    });
  },
  // 스파링: 민기가 부르는 방향으로 막는다
  spar() {
    return new Promise(res => {
      const D = ['왼쪽', '오른쪽', '아래']; let k = 0, ok = 0, cur = null, t0 = 0, raf;
      const g = el('div', 'mg spar', `<div class="mg-h"><b>민기와 스파링</b><small>주먹이 오는 쪽을 막아요</small></div><div class="call"></div><div class="bar"><i></i></div><div class="btns">${D.map(x => `<button data-d="${x}">${x} 막기</button>`).join('')}</div><div class="sc"></div>`);
      root.appendChild(g); box.className = '';
      const nx = () => { if (k >= 6) { cancelAnimationFrame(raf); g.remove(); apply(ok >= 4 ? 'money+4000 민기+3' : `hp-${(6 - ok) * 3}`); return res(ok >= 4); } k++; cur = pick(D); $('.call', g).textContent = `${cur}!`; t0 = performance.now(); };
      const tick = () => { const p = (performance.now() - t0) / 900; $('.bar i', g).style.width = Math.max(0, 100 - p * 100) + '%'; if (p >= 1) { $('.sc', g).textContent = '퍽. 맞았다'; shake(); nx(); } raf = requestAnimationFrame(tick); };
      g.onclick = e => { const b = e.target.closest('[data-d]'); if (!b) return; if (b.dataset.d === cur) { ok++; $('.sc', g).textContent = '막았다'; } else { $('.sc', g).textContent = '반대쪽이다'; shake(); } nx(); };
      nx(); tick();
    });
  },
};

/* ───────── 관계 · 가방 · 메뉴 ───────── */
function panel(title, html) {
  sheet.innerHTML = `<div class="pn"><div class="pn-h"><b>${esc(title)}</b><button data-x="close">닫기</button></div><div class="pn-b">${html}</div></div>`;
  sheet.className = 'on pnl';
  const prev = sheet.onclick;
  sheet.onclick = e => { const b = e.target.closest('[data-x]'); if (!b) return; if (b.dataset.x === 'close') { sheet.className = sheet._wasAsk ? 'on' : ''; sheet.innerHTML = sheet._ask || ''; sheet.onclick = sheet._askClick || null; }
    if (b.dataset.x === 'new') { if (confirm('처음부터 다시 할까요? (엔딩 도감은 남아요)')) { G = fresh(); runTok++; sheet.className = ''; start(true); } }
    if (b.dataset.x === 'title') { runTok++; sheet.className = ''; title(); } };
  return prev;
}
function remember() { sheet._wasAsk = sheet.className === 'on'; sheet._ask = sheet._wasAsk ? sheet.innerHTML : ''; sheet._askClick = sheet._wasAsk ? sheet.onclick : null; }
$('#bRel').onclick = () => { remember(); panel('일곱 개의 죄', SIN_ORDER.map(k => { const c = CAST[k], m = G.met[k];
  return `<div class="rel${m ? '' : ' unk'}" style="--c:${c.col}">${portrait(k, true)}<div><b>${m ? k : '???'} <small>${c.sin}</small></b><p>${m ? c.job : '아직 만나지 않았다'}</p>${m ? `<i class="rb"><i style="width:${G.rel[k]}%"></i></i><em>${relWord(G.rel[k])}</em>` : ''}</div></div>`; }).join('')); };
const relWord = v => v >= 60 ? '벗어날 수 없다' : v >= 40 ? '깊이 얽혔다' : v >= 20 ? '신경 쓰인다' : v > 0 ? '스쳐 지나감' : '무관심';
$('#skipb').onclick = () => setSkip(!skipOn);
$('#bBag').onclick = () => { remember(); panel('가방', `<p class="bag-m">${won(G.money)}</p>${G.items.length ? G.items.map(i => `<div class="it"><b>${esc(i)}</b><small>${esc((window.ASH_ITEMS || {})[i] || '')}</small></div>`).join('') : '<p class="emp">비어 있다</p>'}`); };
$('#bMenu').onclick = () => { remember(); const E = store.get(ENDS, {}); panel('메뉴', `<div class="menu"><button data-x="title">타이틀로</button><button data-x="new">처음부터</button></div><h4>엔딩 도감 ${Object.keys(E).length} / ${ENDINGS.length}</h4>${endList(E)}<h4>지난 대화</h4><div class="lg">${G.log.slice(-30).map(l => `<p class="${l[0]}">${l[1] ? `<b>${esc(l[1])}</b> ` : ''}${esc(l[2])}</p>`).join('')}</div>`); };

/* ───────── 엔딩 ───────── */
const ENDINGS = window.ASH_ENDINGS || [];
const endList = E => `<div class="ends">${ENDINGS.map(e => `<div class="en${E[e.k] ? ' got' : ''}" style="--c:${e.col}"><b>${E[e.k] ? esc(e.t) : '???'}</b><small>${E[e.k] ? esc(e.sin) : esc(e.hint)}</small></div>`).join('')}</div>`;
async function ending(k) { setSkip(false);
  runTok++;
  const e = ENDINGS.find(x => x.k === k) || ENDINGS[0];
  const E = store.get(ENDS, {}); const first = !E[k]; E[k] = 1; store.set(ENDS, E);
  store.set(SAVE, null);
  box.className = ''; stageEl.innerHTML = ''; sheet.className = '';
  const n = el('div', 'endcard', `<small>ENDING ${ENDINGS.indexOf(e) + 1} · ${esc(e.sin)}</small><h2 style="color:${e.col}">${esc(e.t)}</h2><p>${esc(e.body).replace(/ ; /g, '<br>')}</p>
    <div class="es"><span>${G.day}일째</span><span>인간성 ${Math.round(G.hum)}</span><span>${won(G.money)}</span></div>${first ? '<em>새 엔딩을 찾았다</em>' : ''}
    <h4>엔딩 도감 ${Object.keys(E).length} / ${ENDINGS.length}</h4>${endList(E)}<div class="ebtn"><button data-x="again">처음부터 다시</button><button data-x="title">타이틀</button></div>`);
  root.appendChild(n);
  n.onclick = ev => { const b = ev.target.closest('[data-x]'); if (!b) return; n.remove(); if (b.dataset.x === 'again') { G = fresh(); start(true); } else title(); };
}

/* ───────── 저장 · 타이틀 ───────── */
function save() { if (G.side) return; store.set(SAVE, { ...G, log: G.log.slice(-40) }); }
function title() { asking = pend = null; setSkip(false);
  runTok++; box.className = ''; stageEl.innerHTML = ''; sheet.className = ''; setBg('ash');
  const sv = store.get(SAVE, null), E = store.get(ENDS, {});
  const t = el('div', 'title', `<small>미완의 도시에서 쓰는 이야기</small><h1>잿빛도시</h1><p>바이러스가 지나간 지 3년.<br>살아남은 열 명 중 한 명이 된 정윤호는, 서울로 간다.</p>
    <div class="tb">${sv && sv.scene ? `<button data-x="cont">이어하기 · ${sv.day}일째</button>` : ''}<button data-x="new">처음부터</button></div>
    <div class="tw"><b>이 이야기에는</b> 폭력, 감염과 죽음, 강압적인 관계가 나옵니다. 성적인 장면은 직접 그리지 않고 넘어갑니다.</div>
    ${sideList(E)}<h4>엔딩 도감 ${Object.keys(E).length} / ${ENDINGS.length}</h4>${endList(E)}`);
  root.appendChild(t);
  t.onclick = e => { const b = e.target.closest('[data-x]'); if (!b) return; t.remove();
    if (b.dataset.x === 'side') return sideStart(b.dataset.k);
    if (b.dataset.x === 'cont') { G = { ...fresh(), ...sv }; hud(); if (G.pos > 0 && G.scene !== 'map') play(G.scene, 0); else openMap(); }
    else { G = fresh(); start(true); } };
}
function start() { hud(); play('p1'); }

/* ───────── 외전: 루트 엔딩을 본 캐릭터와 둘만의 이야기 ───────── */
const SIDES = window.ASH_SIDES || [];
const sideList = E => { const on = SIDES.filter(x => E[x.need]); return SIDES.length ? `<h4>외전 ${on.length} / ${SIDES.length}</h4><div class="sides">${SIDES.map(x => E[x.need] ? `<button data-x="side" data-k="${x.k}" style="--c:${x.col}"><b>${esc(x.who)}</b><small>${esc(x.t)}</small></button>` : `<button disabled><b>???</b><small>${esc(x.who)} 루트 엔딩 후 열림</small></button>`).join('')}</div>` : ''; };
function sideStart(k) {
  const x = SIDES.find(s => s.k === k); if (!x) return title();
  G = fresh(); G.side = k; G.day = 200; G.money = 50000; G.hp = 100; G.hum = 80;
  G.met[x.who] = 1; G.rel[x.who] = 80; hud(); play('side_' + k);
}
async function sideEnd(k) { setSkip(false);
  runTok++;
  const x = SIDES.find(s => s.k === k) || SIDES[0];
  const W = store.get('ash.sides.v1', {}); W[k] = 1; store.set('ash.sides.v1', W);
  box.className = ''; stageEl.innerHTML = ''; sheet.className = '';
  const n = el('div', 'endcard', `<small>외전 · ${esc(x.who)}</small><h2 style="color:${x.col}">${esc(x.t)}</h2><p>${esc(x.end).replace(/ ; /g, '<br>')}</p><div class="ebtn"><button data-x="title">타이틀</button></div>`);
  root.appendChild(n);
  n.onclick = ev => { if (!ev.target.closest('[data-x]')) return; n.remove(); G = fresh(); const sv = store.get(SAVE, null); if (sv) G = { ...G, ...sv }; title(); };
}

// 이야기 사건이 끝나면 시간이 흐른다 (지도에서 고른 경우)
openMap = (function (orig) { return function () { if (advanceAfter) { advanceAfter = false; advance(); } return orig(); }; })(openMap);

window.__ash = { sideStart, get G() { return G; }, set G(v) { G = v; }, play, openMap, apply, test, GAMES };
hud(); title();
})();
