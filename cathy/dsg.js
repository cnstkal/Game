// 드래곤사가 온라인 — 도트 게임 화면
// 이야기 속 게임 장면(DSG.scene)과, 폰에서 직접 하는 사냥(DSG.play) 둘 다 여기서 그린다.
(() => {
'use strict';
const W = 144, H = 144;
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const hash = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const rng = seed => { let x = seed >>> 0 || 1; return () => ((x = (x * 1103515245 + 12345) >>> 0) % 100000) / 100000; };

/* ───────── 도트 스프라이트 ───────── */
const HUMAN = [
  '..oooooo..',
  '.ohhhhhho.',
  'ohhhhhhhho',
  'ohssssssho',
  'ossessesso',
  'osssssssso',
  '.oossssoo.',
  'oaaaaaaaao',
  'saabaabaas',
  'oaaaaaaaao',
  '.obbbbbbo.',
  '.olo..olo.',
  '.ofo..ofo.',
];
const HERO = [
  '....pp....',
  '..oooooo..',
  '.ommmmmmo.',
  'ommmmmmmmo',
  'ommssssmmo',
  'ossessesso',
  'osssssssso',
  '.oossssoo.',
  'caaaaaaaac',
  'caabaabaac',
  'saaaaaaaas',
  '.obbbbbbo.',
  '.olo..olo.',
  '.ofo..ofo.',
];
const MAGE = [
  '....oo....',
  '...ohho...',
  '..ohhhho..',
  '.ohhhhhho.',
  'ohhhhhhhho',
  'ohssssssho',
  'ossessesso',
  'hsssssssh.',
  'haaaaaaaah',
  'saabaabaas',
  '.aaaaaaaa.',
  '.abbbbbba.',
  '.obbbbbbo.',
  '..oo..oo..',
];
const GOB = [
  'o........o',
  'go......og',
  'oggggggggo',
  'ggrggggrgg',
  'oggggggggo',
  '.oggwwggo.',
  '..oggggo..',
  '.kkkkkkkk.',
  '.gg....gg.',
];
const TOMB = [
  '..oooo..',
  '.occcco.',
  'occcccco',
  'occkkcco',
  'ockkkkco',
  'occkkcco',
  'occcccco',
  'occcccco',
  'oooooooo',
];
const BASE = { o: '#1b1420', s: '#f6cfa6', e: '#2a1a1a', w: '#fff8e0', r: '#ff3b2f', k: '#6b4a2a', c: '#9a9aa6', g: '#5cb84a' };
const LOOK = {
  황금독수리: { body: HERO, m: '#f2c230', p: '#e0342a', c: '#b8282a', a: '#e8b02e', b: '#9c6a12', l: '#5a3a1a', f: '#3a2410', tag: '#ffd75a' },
  cathy: { body: HUMAN, h: '#4a2e1c', a: '#c9b78e', b: '#9a8660', l: '#7a6a4c', f: '#4a3a2a', tag: '#ff9fc8' },
  하늘검: { body: HERO, m: '#b9c8da', p: '#2c5fb0', c: '#2c5fb0', a: '#5d84c4', b: '#344f80', l: '#2a2f45', f: '#1a1d2c', tag: '#9cc4ff' },
  루나: { body: MAGE, h: '#7a3fd0', a: '#6a3fb8', b: '#3d2270', l: '#2a1846', f: '#1a1030', tag: '#d6b0ff' },
};
const HAIR = ['#2a1a12', '#6a3a1a', '#c48a3a', '#e8d070', '#3a3a6a', '#a02a2a', '#1a1a1a', '#d0d0d8'];
const CLOTH = ['#3a7ad0', '#d04a4a', '#3aa060', '#d09a2a', '#8a4ad0', '#2aa0a8', '#c0507a', '#6a6a7a', '#e07a2a'];
function lookOf(name) {
  if (LOOK[name]) return LOOK[name];
  const r = rng(hash(name)), pick = a => a[Math.floor(r() * a.length)];
  const a = pick(CLOTH), kind = r();
  return { body: kind < .3 ? HERO : kind < .5 ? MAGE : HUMAN, h: pick(HAIR), m: pick(['#b9c8da', '#8a8a96', '#d0a040', '#6a7a9a']), p: pick(CLOTH), c: pick(CLOTH), a, b: shade(a, -.35), l: '#3a2a20', f: '#22180f', tag: '#ffffff' };
}
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
  return '#' + ((f(r) << 16) | (f(g) << 8) | f(b)).toString(16).padStart(6, '0');
}
function sprite(c, rows, pal, x, y, flip, flash, step = 0, sc = 1) {
  const w = rows[0].length, h = rows.length, x0 = Math.round(x - w * sc / 2), y0 = Math.round(y - h * sc);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    // 걷는 중이면 발 한쪽을 들어 올린다
    if (step && j === h - 1 && (step === 1 ? i < w / 2 : i >= w / 2)) continue;
    const ch = rows[j][flip ? w - 1 - i : i]; if (ch === '.') continue;
    c.fillStyle = flash ? '#ffffff' : (pal[ch] || BASE[ch] || '#f0f');
    c.fillRect(x0 + i * sc, y0 + j * sc, sc, sc);
  }
}
// 날개 (스킨)
function wings(c, x, y, t, col) {
  const f = Math.floor(t / 260) % 2;
  for (let k = 0; k < 5; k++) { c.fillStyle = k % 2 ? col : shade(col, -.15); c.fillRect(x - 6 - k, y - 11 + k - f, 2, 4 - (k > 3)); c.fillRect(x + 5 + k, y - 11 + k - f, 2, 4 - (k > 3)); }
}
// 효과음: 작은 칩튠. 처음 누를 때 켜진다
const SND = { mute: (() => { try { return localStorage.getItem('cathy.dsg.mute') === '1'; } catch { return false; } })() };
let AC = null;
function tone(f, d, type = 'square', v = .05, slide = 0, at = 0) {
  if (SND.mute) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime + at, o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + .02);
  } catch {}
}
const sfx = {
  hit: () => tone(260, .07, 'square', .04, .5),
  crit: () => { tone(520, .06, 'square', .05, .6); tone(180, .12, 'sawtooth', .03, .5, .03); },
  kill: () => { tone(660, .06, 'triangle', .06); tone(880, .08, 'triangle', .06, 1, .06); },
  coin: () => { tone(988, .05, 'square', .035); tone(1319, .12, 'square', .035, 1, .05); },
  lvl: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, .12, 'triangle', .06, 1, i * .08)),
  revive: () => tone(330, .35, 'sine', .07, 3),
  die: () => tone(392, .45, 'triangle', .06, .35),
  skill: () => { tone(110, .3, 'sawtooth', .05, .4); tone(880, .2, 'square', .03, .3, .02); },
  boss: () => [196, 185, 175].forEach((f, i) => tone(f, .2, 'sawtooth', .04, 1, i * .2)),
  pop: () => tone(200 + Math.random() * 200, .25, 'triangle', .025, .3),
  blip: () => tone(880, .09, 'square', .04),
  buy: () => [784, 988, 1175].forEach((f, i) => tone(f, .08, 'square', .035, 1, i * .06)),
  quest: () => [659, 784, 988, 1319].forEach((f, i) => tone(f, .1, 'triangle', .05, 1, i * .07)),
  ouch: () => tone(150, .12, 'square', .04, .6),
};
function sndBtn() {
  const b = el('button', 'dsg-snd', SND.mute ? '♪ OFF' : '♪ ON');
  b.addEventListener('click', e => { e.stopPropagation(); SND.mute = !SND.mute; try { localStorage.setItem('cathy.dsg.mute', SND.mute ? '1' : '0'); } catch {} document.querySelectorAll('.dsg-snd').forEach(x => x.textContent = SND.mute ? '♪ OFF' : '♪ ON'); if (!SND.mute) sfx.blip(); });
  return b;
}

