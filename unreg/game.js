// 미등록 이능인 — 도트 비주얼 노벨 엔진 (대본: window.UN_SCENES, 엔딩: window.UN_ENDINGS)
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const wait = ms => new Promise(r => setTimeout(r, SKIP.on ? Math.min(ms, 12) : ms));
const root = $('#app');

/* ───────── 사람들 (도트 초상화 설정) ───────── */
// skin, hair, hair style, outer, inner, accent, shoulder width
const CAST = {
  우영: { col: '#ff9a52', job: '24세 · 사회체육과 4학년 · 불', P: ['#c98f68', '#4a2e22', 'messy', '#1f2a44', '#eeeeee', '#ff8a3d', 22], open: 1 },
  윤호: { col: '#9fd3ff', job: '24세 · 같은 대학 · 냉기', P: ['#ecd2c4', '#15151c', 'fringe', '#1d1d22', '#80838d', '#9fd3ff', 21] },
  성화: { col: '#c9b6ff', job: '27세 · 모임의 리더 · 순간이동', P: ['#b07a56', '#121216', 'slick', '#16161a', '#3a3c44', '#c8ccd4', 21] },
  민기: { col: '#8fd6e8', job: '24세 · 작곡 · 바람', P: ['#ecc8b0', '#cfc6b0', 'ash', '#5e636e', '#141418', '#a9d6ef', 24] },
  홍중: { col: '#e0606e', job: '28세 · 모임의 눈 · 염력', P: ['#e6c9b8', '#141419', 'messy2', '#1c2236', '#141418', '#7a2a3a', 22] },
  여상: { col: '#ffe08a', job: '26세 · 비밀 병원 의사 · 치유', P: ['#f0d6c6', '#6a4630', 'part', '#e6eaee', '#a9c8e8', '#a9c8e8', 21] },
  산: { col: '#d8b48a', job: '24세 · 우영의 대학 친구 · 일반인', P: ['#d9a888', '#18181c', 'dandy', '#1e2640', '#f0f0f0', '#d8c8a8', 22] },
};
const ROUTE = ['윤호', '성화', '민기', '홍중', '여상'];
const NPC = { 요원: '#8a8f99', 팀장: '#b04a4a', 엄마: '#c8a080', 사장: '#a08a6a', 선배: '#8a9a8a', 할머니: '#a89070', '???': '#777' };

/* ───────── 도트 초상화 (임시: 사진 받으면 window.UN_SPR[이름] 으로 교체) ───────── */
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255;
  if (k < 0) { r = r * (1 + k) + 40 * -k; g = g * (1 + k) + 24 * -k; b = b * (1 + k) + 60 * -k; } else { r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k; }
  return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); };
