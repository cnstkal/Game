/* 분기형 폰 스토리 엔진 — window.STORY, window.ENDINGS, window.GAME 을 읽는다 */
(() => {
'use strict';
const G = window.GAME, KEY = 'vn.' + G.id;
const $ = (s, r = document) => r.querySelector(s);
const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h != null) n.innerHTML = h; return n; };
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const wait = ms => new Promise(r => setTimeout(r, SKIP.on || window.__vn && window.__vn.S.fast ? Math.min(ms, 15) : ms));
const ls = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(KEY + k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch {} } };

/* ── 아이콘 (벡터) ── */
const P = {
  back: '<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  talk: '<path d="M12 4C7 4 3 7.1 3 11c0 2.4 1.5 4.5 3.9 5.8L6 20l3.9-2.3c.7.1 1.4.2 2.1.2 5 0 9-3.1 9-7s-4-7-9-7z" fill="currentColor"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0112 7.5 4.3 4.3 0 0119.5 10c0 5.4-7.5 10-7.5 10z" fill="currentColor"/>',
  play: '<path d="M8 5v14l11-7z" fill="currentColor"/>',
  news: '<rect x="4" y="4" width="16" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 9h8M8 13h8M8 17h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  photo: '<rect x="3" y="5" width="18" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="10" r="1.8" fill="currentColor"/><path d="M4 17l5-5 4 4 3-3 4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  memo: '<path d="M6 3h9l4 4v14H6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 11h7M9 15h7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" fill="currentColor"/>',
  home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" fill="currentColor"/>',
  auto: '<path d="M6 5l7 7-7 7M13 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  list: '<path d="M8 7h12M8 12h12M8 17h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="4.5" cy="7" r="1.3" fill="currentColor"/><circle cx="4.5" cy="12" r="1.3" fill="currentColor"/><circle cx="4.5" cy="17" r="1.3" fill="currentColor"/>',
  phone: '<path d="M6.6 3.5h3l1.5 4.3-2 1.6a12 12 0 006 6l1.6-2 4.3 1.5v3a2 2 0 01-2.2 2A17 17 0 014.6 5.7a2 2 0 012-2.2z" fill="currentColor"/>',
  end: '<path d="M5 4h14v16l-7-4-7 4z" fill="currentColor"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5L21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  send: '<path d="M4 12l16-7-6 15-2.5-6z" fill="currentColor"/>',
  plus: '<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  bell: '<path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15zM10 20.5h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>',
  flame: '<path d="M12 21c-4 0-7-2.8-7-6.6 0-3.2 2.2-5 3.6-7 .4 1.8 1.3 2.8 2.4 3.3C11 7 12.7 4.6 15 3c-.3 3 1.2 4.8 2.6 6.6 1 1.3 1.4 2.8 1.4 4.4C19 18.2 16 21 12 21z" fill="currentColor"/>',
  pen: '<path d="M4 20l1-5L16 4l4 4L9 19z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M6 11a6 6 0 0012 0M12 17v4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  gear: '<circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
};
const ico = (k, s = 22) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${P[k] || P.list}</svg>`;

/* ── 배경 색 / 소품 그림 ── */
const BG = Object.assign({
  room: ['#d9d2c6', '#8c8173'], cafe: ['#efdcc4', '#a77a55'], alley: ['#1c2433', '#3d5066'], class: ['#e9edd8', '#9fb08a'],
  studio: ['#262a33', '#5f6a7d'], school: ['#f6e6ef', '#c6a1b8'], bus: ['#d8e2c9', '#6f8a63'], hospital: ['#e6f1f4', '#9cc1cc'],
  stage: ['#160c2e', '#8a3fd6'], backstage: ['#2a2530', '#6a5a70'], street: ['#f6c58f', '#b56a4a'], night: ['#1c2340', '#3c3566'],
  pub: ['#3b1f1a', '#d08a3a'], motel: ['#5a2f45', '#d0706a'], cold: ['#dfe9f2', '#8aa3bb'], office: ['#e8eaee', '#9aa3b0'],
  desk: ['#2b2d3a', '#6a6fa0'], kitchen: ['#f2e6d6', '#c49a6c'], station: ['#d9dde6', '#7c8699'], sea: ['#bfe0f2', '#3d86b8'],
}, G.bg || {});
const MOTIF = {
  ring: '<circle cx="180" cy="78" r="30" fill="none" stroke="#f4f4f4" stroke-width="10"/><circle cx="180" cy="78" r="30" fill="none" stroke="#b9b9c4" stroke-width="3"/>',
  note: '<rect x="128" y="30" width="104" height="96" rx="6" fill="#f3ead6"/><path d="M140 52h80M140 66h80M140 80h70M140 94h76" stroke="#b9a98a" stroke-width="3"/><path d="M128 36v84" stroke="#555" stroke-width="5" stroke-dasharray="4 6"/>',
  uniform: '<path d="M150 40h60l16 90h-92z" fill="#2f3550"/><path d="M180 40l-12 30 12 50 12-50z" fill="#c33"/>',
  cast: '<rect x="150" y="30" width="60" height="100" rx="20" fill="#f4f4f4"/><path d="M175 70l5-10 5 10 10 1-8 6 3 10-10-6-10 6 3-10-8-6z" fill="#f0b400"/>',
  sign: '<rect x="120" y="36" width="120" height="84" rx="4" fill="#fff"/><path d="M140 86c14-30 26 10 40-16s24 14 40-8" fill="none" stroke="#222" stroke-width="3"/>',
  tv: '<rect x="120" y="40" width="120" height="74" rx="6" fill="#111"/><rect x="126" y="46" width="108" height="62" fill="#2a2f3a"/><path d="M165 130h30" stroke="#111" stroke-width="6"/>',
  studio: '<rect x="110" y="34" width="140" height="80" rx="6" fill="#7aa6c9" opacity=".5"/><circle cx="180" cy="74" r="16" fill="#222"/><path d="M180 90v20" stroke="#222" stroke-width="4"/>',
  tablet: '<rect x="118" y="32" width="124" height="90" rx="8" fill="#222"/><rect x="126" y="40" width="108" height="74" rx="3" fill="#eef"/><path d="M140 96c20-30 40 0 60-24" stroke="#333" stroke-width="3" fill="none"/><path d="M236 118l18-40" stroke="#ddd" stroke-width="5"/>',
  beer: '<rect x="150" y="44" width="48" height="74" rx="6" fill="#f2b632"/><rect x="150" y="34" width="48" height="16" rx="6" fill="#fff"/><path d="M198 60h12a10 10 0 010 30h-12" fill="none" stroke="#f2b632" stroke-width="6"/>',
  shrimp: '<path d="M140 90c10-40 70-50 80-10-10 20-40 26-60 16" fill="#3a2a25"/><circle cx="208" cy="76" r="3" fill="#fff"/>',
  wrist: '<rect x="146" y="50" width="68" height="50" rx="14" fill="#3b3f4a"/><path d="M146 66h68M146 84h68" stroke="#5d6270" stroke-width="3"/>',
  door: '<rect x="146" y="26" width="68" height="110" rx="3" fill="#7a6a58"/><circle cx="202" cy="84" r="4" fill="#e6d3a3"/><path d="M110 136h140" stroke="#cfe0ef" stroke-width="6"/>',
  bar: '<rect x="120" y="40" width="20" height="80" fill="#7a5"/><rect x="150" y="60" width="20" height="60" fill="#9c6"/><rect x="180" y="30" width="20" height="90" fill="#cd6"/><rect x="210" y="50" width="20" height="70" fill="#9c6"/>',
  train: '<rect x="110" y="50" width="140" height="56" rx="18" fill="#3d86b8"/><rect x="124" y="60" width="30" height="20" rx="3" fill="#dff"/><rect x="164" y="60" width="30" height="20" rx="3" fill="#dff"/><rect x="204" y="60" width="30" height="20" rx="3" fill="#dff"/>',
  cake: '<rect x="140" y="70" width="80" height="50" rx="6" fill="#f6d6c0"/><rect x="140" y="62" width="80" height="14" rx="6" fill="#fff"/><rect x="178" y="40" width="4" height="22" fill="#e88"/>',
};
const art = (bg, m) => { const b = BG[bg] || BG.room; return `<div class="art" style="--a:${b[0]};--b:${b[1]}">${m && MOTIF[m] ? `<svg viewBox="0 0 360 150" preserveAspectRatio="xMidYMid meet">${MOTIF[m]}</svg>` : ''}</div>`; };
const COLORS = Object.assign({ '윤호': '#4a7bd6' }, G.colors || {});
const colorOf = w => { if (COLORS[w]) return COLORS[w]; let h = 0; for (const c of String(w)) h = (h * 31 + c.charCodeAt(0)) % 360; return `hsl(${h} 42% 46%)`; };
const ini = w => { const s = String(w).replace(/[^가-힣A-Za-z0-9]/g, ''); return /[가-힣]/.test(s) ? s.slice(-2) : s.slice(0, 2).toUpperCase(); };

/* ── 대본 해석 ── */
function parseLine(L) {
  let m;
  if ((m = L.match(/^== *(\S+) *\| *(.+?) *\| *(.+)$/))) return { t: 'chapter', id: m[1], title: m[2], sub: m[3] };
  if ((m = L.match(/^: *(\S+)$/))) return { t: 'label', name: m[1] };
  if (L.startsWith('# ')) { const [place, date] = L.slice(2).split('|').map(s => s.trim()); return { t: 'scene', place, date }; }
  if (L === '---') return { t: 'gap' };
  if (L === '@rain') return { t: 'rain', on: true };
  if (L === '@dry') return { t: 'rain', on: false };
  if ((m = L.match(/^@bg +(\S+)/))) return { t: 'bg', bg: m[1] };
  if ((m = L.match(/^@go +(\S+)/))) return { t: 'go', to: m[1] };
  if ((m = L.match(/^@set +(\w+)=(-?\d+)/))) return { t: 'set', k: m[1], v: +m[2] };
  if ((m = L.match(/^@if +(.+?) *-> *(\S+)$/))) return { t: 'if', cond: m[1], to: m[2] };
  if ((m = L.match(/^\[엔딩\] *(\w+) *\| *(.+?) *\| *(.+)$/))) return { t: 'ending', id: m[1], title: m[2], line: m[3] };
  if ((m = L.match(/^\[(톡|DM) +(.+?)\] *(.+?): *(.*)$/))) return { t: 'msg', app: m[1], room: m[2], who: m[3] === '나' ? '윤호' : m[3], text: m[4] };
  if ((m = L.match(/^\[알림\] *(.+?) *\| *(.+)$/))) return { t: 'noti', app: m[1], text: m[2] };
  if ((m = L.match(/^\[(뉴스|영상|웹툰|메모|댓글)\] *(.+?) *\| *(.+)$/))) return { t: 'card', kind: m[1], title: m[2], body: m[3] };
  if ((m = L.match(/^\[사진\] *(\w+) *\| *(.+)$/))) return { t: 'photo', m: m[1], cap: m[2] };
  if ((m = L.match(/^\[전화\] *(.+)$/))) return { t: 'call', who: m[1] };
  if (L === '[끊기]') return { t: 'hang' };
  if (L.startsWith('~ ')) return { t: 'think', text: L.slice(2) };
  if ((m = L.match(/^([^\s:\[~][^:]{0,8}): (.+)$/))) return { t: 'say', who: m[1], text: m[2] };
  return { t: 'narr', text: L };
}
function parseEffects(s) {
  const fx = [];
  (s || '').split(/\s+/).filter(Boolean).forEach(x => { const m = x.match(/^(\w+)([+-]|=)(-?\d+)$/); if (m) fx.push({ k: m[1], op: m[2], v: +m[3] }); });
  return fx;
}
function parse(src) {
  const lines = src.split('\n').map(s => s.trim()).filter(s => s && !s.startsWith('//'));
  const out = [], labels = {}, chapters = [];
  for (let k = 0; k < lines.length; k++) {
    const L = lines[k];
    if (L.startsWith('? ')) {
      const opts = [];
      while (lines[k + 1] && lines[k + 1].startsWith('* ')) {
        k++;
        let s = lines[k].slice(2), to = null, fx = [], react = [];
        let m = s.match(/ *-> *(\S+)$/); if (m) { to = m[1]; s = s.slice(0, m.index); }
        const r = s.indexOf(' > '); if (r >= 0) { react = s.slice(r + 3).split(' / ').map(x => parseLine(x.trim())); s = s.slice(0, r); }
        m = s.match(/ *\{(.+?)\}/); if (m) { fx = parseEffects(m[1]); s = s.replace(m[0], ''); }
        opts.push({ label: s.trim(), to, fx, react });
      }
      out.push({ t: 'choice', q: L.slice(2), opts });
      continue;
    }
    const x = parseLine(L);
    if (x.t === 'label') { labels[x.name] = out.length; continue; }
    if (x.t === 'chapter') chapters.push({ ...x, at: out.length });
    out.push(x);
  }
  return { steps: out, labels, chapters };
}
const DATA = parse(window.STORY);
for (const id in window.ENDINGS) window.ENDINGS[id].steps = parse(window.ENDINGS[id].lines).steps;

// 본 내용인지 가리는 이름표
const tag = (L, p) => L.forEach((x, i) => { x.key = p + i; (x.opts || []).forEach((o, j) => tag(o.react, p + i + '.' + j + '.')); });
tag(DATA.steps, 's'); for (const id in window.ENDINGS) tag(window.ENDINGS[id].steps, 'e' + id + '.');

/* ── 상태 ── */
const S = { i: 0, flags: {}, date: null, bg: 'room', place: '', chats: {}, photos: [], seen: [], auto: false, busy: false, run: 0, chapter: null };
const blank = () => ({ i: 0, flags: {}, date: null, bg: 'room', place: '', chats: {}, photos: [], seen: [], chapter: null });
function save() { ls.set('.save', { i: S.i, flags: S.flags, date: S.date, bg: S.bg, place: S.place, chats: S.chats, photos: S.photos, seen: S.seen, chapter: S.chapter }); }
function evalCond(c) {
  return c.split('&').every(part => {
    const m = part.trim().match(/^(!?)(\w+)\s*(>=|<=|==|>|<)?\s*(-?\d+)?$/); if (!m) return false;
    const v = S.flags[m[2]] || 0;
    if (!m[3]) return m[1] ? !v : !!v;
    const n = +m[4];
    return { '>=': v >= n, '<=': v <= n, '==': v === n, '>': v > n, '<': v < n }[m[3]];
  });
}
const applyFx = fx => fx.forEach(f => { const c = S.flags[f.k] || 0; S.flags[f.k] = f.op === '=' ? f.v : f.op === '+' ? c + f.v : c - f.v; });

/* ── 화면 ── */
const screen = $('#screen'), view = $('#view');
function setClock(d) {
  const t = $('#sbTime'); if (!t) return;
  if (!d) { t.textContent = '9:41'; return; }
  const h = d.h ?? 21, m = d.m ?? 0; t.textContent = `${h}:${String(m).padStart(2, '0')}`;
}
function pdate(s) {
  if (!s) return null; const m = s.match(/(\d{4})\.(\d{1,2})(?:\.(\d{1,2}))?/); if (!m) return { label: s };
  return { y: +m[1], mo: +m[2], day: m[3] ? +m[3] : null, label: m[3] ? `${m[1]}년 ${+m[2]}월 ${+m[3]}일` : `${m[1]}년 ${+m[2]}월` };
}
function swap(n, how = 'fade') {
  [...view.children].forEach(o => { if (o.classList.contains('out')) return; o.classList.add('out'); setTimeout(() => o.remove(), 420); });
  n.classList.add('scr', 'in-' + how); view.appendChild(n);
  screen.dataset.sb = n.dataset.sb || 'dark';
  return n;
}
let rainOn = false;
function setRain(on) { rainOn = on; $('#rain').classList.toggle('on', on); }

/* 장면 노트 */
function noteScreen() {
  const n = el('div', 'note'); n.dataset.sb = 'note';
  n.innerHTML = `<div class="nh">${art(S.bg)}<div class="nh-t"><b>${esc(S.place || G.title)}</b><small>${esc(S.date ? S.date.label : '')}</small></div></div><div class="feed"></div><div class="tap">탭해서 계속</div>`;
  return n;
}
function feed() {
  let n = view.lastElementChild;
  if (!n || !n.classList.contains('note') || n.classList.contains('out')) n = swap(noteScreen());
  return $('.feed', n);
}
function push(node) { const f = feed(); f.appendChild(node); const sc = f.parentElement; requestAnimationFrame(() => sc.scrollTo({ top: sc.scrollHeight, behavior: 'smooth' })); return node; }

/* 채팅 화면 */
function chatScreen(app, room) {
  const n = el('div', 'chat chat-' + (app === 'DM' ? 'dm' : 'kk'));
  n.dataset.room = app + '|' + room;
  const dm = app === 'DM';
  n.innerHTML = `<header class="ch"><span>${ico('back', 20)}</span><b>${esc(dm ? (G.dmName ? G.dmName + ' · ' : '') + room : room)}</b><span>${ico(dm ? 'flame' : 'list', 20)}</span></header><div class="cb"><div class="day">${esc(S.date ? S.date.label : '')}</div><div class="bubbles"></div></div><div class="ib"><span>${ico('plus', 18)}</span><div class="ib-in"></div><span class="ib-s">${ico('send', 15)}</span></div>`;
  const list = $('.bubbles', n);
  (S.chats[app + '|' + room] || []).slice(-10).forEach(m => addBubble(list, m.who, m.text, true));
  return n;
}
function addBubble(list, who, text, old) {
  const me = who === '윤호', pv = list.lastElementChild;
  const b = el('div', 'bb' + (me ? ' me' : '') + (old ? ' old' : ''));
  b.dataset.who = who;
  if (pv && pv.dataset && pv.dataset.who === who) b.classList.add('cont');
  b.innerHTML = `${me ? '' : `<span class="av" style="--c:${colorOf(who)}">${esc(ini(who))}</span>`}<div class="bw">${me ? '' : `<span class="bn">${esc(who)}</span>`}<div class="bt">${esc(text)}</div></div>`;
  list.appendChild(b);
  return b;
}

/* 카드 (기사·영상·웹툰·메모·댓글) */
function cardNode(x) {
  const k = x.kind, n = el('div', 'card card-' + { 뉴스: 'news', 영상: 'video', 웹툰: 'toon', 메모: 'memo', 댓글: 'cmt' }[k]);
  if (k === '뉴스') n.innerHTML = `<small>${ico('news', 13)} 뉴스</small><b>${esc(x.title)}</b><p>${esc(x.body)}</p>`;
  else if (k === '영상') n.innerHTML = `<div class="vthumb" style="--h:${[...x.title].reduce((a, c) => a + c.charCodeAt(0), 0) % 360}">${ico('play', 30)}</div><b>${esc(x.title)}</b><small>${esc(x.body)}</small>`;
  else if (k === '웹툰') n.innerHTML = `<div class="tt"><span class="tlogo">${esc(G.toonApp || '웹툰')}</span><small>${ico('star', 12)} 9.9</small></div><b>${esc(x.title)}</b><p>${esc(x.body)}</p>`;
  else if (k === '메모') n.innerHTML = `<small>${ico('memo', 13)} 메모</small><b>${esc(x.title)}</b>${x.body.split(' ; ').map(l => `<p>${esc(l)}</p>`).join('')}`;
  else n.innerHTML = `<small>베스트 댓글</small>${x.body.split(' ; ').map(l => { const [a, t] = l.split('::'); return `<p><b>${esc(t ? a : x.title)}</b> ${esc(t || a)}</p>`; }).join('')}`;
  return n;
}

/* 알림 배너 */
function banner(app, text) { if (SKIP.on) return;
  const n = el('div', 'banner', `<span class="bi">${ico(app === '전화' ? 'phone' : app === '메시지' ? 'talk' : 'bell', 16)}</span><span><b>${esc(app)}</b><small>${esc(text)}</small></span>`);
  screen.appendChild(n); requestAnimationFrame(() => n.classList.add('show'));
  setTimeout(() => { n.classList.remove('show'); setTimeout(() => n.remove(), 400); }, 2600);
}

/* 통화 화면 */
function callScreen(who) {
  const n = el('div', 'call');
  n.dataset.sb = 'light';
  n.innerHTML = `<div class="cl-top"><span class="av big" style="--c:${colorOf(who)}">${esc(ini(who))}</span><b>${esc(who)}</b><small>통화 중</small></div><div class="cl-lines"></div><div class="cl-btns"><span></span><span class="hang">${ico('phone', 26)}</span><span></span></div>`;
  return n;
}

/* 탭 대기 */
let tapRes = null, autoTimer = null;
function waitTap(len = 30) {
  if (SKIP.on) return wait(12);
  return new Promise(r => {
    tapRes = r;
    if (S.auto) { clearTimeout(autoTimer); const fire = () => { if (tapRes !== r) return; if (S.mode !== 'play') { autoTimer = setTimeout(fire, 800); return; } tapRes = null; r(); }; autoTimer = setTimeout(fire, 900 + len * 38); }
  });
}
screen.addEventListener('click', e => {
  if (S.mode !== 'play') return;
  if (e.target.closest('.sheet,.ctl,.banner')) return;
  if (tapRes) { const r = tapRes; tapRes = null; clearTimeout(autoTimer); r(); }
});

/* 스킵: 안 본 내용과 엔딩이 갈리는 선택지에서 멈춘다 (../skip.js) */
SKIP.open(G.id);
let asking = null, scanned = false;
function setSkip(v) { SKIP.on = v; if (v) SKIP.begin(); $('#ctl [data-c=skip]').classList.toggle('on', v); if (!v) return; if (tapRes) { const r = tapRes; tapRes = null; clearTimeout(autoTimer); r(); } if (asking) { const i = skipAsk(asking); if (i >= 0) $(`.opt[data-i="${i}"]`, screen)?.click(); } }
const vnKey = x => 'c' + DATA.steps.indexOf(x);
function skipAsk(x) {
  if (!scanned) { scanned = true; const at = { '@start': 0, ...DATA.labels }; SKIP.scan(G.id, Object.keys(at), k => DATA.steps.slice(at[k]).map(x => x.t === 'choice' ? { ask: x, opts: x.opts.map(o => ({ to: o.to || '.', fx: o.fx.map(f => f.k).join(' ') })) } : x.t === 'ending' ? { end: x.id } : x.t === 'go' ? { to: x.to } : x.t === 'if' ? { to: x.to, c: x.cond } : null).filter(Boolean)); }
  const i = SKIP.stop(x) ? -1 : SKIP.pick(vnKey(x), x.opts.map(() => true)); if (i < 0) setSkip(false); return i;
}

/* 선택지 */
function choose(x) {
  if (SKIP.on) { const i = skipAsk(x); if (i >= 0) return Promise.resolve(x.opts[i]); }
  return new Promise(res => { asking = x;
    const sh = el('div', 'sheet');
    sh.innerHTML = `<div class="sq">${esc(x.q)}</div>${x.opts.map((o, i) => `<button class="opt" data-i="${i}">${esc(o.label)}</button>`).join('')}`;
    screen.appendChild(sh); requestAnimationFrame(() => sh.classList.add('show'));
    sh.addEventListener('click', e => {
      const b = e.target.closest('.opt'); if (!b) return;
      sh.classList.remove('show'); setTimeout(() => sh.remove(), 300);
      asking = null; SKIP.note(vnKey(x), +b.dataset.i); res(x.opts[+b.dataset.i]);
    });
  });
}

/* ── 실행 ── */
async function show(x, run) {
  while (S.mode !== 'play' && run === S.run) await wait(150);
  if (run !== S.run) return;
  if (!['scene', 'bg', 'set', 'rain', 'hang'].includes(x.t)) { if (SKIP.on && !SKIP.saw(x.key)) setSkip(false); SKIP.mark(x.key); }
  if (x.t === 'scene') {
    S.place = x.place; S.date = pdate(x.date) || S.date; setClock(S.date);
    swap(noteScreen()); S.seen.push({ place: S.place, date: S.date ? S.date.label : '', bg: S.bg }); save();
    await wait(250); return;
  }
  if (x.t === 'bg') { S.bg = x.bg; return; }
  if (x.t === 'set') { S.flags[x.k] = x.v; return; }
  if (x.t === 'rain') { setRain(x.on); return; }
  if (x.t === 'chapter') { S.chapter = x.id; await chapterCard(x); return; }
  if (x.t === 'gap') { push(el('div', 'gap', '<i></i><i></i><i></i>')); await waitTap(); return; }
  if (x.t === 'narr') { push(el('p', 'ln narr', esc(x.text))); await waitTap(x.text.length); return; }
  if (x.t === 'think') { push(el('p', 'ln think', esc(x.text))); await waitTap(x.text.length); return; }
  if (x.t === 'say') {
    const cur = view.lastElementChild;
    if (cur && cur.classList.contains('call') && !cur.classList.contains('out')) {
      const l = el('p', 'cl-l' + (x.who === '윤호' ? ' me' : ''), `<b>${esc(x.who)}</b>${esc(x.text)}`); $('.cl-lines', cur).appendChild(l);
      await waitTap(x.text.length); return;
    }
    const me = x.who === '윤호';
    push(el('div', 'ln say' + (me ? ' me' : ''), `<span class="who" style="--c:${colorOf(x.who)}">${esc(x.who)}</span><span class="q">${esc(x.text)}</span>`));
    await waitTap(x.text.length); return;
  }
  if (x.t === 'msg') {
    const key = x.app + '|' + x.room;
    let cur = view.lastElementChild;
    if (!cur || cur.dataset.room !== key || cur.classList.contains('out')) { cur = swap(chatScreen(x.app, x.room)); await wait(300); }
    if (x.who !== '윤호' && !S.fast) { const d = addBubble($('.bubbles', cur), x.who, '', false); d.classList.add('typing'); $('.bt', d).innerHTML = '<i></i><i></i><i></i>'; $('.cb', cur).scrollTop = 1e6; await wait(550); d.remove(); }
    addBubble($('.bubbles', cur), x.who, x.text); $('.cb', cur).scrollTop = 1e6;
    (S.chats[key] = S.chats[key] || []).push({ who: x.who, text: x.text, d: S.date ? S.date.label : '' });
    await waitTap(x.text.length); return;
  }
  if (x.t === 'noti') { banner(x.app, x.text); await wait(500); await waitTap(x.text.length); return; }
  if (x.t === 'card') { push(cardNode(x)); await waitTap(x.body.length); return; }
  if (x.t === 'photo') {
    S.photos.push({ m: x.m, cap: x.cap, bg: S.bg, d: S.date ? S.date.label : '' });
    push(el('figure', 'pic', `${art(S.bg, x.m)}<figcaption>${ico('photo', 13)} ${esc(x.cap)}</figcaption>`)); await waitTap(x.cap.length); return;
  }
  if (x.t === 'call') { swap(callScreen(x.who)); banner('전화', x.who); await waitTap(); return; }
  if (x.t === 'hang') { const c = view.lastElementChild; if (c && c.classList.contains('call')) { $('small', c).textContent = '통화 종료'; await wait(500); } swap(noteScreen()); return; }
}
async function chapterCard(x) {
  const n = el('div', 'chap'); n.dataset.sb = 'light';
  n.innerHTML = `<small>CHAPTER ${esc(x.id)}</small><h2>${esc(x.title)}</h2><p>${esc(x.sub)}</p>`;
  swap(n); save();
  const r = ls.get('.reached', {}); r[x.id] = 1; ls.set('.reached', r);
  const fl = ls.get('.chflags', {}), c = DATA.chapters.find(c => c.id === x.id); if (c) { fl[c.at] = { ...S.flags }; ls.set('.chflags', fl); }
  await wait(S.fast ? 100 : 1400); await waitTap();
}
async function play(run) {
  const st = DATA.steps;
  while (run === S.run && S.i < st.length) {
    const x = st[S.i];
    if (x.t === 'go') { S.i = DATA.labels[x.to]; continue; }
    if (x.t === 'if') { S.i = evalCond(x.cond) ? DATA.labels[x.to] : S.i + 1; continue; }
    if (x.t === 'set') { S.flags[x.k] = x.v; S.i++; continue; }
    if (x.t === 'ending') { await ending(x, run); return; }
    if (x.t === 'choice') {
      const o = await choose(x); if (run !== S.run) return;
      applyFx(o.fx); save();
      for (const r of o.react) { await show(r, run); if (run !== S.run) return; }
      if (o.react.length === 0 && !o.to) { const me = el('div', 'ln say me picked', `<span class="who" style="--c:${COLORS['윤호']}">선택</span><span class="q">${esc(o.label)}</span>`); push(me); await wait(350); }
      S.i = o.to ? DATA.labels[o.to] : S.i + 1; continue;
    }
    await show(x, run); if (run !== S.run) return;
    S.i++;
  }
}
async function ending(x, run) {
  const E = window.ENDINGS[x.id] || { steps: [] };
  S.date = S.date;
  for (const s of E.steps) { await show(s, run); if (run !== S.run) return; }
  setSkip(false); const got = ls.get('.endings', {}); got[x.id] = { title: x.title, line: x.line, at: Date.now() }; ls.set('.endings', got);
  ls.set('.save', null);
  const n = el('div', 'endc'); n.dataset.sb = 'light';
  const total = Object.keys(window.ENDINGS).length, have = Object.keys(got).length;
  n.innerHTML = `<small>ENDING ${esc(x.id)} · ${esc(E.grade || '')}</small><h2>${esc(x.title)}</h2><p>${esc(x.line)}</p><div class="endn">엔딩 ${have} / ${total}</div><div class="endb"><button class="pill" data-go="title">처음으로</button><button class="pill ghost" data-go="album">엔딩 앨범</button></div>`;
  swap(n); S.mode = 'end';
  n.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b) return; b.dataset.go === 'album' ? album() : title(); });
}

/* ── 타이틀 / 장 선택 / 엔딩 앨범 ── */
function start(fromSave, at) {
  asking = null; setSkip(false); S.run++; clearTimeout(autoTimer); tapRes = null; $('.sheet', screen)?.remove();
  Object.assign(S, fromSave ? (ls.get('.save', null) || blank()) : blank());
  if (at != null) { S.i = at; const fl = ls.get('.chflags', {}); S.flags = { ...(fl[at] || {}) }; }
  S.mode = 'play'; setRain(false); setClock(S.date);
  $('#ctl').hidden = false;
  const run = S.run;
  if (fromSave && S.i > 0) swap(noteScreen());
  play(run);
}
function title() {
  asking = null; setSkip(false); S.run++; S.mode = 'title'; tapRes = null; setRain(false); setClock(null); $('#ctl').hidden = true;
  const sv = ls.get('.save', null), got = ls.get('.endings', {});
  const n = el('div', 'title'); n.dataset.sb = 'light';
  n.innerHTML = `<div class="tt-bg">${art(G.titleBg || 'night', G.titleMotif)}</div><div class="tt-in"><small>${esc(G.owner)}</small><h1>${esc(G.title)}</h1><p>${esc(G.tagline)}</p>
    <div class="tt-btns">${sv && sv.i > 0 ? '<button class="pill" data-go="cont">이어하기</button>' : ''}<button class="pill${sv && sv.i > 0 ? ' ghost' : ''}" data-go="new">처음부터</button><button class="pill ghost" data-go="chap">장 선택</button><button class="pill ghost" data-go="album">엔딩 앨범 ${Object.keys(got).length}/${Object.keys(window.ENDINGS).length}</button><button class="pill ghost" data-go="phone">폰 둘러보기</button></div>
    <a class="hub" href="../">다른 게임</a></div>`;
  swap(n);
  n.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b) return; const g = b.dataset.go;
    if (g === 'cont') start(true); else if (g === 'new') start(false); else if (g === 'chap') chapters(); else if (g === 'album') album(); else phoneHome(); });
}
function chapters() {
  const reached = ls.get('.reached', {});
  const n = el('div', 'list');
  n.innerHTML = `<header class="lh"><span data-go="back">${ico('back', 20)}</span><b>장 선택</b><span></span></header><div class="lb">${DATA.chapters.map(c => {
    const ok = reached[c.id] || c.id === DATA.chapters[0].id;
    return `<button class="row${ok ? '' : ' lock'}" data-at="${ok ? c.at : ''}"><span class="rn">${esc(c.id)}</span><span class="rt"><b>${esc(c.title)}</b><small>${ok ? esc(c.sub) : '아직 열리지 않았어요'}</small></span></button>`; }).join('')}</div>`;
  swap(n);
  n.addEventListener('click', e => { if (e.target.closest('[data-go=back]')) return title(); const b = e.target.closest('.row'); if (!b || !b.dataset.at) return; start(false, +b.dataset.at); });
}
function album() {
  const got = ls.get('.endings', {});
  const n = el('div', 'list');
  n.innerHTML = `<header class="lh"><span data-go="back">${ico('back', 20)}</span><b>엔딩 앨범</b><span></span></header><div class="lb">${Object.entries(window.ENDINGS).map(([id, E]) => {
    const g = got[id];
    return `<div class="row${g ? '' : ' lock'}"><span class="rn e">${esc(id)}</span><span class="rt"><b>${g ? esc(E.title) : '???'}</b><small>${g ? esc(g.line) : esc(E.hint || '아직 보지 못한 결말')}</small></span><em>${esc(E.grade || '')}</em></div>`; }).join('')}</div>`;
  swap(n); S.mode = 'list';
  n.addEventListener('click', e => { if (e.target.closest('[data-go=back]')) title(); });
}

/* ── 폰 둘러보기 ── */
const backTo = { fn: null };
function phoneHome() {
  const wasPlay = S.mode === 'play';
  if (wasPlay) { backTo.fn = resumeStory; S.paused = true; } else if (!backTo.fn || S.mode === 'title') backTo.fn = title;
  S.mode = 'home';
  const apps = [{ id: '카카오톡', ic: 'talk', c: '#fae100', fg: '#3c1e1e' }, ...(G.apps || []), { id: '사진', ic: 'photo', c: '#fff', fg: '#f0a030' }, { id: '메모', ic: 'memo', c: '#ffe48a', fg: '#8a6a00' }, { id: '엔딩', ic: 'end', c: '#222', fg: '#ffd27a' }];
  const n = el('div', 'home'); n.dataset.sb = 'light';
  n.innerHTML = `<div class="hw">${art(G.wallpaper || 'night')}</div><div class="grid">${apps.map(a => `<button class="app" data-app="${esc(a.id)}"><span class="ai" style="background:${a.c};color:${a.fg || '#fff'}">${ico(a.ic, 30)}</span><small>${esc(a.id)}</small></button>`).join('')}</div>
    <button class="pill home-back">${wasPlay || backTo.fn === resumeStory ? '이야기로 돌아가기' : '타이틀로'}</button>`;
  swap(n);
  n.addEventListener('click', e => {
    if (e.target.closest('.home-back')) return backTo.fn();
    const b = e.target.closest('[data-app]'); if (!b) return; openApp(b.dataset.app);
  });
}
function resumeStory() {
  S.mode = 'play'; S.paused = false;
  swap(noteScreen());
}
function appScreen(name, inner, cls = '') {
  const n = el('div', 'xapp ' + cls);
  n.innerHTML = `<header class="lh"><span data-x="home">${ico('back', 20)}</span><b>${esc(name)}</b><span></span></header><div class="lb">${inner}</div>`;
  swap(n); S.mode = 'app';
  n.addEventListener('click', e => { if (e.target.closest('[data-x=home]')) phoneHome(); });
  return n;
}
function openApp(id) {
  const save0 = ls.get('.save', null) || {};
  const chats = S.mode && Object.keys(S.chats || {}).length ? S.chats : (save0.chats || {});
  if (id === '카카오톡') {
    const rooms = {};
    (G.defaultChats || []).forEach(r => { rooms[r.app + '|' + r.room] = r.list.map(([w, t]) => ({ who: w === '나' ? '윤호' : w, text: t })); });
    Object.entries(chats).forEach(([k, v]) => { rooms[k] = [...(rooms[k] || []), ...v]; });
    const keys = Object.keys(rooms);
    const n = appScreen('채팅', keys.length ? keys.map(k => { const [app, room] = k.split('|'), l = rooms[k][rooms[k].length - 1];
      return `<button class="row" data-k="${esc(k)}"><span class="av" style="--c:${colorOf(room)}">${esc(ini(room))}</span><span class="rt"><b>${esc(room)}${app === 'DM' ? ' <i class="tag">' + esc(G.dmName || 'DM') + '</i>' : ''}</b><small>${esc(l.text)}</small></span></button>`; }).join('') : '<p class="empty">아직 대화가 없어요</p>', 'kk');
    n.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; const [app, room] = b.dataset.k.split('|');
      const c = chatScreen(app, room); const list = $('.bubbles', c); list.innerHTML = ''; rooms[b.dataset.k].forEach(m => addBubble(list, m.who, m.text, true));
      $('.ib-in', c).textContent = '지난 대화예요'; swap(c); S.mode = 'app'; setTimeout(() => { $('.cb', c).scrollTop = 1e6; }, 30);
      $('.ch span', c).addEventListener('click', () => openApp('카카오톡')); });
    return;
  }
  if (id === '사진') {
    const ph = [...(G.defaultPhotos || []), ...((S.photos && S.photos.length ? S.photos : save0.photos) || [])];
    const n = appScreen('사진', ph.length ? `<div class="pgrid">${ph.map((p, i) => `<button class="pi" data-i="${i}">${art(p.bg, p.m)}</button>`).join('')}</div>` : '<p class="empty">사진이 없어요</p>');
    n.addEventListener('click', e => { const b = e.target.closest('.pi'); if (!b) return; const p = ph[+b.dataset.i];
      const v = el('div', 'pview', `${art(p.bg, p.m)}<p>${esc(p.cap)}</p><small>${esc(p.d || '')}</small>`); v.addEventListener('click', () => v.remove()); n.appendChild(v); });
    return;
  }
  if (id === '메모') {
    const seen = (S.seen && S.seen.length ? S.seen : save0.seen) || [];
    appScreen('메모', [...(G.defaultMemos || []).map(m => `<div class="memo-c"><b>${esc(m[0])}</b>${m[1].split(' ; ').map(l => `<p>${esc(l)}</p>`).join('')}</div>`), ...seen.slice().reverse().map(s => `<div class="row"><span class="rt"><b>${esc(s.place)}</b><small>${esc(s.date)}</small></span></div>`)].join('') || '<p class="empty">메모가 없어요</p>');
    return;
  }
  if (id === '엔딩') return album();
  const A = (G.apps || []).find(a => a.id === id); if (!A) return;
  appScreen(A.title || A.id, (A.items || []).map(x => cardNode({ kind: A.kind, title: x[0], body: x[1] }).outerHTML).join(''), 'feedapp');
}

/* ── 컨트롤 ── */
$('#ctl').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.c === 'title') title();
  else if (b.dataset.c === 'auto') { S.auto = !S.auto; b.classList.toggle('on', S.auto); if (S.auto && tapRes) { const r = tapRes; tapRes = null; r(); } }
  else if (b.dataset.c === 'skip') { if (S.mode === 'play') setSkip(!SKIP.on); }
  else if (b.dataset.c === 'phone') { setSkip(false); if (S.mode === 'play' && !$('.sheet', screen)) phoneHome(); else if (S.mode !== 'play') phoneHome(); }
});
// 화면 크기 맞추기
function fit() { const k = Math.min(1, (innerHeight - 70) / 900, (innerWidth - 16) / 430); document.documentElement.style.setProperty('--k', k.toFixed(4)); }
addEventListener('resize', fit); fit();
window.__vn = { S, DATA, title, start, evalCond, tap: () => { if (!tapRes) return false; const r = tapRes; tapRes = null; r(); return true; } };
title();
})();