/* ───────── 맵 ───────── */
const px = (c, col, x, y, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x | 0, y | 0, w, h); };
function disc(c, cx, cy, r, col) { c.fillStyle = col; for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); c.fillRect(cx - w, cy + y, w * 2 + 1, 1); } }
function specks(c, seed, n, cols, y0 = 0, y1 = H) { const r = rng(seed); for (let k = 0; k < n; k++) px(c, cols[k % cols.length], r() * W, y0 + r() * (y1 - y0)); }
function tree(c, x, y) { px(c, '#5a3a1e', x - 1, y - 6, 3, 7); disc(c, x, y - 11, 7, '#2f7a34'); disc(c, x - 2, y - 13, 4, '#48a046'); px(c, '#1b1420', x - 3, y, 7, 1); }
function house(c, x, y, roof) {
  px(c, '#e9d6ae', x + 2, y + 12, 26, 16); px(c, '#c9b58e', x + 2, y + 26, 26, 2);
  for (let k = 0; k < 8; k++) px(c, k % 2 ? roof : shade(roof, -.2), x + k, y + 12 - k * 1.5, 30 - k * 2, 2);
  px(c, '#6a4428', x + 12, y + 18, 6, 10); px(c, '#ffd27a', x + 16, y + 23, 1, 1);
  px(c, '#7ec0f0', x + 5, y + 16, 5, 5); px(c, '#7ec0f0', x + 21, y + 16, 5, 5); px(c, '#fff', x + 5, y + 16, 2, 1); px(c, '#fff', x + 21, y + 16, 2, 1);
}
function sky(c, y1, top, bot, night, t) {
  for (let y = 0; y < y1; y++) { const k = y / y1; const a = parseInt(top.slice(1), 16), b = parseInt(bot.slice(1), 16);
    const m = s => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k); c.fillStyle = `rgb(${m(16)},${m(8)},${m(0)})`; c.fillRect(0, y, W, 1); }
  if (night) { const r = rng(99); for (let k = 0; k < 40; k++) { const x = r() * W, y = r() * y1 * .8; px(c, (Math.floor(t / 400) + k) % 9 ? '#fff' : '#8ab', x, y); } }
}
const MAPS = {
  village(c, t, o) {
    px(c, '#5fa84e', 0, 0, W, H); specks(c, 11, 260, ['#4e9440', '#78bf5c', '#6ab454']);
    px(c, '#c9b48a', 62, 110, 20, 34); specks(c, 5, 30, ['#b49c70'], 110, 144);
    disc(c, 72, 84, 34, '#cfc3a6');
    for (let y = 50; y < 120; y += 7) for (let x = 38; x < 108; x++) { const dx = x - 72, dy = y - 84; if (dx * dx + dy * dy < 34 * 34) px(c, '#bdb091', x, y); }
    disc(c, 72, 84, 14, '#7e7e8a'); disc(c, 72, 84, 11, '#3f8fd8');
    for (let k = 0; k < 8; k++) { const a = t / 700 + k * .8, rr = 4 + (k % 3) * 2.5; px(c, '#bfe3ff', 72 + Math.cos(a) * rr, 84 + Math.sin(a) * rr * .7, 2, 1); }
    px(c, '#a8a8b4', 70, 76, 4, 9); px(c, '#d8f0ff', 71, 70 + (Math.floor(t / 200) % 3), 2, 6);
    house(c, 4, 8, '#b4483a'); house(c, 108, 8, '#3a6ab4'); house(c, 56, -2, '#8a5aa8');
    tree(c, 14, 64); tree(c, 132, 66); tree(c, 18, 128); tree(c, 128, 130); tree(c, 44, 30); tree(c, 102, 34);
    [[40, 116], [104, 116]].forEach(([x, y]) => { px(c, '#3a3a44', x, y - 14, 2, 14); px(c, o.night || o.dusk ? '#ffd86a' : '#e8e0b0', x - 1, y - 17, 4, 3); });
    if (o.dusk) { c.fillStyle = 'rgba(70,40,90,.38)'; c.fillRect(0, 0, W, H); specks(c, 3, 60, ['#3d6a34', '#6a5a3a'], 40, 144); }
    if (o.night) { c.fillStyle = 'rgba(10,12,48,.5)'; c.fillRect(0, 0, W, H); [[40, 99], [104, 99]].forEach(([x, y]) => { c.fillStyle = 'rgba(255,210,110,.18)'; disc(c, x, y, 12, 'rgba(255,210,110,.14)'); }); }
  },
  hill(c, t, o) {
    o.night ? sky(c, 100, '#0b1030', '#3a3a7a', 1, t) : sky(c, 100, '#ffb86b', '#8a5ca8', 0, t);
    if (!o.night) disc(c, 104, 70, 10, '#ffe6a8');
    const r = rng(4); for (let k = 0; k < 26; k++) { const x = r() * W, h = 3 + r() * 8; px(c, '#2a2440', x, 92 - h, 4 + r() * 4, h + 4); if (k % 2) px(c, '#ffd86a', x + 1, 90 - h / 2, 1, 1); }
    for (let x = 0; x < W; x++) { const y = 96 + Math.round(6 * Math.sin(x / 26) + 3 * Math.sin(x / 9)); px(c, '#3f7a38', x, y, 1, H - y); px(c, '#5aa04a', x, y, 1, 2); }
    specks(c, 8, 90, ['#4f8f43', '#6ab454', '#e8d870', '#f0a0c0'], 104, 144);
    tree(c, 122, 112); px(c, '#6a4428', 30, 114, 22, 3); px(c, '#6a4428', 32, 117, 2, 5); px(c, '#6a4428', 48, 117, 2, 5);
  },
  cave(c, t) {
    px(c, '#3a3128', 0, 0, W, H); specks(c, 21, 300, ['#4a3f33', '#2c251e', '#43392d']);
    px(c, '#1e1813', 0, 0, W, 26); const r = rng(6); for (let k = 0; k < 18; k++) disc(c, r() * W, 22 + r() * 6, 3 + r() * 5, '#2a221b');
    px(c, '#1e1813', 0, 0, 8, H); px(c, '#1e1813', 136, 0, 8, H);
    [[22, 30], [122, 30], [22, 100], [122, 100]].forEach(([x, y], i) => {
      disc(c, x, y - 6, 18, 'rgba(255,160,60,.06)'); px(c, '#5a3a1e', x - 1, y - 6, 2, 8);
      const f = (Math.floor(t / 120) + i) % 3; px(c, '#ff7a1a', x - 2, y - 10, 4, 4); px(c, '#ffd040', x - 1, y - 11 - f, 2, 3);
    });
    [[50, 120], [96, 60], [30, 70]].forEach(([x, y]) => { px(c, '#e8e0cc', x, y, 5, 1); px(c, '#e8e0cc', x - 1, y - 1, 1, 3); px(c, '#e8e0cc', x + 5, y - 1, 1, 3); });
    px(c, '#0e0b08', 60, 132, 24, 12); disc(c, 72, 132, 12, '#0e0b08');
  },
  guild(c, t) {
    px(c, '#5a3a26', 0, 0, W, 44); for (let x = 0; x < W; x += 9) px(c, '#4a2e1e', x, 0, 1, 44);
    px(c, '#2a3f8a', 58, 4, 28, 30); for (let k = 0; k < 4; k++) px(c, '#2a3f8a', 58 + k * 7, 34, 4, 3);
    disc(c, 72, 17, 6, '#ffd24a'); disc(c, 72, 17, 3, '#2a3f8a'); px(c, '#ffd24a', 71, 6, 2, 22); px(c, '#ffd24a', 61, 16, 22, 2);
    px(c, '#9a6a3e', 0, 44, W, 100); for (let y = 44; y < H; y += 8) { px(c, '#8a5c34', 0, y, W, 1); for (let x = (y / 8 % 2) * 12; x < W; x += 24) px(c, '#8a5c34', x, y, 1, 8); }
    px(c, '#6a4022', 26, 72, 92, 14); px(c, '#7d4c28', 26, 72, 92, 4); px(c, '#4a2c16', 30, 86, 3, 6); px(c, '#4a2c16', 111, 86, 3, 6);
    [[40, 72], [72, 72], [104, 72]].forEach(([x, y], i) => { px(c, '#f0e8d0', x, y - 5, 2, 5); px(c, (Math.floor(t / 150) + i) % 2 ? '#ffd040' : '#ff8a20', x, y - 8, 2, 3); });
    [[14, 30], [130, 30]].forEach(([x, y]) => { px(c, '#3a2416', x - 6, y - 10, 12, 22); px(c, '#7ec0f0', x - 4, y - 8, 8, 8); });
  },
  square(c, t) {
    sky(c, 64, '#0a0e2c', '#2b2a5e', 1, t);
    const r = rng(3); for (let x = 0; x < W; x += 6) { const h = 6 + Math.floor(r() * 10); px(c, '#171836', x, 64 - h, 6, h); }
    px(c, '#171836', 56, 26, 32, 38); px(c, '#171836', 52, 20, 6, 44); px(c, '#171836', 86, 20, 6, 44); px(c, '#171836', 68, 14, 8, 12);
    for (let k = 0; k < 4; k++) px(c, '#ffd86a', 60 + k * 7, 40, 2, 3);
    px(c, '#b9ad94', 0, 64, W, 80); for (let y = 64; y < H; y += 8) px(c, '#a89c82', 0, y, W, 1); for (let x = 0; x < W; x += 12) px(c, '#a89c82', x, 64, 1, 80);
    for (let x = 0; x < W; x += 6) { const y = 66 + Math.round(3 * Math.sin(x / 14)); px(c, ['#ff5a5a', '#ffd84a', '#5ad1ff', '#b77bff'][(x / 6 + Math.floor(t / 500)) % 4], x, y, 2, 2); }
  },
  black(c) { px(c, '#000', 0, 0, W, H); },
};
const SPOTS = {
  village: [[60, 104], [84, 104], [72, 124], [44, 96], [100, 96], [34, 128], [110, 128]],
  hill: [[62, 118], [80, 120], [44, 126], [100, 126]],
  cave: [[62, 104], [82, 108], [72, 124], [48, 118]],
  guild: [[72, 106], [52, 102], [92, 102], [36, 120], [108, 120], [72, 128]],
  square: [[64, 108], [82, 110], [48, 98], [98, 98], [72, 124], [40, 120], [106, 122]],
  black: [[72, 100]],
};
const MINY = { village: 50, hill: 108, cave: 40, guild: 96, square: 80, black: 0 };