const PW = 48, PH = 64, OUT = '#0d1022';
function bust(name, blink) {
  const [skin, hair, style, outer, inner, acc, sw] = CAST[name].P;
  const g = Array.from({ length: PH }, () => Array(PW).fill(null));
  const set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < PW && y >= 0 && y < PH) g[y][x] = c; };
  const rect = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) set(i, j, c); };
  const cx = 24;
  // 몸통 · 어깨
  for (let y = 41; y < PH; y++) { const t = Math.min(1, (y - 41) / 8), hw = 9 + (sw - 9) * Math.sqrt(t);
    for (let x = cx - hw; x <= cx + hw; x++) { const edge = Math.abs(x - cx) > hw - 3 || y > 58; set(x, y, edge ? shade(outer, -.28) : outer); } }
  for (let y = 41; y < PH; y++) { const v = Math.min(5, (y - 40) * .45); for (let x = cx - v; x <= cx + v; x++) set(x, y, y < 44 ? shade(inner, -.25) : inner); }
  for (let y = 46; y < PH; y++) { set(cx - 6 - (y - 46) * .1, y, shade(outer, -.4)); set(cx + 6 + (y - 46) * .1, y, shade(outer, -.4)); }
  if (style === 'messy') { set(cx - 3, 47, acc); set(cx - 3, 48, acc); set(cx + 3, 47, acc); set(cx + 3, 48, acc); }
  else rect(cx - 1, 50, 2, 1, acc);
  if (name === '여상') rect(cx + 7, 50, 4, 2, '#cfd6de');
  // 목
  rect(cx - 4, 33, 8, 9, shade(skin, -.3)); rect(cx - 4, 33, 8, 3, shade(skin, -.45));
  // 얼굴
  for (let y = 11; y <= 37; y++) { const k = y < 25 ? Math.sqrt(1 - ((y - 24) / 13.5) ** 2) : Math.max(0, 1 - ((y - 25) / 13) ** 1.6);
    const hw = 9.6 * k; for (let x = cx - hw; x <= cx + hw; x++) set(x, y, x > cx + hw - 2 || y > 34 ? shade(skin, -.22) : skin); }
  rect(cx - 11, 23, 2, 5, shade(skin, -.15)); rect(cx + 9, 23, 2, 5, shade(skin, -.15));
  // 눈 · 눈썹 · 코 · 입
  const brow = shade(hair, hair === '#cfc6b0' ? -.55 : -.1);
  rect(cx - 7, 21, 5, 1, brow); rect(cx + 2, 21, 5, 1, brow);
  if (blink) { rect(cx - 7, 25, 5, 1, '#2a2030'); rect(cx + 2, 25, 5, 1, '#2a2030'); }
  else { rect(cx - 7, 24, 5, 1, '#1a1420'); rect(cx + 2, 24, 5, 1, '#1a1420'); rect(cx - 6, 25, 3, 1, '#2a2436'); rect(cx + 3, 25, 3, 1, '#2a2436'); set(cx - 5, 25, '#fff'); set(cx + 4, 25, '#fff'); }
  rect(cx, 26, 1, 4, shade(skin, -.18)); set(cx - 1, 30, shade(skin, -.3)); set(cx, 29, shade(skin, .25));
  rect(cx - 3, 32, 6, 1, shade(skin, -.4)); rect(cx - 2, 33, 4, 1, shade(skin, -.12));
  rect(cx - 7, 27, 4, 1, shade(skin, -.06)); rect(cx + 3, 27, 4, 1, shade(skin, -.06));
  // 머리카락
  const hl = shade(hair, .18), hd = shade(hair, -.3);
  const cap = (top, line) => { for (let y = top; y <= line; y++) { const k = Math.sqrt(Math.max(0, 1 - ((y - line) / (line - top + 1)) ** 2)), hw = 11.4 * k; for (let x = cx - hw; x <= cx + hw; x++) set(x, y, y < top + 3 && Math.abs(x - cx) < 5 ? hl : hair); } };
  const side = (y0, y1, w) => { rect(cx - 11, y0, w, y1 - y0, hd); rect(cx + 11 - w + 1, y0, w, y1 - y0, hd); };
  if (style === 'slick') { cap(6, 15); side(14, 22, 2); for (let i = 0; i < 6; i++) set(cx - 3 + (i > 2 ? 1 : 0), 15 + i, hd); set(cx + 4, 16, hair); set(cx + 5, 17, hair); }
  else if (style === 'fringe') { cap(6, 16); side(15, 26, 2); for (let x = cx - 9; x <= cx + 9; x++) { const d = 18 + ((x * 7) % 3 === 0 ? 1 : 0); for (let y = 16; y <= d; y++) set(x, y, y === d ? hd : hair); } }
  else if (style === 'messy') { cap(5, 16); side(15, 24, 2); for (let x = cx - 10; x <= cx + 10; x++) { const d = 17 + ((x * 5) % 4 === 0 ? 2 : (x % 3 === 0 ? 1 : 0)); for (let y = 16; y <= d; y++) set(x, y, hair); set(x, d, hd); }
    for (let i = -9; i <= 9; i += 3) { set(cx + i, 4, hair); set(cx + i + 1, 3, hair); } }
  else if (style === 'messy2') { cap(6, 15); side(14, 24, 2); [[-6, 20], [-2, 21], [3, 19], [6, 18]].forEach(([dx, d]) => { for (let y = 15; y <= d; y++) set(cx + dx, y, y > d - 1 ? hd : hair); set(cx + dx + 1, d - 1, hair); }); }
  else if (style === 'ash') { cap(5, 14); rect(cx - 11, 14, 2, 8, shade('#3a3026', 0)); rect(cx + 10, 14, 2, 8, '#3a3026'); for (let x = cx - 8; x <= cx + 8; x++) set(x, 15 + (x % 4 === 0 ? 1 : 0), hd); rect(cx - 6, 5, 12, 1, '#4a4034'); }
  else if (style === 'part') { cap(6, 15); side(14, 25, 2); for (let x = cx - 9; x <= cx + 9; x++) { const d = x < cx - 2 ? 16 : 18 - Math.floor((x - cx + 2) / 5); for (let y = 15; y <= d; y++) set(x, y, hair); set(x, d, hd); } set(cx - 3, 8, hd); set(cx - 3, 9, hd); }
  else { cap(6, 16); side(15, 24, 2); for (let x = cx - 9; x <= cx + 9; x++) { const d = 18 + (x % 4 === 1 ? 1 : 0); for (let y = 16; y <= d; y++) set(x, y, y === d ? hd : hair); } }
  // 외곽선
  const o = g.map(r => r.slice());
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) if (!g[y][x] && ((g[y - 1] || [])[x] || (g[y + 1] || [])[x] || g[y][x - 1] || g[y][x + 1])) o[y][x] = OUT;
  return o;
}
const EN = { 우영: 'woo', 윤호: 'yunho', 성화: 'sung', 민기: 'mingi', 홍중: 'hong', 여상: 'yeo', 산: 'san' };
window.UN_SPR = {};
for (const [k, f] of Object.entries(EN)) window.UN_SPR[k] = [0, 1].map(i => { const im = new Image(); im.src = `spr/${f}_${i}.png`; return im; });
const sprOk = n => { const s = window.UN_SPR[n]; return s && s[0].complete && s[0].naturalWidth; };
const bustCache = {};
function drawBust(cv, name, blink, dy = 0) {
  const ctx = cv.getContext('2d'); ctx.clearRect(0, 0, cv.width, cv.height);
  const spr = window.UN_SPR && window.UN_SPR[name];
  if (spr && sprOk(name)) { const im = spr[blink && spr[1].complete ? 1 : 0]; if (cv.width !== im.naturalWidth) { cv.width = im.naturalWidth; cv.height = im.naturalHeight + 1; } ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(im, 0, dy); return; }
  const k = name + blink, g = bustCache[k] || (bustCache[k] = bust(name, blink));
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) if (g[y][x]) { ctx.fillStyle = g[y][x]; ctx.fillRect(x, y + dy, 1, 1); }
}
const mkBust = name => { const c = document.createElement('canvas'); c.width = PW; c.height = PH; drawBust(c, name, false); return c; };

