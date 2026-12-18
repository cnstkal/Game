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
function sprite(c, rows, pal, x, y, flip, flash) {
  const w = rows[0].length, h = rows.length, x0 = Math.round(x - w / 2), y0 = Math.round(y - h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const ch = rows[j][flip ? w - 1 - i : i]; if (ch === '.') continue;
    c.fillStyle = flash ? '#ffffff' : (pal[ch] || BASE[ch] || '#f0f');
    c.fillRect(x0 + i, y0 + j, 1, 1);
  }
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
  const w = { map, opt, actors: [], parts: [], fwUntil: 0, dead: false, t: 0, onTick: null, cv, ov };
  w.add = (name, x, y, extra = {}) => {
    const a = { name, x, y, tx: x, ty: y, flip: false, kind: 'char', hp: 1, ...extra };
    if (a.kind === 'char') { a.look = lookOf(name); a.tag = el('span', 'dsg-tag' + (extra.ghost ? ' ghost' : ''), esc(extra.label || name)); a.tag.style.color = a.look.tag; ov.appendChild(a.tag); }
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
    for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, s = 18 + Math.random() * 14; w.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1.4, col, g: 14 }); } } };
  w.poof = (x, y, col = '#e8f0e0', n = 10) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = 8 + Math.random() * 16; w.parts.push({ x, y: y - 5, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 6, life: .5, col, g: 30 }); } };
  w.float = (x, y, text, cls = '') => { const f = el('span', 'dsg-float ' + cls, esc(text)); f.style.left = x / W * 100 + '%'; f.style.top = (y - 16) / H * 100 + '%'; ov.appendChild(f); setTimeout(() => f.remove(), 1100); };
  w.toLogical = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
  let last = performance.now();
  const frame = now => {
    if (w.dead) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now; w.t += dt * 1000;
    w.onTick && w.onTick(dt);
    (MAPS[w.map] || MAPS.village)(c, w.t, w.opt);
    if (w.fwUntil > w.t && Math.random() < dt * 3.2) w.firework();
    // 인물: 움직이고, 아래쪽에 있는 순서대로 그린다
    for (const a of w.actors) {
      const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy), sp = a.speed || 34;
      if (d > .6) { const s = Math.min(d, sp * dt); a.x += dx / d * s; a.y += dy / d * s; if (Math.abs(dx) > .4) a.flip = dx < 0; a.walk = (a.walk || 0) + dt * 8; } else a.walk = 0;
      if (a.wander && d <= .6 && Math.random() < dt * .35) { a.tx = Math.max(10, Math.min(W - 10, a.x + (Math.random() - .5) * 40)); a.ty = Math.max(MINY[w.map] + 4, Math.min(H - 4, a.y + (Math.random() - .5) * 26));
        if (a.avoid && Math.hypot(a.tx - a.avoid.x, a.ty - a.avoid.y) < a.avoid.r) { a.tx = a.x; a.ty = a.y; } }
    }
    w.actors.slice().sort((p, q) => p.y - q.y).forEach(a => {
      const bob = a.walk ? (Math.floor(a.walk) % 2) : (Math.floor((w.t + hash(a.name) % 700) / 520) % 2);
      px(c, 'rgba(0,0,0,.25)', a.x - 4, a.y - 1, 8, 2);
      if (a.kind === 'gob') sprite(c, GOB, { g: a.hit > w.t ? '#ffffff' : '#5cb84a' }, a.x, a.y - bob, a.flip);
      else if (a.dead) sprite(c, TOMB, {}, a.x, a.y);
      else sprite(c, a.look.body, a.look, a.x + (a.lunge > w.t ? (a.flip ? -2 : 2) : 0), a.y - bob, a.flip, a.hit > w.t);
      if (a.tag) { a.tag.style.left = a.x / W * 100 + '%'; a.tag.style.top = (a.y - 16 - (a.dead ? -4 : 0)) / H * 100 + '%'; }
      if (a.bub) { if (w.t > a.bubT) { a.bub.remove(); a.bub = null; } else { a.bub.style.left = a.x / W * 100 + '%'; a.bub.style.top = (a.y - 22) / H * 100 + '%'; } }
      if (a.kind === 'gob' && a.maxhp) { px(c, '#2a0a0a', a.x - 5, a.y - 12, 10, 2); px(c, '#ff4a3a', a.x - 5, a.y - 12, 10 * a.hp / a.maxhp, 2); }
    });
    // 불꽃 · 먼지
    w.parts = w.parts.filter(p => (p.life -= dt) > 0);
    for (const p of w.parts) { p.vx *= .97; p.vy = p.vy * .97 + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; px(c, p.col, p.x, p.y, p.life > .5 ? 2 : 1, p.life > .5 ? 2 : 1); }
    for (const s of w.shots || []) px(c, '#ff9fd0', s.x - 1, s.y - 1, 3, 3);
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
      if (/^\d+$/.test(text)) { const c = el('div', 'dsg-count', text); stage.appendChild(c); setTimeout(() => c.remove(), 900); }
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
      else if (name === '레벨업') { const a = w.find('cathy') || w.actors[0]; if (a) { w.float(a.x, a.y, 'LEVEL UP!', 'lv'); w.poof(a.x, a.y, '#ffd84a', 24); } }
      else if (name === '고블린') { for (let i = 0; i < 4; i++) { const g = w.add('고블린' + i, 30 + i * 28, 50 + (i % 2) * 14, { kind: 'gob', wander: 1, speed: 10 }); g.hp = g.maxhp = 3; } }
      else if (name === '사냥') {
        const hero = w.find('황금독수리'), gobs = w.actors.filter(a => a.kind === 'gob');
        gobs.forEach((g, i) => setTimeout(() => { if (w.dead || !hero) return; hero.tx = g.x - 8; hero.ty = g.y; setTimeout(() => { hero.lunge = w.t + 200; g.hit = w.t + 160; w.poof(g.x, g.y, '#cfe8c0', 14); w.remove(g); w.float(g.x, g.y, '+EXP', 'xp'); }, 700); }, i * 900));
      }
      else if (name === '사망') { const a = w.find('cathy'); if (a) { a.dead = true; w.poof(a.x, a.y, '#ffffff', 10); } }
      else if (name === '부활') { const a = w.find('cathy'); if (a) { a.dead = false; w.poof(a.x, a.y, '#ffe9a0', 16); } }
      else if (name === '암전') { w.fwUntil = 0; n.classList.add('cut'); $('.dsg-blk', n).innerHTML = '<p>서버와의 연결이 끊어졌습니다.</p><small>[ 확인 ]</small>'; }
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
  cathy: ['네', '대박', '고맙습니다', '오', '황독님', 'ㅋㅋ', '이거 어떻게 해요?', '오늘 점심 김치볶음밥', '밖에 비 와요', '길드장님 오지랖 너무 심해요', '스킨 바꾸는 법 모름', '그렇구나'],
  ruin: ['안녕하세요', '사람 진짜 없네요', '네', '오늘도 둘이네요', 'ㅋㅋ', '수리님 오늘도 계시네요', '저 점심 먹고 옴'],
  revive: ['혀엉', '형 타자 느린 거 아니거든 나', '배고파', '나 100렙이다', '형 이거 나 줘', '이따 치킨 시킬까', '형 아직도 황금독수리야?ㅋㅋ'],
  reply: ['네', '그렇구나', 'ㅋㅋ', '대박', '오', '아하'],
};
function play({ year, ch, done, onHome, toast, ai }) {
  const era = year <= 2015 ? 'old' : year <= 2017 ? 'cathy' : year <= 2018 ? 'ruin' : 'revive';
  const hasCathy = era === 'cathy' || era === 'ruin' || (era === 'revive' && done);
  const SAVE = 'cathy.dsg.v1';
  const sv = (() => { try { return JSON.parse(localStorage.getItem(SAVE)) || {}; } catch { return {}; } })();
  const put = () => { try { localStorage.setItem(SAVE, JSON.stringify(sv)); } catch {} };
  sv.kills = sv.kills || 0;
  const cathyLv = () => (era !== 'cathy' || ch >= 3) ? 100 : Math.min(100, Math.floor(10 + 90 * Math.pow(Math.min(1, sv.kills / 45), .75)));
  const myLv = era === 'old' ? (year <= 2013 ? 212 : 953) : era === 'cathy' ? 987 : 999;

  const n = frame('play', '');
  n.insertAdjacentHTML('afterbegin', `<header class="dsg-hd"><button class="dsg-x" data-x="home">홈</button><span class="dsg-me"><b>황금독수리</b> Lv.${myLv}</span>${hasCathy ? `<span class="dsg-ca"><b>cathy</b> Lv.<em>${cathyLv()}</em><i class="xp"><i></i></i></span>` : '<span class="dsg-ca off">cathy · 오프라인</span>'}</header>`);
  n.insertAdjacentHTML('beforeend', `<div class="dsg-maps">${[['village', '마을'], ['cave', '고블린 지하굴'], ['hill', '언덕']].map(([k, l]) => `<button data-map="${k}">${l}</button>`).join('')}</div>
    <form class="dsg-in"><input maxlength="60" placeholder="${hasCathy ? 'cathy에게 말하기' : '채팅'}" autocomplete="off" enterkeyhint="send"><button>전송</button></form>`);
  const stage = $('.dsg-stage', n);
  const w = World(stage, 'village', era === 'ruin' ? { dusk: 1 } : {});
  const ctl = { node: n, destroy: () => w.destroy() };
  const say = (cls, html) => logLine(n, cls, html);
  let hero, cathy, crowd = [], target = null, atkT = 0, castT = 0, chatT = 0, typing = null;
  let tok = 0;
  function setMap(map) {
    tok++; typing && typing();
    w.actors.slice().forEach(a => w.remove(a)); target = null; w.shots = [];
    w.map = map; w.opt = era === 'ruin' && map === 'village' ? { dusk: 1 } : map === 'hill' && era !== 'old' ? { night: era === 'ruin' ? 1 : 0 } : {};
    $('.dsg-place', n).textContent = { village: era === 'revive' ? '시작의 마을 · 부활 이벤트' : era === 'ruin' ? '시작의 마을 · 접속자 23명' : '시작의 마을', cave: '고블린 지하굴', hill: '노을 언덕' }[map];
    [...n.querySelectorAll('[data-map]')].forEach(b => b.classList.toggle('on', b.dataset.map === map));
    const [hx, hy] = SPOTS[map][0];
    hero = w.add('황금독수리', hx, hy, { speed: 42 });
    if (hasCathy) { cathy = w.add('cathy', hx + 16, hy + 4, { speed: 30, label: era === 'revive' ? 'cathy' : 'cathy' }); cathy.hp = 1; }
    const many = map === 'village' ? (era === 'old' || era === 'cathy' ? 12 : era === 'revive' ? 18 : 2) : map === 'cave' && era !== 'ruin' ? 2 : 0;
    const r = rng(hash(map + era));
    for (let i = 0; i < many; i++) crowd.push(w.add(CROWD[i % CROWD.length], 14 + r() * 116, MINY[map] + 6 + r() * (H - MINY[map] - 12), { wander: 1, speed: 14 }));
    if (map === 'cave') for (let i = 0; i < 4; i++) spawn();
  }
  function spawn() { const g = w.add('고블린', 20 + Math.random() * 104, 44 + Math.random() * 40, { kind: 'gob', wander: 1, speed: 12 }); g.hp = g.maxhp = 3; }
  function kill(g) {
    w.poof(g.x, g.y, '#cfe8c0', 14); w.remove(g); if (target === g) target = null;
    if (hasCathy && cathy && !cathy.dead && era === 'cathy') {
      const before = cathyLv(); sv.kills++; put(); const after = cathyLv();
      w.float(cathy.x, cathy.y, '+EXP', 'xp');
      if (after > before) { w.float(cathy.x, cathy.y - 6, 'LEVEL UP!', 'lv'); $('.dsg-ca em', n).textContent = after; }
      if (after >= 100 && !sv.party) { sv.party = 1; put(); setTimeout(() => { say('sys', 'cathy님이 레벨 100을 달성했습니다!'); w.fwUntil = w.t + 8000; cathySay('고맙습니다'); setTimeout(() => cathySay('황독님 최고'), 4000); }, 600); }
      bar();
    } else w.float(g.x, g.y, '+EXP', 'xp');
    setTimeout(() => { if (!w.dead && w.map === 'cave') spawn(); }, 1600);
  }
  function bar() { const b = $('.dsg-ca .xp i', n); if (b) b.style.width = (era === 'cathy' && ch < 3 ? (sv.kills % 5) / 5 * 100 : 100) + '%'; }
  function cathySay(text, slow = true) {
    if (!cathy || w.dead) return;
    typing && typing();
    const p = say('typing', 'cathy님이 입력 중<i>.</i><i>.</i><i>.</i>'); typing = () => { p.remove(); typing = null; };
    const my = tok;
    setTimeout(() => { if (w.dead || my !== tok) return; typing && typing(); say('', `<b style="color:#ff9fc8">cathy</b> : ${esc(text)}`); w.bubble(cathy, text); }, slow ? 900 + text.length * 260 : 400);
  }
  w.onTick = dt => {
    if (!hero) return;
    const gobs = w.actors.filter(a => a.kind === 'gob');
    if (target && !w.actors.includes(target)) target = null;
    if (!target) target = gobs.find(g => Math.hypot(g.x - hero.x, g.y - hero.y) < 16) || null;
    if (target) {
      const d = Math.hypot(target.x - hero.x, target.y - hero.y);
      if (d > 10) { hero.tx = target.x + (hero.x < target.x ? -8 : 8); hero.ty = target.y; }
      else if (w.t > atkT) { atkT = w.t + 420; hero.flip = target.x < hero.x; hero.lunge = w.t + 160; target.hit = w.t + 140; target.hp--; if (target.hp <= 0) kill(target); }
    }
    if (cathy) {
      if (!cathy.dead) { const ox = hero.flip ? 14 : -14; if (Math.hypot(hero.x + ox - cathy.x, hero.y + 4 - cathy.y) > 6) { cathy.tx = hero.x + ox; cathy.ty = Math.max(MINY[w.map] + 4, hero.y + 4); } }
      // 케이시도 가끔 스킬을 던진다 (한 박자 늦게)
      if (!cathy.dead && gobs.length && w.t > castT) {
        castT = w.t + 2200 + Math.random() * 1600;
        const g = gobs.find(g => Math.hypot(g.x - cathy.x, g.y - cathy.y) < 50);
        if (g && Math.random() < .5) (w.shots = w.shots || []).push({ x: cathy.x, y: cathy.y - 8, g });
      }
      (w.shots || []).forEach(s => { const d = Math.hypot(s.g.x - s.x, s.g.y - 5 - s.y); if (d < 3 || !w.actors.includes(s.g)) { s.done = 1; if (w.actors.includes(s.g)) { s.g.hit = w.t + 140; if (--s.g.hp <= 0) kill(s.g); } } else { s.x += (s.g.x - s.x) / d * 70 * dt; s.y += (s.g.y - 5 - s.y) / d * 70 * dt; } });
      w.shots = (w.shots || []).filter(s => !s.done);
      // 고블린이 케이시를 노린다. 잠깐 한눈팔면 죽어 있다
      gobs.forEach(g => {
        const d = Math.hypot(g.x - cathy.x, g.y - cathy.y);
        if (!cathy.dead && d < 30) { g.tx = cathy.x; g.ty = cathy.y; g.wander = 0; } else g.wander = 1;
        if (!cathy.dead && d < 7 && era === 'cathy') { cathy.hp -= dt * .45; cathy.hit = w.t + 80; if (cathy.hp <= 0) { cathy.dead = true; say('sys', 'cathy님이 사망했습니다. 눌러서 부활시키세요.'); setTimeout(() => cathySay('저 죽었어요'), 600); } }
      });
      if (w.t > chatT) { chatT = w.t + 16000 + Math.random() * 14000; if (!cathy.dead && Math.random() < .7) cathySay(pick(LINES[era === 'ruin' ? 'ruin' : era === 'revive' ? 'revive' : 'cathy'])); }
    }
  };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  stage.addEventListener('click', e => {
    e.stopPropagation();
    const p = w.toLogical(e);
    if (cathy && cathy.dead && Math.hypot(p.x - cathy.x, p.y - cathy.y) < 14) { cathy.dead = false; cathy.hp = 1; w.poof(cathy.x, cathy.y, '#ffe9a0', 16); say('sys', 'cathy님이 부활했습니다.'); setTimeout(() => cathySay(pick(['감사해요', '아 또 죽었네', '네'])), 700); return; }
    const g = w.actors.filter(a => a.kind === 'gob').sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
    if (g && Math.hypot(g.x - p.x, g.y - 5 - p.y) < 14) { target = g; return; }
    const who = w.actors.find(a => a.kind === 'char' && a !== hero && Math.hypot(a.x - p.x, a.y - 6 - p.y) < 9);
    if (who && who !== cathy) { say('sys', `${who.name} · Lv.${600 + hash(who.name) % 399} · ${era === 'revive' ? '부활 이벤트 참가 중' : '길드 없음'}`); return; }
    target = null; hero.tx = Math.max(8, Math.min(W - 8, p.x)); hero.ty = Math.max(MINY[w.map] + 4, Math.min(H - 3, p.y));
  });
  n.addEventListener('click', e => {
    const b = e.target.closest('[data-map],[data-x]'); if (!b) return;
    e.stopPropagation();
    if (b.dataset.x === 'home') { w.destroy(); return onHome(); }
    if (era === 'ruin' && b.dataset.map === 'cave') say('sys', '사람이 없어 파티 던전 입장이 막혀 있습니다. 혼자 들어갑니다.');
    setMap(b.dataset.map); intro(b.dataset.map);
  });
  const hist = [];
  $('.dsg-in', n).addEventListener('submit', async e => {
    e.preventDefault(); e.stopPropagation();
    const inp = $('input', e.target), text = inp.value.trim(); if (!text) return; inp.value = '';
    say('me', `<b><i class="mic"></i>황금독수리</b> : ${esc(text)}`); w.bubble(hero, text);
    if (!cathy || cathy.dead) return;
    hist.push({ me: 1, text });
    let out = null;
    if (ai) { try { out = await ai(hist.slice(-8), era); } catch (err) { toast && toast('AI 답장이 안 와요'); } }
    out = (out || pick(LINES.reply)).split(/\n+/)[0].slice(0, 40);
    hist.push({ text: out }); cathySay(out);
  });
  function intro(map) {
    if (map === 'village') say('sys', era === 'revive' ? '[부활 이벤트] 7일간 드래곤사가가 돌아왔습니다! 동시 접속자 41,203명' : era === 'ruin' ? '현재 서버 접속자: 23명' : era === 'old' ? '드래곤사가 온라인에 오신 것을 환영합니다.' : '오후 1시. 길드원 대부분이 출근한 시간.');
    if (map === 'cave') say('sys', hasCathy && era === 'cathy' ? `고블린을 잡으면 cathy가 경험치를 받아요. 목표 100레벨! (지금 ${cathyLv()})` : '고블린을 눌러서 공격하세요.');
    if (map === 'hill') say('sys', hasCathy ? '사냥이 끝나면 여기서 노가리를 깠다. 아래 칸에 말을 걸어 보세요.' : '언덕 위로 노을이 진다.');
  }
  window.__dsgPlay = { w, get cathy() { return cathy; }, sv };
  setMap('village'); intro('village'); bar();
  if (!hasCathy && era === 'revive') say('sys', '길드 [새벽별] · cathy 님의 마지막 접속: 7년 전');
  if (!hasCathy && era === 'old') say('sys', '길드 [새벽별] · cathy (Lv.9) 오프라인 · 7일 전 접속');
  if (hasCathy) setTimeout(() => cathySay(era === 'revive' ? '혀엉' : era === 'ruin' ? '안녕하세요' : '황독님'), 1500);
  return ctl;
}

window.DSG = { scene, play, thumb, W, H };
})();