/* ───────── 월드 ───────── */
function World(stage, map, opt = {}) {
  const cv = el('canvas'); cv.width = W; cv.height = H; stage.prepend(cv);
  const c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
  const ov = $('.dsg-ov', stage);
  const w = { map, opt, actors: [], parts: [], fwUntil: 0, dead: false, t: 0, onTick: null, cv, ov, shakeUntil: 0, shakeAmp: 0, flashUntil: 0 };
  w.add = (name, x, y, extra = {}) => {
    const a = { name, x, y, tx: x, ty: y, flip: false, kind: 'char', hp: 1, ...extra };
    if (a.kind === 'char') { a.look = extra.look || lookOf(name); a.tag = el('span', 'dsg-tag' + (extra.ghost ? ' ghost' : ''), esc(extra.label || name)); a.tag.style.color = a.look.tag; ov.appendChild(a.tag); }
    w.actors.push(a); return a;
  };
  w.remove = a => { a.tag && a.tag.remove(); a.bub && a.bub.remove(); w.actors = w.actors.filter(x => x !== a); };
  w.find = n => w.actors.find(a => a.name === n);
  w.bubble = (a, text) => {
    if (!a || !a.tag) return;
    a.bub && a.bub.remove();
    const b = el('div', 'dsg-bub', esc(text.length > 34 ? text.slice(0, 33) + '…' : text)); ov.appendChild(b); a.bub = b; a.bubT = w.t + 2000 + text.length * 45;
  };
  w.firework = (n = 1) => { for (let k = 0; k < n; k++) { const x = 16 + Math.random() * 112, y = 12 + Math.random() * 40, col = ['#ff5a5a', '#ffd84a', '#5ad1ff', '#b77bff', '#7dff8a', '#ffffff'][Math.floor(Math.random() * 6)];
    for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, s = 18 + Math.random() * 14; w.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1.4, col, g: 14 }); } sfx.pop(); } };
  w.poof = (x, y, col = '#e8f0e0', n = 10) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = 8 + Math.random() * 16; w.parts.push({ x, y: y - 5, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 6, life: .5, col, g: 30 }); } };
  w.slash = (x, y, flip, col = '#ffffff') => { for (let i = 0; i < 9; i++) { const a = (flip ? Math.PI : 0) + (i / 8 - .5) * 2.2; w.parts.push({ x: x + Math.cos(a) * 7, y: y - 6 + Math.sin(a) * 7, vx: Math.cos(a) * 10, vy: Math.sin(a) * 10, life: .18, col, g: 0 }); } };
  w.ring = (x, y, r, col) => { for (let i = 0; i < 36; i++) { const a = i / 36 * 6.28; w.parts.push({ x, y: y - 4, vx: Math.cos(a) * r * 2.2, vy: Math.sin(a) * r * 1.3, life: .45, col, g: 0 }); } };
  w.shake = (ms = 220, amp = 2) => { w.shakeUntil = w.t + ms; w.shakeAmp = amp; };
  w.flash = (ms = 90) => { w.flashUntil = w.t + ms; };
  w.float = (x, y, text, cls = '') => { const f = el('span', 'dsg-float ' + cls, esc(text)); f.style.left = x / W * 100 + '%'; f.style.top = (y - 16) / H * 100 + '%'; ov.appendChild(f); setTimeout(() => f.remove(), 1100); };
  w.toLogical = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
  let last = performance.now();
  const draw = a => {
    const bob = a.walk ? (Math.floor(a.walk) % 2) : (Math.floor((w.t + hash(a.name) % 700) / 520) % 2);
    const step = a.walk ? 1 + (Math.floor(a.walk) % 2) : 0;
    if (a.kind === 'coin') { const y = a.y - 2 - Math.abs(Math.sin(w.t / 160 + a.x)) * 2; px(c, 'rgba(0,0,0,.25)', a.x - 2, a.y - 1, 4, 1); px(c, '#b8860b', a.x - 2, y - 2, 4, 4); px(c, '#ffd84a', a.x - 1, y - 2, 2, 3); px(c, '#fff6c0', a.x - 1, y - 2, 1, 1); return; }
    if (a.kind === 'potion') { const y = a.y - 2 - Math.abs(Math.sin(w.t / 180)) * 2; px(c, '#e8e0cc', a.x - 1, y - 6, 2, 1); px(c, '#ff4a6a', a.x - 2, y - 5, 4, 4); px(c, '#ffc0cc', a.x - 1, y - 4, 1, 1); return; }
    const sc = a.big ? 2 : 1;
    px(c, 'rgba(0,0,0,.25)', a.x - 4 * sc, a.y - 1, 8 * sc, 2);
    if (a.kind === 'gob') {
      const pal = { g: a.hit > w.t ? '#ffffff' : a.big ? '#3f8a3a' : '#5cb84a', k: a.big ? '#8a2a2a' : '#6b4a2a' };
      sprite(c, GOB, pal, a.x + (a.lunge > w.t ? (a.flip ? -2 : 2) : 0), a.y - bob, a.flip, false, 0, sc);
      if (a.big) { px(c, '#ffd24a', a.x - 6, a.y - 22, 12, 2); for (let k = 0; k < 3; k++) px(c, '#ffd24a', a.x - 6 + k * 5, a.y - 25, 2, 3); }
    }
    else if (a.dead) sprite(c, TOMB, {}, a.x, a.y);
    else {
      if (a.skin && a.skin.wing) wings(c, a.x, a.y - bob, w.t, a.skin.wing);
      const look = a.skin ? { ...a.look, ...a.skin.pal, body: a.skin.body || a.look.body } : a.look;
      sprite(c, look.body, look, a.x + (a.lunge > w.t ? (a.flip ? -2 : 2) : 0), a.y - bob, a.flip, a.hit > w.t, step);
      if (a.skin && a.skin.bow) { px(c, a.skin.bow, a.x - 3, a.y - 14 - bob, 2, 2); px(c, a.skin.bow, a.x + 1, a.y - 14 - bob, 2, 2); px(c, shade(a.skin.bow, -.3), a.x - 1, a.y - 13 - bob, 2, 1); }
      if (a.sit) px(c, '#1b1420', a.x - 3, a.y - 1, 6, 1);
    }
    if (a.tag) { a.tag.style.left = a.x / W * 100 + '%'; a.tag.style.top = (a.y - 16 * (a.big ? 1.6 : 1) - (a.dead ? -4 : 0)) / H * 100 + '%'; }
    if (a.bub) { if (w.t > a.bubT) { a.bub.remove(); a.bub = null; } else { a.bub.style.left = a.x / W * 100 + '%'; a.bub.style.top = (a.y - 22) / H * 100 + '%'; } }
    if (a.kind === 'gob' && a.maxhp) { const bw = a.big ? 20 : 10; px(c, '#2a0a0a', a.x - bw / 2, a.y - 12 * sc - (a.big ? 6 : 0), bw, 2); px(c, '#ff4a3a', a.x - bw / 2, a.y - 12 * sc - (a.big ? 6 : 0), bw * Math.max(0, a.hp) / a.maxhp, 2); }
    if (a.hpBar && a.maxhp) { px(c, '#0a1a0a', a.x - 5, a.y - 17, 10, 2); px(c, a.hp / a.maxhp < .3 ? '#ff4a3a' : '#5aff6a', a.x - 5, a.y - 17, 10 * Math.max(0, a.hp) / a.maxhp, 2); }
  };
  const frame = now => {
    if (w.dead) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now; w.t += dt * 1000;
    w.onTick && w.onTick(dt);
    const sh = w.shakeUntil > w.t ? w.shakeAmp : 0;
    c.setTransform(1, 0, 0, 1, sh ? Math.round((Math.random() - .5) * 2 * sh) : 0, sh ? Math.round((Math.random() - .5) * 2 * sh) : 0);
    (MAPS[w.map] || MAPS.village)(c, w.t, w.opt);
    if (w.fwUntil > w.t && Math.random() < dt * 3.2) w.firework();
    for (const a of w.actors) {
      const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy), sp = a.speed || 34;
      if (d > .6) { const s = Math.min(d, sp * dt); a.x += dx / d * s; a.y += dy / d * s; if (Math.abs(dx) > .4) a.flip = dx < 0; a.walk = (a.walk || 0) + dt * 8; } else a.walk = 0;
      if (a.wander && d <= .6 && Math.random() < dt * .35) { a.tx = Math.max(10, Math.min(W - 10, a.x + (Math.random() - .5) * 40)); a.ty = Math.max(MINY[w.map] + 4, Math.min(H - 4, a.y + (Math.random() - .5) * 26));
        if (a.avoid && Math.hypot(a.tx - a.avoid.x, a.ty - a.avoid.y) < a.avoid.r) { a.tx = a.x; a.ty = a.y; } }
    }
    w.actors.slice().sort((p, q) => p.y - q.y).forEach(draw);
    w.parts = w.parts.filter(p => (p.life -= dt) > 0);
    for (const p of w.parts) { p.vx *= .97; p.vy = p.vy * .97 + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; px(c, p.col, p.x, p.y, p.life > .5 ? 2 : 1, p.life > .5 ? 2 : 1); }
    for (const s of w.shots || []) { px(c, '#ff9fd0', s.x - 1, s.y - 1, 3, 3); px(c, '#fff', s.x, s.y, 1, 1); }
    if (w.flashUntil > w.t) { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(0, 0, W, H); }
    if (w.hurtUntil > w.t) { c.fillStyle = 'rgba(255,0,0,.12)'; c.fillRect(0, 0, W, H); }
    c.setTransform(1, 0, 0, 1, 0, 0);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  w.destroy = () => { w.dead = true; };
  return w;
}