/* ───────── 도트 배경 (96x170) ───────── */
const bg = $('#bg'), bx = bg.getContext('2d'); let bgKey = 'night', T = 0;
const R = (x, y, w, h, c) => { bx.fillStyle = c; bx.fillRect(x, y, w, h); };
const sky = (cols, h = 170) => cols.forEach((c, i) => R(0, Math.floor(i * h / cols.length), 96, Math.ceil(h / cols.length) + 1, c));
const win = (x, y, on, c = '#e8c87a') => R(x, y, 3, 4, on ? c : '#1a1e2a');
const hash = n => ((Math.sin(n * 127.1) * 43758.5) % 1 + 1) % 1;
const lamp = (x, y, a = 1) => { R(x, y, 1, 170 - y, '#1c1f28'); R(x - 2, y, 5, 2, '#2a2e38'); bx.globalAlpha = .16 * a; R(x - 10, y + 2, 21, 60, '#ffe6a0'); bx.globalAlpha = .1 * a; R(x - 16, y + 8, 33, 110, '#ffe6a0'); bx.globalAlpha = 1; R(x - 1, y + 2, 3, 1, '#fff2c0'); };
const flick = (p = .03) => Math.random() > p;
const SCN = {
  kitchen() { sky(['#2a2420', '#332b25']); R(0, 100, 96, 70, '#3b3129'); R(0, 98, 96, 3, '#4a3d31'); R(8, 20, 30, 26, '#141826'); R(9, 21, 28, 24, '#1d2540'); R(22, 21, 1, 24, '#141826'); for (let i = 0; i < 6; i++) R(12 + i * 4, 26 + (i % 2) * 7, 1, 1, '#e8e2c0');
    R(48, 70, 44, 30, '#6a6358'); R(48, 70, 44, 3, '#8a8378'); R(56, 66, 10, 4, '#2a2a2a'); R(74, 66, 10, 4, '#2a2a2a'); R(57, 58, 10, 8, '#8a8f99'); R(56, 58, 12, 2, '#a8adb7');
    R(60, 73, 2, 2, '#222'); R(78, 73, 2, 2, '#222'); R(0, 0, 96, 6, '#1a1612'); R(40, 6, 16, 3, flick() ? '#f0f0e0' : '#888'); bx.globalAlpha = .12; R(26, 9, 44, 90, '#fff8e0'); bx.globalAlpha = 1;
    if (T % 14 < 2) { R(60, 64, 2, 2, '#ff9a3a'); R(78, 64, 1, 2, '#ff7a2a'); } },
  street() { sky(['#0c1020', '#121a2e', '#1a2236'], 90); for (let i = 0; i < 4; i++) { const x = i * 26 - 4, h = 40 + (i % 2) * 14; R(x, 120 - h, 24, h, '#191c26'); R(x, 120 - h, 24, 2, '#262a36'); for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) win(x + 4 + k * 7, 128 - h + j * 10, hash(i * 9 + j * 3 + k) > .55); }
    R(0, 120, 96, 50, '#1a1c22'); R(0, 120, 96, 2, '#2a2d36'); for (let x = 0; x < 96; x += 12) R(x + ((T >> 1) % 0), 145, 6, 1, '#30333c'); lamp(72, 70, flick(.08) ? 1 : .2); for (let i = 0; i < 20; i++) R(hash(i) * 96 | 0, hash(i + 40) * 60 | 0, 1, 1, '#8890b0'); },
  campus() { sky(['#c9ccd2', '#b9bdc4']); R(0, 0, 96, 10, '#9aa0aa'); for (let i = 0; i < 3; i++) R(6 + i * 30, 1, 24, 3, '#f4f6f8'); R(10, 22, 76, 34, '#2f4a3e'); R(10, 22, 76, 2, '#3e5d4f'); R(14, 30, 30, 1, '#dfe6df'); R(14, 36, 22, 1, '#dfe6df');
    for (let r = 0; r < 4; r++) { const y = 80 + r * 22; R(4, y, 88, 4, '#8a6a48'); R(4, y + 4, 88, 2, '#6a5038'); for (let i = 0; i < 4; i++) R(10 + i * 22, y + 6, 4, 10, '#55493c'); } R(80, 60, 14, 40, '#a8c4dc'); R(80, 60, 14, 2, '#888'); },
  cafe() { sky(['#3a2c24', '#4a382c']); R(0, 0, 96, 50, '#2e231d'); R(8, 10, 34, 40, '#1a2232'); R(8, 10, 34, 2, '#5a4636'); R(24, 10, 2, 40, '#5a4636'); for (let i = 0; i < 4; i++) win(12 + i * 7, 20 + (i % 2) * 8, true, '#c8b080');
    R(0, 112, 96, 58, '#5a4434'); R(0, 110, 96, 3, '#6e5442'); R(52, 30, 3, 70, '#2a1f18'); bx.globalAlpha = .18; R(40, 34, 30, 70, '#ffd8a0'); bx.globalAlpha = 1; R(50, 26, 7, 5, '#f0c070');
    R(14, 96, 40, 4, '#7a5a40'); R(32, 100, 4, 20, '#4a3424'); R(22, 88, 6, 8, '#3a2418'); R(38, 89, 5, 7, '#f2f0ea'); R(39, 88, 3, 1, '#6a4028'); },
  hideout() { sky(['#2a2c30', '#24262a']); R(0, 0, 96, 8, '#1c1d20'); R(30, 8, 30, 2, flick(.05) ? '#e8f0f4' : '#556'); bx.globalAlpha = .1; R(18, 10, 56, 110, '#eaf4ff'); bx.globalAlpha = 1;
    R(4, 22, 26, 20, '#3a3e46'); R(5, 23, 24, 18, '#16191f'); R(66, 18, 24, 36, '#30343a'); for (let i = 0; i < 4; i++) R(68, 21 + i * 8, 20, 1, '#40444c'); R(70, 22, 4, 5, '#8a4a3a'); R(76, 30, 6, 5, '#4a5a7a');
    R(0, 118, 96, 52, '#3a352e'); R(0, 116, 96, 3, '#4a443c'); R(6, 92, 40, 14, '#4a3e48'); R(6, 88, 40, 6, '#5a4c58'); R(6, 88, 4, 22, '#4a3e48'); R(42, 88, 4, 22, '#4a3e48');
    R(58, 96, 30, 4, '#22242a'); R(60, 94, 26, 2, '#d8dce0'); for (let i = 0; i < 6; i++) R(61 + i * 4, 94, 2, 1, '#111'); R(62, 100, 2, 16, '#1a1a1e'); R(82, 100, 2, 16, '#1a1a1e'); },
  alley() { sky(['#080a14', '#0e1220'], 60); R(0, 0, 22, 170, '#15171e'); R(74, 0, 22, 170, '#15171e'); for (let i = 0; i < 6; i++) { win(6, 10 + i * 16, hash(i) > .6); win(84, 16 + i * 16, hash(i + 7) > .7); }
    R(22, 60, 52, 110, '#101218'); R(22, 120, 52, 50, '#1a1c22'); R(30, 70, 36, 56, '#0c0d12'); lamp(48, 56, flick(.15) ? .8 : .1); R(16, 0, 1, 170, '#0a0b10'); R(79, 0, 1, 170, '#0a0b10');
    R(26, 136, 8, 10, '#2a2620'); R(64, 140, 6, 6, '#2a2a30'); if (T % 30 < 15) R(20, 100, 2, 2, '#d9485a'); },
  cliff() { sky(['#05070e', '#0b1020', '#101630']); for (let i = 0; i < 30; i++) R(hash(i + 3) * 96 | 0, hash(i + 90) * 90 | 0, 1, 1, i % 5 ? '#6a7090' : '#c8d0f0');
    R(70, 14, 8, 8, '#d8dcef'); R(72, 14, 6, 6, '#eef0ff'); for (let x = 0; x < 96; x++) { const h = 96 + Math.sin(x * .2) * 4 + hash(x) * 3; R(x, h, 1, 170 - h, '#0a0e0c'); }
    for (let i = 0; i < 7; i++) { const x = i * 15 + 2, h = 30 + hash(i + 5) * 22; R(x + 4, 120 - h, 3, h, '#10140f'); R(x, 120 - h, 11, h * .6, '#0d120f'); } R(0, 140, 96, 30, '#121512'); },
  clinic() { sky(['#d8dee2', '#c8d0d4']); R(0, 0, 96, 8, '#b8c0c4'); R(36, 2, 24, 3, flick(.06) ? '#ffffff' : '#9aa'); R(0, 118, 96, 52, '#a8b4b8'); R(0, 116, 96, 3, '#98a4a8'); for (let x = 0; x < 96; x += 16) R(x, 118, 1, 52, '#9aa6aa');
    R(8, 84, 44, 8, '#eef2f4'); R(8, 80, 12, 6, '#ffffff'); R(8, 92, 44, 4, '#7a868a'); R(10, 96, 2, 20, '#5a6468'); R(48, 96, 2, 20, '#5a6468'); R(62, 40, 1, 60, '#8a9498'); R(58, 38, 9, 2, '#8a9498'); R(60, 44, 5, 9, '#e8f0f8'); R(62, 53, 1, 30, '#c8d8e0');
    R(72, 30, 18, 24, '#b4bec2'); R(74, 32, 14, 6, '#e4eaec'); R(78, 40, 6, 1, '#d24a4a'); R(80, 38, 2, 5, '#d24a4a'); },
  roof() { sky(['#06080f', '#0c1122', '#141a30'], 120); for (let i = 0; i < 9; i++) { const x = i * 11 - 2, h = 20 + hash(i) * 30; R(x, 110 - h, 10, h, '#0e1018'); for (let j = 0; j < 4; j++) if (hash(i * 4 + j) > .75) R(x + 3, 114 - h + j * 7, 2, 2, '#d8b870'); }
    R(0, 110, 96, 60, '#24252b'); R(0, 108, 96, 3, '#3a3c44'); for (let x = 0; x < 96; x += 6) R(x, 98, 1, 10, '#3a3c44'); R(0, 98, 96, 1, '#3a3c44'); R(70, 120, 18, 20, '#30323a'); R(72, 118, 14, 3, '#3e4048');
    if (T % 20 < 14) { bx.globalAlpha = .5; R(40 + (T % 20) * .3, 92 - (T % 20), 2, 2, '#aab'); bx.globalAlpha = 1; } },
  minki() { sky(['#2c2a30', '#34313a']); R(10, 18, 30, 34, '#1a2030'); R(10, 18, 30, 2, '#5a5048'); R(24, 18, 2, 34, '#5a5048'); for (let i = 0; i < 5; i++) win(13 + (i % 2) * 14, 24 + i * 5, hash(i + 2) > .4);
    R(0, 112, 96, 58, '#5a4c40'); R(0, 110, 96, 3, '#6a5c50'); R(46, 74, 44, 22, '#4a5a70'); R(46, 70, 44, 8, '#5a6a80'); R(46, 70, 5, 30, '#4a5a70'); R(85, 70, 5, 30, '#4a5a70');
    R(8, 130, 26, 12, '#d0c8b8'); R(12, 128, 20, 4, '#e4dccc'); R(58, 134, 20, 12, '#d8d0c0'); R(52, 30, 30, 22, '#202228'); R(54, 32, 26, 16, '#3a5068'); R(64, 52, 4, 4, '#202228'); },
  lab() { sky(['#0e1414', '#121a1a']); R(0, 0, 96, 6, '#0a0e0e'); for (let i = 0; i < 2; i++) R(14 + i * 50, 2, 18, 2, flick(.12) ? '#cfe8e0' : '#2a3a36'); bx.globalAlpha = .08; R(0, 6, 96, 120, '#bff0e0'); bx.globalAlpha = 1;
    R(0, 116, 96, 54, '#1c2424'); R(0, 114, 96, 3, '#2a3434'); R(30, 30, 36, 84, '#2a3232'); R(32, 32, 32, 82, '#343e3e'); R(44, 44, 8, 5, '#0a0e0e'); R(58, 72, 3, 8, '#5a6a6a'); for (let i = 0; i < 4; i++) R(32, 40 + i * 20, 32, 1, '#2a3232');
    R(4, 40, 2, 76, '#222a2a'); R(90, 40, 2, 76, '#222a2a'); if (T % 24 < 12) R(48, 34, 2, 2, '#d9485a'); },
  emptyroom() { sky(['#d8cfc0', '#c8bfb0']); R(30, 14, 36, 40, '#9ab8d0'); R(30, 14, 36, 2, '#e8e0d0'); R(47, 14, 2, 40, '#e8e0d0'); bx.globalAlpha = .2; R(20, 54, 56, 70, '#fff8e8'); bx.globalAlpha = 1;
    R(0, 110, 96, 60, '#a88a68'); R(0, 108, 96, 3, '#8a6e52'); R(10, 130, 76, 20, '#d8d0b8'); for (let i = 0; i < 5; i++) R(14 + i * 14, 132, 10, 1, '#9a9488'); R(36, 134, 10, 8, '#f2f0ea'); R(52, 134, 10, 8, '#f2f0ea'); R(38, 136, 6, 4, '#2a1a10'); R(54, 136, 6, 4, '#2a1a10'); },
  sea() { sky(['#f0b8a0', '#e8a898', '#c890a0', '#8a88b0'], 90); R(56, 60, 14, 14, '#ffe0b0'); R(0, 90, 96, 40, '#4a6a98'); for (let i = 0; i < 12; i++) R((hash(i) * 90 + T * .4 * (i % 2 ? 1 : -1)) % 96, 94 + i * 3, 6, 1, '#8aa8d0'); R(0, 130, 96, 40, '#d8c0a0'); R(0, 128, 96, 3, '#e8d8c0'); },
  dawn() { sky(['#2a2440', '#5a4060', '#a86a70', '#e0a080'], 120); R(0, 120, 96, 50, '#1a1620'); for (let i = 0; i < 8; i++) { const x = i * 12, h = 16 + hash(i + 11) * 26; R(x, 120 - h, 11, h, '#1c1824'); if (hash(i) > .6) R(x + 4, 124 - h, 2, 2, '#f0c890'); } },
  station() { sky(['#c8ccd4', '#b0b6c0']); R(0, 0, 96, 12, '#8a909a'); for (let i = 0; i < 4; i++) R(6 + i * 24, 4, 14, 3, '#f4f6f8'); R(0, 64, 96, 40, '#1d3a5a'); R(4, 70, 18, 14, '#cfe8f8'); R(28, 70, 18, 14, '#cfe8f8'); R(52, 70, 18, 14, '#cfe8f8'); R(76, 70, 18, 14, '#cfe8f8'); R(0, 104, 96, 66, '#9a9ea6'); R(0, 116, 96, 3, '#e0c040'); },
  black() { sky(['#000']); },
};
const BGK = 'kitchen street campus cafe hideout alley cliff clinic roof minki lab emptyroom sea dawn station'.split(' ');
const BGI = {}; BGK.forEach(k => { const im = new Image(); im.src = `bg/${k}.png`; BGI[k] = im; });
const FLK = { kitchen: 1, hideout: 1, clinic: 1, lab: 1, campus: 1, station: 1 };
let rain = Array.from({ length: 40 }, (_, i) => [hash(i) * 120, hash(i + 50) * 213]);
function bgAnim() {
  const k = bgKey;
  if (FLK[k] && Math.random() < .035) { bx.globalAlpha = .18; R(0, 0, 120, 213, '#000'); bx.globalAlpha = 1; }
  if (k === 'alley' || k === 'street') { bx.globalAlpha = k === 'alley' ? .35 : .18; rain.forEach(r => { r[1] = (r[1] + 7) % 213; r[0] = (r[0] - .6 + 120) % 120; R(r[0] | 0, r[1] | 0, 1, 4, '#9fb0d0'); }); bx.globalAlpha = 1; }
  if (k === 'street' && Math.random() < .05) { bx.globalAlpha = .25; R(0, 0, 120, 213, '#000'); bx.globalAlpha = 1; }
  if (k === 'lab' && (T % 16) < 8) { bx.globalAlpha = .75; R(68, 68, 9, 8, '#2a3236'); bx.globalAlpha = 1; }
  if (k === 'sea') for (let i = 0; i < 8; i++) { bx.globalAlpha = .6; R(92 + hash(i + T * .7) * 18 | 0, 112 + hash(i * 3 + T) * 40 | 0, 2, 1, '#ffd8a0'); bx.globalAlpha = 1; }
  if (k === 'cliff' || k === 'roof' || k === 'dawn') for (let i = 0; i < 4; i++) { bx.globalAlpha = .3 + .3 * Math.sin(T * .2 + i); R(hash(i + 7) * 120 | 0, hash(i + 21) * 70 | 0, 1, 1, '#ffffff'); bx.globalAlpha = 1; }
}
function bgLoop() { T++; const im = BGI[bgKey];
  if (im && im.complete && im.naturalWidth) { bx.setTransform(1, 0, 0, 1, 0, 0); bx.imageSmoothingEnabled = false; bx.drawImage(im, 0, 0, 120, 213); bgAnim(); return; }
  bx.setTransform(120 / 96, 0, 0, 213 / 170, 0, 0); (SCN[bgKey] || SCN.black)(); }
setInterval(bgLoop, 110);
const PLACES = { kitchen: '우영의 집', street: '밤 주택가', campus: '강의실', cafe: '구석 카페', hideout: '아지트', alley: '골목', cliff: '아지트 뒷산', clinic: '흰 방', roof: '옥상', minki: '민기의 집', lab: '지하 연구소', emptyroom: '새 집', sea: '바닷가', dawn: '새벽', station: '역', black: '' };

/* ───────── 상태 ───────── */
const SAVE = 'unreg.save.v1', ENDS = 'unreg.ends.v1';
const store = { get: (k, v) => { try { return JSON.parse(localStorage.getItem(k)) ?? v; } catch { return v; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const fresh = () => ({ ch: '', track: 10, rel: Object.fromEntries(ROUTE.concat('산').map(k => [k, 0])), met: { 우영: 1 }, flags: {}, scene: 'c1', pos: 0, bg: 'kitchen', log: [] });
let G = fresh();

/* ───────── 대본 해석 ───────── */
const SC = window.UN_SCENES || {};
function parse(src) {
  const L = src.split('\n').map(s => s.trim()).filter(s => s && !s.startsWith('//')), out = [];
  for (let i = 0; i < L.length; i++) {
    const s = L[i]; let m;
    if (s.startsWith('? ')) { const opts = [];
      while (L[i + 1] && L[i + 1].startsWith('* ')) { i++; let t = L[i].slice(2), cond = '';
        if ((m = t.match(/^\[([^\]]+)\]\s*/))) { cond = m[1]; t = t.slice(m[0].length); }
        const [lab, rest = ''] = t.split(' > '), [target, fx = ''] = rest.split(' | ');
        opts.push({ label: lab.trim(), cond, target: (target || '.').trim(), fx: fx.trim() }); }
      out.push({ t: 'choice', q: s.slice(2), opts }); }
    else if (s.startsWith('# ')) { const [b, p] = s.slice(2).split('|').map(x => x.trim()); out.push({ t: 'bg', bg: b, place: p ?? PLACES[b] ?? '' }); }
    else if (s.startsWith('!')) out.push({ t: 'fx', fx: s.slice(1).trim() });
    else if (s.startsWith('@')) { const [cmd, ...r] = s.slice(1).split(' '); out.push({ t: 'cmd', cmd, arg: r.join(' ') }); }
    else if (s.startsWith('~ ')) out.push({ t: 'think', text: s.slice(2) });
    else if ((m = s.match(/^([^:\s][^:]{0,4}):\s(.+)$/))) out.push({ t: 'say', who: m[1], text: m[2] });
    else out.push({ t: 'narr', text: s });
  }
  return out;
}
const cache = {}; const scene = id => cache[id] || (cache[id] = parse(SC[id] || `없는 장면 (${id})`));
const val = k => k === 'track' ? G.track : k === 'top' ? Math.max(...ROUTE.map(r => G.rel[r])) : (G.rel[k] ?? 0);
function test(cond) {
  if (!cond) return true;
  return cond.split(',').map(s => s.trim()).every(c => { let m;
    if (c.startsWith('!flag:')) return !G.flags[c.slice(6)];
    if (c.startsWith('flag:')) return !!G.flags[c.slice(5)];
    if ((m = c.match(/^(top)=(\S+)$/))) return ROUTE.every(r => G.rel[m[2]] >= G.rel[r]);
    if ((m = c.match(/^(\S+?)(>=|<=|>|<)(-?\d+)$/))) { const v = val(m[1]), n = +m[3]; return m[2] === '>=' ? v >= n : m[2] === '<=' ? v <= n : m[2] === '>' ? v > n : v < n; }
    return true; });
}
function apply(fx) {
  if (!fx) return;
  for (const t of fx.split(/\s+/)) { let m;
    if (t.startsWith('flag:')) G.flags[t.slice(5)] = 1;
    else if (t.startsWith('-flag:')) delete G.flags[t.slice(6)];
    else if ((m = t.match(/^(.+?)([+-]\d+)$/))) { const d = +m[2];
      if (m[1] === 'track') { G.track = Math.max(0, Math.min(100, G.track + d)); pop(`추적 ${d > 0 ? '▲' : '▼'}`, '#d9485a'); }
      else if (m[1] in G.rel) { G.rel[m[1]] = Math.max(0, Math.min(100, G.rel[m[1]] + d)); G.met[m[1]] = 1; pop(`${m[1]} ${d > 0 ? '♥' : '♡'}`, CAST[m[1]].col); } } }
  hud();
}
function pop(t, c) { if (skipOn) return; const n = el('div', '', t); n.style.cssText = `position:absolute;top:70px;right:16px;z-index:28;padding:4px 10px;border-radius:12px;background:#000a;color:${c};font-size:14px;font-weight:700;transition:all 1.4s;pointer-events:none`; root.appendChild(n); requestAnimationFrame(() => { n.style.transform = 'translateY(-18px)'; n.style.opacity = '0'; }); setTimeout(() => n.remove(), 1500); }

/* ───────── 화면 ───────── */
const box = $('#box'), stageEl = $('#stage'), sheet = $('#sheet');
function hud() { $('.h-ch').textContent = G.ch || '미등록 이능인'; $('.h-tr em i').style.width = G.track + '%'; }
function setBg(k, place) { bgKey = k; G.bg = k; if (place) { const p = $('#place'); p.textContent = place; p.classList.remove('on'); void p.offsetWidth; p.classList.add('on'); } }
let cur = null, anim = 0;
function showChar(who) {
  if (!CAST[who]) { if (who === null) { stageEl.innerHTML = ''; cur = null; } return; }
  if (cur === who) return; cur = who; stageEl.innerHTML = ''; G.met[who] = 1;
  const c = document.createElement('canvas'); c.width = PW; c.height = PH + 1; stageEl.appendChild(c);
  const my = ++anim; let f = 0;
  (function tick() { if (my !== anim || !c.isConnected) return; f++; drawBust(c, who, f % 34 < 2, (f % 24) < 12 ? 0 : 1); setTimeout(tick, 110); })();
}
/* 스킵: 안 본 내용과 엔딩이 갈리는 선택지에서 멈춘다 (../skip.js) */
SKIP.open('unreg');
let skipOn = false, asking = null, scanned = false;
function setSkip(v) { skipOn = SKIP.on = v; if (v) SKIP.begin(); const b = $('#bSkip'); b.classList.toggle('on', v); b.textContent = v ? '■ 정지' : '▶▶ 스킵'; if (!v) return; const r = tapR; if (r) { r(); if (tapR === r) r(); } root.querySelector('.card')?.click(); if (asking) { const o = skipAsk(...asking); if (o) asking[2](o); } }
$('#bSkip').onclick = () => setSkip(!skipOn);
function skipAsk(x, key) {
  if (!scanned) { scanned = true; SKIP.scan('unreg', Object.keys(SC), id => scene(id).map(x => x.t === 'choice' ? { ask: x, opts: x.opts.map(o => ({ to: o.target, c: o.cond, fx: o.fx })) } : x.t !== 'cmd' ? null : x.cmd === 'ending' ? { end: x.arg } : x.cmd === 'goto' ? { to: x.arg } : x.cmd === 'if' ? { to: x.arg.split(' > ')[1].trim(), c: x.arg.split(' > ')[0] } : null).filter(Boolean)); }
  const i = SKIP.stop(x) ? -1 : SKIP.pick(key, x.opts.map(o => test(o.cond))); if (i < 0) { setSkip(false); return null; } return x.opts[i];
}
let tapR = null; box.onclick = () => tapR && tapR();
root.addEventListener('click', e => { if (tapR && !e.target.closest('#sheet,#hud,.panel,.card,.title,.endcard') && !e.target.closest('#box')) tapR(); });
async function say(kind, who, text) {
  const K = G.scene + ':' + G.pos; if (skipOn && !SKIP.saw(K)) setSkip(false); SKIP.mark(K);
  box.className = 'on ' + kind; const w = $('.who', box), tx = $('.txt', box);
  w.textContent = who || ''; w.style.color = who ? (CAST[who] ? CAST[who].col : NPC[who] || '#bbb') : '';
  G.log.push([kind, who || '', text]); if (G.log.length > 60) G.log.shift();
  if (skipOn) { tx.textContent = text; return wait(12); }
  let done = false, i = 0; tx.textContent = '';
  await new Promise(res => { tapR = () => { if (!done) { done = true; tx.textContent = text; } else { tapR = null; res(); } };
    (async () => { while (!done && i < text.length) { tx.textContent = text.slice(0, ++i); await wait(22); } done = true; })(); });
}
function choose(c) {
  const key = G.scene + ':' + G.pos; if (skipOn) { const o = skipAsk(c, key); if (o) { sheet.className = ''; return Promise.resolve(o); } }
  return new Promise(done => { const res = o => { asking = null; sheet.className = ''; SKIP.note(key, c.opts.indexOf(o)); done(o); }; asking = [c, key, res]; $('.q', sheet).textContent = c.q; const ch = $('.ch', sheet); ch.innerHTML = '';
    c.opts.filter(o => test(o.cond)).forEach(o => { const b = el('button', '', esc(o.label)); b.onclick = () => { sheet.className = ''; res(o); }; ch.appendChild(b); });
    sheet.className = 'on'; });
}
function card(t, b) { const K = G.scene + ':' + G.pos; if (skipOn && !SKIP.saw(K)) setSkip(false); SKIP.mark(K); if (skipOn) return Promise.resolve(); return new Promise(res => { const n = el('div', 'card', `<small>${esc(b || '')}</small><h2>${esc(t)}</h2>`); root.appendChild(n); box.className = ''; showChar(null); n.onclick = () => { n.remove(); res(); }; setTimeout(() => { if (n.isConnected) { n.remove(); res(); } }, 2600); }); }

/* ───────── 실행 ───────── */
let runTok = 0;
async function play(id, from = 0) {
  const tok = ++runTok; G.scene = id; const S = scene(id);
  if (from > 0) for (let k = from - 1; k >= 0; k--) if (S[k].t === 'bg') { setBg(S[k].bg); break; }
  for (let i = from; i < S.length; i++) {
    if (tok !== runTok) return; G.pos = i; save(); const s = S[i];
    if (s.t === 'bg') { setBg(s.bg, s.place); showChar(null); box.className = ''; await wait(450); continue; }
    if (s.t === 'say') { showChar(s.who); await say('say', s.who, s.text); continue; }
    if (s.t === 'narr') { await say('narr', '', s.text); continue; }
    if (s.t === 'think') { showChar('우영'); await say('think', '우영', s.text); continue; }
    if (s.t === 'fx') { apply(s.fx); continue; }
    if (s.t === 'choice') { const o = await choose(s); apply(o.fx); if (o.target !== '.') return play(o.target); continue; }
    if (s.t === 'cmd') { const { cmd, arg } = s;
      if (cmd === 'goto') return play(arg);
      if (cmd === 'if') { const [c, t] = arg.split(' > '); if (test(c)) return play(t.trim()); continue; }
      if (cmd === 'ch') { G.ch = arg.split('|')[0].trim(); hud(); await card(G.ch, (arg.split('|')[1] || '').trim()); continue; }
      if (cmd === 'shake') { root.classList.remove('shake'); void root.offsetWidth; root.classList.add('shake'); continue; }
      if (cmd === 'flash') { const f = $('#flash'); f.style.background = arg || '#fff'; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); continue; }
      if (cmd === 'hide') { showChar(null); continue; }
      if (cmd === 'ending') return ending(arg); }
  }
  ending('reg');
}

/* ───────── 패널 · 엔딩 · 저장 ───────── */
function panel(title, html) { const p = el('div', 'panel', `<button class="x">✕</button><h3>${title}</h3>${html}`); root.appendChild(p);
  p.onclick = e => { if (e.target.closest('.x')) p.remove(); const b = e.target.closest('[data-x]'); if (b) { p.remove(); if (b.dataset.x === 'title') title_(); else { G = fresh(); start(); } } }; return p; }
const relWord = v => v >= 50 ? '놓을 수 없다' : v >= 30 ? '가까워졌다' : v >= 15 ? '신경 쓰인다' : v > 0 ? '알게 됐다' : '모르는 사람';
$('#bRel').onclick = () => { const p = panel('관계', ['우영', ...ROUTE, '산'].map(k => { const m = G.met[k], c = CAST[k];
  return `<div class="rel${m ? '' : ' unk'}" style="--c:${c.col}"><span data-b="${k}"></span><div style="flex:1"><b>${m ? k : '???'}</b><p>${m ? c.job : '아직 만나지 않았다'}</p>${m && k !== '우영' ? `<div class="bar"><i style="width:${G.rel[k]}%"></i></div><p>${relWord(G.rel[k])}</p>` : ''}</div></div>`; }).join(''));
  p.querySelectorAll('[data-b]').forEach(s => { if (G.met[s.dataset.b]) s.appendChild(mkBust(s.dataset.b)); }); };
const ENDINGS = window.UN_ENDINGS || [];
const endList = E => `<div class="ends">${ENDINGS.map(e => `<div class="en${E[e.k] ? ' got' : ''}" style="--c:${e.col}"><b>${E[e.k] ? esc(e.t) : '???'}</b>${esc(E[e.k] ? e.sub : e.hint)}</div>`).join('')}</div>`;
$('#bMenu').onclick = () => { const E = store.get(ENDS, {}); panel('메뉴', `<div class="menu"><button data-x="title">타이틀로</button><button data-x="new">처음부터</button></div><h4>엔딩 ${Object.keys(E).length} / ${ENDINGS.length}</h4>${endList(E)}<h4>지난 대화</h4><div class="lg">${G.log.slice(-30).map(l => `<p>${l[1] ? `<b>${esc(l[1])}</b> ` : ''}${esc(l[2])}</p>`).join('')}</div>`); };
function ending(k) { setSkip(false);
  runTok++; const e = ENDINGS.find(x => x.k === k) || ENDINGS[0];
  const E = store.get(ENDS, {}), first = !E[k]; E[k] = 1; store.set(ENDS, E); store.set(SAVE, null);
  box.className = ''; sheet.className = ''; showChar(null);
  const n = el('div', 'endcard', `<small>ENDING ${ENDINGS.indexOf(e) + 1} · ${esc(e.sub)}</small><h2 style="color:${e.col}">${esc(e.t)}</h2><p>${esc(e.body).replace(/ ; /g, '<br>')}</p>${first ? '<em>새 엔딩을 찾았다</em>' : ''}<h4 style="margin:22px 0 10px;color:#8a93a8">엔딩 ${Object.keys(E).length} / ${ENDINGS.length}</h4>${endList(E)}<button data-x="again">처음부터</button><button data-x="title">타이틀</button>`);
  root.appendChild(n); n.onclick = ev => { const b = ev.target.closest('[data-x]'); if (!b) return; n.remove(); if (b.dataset.x === 'again') { G = fresh(); start(); } else title_(); };
}
function save() { store.set(SAVE, { ...G, log: G.log.slice(-40) }); }
function title_() { asking = tapR = null; setSkip(false);
  runTok++; box.className = ''; sheet.className = ''; showChar(null); setBg('street');
  const sv = store.get(SAVE, null), E = store.get(ENDS, {});
  const t = el('div', 'title', `<small>UNREGISTERED</small><h1>미등록 이능인</h1><p>어느 날 손바닥에서 불이 났다.<br>스파이더맨은 못 됐지만, 쫓기는 신세는 됐다.<br><br>정부에 등록되지 않은 다섯 명과 정우영의 이야기.</p>
    <div class="tb">${sv && sv.scene ? `<button data-x="cont">이어하기 · ${esc(sv.ch || '처음')}</button>` : ''}<button data-x="new">처음부터</button></div>
    <h4 style="margin:10px 0;color:#8a93a8">엔딩 ${Object.keys(E).length} / ${ENDINGS.length}</h4>${endList(E)}`);
  root.appendChild(t);
  t.onclick = e => { const b = e.target.closest('[data-x]'); if (!b) return; t.remove();
    if (b.dataset.x === 'cont') { G = { ...fresh(), ...sv }; hud(); play(G.scene, G.pos); } else { G = fresh(); start(); } };
}
function start() { hud(); play('c1'); }
window.__un = { get G() { return G; }, set G(v) { G = v; }, play, test, apply, SCN, CAST };
hud(); title_();
})();