/* 장면 틀: 위쪽 지도 이름, 가운데 게임 화면, 아래 채팅창 */
function frame(cls, place) {
  const n = el('div', 'app dsg ' + cls);
  n.innerHTML = `<div class="dsg-top"><span class="dsg-logo">DRAGON SAGA</span><b class="dsg-place">${esc(place || '')}</b></div>
    <div class="dsg-stage"><div class="dsg-ov"></div><div class="dsg-cap"></div><div class="dsg-blk"></div></div>
    <div class="dsg-log"></div>`;
  $('.dsg-top', n).appendChild(sndBtn());
  return n;
}
function logLine(n, cls, html) {
  const log = $('.dsg-log', n); const p = el('p', cls, html); log.appendChild(p);
  while (log.children.length > 40) log.firstElementChild.remove();
  log.scrollTop = log.scrollHeight; return p;
}
const NICK = { 성화: '황금독수리' };

/* ───────── 이야기 속 게임 장면 ───────── */
// actors: ['황금독수리', 'cathy', '*8'] (*숫자 = 지나가는 사람들)
function scene({ place, map, actors = [], opt = {} }) {
  const n = frame('story', place);
  const stage = $('.dsg-stage', n);
  const w = World(stage, map, opt);
  const spots = SPOTS[map] || SPOTS.village;
  let k = 0;
  actors.forEach(name => {
    const m = name.match(/^\*(\d+)$/);
    if (m) { const r = rng(hash(place)), av = { x: spots[0][0] + 10, y: spots[0][1], r: 30 };
      for (let i = 0; i < +m[1]; i++) { let x, y, t = 0; do { x = 12 + r() * 120; y = MINY[map] + 8 + r() * (H - MINY[map] - 12); } while (Math.hypot(x - av.x, y - av.y) < av.r && t++ < 20);
        w.add(CROWD[i % CROWD.length], x, y, { wander: 1, speed: 12, ghost: 1, avoid: av }); } return; }
    const [x, y] = spots[k++ % spots.length]; w.add(name, x, y);
  });
  const ctl = {
    node: n, world: w,
    say(who, text, mode) {
      const nick = NICK[who] || who; let a = w.find(nick);
      if (!a && mode !== 'whisper') { const [x, y] = spots[k++ % spots.length]; a = w.add(nick, x, y); }
      if (mode === 'whisper') logLine(n, 'wh', `<b>[귓속말] ${esc(nick)}</b> : ${esc(text)}`);
      else logLine(n, who === '성화' ? 'me' : '', `<b>${who === '성화' ? '<i class="mic"></i>' : ''}${esc(nick)}</b> : ${esc(text)}`);
      if (mode !== 'whisper') w.bubble(a, text);
    },
    typing(who) { const p = logLine(n, 'typing', `${esc(NICK[who] || who)}님이 입력 중<i>.</i><i>.</i><i>.</i>`); return () => p.remove(); },
    sys(text) {
      logLine(n, 'sys', esc(text));
      if (/^\d+$/.test(text)) { sfx.blip(); const c = el('div', 'dsg-count', text); stage.appendChild(c); setTimeout(() => c.remove(), 900); }
    },
    cap(text, think) {
      const cap = $('.dsg-cap', n); const p = el('p', think ? 'think' : ''); cap.appendChild(p);
      while (cap.children.length > 2) cap.firstElementChild.remove();
      return p;
    },
    clearCap() { $('.dsg-cap', n).innerHTML = ''; },
    enter(name) { if (!w.find(name)) { const [x, y] = spots[k++ % spots.length]; const a = w.add(name, x, y + 30); a.ty = y; a.x = x; a.y = H + 10; } },
    leave(name) { const a = w.find(name); if (a) { w.poof(a.x, a.y, '#cfe6ff', 14); w.remove(a); } },
    fx(name) {
      if (name === '폭죽') { w.fwUntil = w.t + 9000; w.firework(3); }
      else if (name === '폭죽 조금') { w.firework(2); setTimeout(() => w.firework(1), 500); }
      else if (name === '레벨업') { const a = w.find('cathy') || w.actors[0]; if (a) { w.float(a.x, a.y, 'LEVEL UP!', 'lv'); w.poof(a.x, a.y, '#ffd84a', 24); sfx.lvl(); } }
      else if (name === '고블린') { for (let i = 0; i < 4; i++) { const g = w.add('고블린' + i, 30 + i * 28, 50 + (i % 2) * 14, { kind: 'gob', wander: 1, speed: 10 }); g.hp = g.maxhp = 3; } }
      else if (name === '사냥') {
        const hero = w.find('황금독수리'), gobs = w.actors.filter(a => a.kind === 'gob');
        gobs.forEach((g, i) => setTimeout(() => { if (w.dead || !hero) return; hero.tx = g.x - 8; hero.ty = g.y; setTimeout(() => { hero.lunge = w.t + 200; g.hit = w.t + 160; w.slash(g.x - 4, g.y, false); sfx.kill(); w.shake(120, 1); w.poof(g.x, g.y, '#cfe8c0', 14); w.remove(g); w.float(g.x, g.y, '+EXP', 'xp'); }, 700); }, i * 900));
      }
      else if (name === '사망') { const a = w.find('cathy'); if (a) { a.dead = true; w.poof(a.x, a.y, '#ffffff', 10); sfx.die(); } }
      else if (name === '부활') { const a = w.find('cathy'); if (a) { a.dead = false; w.poof(a.x, a.y, '#ffe9a0', 16); w.ring(a.x, a.y, 8, '#ffe9a0'); sfx.revive(); } }
      else if (name === '암전') { w.fwUntil = 0; sfx.die(); n.classList.add('cut'); $('.dsg-blk', n).innerHTML = '<p>서버와의 연결이 끊어졌습니다.</p><small>[ 확인 ]</small>'; }
      else if (name === '밤') { w.opt.night = 1; }
      else if (name === '폐허') { w.opt.dusk = 1; }
    },
    destroy() { w.destroy(); },
  };
  return ctl;
}
const CROWD = ['쿠키몬스터', '김치전사', '냥냥펀치', '대마법사', '초보에요', '힐러구함', '도적왕', '라면먹고갈래', '감자도리', '흑염룡', '별빛기사', '치킨은사랑', '공대장', '파티구함', '방구석전사', '월요병', '레이드가자'];

/* ───────── 사진 앱용 스크린샷 ───────── */
const thumbs = {};
function thumb(map, opt = {}) {
  const key = map + JSON.stringify(opt);
  if (thumbs[key]) return thumbs[key];
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  (MAPS[map] || MAPS.village)(c, 1000, opt);
  const r = rng(hash(map));
  const names = map === 'black' ? [] : ['황금독수리', map === 'guild' ? '하늘검' : 'cathy', CROWD[Math.floor(r() * CROWD.length)]];
  names.forEach((nm, i) => { const [x, y] = (SPOTS[map] || SPOTS.village)[i]; px(c, 'rgba(0,0,0,.25)', x - 4, y - 1, 8, 2); const l = lookOf(nm); sprite(c, l.body, l, x, y, i % 2); });
  return (thumbs[key] = cv.toDataURL());
}

/* ───────── 직접 하는 드래곤사가 ───────── */
// era: 'old'(2013~2015, 케이시를 만나기 전) · 'cathy'(2016~2017) · 'ruin'(2018, 텅 빈 서버) · 'revive'(2026 부활 이벤트)
const LINES = {
  cathy: ['네', '대박', '고맙습니다', '오', '황독님', 'ㅋㅋ', '이거 어떻게 해요?', '오늘 점심 김치볶음밥', '밖에 비 와요', '길드장님 오지랖 너무 심해요', '스킨 바꾸는 법 모름', '그렇구나', '고블린 귀여움', '저 레벨 언제 올라요'],
  ruin: ['안녕하세요', '사람 진짜 없네요', '네', '오늘도 둘이네요', 'ㅋㅋ', '수리님 오늘도 계시네요', '저 점심 먹고 옴', '여기 노을 예뻐요'],
  revive: ['혀엉', '형 타자 느린 거 아니거든 나', '배고파', '나 100렙이다', '형 이거 나 줘', '이따 치킨 시킬까', '형 아직도 황금독수리야?ㅋㅋ', '형 옆에 있어'],
  reply: ['네', '그렇구나', 'ㅋㅋ', '대박', '오', '아하'],
  emote: { '♥': ['♥', '...네', '오'], 'ㅋㅋ': ['ㅋㅋ', 'ㅋㅋㅋ'], '손인사': ['안녕하세요', '하이'], '앉기': ['...', '노을 좋네요'] },
  emote26: { '♥': ['♥♥', '형 뭐야ㅋㅋ', '나도'], 'ㅋㅋ': ['ㅋㅋㅋㅋ', '왜 웃어'], '손인사': ['혀엉', 'ㅎㅇ'], '앉기': ['형 옆자리 내 거', '...좋다'] },
};
// 상점: 케이시는 스킨 바꾸는 법을 몰랐다. 대신 사서 입혀 줄 수 있다
const SKINS = [
  { id: 'base', name: '초보자 옷', price: 0, pal: {} },
  { id: 'pink', name: '분홍 원피스', price: 120, pal: { a: '#ff8fbf', b: '#d0588f' }, bow: '#ff5a9a', say: ['오', '이거 어떻게 바꾼 거예요?'], say26: ['형 이거 분홍이잖아', '...귀엽긴 하네'] },
  { id: 'mage', name: '별빛 마법사 로브', price: 300, body: MAGE, pal: { h: '#2a2a7a', a: '#3e4ad0', b: '#232a80', l: '#1a1d4a', f: '#10122c' }, say: ['대박', '마법사 같아요'], say26: ['나 원래 마법사였잖아', '형 센스 무엇'] },
  { id: 'wing', name: '천사 날개', price: 800, pal: { a: '#fffbea', b: '#e8d9a8' }, wing: '#ffffff', say: ['날개...', '황독님 이거 비싼 거 아니에요?'], say26: ['형 이거 그때 사 주고 싶었던 거지', '...고마워'] },
  { id: 'gold', name: '황금 독수리 투구 (커플)', price: 1500, body: HERO, pal: { m: '#f2c230', p: '#ff9fc8', c: '#ff7ab0', a: '#e8b02e', b: '#9c6a12' }, say: ['황독님이랑 똑같아요', '...좋아요'], say26: ['커플템이네', '형 이거 7년 걸렸다'] },
];
const QUESTS = [
  { id: 'gob15', text: '고블린 15마리 사냥', goal: 15, gold: 60 },
  { id: 'rev3', text: 'cathy 부활시키기 3번', goal: 3, gold: 40, cathy: 1 },
  { id: 'talk3', text: '언덕에서 cathy에게 말 걸기 3번', goal: 3, gold: 30, cathy: 1 },
  { id: 'boss', text: '고블린 대장 처치', goal: 1, gold: 200 },
  { id: 'gift', text: 'cathy에게 스킨 선물하기', goal: 1, gold: 0, title: '키다리 아저씨', cathy: 1 },
];
function play({ year, ch, done, onHome, toast, ai }) {
  const era = year <= 2015 ? 'old' : year <= 2017 ? 'cathy' : year <= 2018 ? 'ruin' : 'revive';
  const hasCathy = era === 'cathy' || era === 'ruin' || (era === 'revive' && done);
  const SAVE = 'cathy.dsg.v1';
  const sv = (() => { try { return JSON.parse(localStorage.getItem(SAVE)) || {}; } catch { return {}; } })();
  const put = () => { try { localStorage.setItem(SAVE, JSON.stringify(sv)); } catch {} };
  sv.kills = sv.kills || 0; sv.gold = sv.gold ?? 50; sv.owned = sv.owned || ['base']; sv.skin = sv.skin || 'base'; sv.q = sv.q || {}; sv.qd = sv.qd || {}; sv.pot = sv.pot ?? 2; sv.total = sv.total || 0;
  const cathyLv = () => (era !== 'cathy' || ch >= 3) ? 100 : Math.min(100, Math.floor(10 + 90 * Math.pow(Math.min(1, sv.kills / 45), .75)));
  const myLv = era === 'old' ? (year <= 2013 ? 212 : 953) : era === 'cathy' ? 987 : 999;
  const r26 = era === 'revive';

  const n = frame('play', '');
  n.insertAdjacentHTML('afterbegin', `<header class="dsg-hd"><button class="dsg-x" data-x="home">홈</button>
    <span class="dsg-me"><b>황금독수리</b> Lv.${myLv}<i class="hp"><i></i></i></span>
    <span class="dsg-gold">G <em>0</em></span>
    ${hasCathy ? `<span class="dsg-ca"><b>cathy</b> Lv.<em>${cathyLv()}</em><i class="xp"><i></i></i></span>` : '<span class="dsg-ca off">cathy · 오프라인</span>'}</header>`);
  $('.dsg-hd', n).appendChild(sndBtn());
  n.insertAdjacentHTML('beforeend', `<div class="dsg-maps">${[['village', '마을'], ['cave', '지하굴'], ['hill', '언덕'], ...(r26 ? [['square', '광장']] : [])].map(([k, l]) => `<button data-map="${k}">${l}</button>`).join('')}</div>
    <div class="dsg-act">
      <button data-a="skill" class="sk"><b>일격</b><i class="cd"></i></button>
      <button data-a="pot">포션 <em>0</em></button>
      ${['♥', 'ㅋㅋ', '손인사', '앉기'].map(e => `<button data-e="${e}">${e}</button>`).join('')}
      <button data-a="shop">상점</button><button data-a="quest">퀘스트<i class="dot"></i></button>
    </div>
    <form class="dsg-in"><input maxlength="60" placeholder="${hasCathy ? 'cathy에게 말하기' : '채팅'}" autocomplete="off" enterkeyhint="send"><button>전송</button></form>`);
  const stage = $('.dsg-stage', n);
  const w = World(stage, 'village', era === 'ruin' ? { dusk: 1 } : {});
  const ctl = { node: n, destroy: () => w.destroy() };
  const say = (cls, html) => logLine(n, cls, html);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  let hero, cathy, target = null, atkT = 0, castT = 0, chatT = 0, typing = null, skillT = 0, bossOn = false, sinceBoss = sv.kills % 12;
  let tok = 0;
  const skinOf = id => SKINS.find(s => s.id === id) || SKINS[0];

  /* 화면 숫자들 */
  function hud() {
    $('.dsg-gold em', n).textContent = sv.gold.toLocaleString();
    $('[data-a=pot] em', n).textContent = sv.pot;
    const hb = $('.dsg-me .hp i', n); if (hb && hero) hb.style.width = Math.max(0, hero.hp / hero.maxhp * 100) + '%';
    const ready = QUESTS.some(q => (!q.cathy || hasCathy) && !sv.qd[q.id] && (sv.q[q.id] || 0) >= q.goal);
    $('[data-a=quest] .dot', n).style.display = ready ? 'block' : 'none';
  }
  function quest(id, k = 1) {
    const q = QUESTS.find(x => x.id === id); if (!q || sv.qd[id] || (q.cathy && !hasCathy)) return;
    const before = sv.q[id] || 0; sv.q[id] = Math.min(q.goal, before + k); put();
    if (before < q.goal && sv.q[id] >= q.goal) { say('sys', `[퀘스트 완료] ${q.text} — 퀘스트 창에서 보상을 받으세요.`); sfx.quest(); }
    hud();
  }
  function gain(g, x, y) { sv.gold += g; sv.total += g; put(); if (x != null) w.float(x, y - 4, `+${g}G`, 'gold'); hud(); }

  function setMap(map) {
    tok++; typing && typing();
    w.actors.slice().forEach(a => w.remove(a)); target = null; w.shots = []; bossOn = false;
    w.map = map; w.opt = era === 'ruin' && map === 'village' ? { dusk: 1 } : map === 'hill' && era !== 'old' ? { night: era === 'ruin' ? 1 : 0 } : map === 'square' ? { night: 1 } : {};
    $('.dsg-place', n).textContent = { village: r26 ? '시작의 마을 · 부활 이벤트' : era === 'ruin' ? '시작의 마을 · 접속자 23명' : '시작의 마을', cave: '고블린 지하굴', hill: '노을 언덕', square: '왕성 앞 광장 · 부활 축제' }[map];
    [...n.querySelectorAll('[data-map]')].forEach(b => b.classList.toggle('on', b.dataset.map === map));
    $('[data-a=shop]', n).disabled = map !== 'village';
    const [hx, hy] = SPOTS[map][0];
    hero = w.add('황금독수리', hx, hy, { speed: 44, maxhp: 100, hpBar: map === 'cave', label: sv.title ? `[${sv.title}] 황금독수리` : '' });
    hero.hp = sv.hp != null && map === 'cave' ? Math.max(30, sv.hp) : 100;
    if (hasCathy) { cathy = w.add('cathy', hx + 16, hy + 4, { speed: 30 }); cathy.hp = 1; cathy.skin = skinOf(sv.skin); } else cathy = null;
    const many = map === 'village' ? (era === 'old' || era === 'cathy' ? 12 : r26 ? 18 : 2) : map === 'square' ? 22 : map === 'cave' && era !== 'ruin' ? 2 : 0;
    const r = rng(hash(map + era));
    for (let i = 0; i < many; i++) w.add(CROWD[i % CROWD.length], 14 + r() * 116, MINY[map] + 6 + r() * (H - MINY[map] - 12), { wander: 1, speed: 14 });
    if (map === 'village') { const m = w.add('상인 할아범', 112, 46, { look: { ...lookOf('상인'), body: HUMAN, h: '#d0d0d8', a: '#7a4a2a', b: '#5a3418', tag: '#ffd27a' } }); m.npc = 'shop'; }
    if (map === 'cave') for (let i = 0; i < 4; i++) spawn();
    if (map === 'square') w.fwUntil = w.t + 99999999; else w.fwUntil = 0;
    hud();
  }
  function spawn(big) {
    if (w.dead || w.map !== 'cave') return;
    const g = w.add(big ? '고블린 대장' : '고블린', big ? 72 : 20 + Math.random() * 104, big ? 50 : 44 + Math.random() * 40, { kind: 'gob', wander: 1, speed: big ? 9 : 12, big: !!big });
    g.hp = g.maxhp = big ? 28 : 3;
    if (big) { bossOn = true; sfx.boss(); w.shake(500, 2); say('sys', '[경고] 고블린 대장이 나타났습니다! 「일격」을 써 보세요.'); }
  }
  function drop(x, y, big) {
    const k = big ? 8 : 1 + (Math.random() < .5);
    for (let i = 0; i < k; i++) w.add('coin', x + (Math.random() - .5) * 14, y + (Math.random() - .5) * 8, { kind: 'coin', v: big ? 15 : 2 + Math.floor(Math.random() * 5) });
    if (Math.random() < (big ? 1 : .08)) w.add('potion', x + 4, y + 2, { kind: 'potion' });
  }
  function kill(g) {
    w.poof(g.x, g.y, g.big ? '#ffd24a' : '#cfe8c0', g.big ? 40 : 14); w.remove(g); if (target === g) target = null;
    sfx.kill(); drop(g.x, g.y, g.big); quest('gob15');
    if (g.big) { bossOn = false; quest('boss'); w.shake(400, 3); w.flash(140); say('sys', '고블린 대장을 쓰러뜨렸습니다!'); if (cathy && !cathy.dead) setTimeout(() => cathySay(r26 ? '형 멋있다' : '대박'), 500); }
    if (hasCathy && cathy && !cathy.dead && era === 'cathy') {
      const before = cathyLv(); sv.kills++; put(); const after = cathyLv();
      w.float(cathy.x, cathy.y, '+EXP', 'xp');
      if (after > before) { w.float(cathy.x, cathy.y - 6, 'LEVEL UP!', 'lv'); sfx.lvl(); w.poof(cathy.x, cathy.y, '#ffd84a', 20); $('.dsg-ca em', n).textContent = after; }
      if (after >= 100 && !sv.party) { sv.party = 1; put(); setTimeout(() => { say('sys', 'cathy님이 레벨 100을 달성했습니다!'); w.fwUntil = w.t + 8000; cathySay('고맙습니다'); setTimeout(() => cathySay('황독님 최고'), 4000); }, 600); }
      bar();
    } else { sv.kills++; put(); w.float(g.x, g.y, '+EXP', 'xp'); }
    if (!g.big && ++sinceBoss >= 12 && !bossOn) { sinceBoss = 0; setTimeout(() => spawn(true), 1200); }
    setTimeout(() => spawn(), 1600);
  }
  function hitGob(g, dmg, crit) {
    g.hit = w.t + 140; g.hp -= dmg;
    w.float(g.x + (Math.random() - .5) * 6, g.y - (g.big ? 18 : 4), crit ? `${dmg}!` : `${dmg}`, crit ? 'crit' : 'dmg');
    crit ? (sfx.crit(), w.shake(120, 1)) : sfx.hit();
    if (g.hp <= 0) kill(g);
  }
  function bar() { const b = $('.dsg-ca .xp i', n); if (b) b.style.width = (era === 'cathy' && ch < 3 ? (sv.kills % 5) / 5 * 100 : 100) + '%'; }
  function cathySay(text, slow = true) {
    if (!cathy || w.dead) return;
    typing && typing();
    const p = say('typing', 'cathy님이 입력 중<i>.</i><i>.</i><i>.</i>'); typing = () => { p.remove(); typing = null; };
    const my = tok;
    setTimeout(() => { if (w.dead || my !== tok) return; typing && typing(); say('', `<b style="color:#ff9fc8">cathy</b> : ${esc(text)}`); w.bubble(cathy, text); }, slow ? (r26 ? 600 + text.length * 120 : 900 + text.length * 260) : 400);
  }
  function revive() {
    cathy.dead = false; cathy.hp = 1; w.poof(cathy.x, cathy.y, '#ffe9a0', 18); w.ring(cathy.x, cathy.y, 8, '#ffe9a0'); sfx.revive();
    say('sys', 'cathy님이 부활했습니다.'); quest('rev3');
    setTimeout(() => cathySay(pick(r26 ? ['형 나 또 죽음', '살려줘서 고마워', 'ㅋㅋ'] : ['감사해요', '아 또 죽었네', '네'])), 700);
  }
  function heroDown() {
    say('sys', '황금독수리님이 쓰러졌습니다. 마을에서 다시 시작합니다.'); sfx.die(); w.flash(300);
    sv.hp = 100; put(); setTimeout(() => { if (!w.dead) { setMap('village'); intro('village'); } }, 900);
  }

  w.onTick = dt => {
    if (!hero) return;
    const gobs = w.actors.filter(a => a.kind === 'gob');
    // 줍기
    w.actors.filter(a => (a.kind === 'coin' || a.kind === 'potion') && Math.hypot(a.x - hero.x, a.y - hero.y) < 8).forEach(it => {
      w.remove(it);
      if (it.kind === 'coin') { gain(it.v, it.x, it.y); sfx.coin(); } else { sv.pot++; put(); w.float(it.x, it.y, '+포션', 'gold'); sfx.coin(); hud(); }
    });
    // 동전이 가까우면 자석처럼 끌려온다
    w.actors.filter(a => a.kind === 'coin').forEach(cn => { const d = Math.hypot(cn.x - hero.x, cn.y - hero.y); if (d < 22) { cn.x += (hero.x - cn.x) * dt * 4; cn.y += (hero.y - cn.y) * dt * 4; cn.tx = cn.x; cn.ty = cn.y; } });
    if (target && !w.actors.includes(target)) target = null;
    if (!target) target = gobs.find(g => Math.hypot(g.x - hero.x, g.y - hero.y) < 16) || null;
    if (target) {
      const d = Math.hypot(target.x - hero.x, target.y - hero.y), reach = target.big ? 16 : 10;
      if (d > reach) { hero.tx = target.x + (hero.x < target.x ? -reach + 2 : reach - 2); hero.ty = target.y; }
      else if (w.t > atkT) {
        atkT = w.t + 420; hero.flip = target.x < hero.x; hero.lunge = w.t + 160;
        const crit = Math.random() < .18; w.slash(hero.x + (hero.flip ? -6 : 6), hero.y, hero.flip, crit ? '#ffd84a' : '#ffffff');
        hitGob(target, crit ? 3 : 1 + (Math.random() < .3), crit);
      }
    }
    // 고블린의 반격 (지하굴)
    if (w.map === 'cave') {
      gobs.forEach(g => {
        const dh = Math.hypot(g.x - hero.x, g.y - hero.y);
        if (g.big && dh < 40) { g.tx = hero.x + (g.x < hero.x ? -12 : 12); g.ty = hero.y; g.wander = 0; }
        if (dh < (g.big ? 15 : 8) && w.t > (g.atk || 0)) {
          g.atk = w.t + (g.big ? 1300 : 1500 + Math.random() * 800); g.lunge = w.t + 160; g.flip = hero.x < g.x;
          const dmg = g.big ? 12 + Math.floor(Math.random() * 6) : 3 + Math.floor(Math.random() * 3);
          hero.hp -= dmg; hero.hit = w.t + 120; w.float(hero.x, hero.y - 6, `-${dmg}`, 'hurt'); sfx.ouch(); w.hurtUntil = w.t + 120; if (g.big) w.shake(200, 2);
          sv.hp = hero.hp; hud();
          if (hero.hp <= 0) heroDown();
          else if (hero.hp < 30 && sv.pot > 0 && !sv.potTip) { sv.potTip = 1; say('sys', '체력이 낮습니다! 「포션」을 누르세요.'); }
        }
      });
      if (!gobs.some(g => Math.hypot(g.x - hero.x, g.y - hero.y) < 30) && hero.hp < hero.maxhp) { hero.hp = Math.min(hero.maxhp, hero.hp + dt * 2.5); sv.hp = hero.hp; if (Math.random() < dt * 2) hud(); }
    }
    // 스킬 쿨타임
    const left = Math.max(0, skillT - w.t); const cd = $('.dsg-act .cd', n); if (cd) cd.style.height = (left / 6000 * 100) + '%';
    if (cathy) {
      if (!cathy.dead && !cathy.sit) { const ox = hero.flip ? 14 : -14; if (Math.hypot(hero.x + ox - cathy.x, hero.y + 4 - cathy.y) > 6) { cathy.tx = hero.x + ox; cathy.ty = Math.max(MINY[w.map] + 4, hero.y + 4); } }
      if (!cathy.dead && gobs.length && w.t > castT) {
        castT = w.t + 2200 + Math.random() * 1600;
        const g = gobs.find(g => Math.hypot(g.x - cathy.x, g.y - cathy.y) < 50);
        if (g && Math.random() < (r26 ? .9 : .5)) (w.shots = w.shots || []).push({ x: cathy.x, y: cathy.y - 8, g });
      }
      (w.shots || []).forEach(s => { const d = Math.hypot(s.g.x - s.x, s.g.y - 5 - s.y); if (d < 3 || !w.actors.includes(s.g)) { s.done = 1; if (w.actors.includes(s.g)) { w.poof(s.g.x, s.g.y, '#ff9fd0', 6); hitGob(s.g, 1); } } else { s.x += (s.g.x - s.x) / d * 70 * dt; s.y += (s.g.y - 5 - s.y) / d * 70 * dt; } });
      w.shots = (w.shots || []).filter(s => !s.done);
      gobs.forEach(g => {
        const d = Math.hypot(g.x - cathy.x, g.y - cathy.y);
        if (!g.big) { if (!cathy.dead && d < 30) { g.tx = cathy.x; g.ty = cathy.y; g.wander = 0; } else if (Math.hypot(g.x - hero.x, g.y - hero.y) > 40) g.wander = 1; }
        if (!cathy.dead && d < (g.big ? 14 : 7) && era !== 'ruin') { cathy.hp -= dt * (g.big ? 1.2 : .45) * (r26 ? .5 : 1); cathy.hit = w.t + 80;
          if (cathy.hp <= 0) { cathy.dead = true; cathy.sit = false; sfx.die(); say('sys', 'cathy님이 사망했습니다. 묘비를 눌러 부활시키세요.'); setTimeout(() => cathySay(r26 ? '형 나 죽었어' : '저 죽었어요'), 600); } }
      });
      if (w.t > chatT) { chatT = w.t + 16000 + Math.random() * 14000; if (!cathy.dead && Math.random() < .7) cathySay(pick(LINES[era === 'ruin' ? 'ruin' : r26 ? 'revive' : 'cathy'])); }
    }
  };
  stage.addEventListener('click', e => {
    if (e.target.closest('.dsg-pan,.dsg-title')) return;
    e.stopPropagation();
    const p = w.toLogical(e);
    if (cathy && cathy.dead && Math.hypot(p.x - cathy.x, p.y - cathy.y) < 14) return revive();
    const g = w.actors.filter(a => a.kind === 'gob').sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
    if (g && Math.hypot(g.x - p.x, g.y - (g.big ? 10 : 5) - p.y) < (g.big ? 20 : 14)) { target = g; sfx.blip(); return; }
    const who = w.actors.find(a => a.kind === 'char' && a !== hero && Math.hypot(a.x - p.x, a.y - 6 - p.y) < 9);
    if (who && who.npc === 'shop') { hero.tx = who.x - 10; hero.ty = who.y + 4; return openShop(); }
    if (who && who === cathy) { w.bubble(hero, 'cathy님'); cathySay(pick(r26 ? ['왜 형', '응?', '형 왜 찌름'] : ['네?', '왜요', '?'])); return; }
    if (who) { say('sys', `${who.name} · Lv.${600 + hash(who.name) % 399} · ${r26 ? '부활 이벤트 참가 중' : '길드 없음'}`); return; }
    target = null; cathy && (cathy.sit = false); hero.sit = false;
    hero.tx = Math.max(8, Math.min(W - 8, p.x)); hero.ty = Math.max(MINY[w.map] + 4, Math.min(H - 3, p.y));
  });

  /* 패널 (상점 · 퀘스트) */
  function panel(title, html) {
    const old = $('.dsg-pan', n); old && old.remove();
    const pn = el('div', 'dsg-pan', `<div class="dsg-pan-h"><b>${esc(title)}</b><button data-a="close">닫기</button></div><div class="dsg-pan-b">${html}</div>`);
    stage.appendChild(pn); return pn;
  }
  function openShop() {
    const rows = SKINS.slice(1).map(s => {
      const own = sv.owned.includes(s.id), on = sv.skin === s.id;
      return `<div class="dsg-it"><canvas data-skin="${s.id}" width="20" height="20"></canvas><span><b>${esc(s.name)}</b><small>${own ? (on ? 'cathy가 입는 중' : '가지고 있음') : s.price + 'G'}</small></span>
        <button data-buy="${s.id}" ${on ? 'disabled' : ''}>${own ? (on ? '입는 중' : '입히기') : '사서 선물'}</button></div>`;
    }).join('');
    const pn = panel('상인 할아범', `<p class="dsg-note">"그 친구, 옷 바꾸는 법을 모르는 것 같던데." ${hasCathy ? '' : '<br><em>(선물할 사람이 접속해 있지 않다)</em>'}</p>${rows}
      <div class="dsg-it"><span class="pot-ic"></span><span><b>빨간 포션</b><small>체력 60 회복 · 지금 ${sv.pot}개</small></span><button data-buy="pot">20G</button></div>
      ${sv.skin !== 'base' ? '<div class="dsg-it"><span></span><span><b>초보자 옷으로 되돌리기</b><small>원래 그 모습</small></span><button data-buy="base">되돌리기</button></div>' : ''}`);
    sfx.blip();
    pn.querySelectorAll('canvas[data-skin]').forEach(cv => { const cx = cv.getContext('2d'); const s = skinOf(cv.dataset.skin); const l = { ...LOOK.cathy, ...s.pal, body: s.body || LOOK.cathy.body }; if (s.wing) wings(cx, 10, 17, 0, s.wing); sprite(cx, l.body, l, 10, 17); });
  }
  function buy(id) {
    if (id === 'pot') { if (sv.gold < 20) return say('sys', '골드가 부족합니다.'); sv.gold -= 20; sv.pot++; put(); sfx.buy(); hud(); return openShop(); }
    const s = skinOf(id);
    if (!sv.owned.includes(id)) { if (sv.gold < s.price) { say('sys', `골드가 부족합니다. (${s.price - sv.gold}G 더 필요)`); return; } sv.gold -= s.price; sv.owned.push(id); sfx.buy(); }
    if (!hasCathy) { put(); hud(); say('sys', `${s.name}을(를) 샀습니다. 언젠가 입혀 줄 수 있을까.`); return openShop(); }
    sv.skin = id; put(); hud(); cathy.skin = s; w.poof(cathy.x, cathy.y, '#ffd0ec', 22); w.ring(cathy.x, cathy.y, 8, '#ff9fd0'); sfx.lvl();
    if (id !== 'base') { say('sys', `cathy님에게 「${s.name}」을(를) 선물했습니다.`); quest('gift'); const L = r26 ? s.say26 : s.say; cathySay(L[0]); setTimeout(() => cathySay(L[1]), 3600); }
    openShop();
  }
  function openQuests() {
    const rows = QUESTS.filter(q => !q.cathy || hasCathy).map(q => {
      const p = sv.q[q.id] || 0, ok = p >= q.goal, got = sv.qd[q.id];
      return `<div class="dsg-it q${got ? ' done' : ''}"><span></span><span><b>${esc(q.text)}</b><small><i class="qbar"><i style="width:${p / q.goal * 100}%"></i></i> ${p}/${q.goal} · 보상 ${q.title ? `칭호 「${q.title}」` : q.gold + 'G'}</small></span>
        <button data-claim="${q.id}" ${!ok || got ? 'disabled' : ''}>${got ? '완료' : ok ? '받기' : '진행 중'}</button></div>`;
    }).join('');
    panel('퀘스트', `<p class="dsg-note">모은 골드 ${sv.total.toLocaleString()}G · 잡은 고블린 ${sv.kills}마리${sv.title ? ` · 칭호 「${esc(sv.title)}」` : ''}</p>${rows}`);
    sfx.blip();
  }
  function claim(id) {
    const q = QUESTS.find(x => x.id === id); if (!q || sv.qd[id]) return;
    sv.qd[id] = 1; if (q.gold) gain(q.gold); if (q.title) { sv.title = q.title; hero.tag.textContent = `[${q.title}] 황금독수리`; }
    put(); sfx.quest(); w.poof(hero.x, hero.y, '#ffd84a', 24); say('sys', `퀘스트 보상: ${q.title ? '칭호 「' + q.title + '」' : q.gold + 'G'}`);
    // 다 끝냈으면 다시 시작
    if (QUESTS.filter(x => !x.cathy || hasCathy).every(x => sv.qd[x.id])) { setTimeout(() => { sv.q = {}; sv.qd = { gift: sv.qd.gift }; put(); say('sys', '새 퀘스트가 도착했습니다.'); hud(); }, 1500); }
    openQuests();
  }
  function emote(e) {
    w.bubble(hero, e === '손인사' ? '(손을 흔든다)' : e === '앉기' ? '(앉는다)' : e); say('me', `<b><i class="mic"></i>황금독수리</b> : ${esc(e === '손인사' ? '(손 인사)' : e === '앉기' ? '(앉기)' : e)}`);
    if (e === '앉기') { hero.sit = true; hero.tx = hero.x; hero.ty = hero.y; if (cathy && !cathy.dead) { cathy.sit = true; cathy.tx = hero.x + 9; cathy.ty = hero.y; } }
    if (e === '♥') w.poof(hero.x, hero.y - 8, '#ff7ab0', 10);
    if (cathy && !cathy.dead && Math.random() < .85) setTimeout(() => cathySay(pick((r26 ? LINES.emote26 : LINES.emote)[e])), 600);
    if (w.map === 'hill' && cathy) quest('talk3');
  }
  n.addEventListener('click', e => {
    const b = e.target.closest('[data-map],[data-x],[data-a],[data-e],[data-buy],[data-claim]'); if (!b) return;
    e.stopPropagation();
    if (b.dataset.x === 'home') { w.destroy(); return onHome(); }
    if (b.dataset.buy) return buy(b.dataset.buy);
    if (b.dataset.claim) return claim(b.dataset.claim);
    if (b.dataset.e) return emote(b.dataset.e);
    const a = b.dataset.a;
    if (a === 'close') { const p = $('.dsg-pan', n); p && p.remove(); return; }
    if (a === 'shop') return openShop();
    if (a === 'quest') return openQuests();
    if (a === 'pot') { if (sv.pot <= 0) return say('sys', '포션이 없습니다. 상점에서 살 수 있어요.'); if (hero.hp >= hero.maxhp) return say('sys', '체력이 가득합니다.');
      sv.pot--; hero.hp = Math.min(hero.maxhp, hero.hp + 60); sv.hp = hero.hp; put(); w.poof(hero.x, hero.y, '#ff7a9a', 14); w.float(hero.x, hero.y - 6, '+60', 'heal'); sfx.revive(); hud(); return; }
    if (a === 'skill') {
      if (w.t < skillT) return;
      skillT = w.t + 6000; sfx.skill(); w.shake(300, 3); w.flash(); w.ring(hero.x, hero.y, 13, '#ffd84a'); hero.lunge = w.t + 200;
      w.bubble(hero, '독수리 일격!');
      w.actors.filter(g => g.kind === 'gob' && Math.hypot(g.x - hero.x, g.y - hero.y) < 34).forEach(g => hitGob(g, g.big ? 6 : 3, true));
      return;
    }
    const map = b.dataset.map;
    if (era === 'ruin' && map === 'cave') say('sys', '사람이 없어 파티 던전 입장이 막혀 있습니다. 혼자 들어갑니다.');
    $('.dsg-pan', n) && $('.dsg-pan', n).remove();
    setMap(map); intro(map); sfx.blip();
  });
  const hist = [];
  $('.dsg-in', n).addEventListener('submit', async e => {
    e.preventDefault(); e.stopPropagation();
    const inp = $('input', e.target), text = inp.value.trim(); if (!text) return; inp.value = '';
    say('me', `<b><i class="mic"></i>황금독수리</b> : ${esc(text)}`); w.bubble(hero, text);
    if (/^\/?귓\s*cathy/.test(text) && !hasCathy) { say('sys', 'cathy님은 접속 중이 아닙니다.'); return; }
    if (!cathy || cathy.dead) return;
    if (w.map === 'hill') quest('talk3');
    hist.push({ me: 1, text });
    let out = null;
    if (ai) { try { out = await ai(hist.slice(-8), era); } catch (err) { toast && toast('AI 답장이 안 와요'); } }
    out = (out || pick(LINES.reply)).split(/\n+/)[0].slice(0, 40);
    hist.push({ text: out }); cathySay(out);
  });
  function intro(map) {
    if (map === 'village') say('sys', r26 ? '[부활 이벤트] 7일간 드래곤사가가 돌아왔습니다! 동시 접속자 41,203명' : era === 'ruin' ? '현재 서버 접속자: 23명' : era === 'old' ? '드래곤사가 온라인에 오신 것을 환영합니다.' : '오후 1시. 길드원 대부분이 출근한 시간.');
    if (map === 'village') say('sys', '상인 할아범(오른쪽 위)을 누르면 상점이 열립니다.');
    if (map === 'cave') say('sys', hasCathy && era === 'cathy' ? `고블린을 잡으면 cathy가 경험치를 받아요. 목표 100레벨! (지금 ${cathyLv()}) · 12마리마다 대장이 나옵니다.` : '고블린을 눌러서 공격하세요. 12마리마다 고블린 대장이 나옵니다.');
    if (map === 'hill') say('sys', hasCathy ? '사냥이 끝나면 여기서 노가리를 깠다. 「앉기」를 누르거나 아래 칸에 말을 걸어 보세요.' : '언덕 위로 노을이 진다.');
    if (map === 'square') say('sys', '부활 축제. 7년 만에 광장에 폭죽이 터진다.');
  }
  // 첫 화면: 로고와 서버 선택
  const ttl = el('div', 'dsg-title', `<div class="dsg-title-l">DRAGON<br>SAGA<small>ONLINE</small></div>
    <p>${r26 ? '[부활 이벤트] 7일간 다시 열립니다' : era === 'ruin' ? '서비스 종료 예정 안내 · 2018.12.20' : '서버: 아르카디아 · 혼잡'}</p><button data-a="start">게임 시작</button>`);
  stage.appendChild(ttl);
  ttl.addEventListener('click', e => { e.stopPropagation(); ttl.classList.add('out'); sfx.lvl(); setTimeout(() => ttl.remove(), 400); }, { once: true });
  window.__dsgPlay = { w, get cathy() { return cathy; }, get hero() { return hero; }, sv, spawn };
  setMap('village'); intro('village'); bar(); hud();
  if (!hasCathy && r26) say('sys', '길드 [새벽별] · cathy 님의 마지막 접속: 7년 전');
  if (!hasCathy && era === 'old') say('sys', '길드 [새벽별] · cathy (Lv.9) 오프라인 · 7일 전 접속');
  if (hasCathy) setTimeout(() => cathySay(r26 ? '혀엉' : era === 'ruin' ? '안녕하세요' : '황독님'), 1500);
  return ctl;
}

window.DSG = { scene, play, thumb, W, H };
})();
