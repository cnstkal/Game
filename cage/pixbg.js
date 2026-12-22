// 새장 — 픽셀 배경 (180×320 캔버스에 한 칸씩 그려서 크게 키운다)
(() => {
'use strict';
const W = 180, H = 320, HZ = 200; // HZ: 바닥선
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const rgba = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
let seed = 1;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));

function brush(x) {
  const P = {
    x,
    r(px, py, w, h, c) { x.fillStyle = c; x.fillRect(px | 0, py | 0, w | 0, h | 0); },
    p(px, py, c) { x.fillStyle = c; x.fillRect(px | 0, py | 0, 1, 1); },
    a(px, py, w, h, c, al) { x.fillStyle = rgba(hex(c), al); x.fillRect(px | 0, py | 0, w | 0, h | 0); },
    // 디더링된 계단 그라데이션
    grad(y0, y1, cols, x0 = 0, x1 = W) {
      const C = cols.map(hex), n = C.length - 1;
      for (let y = y0; y < y1; y++) { const t = (y - y0) / Math.max(1, y1 - y0 - 1) * n, i = Math.min(n - 1, Math.floor(t)), f = t - i;
        for (let xx = x0; xx < x1; xx++) { x.fillStyle = rgba(f > BAYER[(y & 3) * 4 + (xx & 3)] ? C[i + 1] : C[i]); x.fillRect(xx, y, 1, 1); } }
    },
    // 계단식 빛 번짐
    glow(cx, cy, r, c, al = .3) { const C = hex(c); for (let k = 3; k >= 1; k--) { const rr = r * k / 3; x.fillStyle = rgba(C, al / k); for (let y = -rr; y <= rr; y++) { const w = Math.round(Math.sqrt(rr * rr - y * y)); x.fillRect(cx - w | 0, cy + y | 0, w * 2, 1); } } },
    disc(cx, cy, r, c) { x.fillStyle = c; for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); x.fillRect(cx - w | 0, cy + y | 0, w * 2 + 1, 1); } },
    stars(n, y1, c = '#d8d4e0') { for (let i = 0; i < n; i++) P.p(ri(0, W - 1), ri(0, y1), rnd() < .25 ? c : rgba(hex(c), .4)); },
    bldg(bx, by, w, h, body, win, lit = .35, edge = null) {
      P.r(bx, by, w, h, body); if (edge) P.r(bx, by, w, 1, edge);
      for (let y = by + 3; y < by + h - 2; y += 4) for (let xx = bx + 2; xx < bx + w - 2; xx += 3) if (rnd() < lit) P.r(xx, y, 1, 2, win);
    },
    skyline(baseY, body, win, hmin, hmax, lit = .3, edge = null) { let bx = -4; while (bx < W) { const w = ri(8, 18), h = ri(hmin, hmax); P.bldg(bx, baseY - h, w, h, body, win, lit, edge); if (rnd() < .25) P.r(bx + (w >> 1), baseY - h - ri(3, 8), 1, 8, body); bx += w + ri(0, 2); } },
    floor(y0, a, b, lines = 6) { P.grad(y0, H, [a, b]); for (let i = 1; i < lines; i++) { const y = y0 + Math.round((H - y0) * (i / lines) ** 1.6); P.a(0, y, W, 1, '#000000', .18); } },
    win(wx, wy, w, h, frame, sky) { P.r(wx - 2, wy - 2, w + 4, h + 4, frame); P.grad(wy, wy + h, sky, wx, wx + w); },
    clip(px, py, w, h, f) { x.save(); x.beginPath(); x.rect(px, py, w, h); x.clip(); f(); x.restore(); },
    // 등받이 의자 / 탁자
    table(px, py, w, c, leg) { P.r(px, py, w, 5, c); P.a(px, py + 4, w, 1, '#000000', .25); P.r(px + 3, py + 5, 3, 26, leg); P.r(px + w - 6, py + 5, 3, 26, leg); },
    disc2(cx, cy, r, c, al) { x.fillStyle = rgba(hex(c), al); r = Math.round(r); for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); x.fillRect(cx - w | 0, cy + y | 0, w * 2 + 1, 1); } },
    // 아래로 퍼지는 불빛
    cone(cx, y0, y1, w0, k, c, al) { x.fillStyle = rgba(hex(c), al); for (let y = y0; y < y1; y++) { const w = w0 + (y - y0) * k; x.fillRect(cx - w | 0, y, w * 2 | 0, 1); } },
    person(px, py, c, s = 1) { P.r(px - 2 * s, py - 12 * s, 4 * s, 4 * s, c); P.r(px - 3 * s, py - 8 * s, 6 * s, 8 * s, c); },
  };
  return P;
}


/* 한자 간판: 글자를 작게 찍은 뒤 번진 가장자리를 버려 도트로 만든다 */
const GL = {};
function glyph(ch, n) {
  const k = ch + n; if (GL[k]) return GL[k];
  const c = document.createElement('canvas'); c.width = c.height = n + 2; const g = c.getContext('2d', { willReadFrequently: true });
  g.font = `700 ${n}px "PingFang TC","Hiragino Sans","Noto Sans CJK TC","Noto Sans TC","Microsoft JhengHei",sans-serif`; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(ch, n / 2 + 1, n / 2 + 1.5);
  const d = g.getImageData(0, 0, n + 2, n + 2).data, o = []; for (let i = 0; i < (n + 2) * (n + 2); i++) if (d[i * 4 + 3] > 118) o.push([i % (n + 2), i / (n + 2) | 0]);
  return GL[k] = o;
}
// 세로 간판: 상자 + 테두리 관 + 글자
function sign(P, x, y, str, n, c, bg = '#120c16') {
  const w = n + 6, h = str.length * (n + 1) + 6; P.r(x, y, w, h, '#07060a'); P.r(x + 1, y + 1, w - 2, h - 2, bg);
  P.r(x + 1, y + 1, w - 2, 1, c); P.r(x + 1, y + h - 2, w - 2, 1, c); P.r(x + 1, y + 1, 1, h - 2, c); P.r(x + w - 2, y + 1, 1, h - 2, c);
  [...str].forEach((ch, i) => glyph(ch, n).forEach(([a, b]) => P.p(x + 2 + a, y + 3 + i * (n + 1) + b, c)));
}
const lit = (P, x, y, w, h, c, k) => { P.glow(x + w / 2, y + h / 2, Math.max(w, h) * 1.05, c, .2 * k); if (k < .6) P.a(x, y, w, h, '#000000', .5); };
// 젖은 바닥에 비친 빛
const wet = (P, x, w, c, t, y0 = HZ, al = .3) => { for (let y = y0; y < H; y += 3) { const s = Math.sin(y * .7 + t / 420) * 3; P.a(x + s - (y - y0) * .02, y, w * (.6 + .4 * Math.sin(y * 1.3 + t / 300)), 1, c, al * (1 - (y - y0) / (H - y0)) + .03); } };
const flick = (t, s) => { const k = Math.floor(t / 70 + s * 37) % 83; return k === 3 || k === 5 || k === 6 ? .25 : 1; };
const steam = (P, x, y, t, n = 5, c = '#c8d0dc') => { for (let k = 0; k < n; k++) { const u = ((t / 2600 + k / n) % 1); P.disc2(x + Math.sin(u * 6 + k) * 4 * u, y - u * 46, 2 + u * 6, c, .13 * (1 - u)); } };
const cables = (P, L) => { for (const [x0, y0, x1, y1, d] of L) for (let i = 0; i <= 60; i++) { const u = i / 60; P.r(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * d, Math.ceil(Math.abs(x1 - x0) / 60) + 1, 1, '#05050a'); } };
// 빽빽한 아파트 벽: 창문 · 실외기 · 빨래
function flats(P, x0, y0, w, h, wall, dark, s, on = .3, step = [15, 17]) {
  P.r(x0, y0, w, h, wall); seed = s; const [sx, sy] = step;
  for (let y = y0 + 3; y < y0 + h - 8; y += sy) { P.a(x0, y + sy - 5, w, 1, '#000000', .4); P.a(x0, y + sy - 4, w, 1, '#ffffff', .05);
    for (let x = x0 + 2; x < x0 + w - 8; x += sx) {
      const l = rnd() < on, c = l ? ['#f0c468', '#e8a04a', '#a8d0c0', '#e07a6a'][ri(0, 3)] : dark; P.r(x, y, 9, 9, '#0a090e'); P.r(x + 1, y + 1, 7, 7, c); P.r(x + 4, y + 1, 1, 7, '#0a090e'); if (l) P.a(x + 1, y + 5, 7, 3, '#000000', .25);
      const q = rnd(); if (q < .3) { P.r(x + 1, y + 10, 7, 4, '#6a6a70'); P.r(x + 2, y + 11, 3, 2, '#2a2a30'); P.r(x + 1, y + 10, 7, 1, '#8a8a90'); }
      else if (q < .5) { P.r(x - 1, y + 9, 11, 1, '#8a8478'); for (let k = 0; k < 3; k++) P.r(x + k * 4, y + 10, 3, ri(3, 5), ['#8a3a3a', '#5a6a7a', '#a89a80', '#3a5a5a'][ri(0, 3)]); }
    } }
}
const lamp = (P, x, y, c, r, k = 1) => { P.r(x, 0, 1, y, '#08070a'); P.r(x - 6, y, 13, 2, '#5a1a18'); P.r(x - 8, y + 2, 17, 3, '#7a2420'); P.r(x - 2, y + 5, 5, 2, '#fff4d0'); P.glow(x, y + 7, r, c, .24 * k); };
const lantern = (P, x, y, r, s = 0) => { P.r(x, 0, 1, y - r, '#1a0608'); P.r(x - 3, y - r - 1, 7, 2, '#c89040'); P.disc(x, y, r, '#a8141c'); P.disc(x - 1, y, r - 2, '#d8282a'); P.a(x - 1, y - r + 2, 2, r * 2 - 4, '#ffb060', .8); P.a(x - r + 3, y - r + 4, 1, r * 2 - 8, '#6a0810', .8); P.a(x + r - 3, y - r + 4, 1, r * 2 - 8, '#6a0810', .8); P.r(x - 3, y + r, 7, 2, '#c89040'); P.r(x + Math.round(s), y + r + 2, 1, 7, '#e0a040'); };
const plank = (P, y0, a, b, n = 8) => P.floor(y0, a, b, n);
const birdcage = (P, x, y, c = '#2a1808') => { P.r(x, 0, 1, y - 13, '#0a0806'); P.r(x - 2, y - 14, 5, 2, c); for (let i = -9; i <= 9; i += 3) { const h = Math.round(Math.sqrt(100 - i * i) * .9); P.r(x + i, y - h - 2, 1, h + 16, c); } P.r(x - 10, y + 2, 21, 1, c); P.r(x - 10, y + 13, 21, 2, '#1c1006'); };

/* ───── 장면: [정지 그림, 움직임] ───── */
const SC = {
  black: [P => P.r(0, 0, W, H, '#000')],

  pier: [P => {
    P.grad(0, 140, ['#070b18', '#0e1830', '#1c2c4a', '#34405e']); seed = 5; P.stars(18, 50); P.skyline(136, '#0c1424', '#e8b860', 14, 58, .3); P.skyline(140, '#081020', '#7ab0e0', 8, 34, .25);
    P.grad(140, 206, ['#1a2a44', '#0e1a30', '#0a1220']); // 바다
    P.r(118, 34, 5, 150, '#0a0e18'); P.r(96, 34, 74, 5, '#0a0e18'); for (let i = 0; i < 12; i++) P.r(97 + i * 6, 39, 1, 5, '#0a0e18'); P.r(96, 29, 74, 1, '#0a0e18'); for (let i = 0; i < 8; i++) { P.r(118 - i, 44 + i * 9, 1, 9, '#0a0e18'); } P.r(104, 40, 1, 60, '#0a0e18'); P.r(100, 100, 9, 5, '#0a0e18');
    for (const [x, y, c, d] of [[0, 152, '#6a2a28', '#4a1a1c'], [0, 128, '#28485a', '#1a303e'], [-14, 104, '#5a4a26', '#3e3218']]) { P.r(x, y, 58, 24, c); for (let k = 3; k < 58; k += 4) P.r(x + k, y + 2, 1, 20, d); P.r(x, y, 58, 1, '#8a8a8a'); P.r(x, y + 23, 58, 1, '#08080c'); P.a(x + 34, y + 6, 14, 8, '#c8c0b0', .3); }
    plank(P, 190, '#2c2c36', '#0c0c12', 9); for (let x = 0; x < W; x += 22) P.a(x, 190, 1, 130, '#000000', .35); P.r(0, 188, W, 3, '#3e404c'); for (const x of [72, 150]) { P.r(x, 176, 9, 13, '#14161e'); P.r(x - 2, 175, 13, 3, '#262a36'); }
  }, (P, t) => { for (let i = 0; i < 34; i++) { const y = 143 + (i * 7) % 44, x = (i * 41 + Math.sin(t / 700 + i) * 5) % W; P.a(x, y, 3 + i % 6, 1, i % 4 ? '#6a8ab0' : '#e8b860', .35 + .25 * Math.sin(t / 380 + i)); } const k = flick(t, 1); P.r(160, 62, 2, 128, '#0a0c14'); P.r(150, 60, 12, 2, '#0a0c14'); P.r(148, 62, 8, 3, '#ffe8b0'); P.cone(152, 66, 200, 5, .24, '#ffdf98', .12 * k); P.glow(152, 64, 20, '#ffdf98', .3 * k); if (Math.floor(t / 900) % 2) { P.r(119, 31, 2, 2, '#ff4040'); P.glow(120, 32, 8, '#ff4040', .4); } wet(P, 142, 22, '#ffdf98', t, 194, .16); }],

  street: [P => {
    P.grad(0, 150, ['#07060e', '#140e22', '#2c1634', '#4a1c3c']); P.skyline(150, '#120c1e', '#c87a50', 50, 104, .25);
    flats(P, 0, 0, 56, 206, '#2a2430', '#15121c', 3, .34); flats(P, 126, 0, 54, 206, '#242230', '#12121c', 8, .3); P.a(50, 0, 6, 206, '#000000', .4); P.a(126, 0, 6, 206, '#000000', .4);
    P.grad(150, 200, ['#5a2244', '#2c1630', '#140c18'], 56, 126); P.r(74, 160, 34, 40, '#0c0810'); P.r(78, 166, 26, 34, '#c86a3a'); P.r(78, 166, 26, 3, '#6a2a1c'); P.r(90, 166, 2, 34, '#5a2a1c'); P.r(0, 166, 52, 40, '#1a1218'); P.r(4, 172, 40, 34, '#e8a850'); P.r(4, 172, 40, 4, '#8a2a28'); for (let i = 0; i < 5; i++) P.r(6 + i * 8, 182, 5, 24, i % 2 ? '#7a4a28' : '#a86a38'); P.r(130, 162, 50, 44, '#14161e'); P.r(134, 170, 42, 36, '#2a4a50'); for (let i = 0; i < 7; i++) P.r(134 + i * 6, 170, 1, 36, '#1a2a30');
    P.grad(200, H, ['#2c2434', '#15111c', '#0a080e']); cables(P, [[0, 34, 180, 26, 10], [0, 52, 180, 60, 7], [30, 20, 180, 44, 12], [0, 96, 180, 88, 9]]);
    sign(P, 58, 40, '九龍', 20, '#ff4f8a'); sign(P, 104, 74, '酒', 18, '#ffb03a'); sign(P, 36, 104, '押', 14, '#5ae0a0'); sign(P, 122, 108, '麻雀', 12, '#4ac0f0');
  }, (P, t) => { const a = flick(t, 1), b = flick(t, 5), c = flick(t, 9); lit(P, 58, 40, 26, 48, '#ff4f8a', a); lit(P, 104, 74, 24, 25, '#ffb03a', b); lit(P, 36, 104, 20, 21, '#5ae0a0', 1); lit(P, 122, 108, 18, 32, '#4ac0f0', c); wet(P, 58, 24, '#ff4f8a', t, 203, .42 * a); wet(P, 104, 20, '#ffb03a', t + 500, 203, .34 * b); wet(P, 128, 14, '#4ac0f0', t + 900, 203, .3 * c); wet(P, 8, 34, '#e8a850', t + 300, 206, .3); steam(P, 88, 206, t); P.person(((t / 34) % 260) - 40, 208, '#08060c', 2); }],

  market: [P => {
    P.grad(0, 200, ['#120a08', '#24120c', '#3a1e10']); for (let x = 0; x < W; x += 30) P.r(x, 0, 3, 190, '#1a100c'); P.r(0, 14, W, 4, '#0e0806');
    for (const [x, c, d] of [[-6, '#a8322a', '#e0d0b0'], [62, '#2a6a5a', '#e0d0b0'], [130, '#a8322a', '#e0d0b0']]) { for (let i = 0; i < 7; i++) { P.r(x + i * 8, 60, 8, 14, i % 2 ? d : c); P.disc(x + 4 + i * 8, 74, 3, i % 2 ? d : c); } P.a(x, 60, 56, 3, '#000000', .3); P.r(x + 2, 78, 52, 60, '#1c100c'); }
    for (const x of [4, 14, 24, 34]) { P.r(x, 82, 1, 6, '#888'); P.disc(x, 95, 4, '#a8502a'); P.r(x - 3, 88, 7, 5, '#c0683a'); P.r(x - 1, 99, 3, 6, '#7a3018'); } // 매달린 오리
    for (const x of [72, 84, 96, 108]) { P.r(x, 80, 1, 5, '#888'); P.r(x - 2, 85, 5, 18, '#8a9aa8'); P.r(x - 1, 87, 1, 14, '#c0ccd4'); P.r(x - 3, 102, 7, 3, '#7a8a98'); } for (const x of [142, 156, 170]) { P.r(x, 80, 1, 6, '#888'); P.r(x - 4, 86, 9, 22, '#a84038'); P.r(x - 2, 88, 2, 18, '#e8c0a8'); }
    for (const [x, L] of [[-4, ['#c84a34', '#e8a040']], [60, ['#4a8a4a', '#d8d0b0']], [128, ['#e0c050', '#8a4a7a']]]) { P.r(x, 134, 56, 20, '#4a2c1a'); P.r(x, 134, 56, 2, '#7a4e30'); seed = x + 40; for (let i = 0; i < 24; i++) P.disc(x + 4 + (i % 12) * 4.4, 132 - (i > 11 ? 3 : 0), 2, L[ri(0, 1)]); P.r(x + 4, 154, 3, 40, '#2a180e'); P.r(x + 48, 154, 3, 40, '#2a180e'); }
    P.grad(190, H, ['#3a2a22', '#1a120e', '#0c0806']); for (let i = 0; i < 8; i++) P.a(0, 196 + i * i * 2, W, 1, '#000000', .4); sign(P, 78, 20, '街市', 14, '#ffa040', '#1a0c06');
  }, (P, t) => { for (const [x, s] of [[20, 0], [90, 1], [160, 2]]) lamp(P, x, 44 + Math.sin(t / 900 + s) * 1, '#ff9a50', 46, .9 + Math.sin(t / 500 + s) * .1); lit(P, 78, 20, 20, 36, '#ffa040', flick(t, 4)); wet(P, 10, 26, '#ff9a50', t, 196, .24); wet(P, 80, 26, '#ff9a50', t + 400, 196, .24); wet(P, 148, 26, '#ff9a50', t + 700, 196, .24); steam(P, 118, 134, t, 6, '#e8d8c8'); }],

  mansion: [P => {
    P.grad(0, 40, ['#0a1412', '#1c2c28']); flats(P, 0, 8, W, 190, '#26362e', '#101a16', 21, .3, [15, 16]); for (const x of [58, 118]) { P.r(x, 0, 4, 200, '#18241e'); P.r(x + 1, 0, 1, 200, '#3a4e42'); for (let y = 20; y < 190; y += 34) P.r(x - 1, y, 6, 2, '#0e1612'); }
    P.a(0, 0, 40, 200, '#000000', .3); P.a(146, 0, 34, 200, '#000000', .3); P.r(62, 144, 56, 56, '#0c120e'); P.r(66, 148, 48, 52, '#1c3026'); P.r(89, 148, 2, 52, '#0c120e'); for (let y = 154; y < 200; y += 6) P.r(66, y, 48, 1, '#0c120e'); P.r(6, 168, 40, 32, '#3a4a42'); for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { P.r(8 + i * 5, 170 + j * 7, 4, 6, '#5a6a60'); P.r(10 + i * 5, 173 + j * 7, 1, 1, '#c8b060'); }
    P.grad(200, H, ['#26302a', '#121814', '#080b09']); sign(P, 66, 122, '福', 15, '#7dffb0', '#0a1a10'); sign(P, 93, 122, '樂', 15, '#7dffb0', '#0a1a10');
  }, (P, t) => { const a = flick(t, 2), b = flick(t, 8); lit(P, 66, 122, 21, 22, '#7dffb0', a); lit(P, 93, 122, 21, 22, '#7dffb0', b); wet(P, 66, 46, '#7dffb0', t, 204, .3 * a); for (let i = 0; i < 5; i++) { const u = ((t / 900 + i * .37) % 1); P.a(30 + i * 31, 10 + u * 190, 1, 5, '#a8c8c0', .35); } }],

  room: [P => {
    P.grad(0, 200, ['#1c1612', '#2e2218', '#3e2e1e']); seed = 9; for (let i = 0; i < 26; i++) P.a(ri(0, W), ri(0, 190), ri(6, 22), ri(3, 10), i % 2 ? '#000000' : '#6a5438', .13); P.r(0, 192, W, 5, '#1a120c');
    P.win(20, 34, 62, 84, '#1a120c', ['#1a1226', '#3a1638', '#5a2040']); P.clip(20, 34, 62, 84, () => { seed = 12; P.skyline(118, '#120a1a', '#d08a50', 26, 60, .3); }); P.r(50, 34, 2, 84, '#1a120c'); P.r(20, 74, 62, 2, '#1a120c');
    P.r(112, 48, 32, 42, '#d8ccb0'); P.r(112, 48, 32, 10, '#a83a30'); for (let i = 0; i < 20; i++) P.r(115 + i % 5 * 6, 63 + (i / 5 | 0) * 6, 3, 2, i === 12 ? '#c83a30' : '#6a5a48'); P.r(154, 30, 2, 160, '#2a2018'); P.r(150, 60, 18, 40, '#3a3a34'); P.r(152, 62, 14, 36, '#4a5a50');
    P.r(0, 150, 96, 14, '#8a7a62'); P.r(0, 150, 96, 3, '#a89878'); P.r(0, 164, 96, 22, '#4a3626'); P.r(4, 140, 28, 12, '#c0b498'); P.r(4, 140, 28, 3, '#d8ceb4'); P.r(92, 132, 5, 60, '#3a2a1c'); P.r(118, 142, 52, 5, '#6a4a2e'); P.r(122, 147, 4, 48, '#3a2818'); P.r(162, 147, 4, 48, '#3a2818'); P.r(128, 132, 9, 10, '#a8b0a8'); P.r(146, 128, 14, 14, '#2a2a2e'); P.disc(153, 135, 4, '#5a5a60');
    P.floor(197, '#4a3624', '#150e08', 8); for (let x = 0; x < W; x += 20) P.a(x, 197, 1, 123, '#000000', .3);
  }, (P, t) => { const n = Math.floor(t / 1300) % 4 ? 1 : .3; P.a(22, 36, 28, 38, '#ff4f8a', .16 * n); P.glow(50, 74, 58, '#ff4f8a', .11 * n); for (let y = 36; y < 118; y += 5) P.a(20, y, 62, 2, '#0e0a08', .75); const s = Math.sin(t / 1100) * 2; P.r(104 + s / 2, 0, 1, 40, '#0a0806'); P.r(102 + s, 40, 5, 6, '#ffe6a0'); P.glow(104 + s, 44, 58, '#ffc870', .2); P.cone(104 + s, 48, 200, 6, .5, '#ffd890', .05); for (let i = 0; i < 6; i++) { const u = (t / 1500 + i * .21) % 1; P.a(22 + (i * 13) % 58, 36 + u * 80, 1, 4, '#a8b8d0', .4); } }],

  lantern: [P => {
    P.grad(0, 200, ['#1a0408', '#380810', '#5a0e16']); for (const x of [0, 148]) { P.r(x, 0, 32, 200, '#2a060c'); for (let y = 22; y < 180; y += 13) for (let k = 3; k < 28; k += 13) { P.r(x + k, y, 11, 11, '#a83020'); P.r(x + k + 1, y + 1, 9, 9, '#4a0c10'); P.r(x + k + 4, y + 1, 1, 9, '#a83020'); P.r(x + k + 1, y + 5, 9, 1, '#a83020'); } }
    for (const x of [34, 138]) { P.r(x, 0, 8, 200, '#7a1418'); P.r(x + 1, 0, 2, 200, '#b02a24'); P.r(x - 1, 188, 10, 12, '#c89040'); P.r(x - 1, 14, 10, 5, '#c89040'); }
    P.r(42, 40, 96, 160, '#2c060c'); for (let i = 0; i < 12; i++) { P.r(42 + i * 8, 40, 6, 118 + (i % 2) * 5, i % 2 ? '#8a121c' : '#a81a24'); P.r(43 + i * 8, 40, 1, 118, '#d03a38'); } for (let i = 0; i < 16; i++) P.r(43 + i * 6, 160 + i % 2, 1, 7, '#d8a040'); P.r(42, 36, 96, 6, '#c89040'); P.r(42, 38, 96, 1, '#f0c870');
    P.floor(200, '#5a1018', '#12040a', 8); P.r(58, 200, 64, 120, '#8a1420'); P.r(58, 200, 3, 120, '#c89040'); P.r(119, 200, 3, 120, '#c89040'); sign(P, 78, 21, '紅', 20, '#ff5040', '#1c0408');
  }, (P, t) => { [[16, 52, 11], [50, 66, 9], [130, 66, 9], [164, 52, 11], [16, 104, 9], [164, 104, 9]].forEach(([x, y, r], i) => { lantern(P, x, y + Math.sin(t / 1200 + i) * 1.2, r, Math.sin(t / 700 + i) * 1.5); P.glow(x, y, r * 3, '#ff3a30', .2 + Math.sin(t / 600 + i) * .03); }); lit(P, 78, 21, 26, 27, '#ff5040', flick(t, 3)); steam(P, 128, 190, t, 5, '#d8a0a0'); }],

  hollow: [P => {
    P.grad(0, 200, ['#080606', '#160c0a', '#2a1410']); for (const x of [6, 156]) { P.r(x, 0, 18, 210, '#241c1a'); P.r(x, 0, 3, 210, '#3a2e2a'); seed = x; for (let i = 0; i < 12; i++) P.a(x + ri(2, 12), ri(10, 190), ri(2, 6), ri(3, 14), '#000000', .35); } P.r(0, 12, W, 9, '#1a1412'); P.r(0, 24, W, 3, '#3a2a24'); for (let x = 0; x < W; x += 14) P.r(x, 24, 3, 3, '#5a4034');
    seed = 14; for (let r = 0; r < 3; r++) for (let i = 0; i < 16; i++) { const x = i * 12 + ri(-3, 3), y = 116 + r * 16 + ri(-3, 3); P.disc(x, y, 5, ['#1c1210', '#140c0c', '#0c0808'][r]); P.r(x - 7, y + 5, 15, 24, ['#1c1210', '#140c0c', '#0c0808'][r]); if (rnd() < .3) P.r(x - 8, y - 9, 3, 16, ['#1c1210', '#140c0c', '#0c0808'][r]); }
    P.grad(178, H, ['#4a3a30', '#241a16', '#0c0808']); P.r(0, 178, W, 3, '#6a5444'); for (let i = 0; i < 9; i++) P.a([60, 92, 100, 70, 118, 48, 84, 110, 76][i], 196 + i * 11, 6 + i % 3 * 4, 2, '#6a1410', .6);
    for (let y = 40; y < 178; y += 6) for (let x = (y / 6 % 2) * 3; x < W; x += 6) { P.p(x, y, '#5a5250'); P.p(x + 1, y + 1, '#4a4240'); P.p(x + 2, y + 2, '#4a4240'); P.p(x + 5, y + 1, '#4a4240'); P.p(x + 4, y + 2, '#4a4240'); P.p(x + 3, y + 3, '#5a5250'); } for (const x of [30, 90, 148]) { P.r(x, 34, 3, 146, '#7a706a'); P.r(x, 34, 1, 146, '#a89c94'); } P.r(0, 34, W, 3, '#7a706a'); sign(P, 36, 44, '地下', 14, '#ff5a3a', '#140606');
  }, (P, t) => { const s = Math.sin(t / 1500) * 6; P.cone(90 + s, 8, 300, 8, .26, '#ffe0b0', .1); P.r(80 + s, 0, 20, 7, '#1a1412'); P.r(82 + s, 7, 16, 2, '#fff4d8'); P.glow(90 + s, 9, 22, '#ffe0b0', .3); lit(P, 36, 44, 20, 36, '#ff5a3a', flick(t, 2)); for (let i = 0; i < 12; i++) P.a((i * 31 + t / 60) % W, 60 + (i * 47 + t / 80) % 150, 1, 1, '#ffe0b0', .5); steam(P, 40, 170, t, 5, '#a89890'); }],

  pharmacy: [P => {
    P.grad(0, 200, ['#08161a', '#10262c', '#1a383e']); P.r(4, 34, 172, 112, '#2a1c14'); for (let j = 0; j < 7; j++) for (let i = 0; i < 12; i++) { const x = 6 + i * 14, y = 36 + j * 11; P.r(x, y, 13, 10, '#6a4428'); P.r(x, y, 13, 1, '#8a6038'); P.r(x + 3, y + 3, 7, 3, '#d8c8a0'); P.r(x + 4, y + 4, 5, 1, '#5a4028'); P.r(x + 5, y + 7, 3, 1, '#d0a040'); }
    P.r(4, 114, 172, 3, '#8a6038'); seed = 6; for (let i = 0; i < 14; i++) { const x = 8 + i * 12, c = ['#5a7a4a', '#a8683a', '#7a3a2a', '#c0a860', '#4a6a7a'][ri(0, 4)]; P.r(x, 122, 9, 22, '#a8c8c8'); P.r(x + 1, 129, 7, 14, c); P.r(x, 119, 9, 4, '#4a3020'); P.a(x + 1, 123, 1, 20, '#ffffff', .5); }
    P.r(0, 160, W, 6, '#8a5a34'); P.r(0, 166, W, 44, '#4a2e1c'); for (let x = 0; x < W; x += 30) { P.r(x + 3, 171, 24, 34, '#5e3c24'); P.r(x + 5, 173, 20, 30, '#4a2e1c'); } P.r(22, 144, 2, 16, '#c8a050'); P.r(12, 146, 22, 1, '#c8a050'); P.r(9, 154, 9, 2, '#c8a050'); P.r(28, 152, 9, 2, '#c8a050'); P.r(140, 150, 24, 10, '#d8d0b8'); P.r(144, 147, 16, 4, '#8a7a5a');
    P.floor(210, '#24383a', '#0a1214', 7); sign(P, 50, 21, '藥', 18, '#60e8e0', '#06181a'); sign(P, 76, 21, '房', 18, '#60e8e0', '#06181a');
  }, (P, t) => { const a = flick(t, 6); lit(P, 50, 21, 24, 25, '#60e8e0', a); lit(P, 76, 21, 24, 25, '#60e8e0', 1); P.glow(75, 34, 80, '#60e8e0', .07 * a); P.r(118, 152, 14, 8, '#3a3a40'); P.r(116, 150, 18, 3, '#5a5a62'); steam(P, 125, 150, t, 6); wet(P, 70, 44, '#60e8e0', t, 214, .16); }],

  ninth: [P => {
    P.grad(0, H, ['#0a0f18', '#121c2a', '#0a0f16']); const Q = (d, c) => { const x = 90 - d, y = 96 - d * 1.05; P.r(x, y, d * 2, d * 2.3, c); }; Q(92, '#141e2c'); Q(70, '#18243a'); Q(50, '#1a2a40'); Q(34, '#1e3048'); Q(22, '#0a0f18');
    for (let i = 0; i < 200; i++) { const u = i / 200; P.r(90 - 90 * (1 - u) - 0, 190 + 130 * (1 - u) - 45 * 0, 1, 1, '#2a3a52'); } for (const [x, w, y, h] of [[4, 22, 60, 190], [36, 14, 72, 124], [58, 8, 82, 80]]) { for (const m of [x, W - x - w]) { P.r(m - 1, y - 2, w + 2, h + 3, '#080c14'); P.r(m, y, w, h, '#2a3c4c'); P.r(m + 2, y + 4, w - 4, h * .4, '#223240'); P.r(m + 2, y + h * .5, w - 4, h * .42, '#223240'); P.r(m + (m < 90 ? w - 3 : 2), y + h * .47, 2, 3, '#c8b070'); P.r(m + w / 2 - 2, y - 7, 5, 4, '#a89868'); } }
    P.r(79, 92, 22, 54, '#050810'); P.r(81, 94, 18, 50, '#3a1418'); P.r(96, 118, 2, 3, '#d8b860'); P.grad(196, H, ['#1a2636', '#0c121c', '#06090e']); for (let i = 0; i < 7; i++) P.a(0, 200 + i * i * 2.6, W, 1, '#000000', .5); glyph('九', 14).forEach(([a, b]) => P.p(82 + a, 76 + b, '#8ab0ff'));
  }, (P, t) => { const k = Math.floor(t / 60) % 47, f = k < 3 || k === 7 || k === 8 ? .15 : 1; for (const [y, w, h] of [[10, 60, 5], [44, 32, 3], [66, 16, 2]]) { P.r(90 - w / 2, y, w, h, f > .5 ? '#e0f0ff' : '#3a4a5a'); P.glow(90, y + 2, w * .9, '#a8d0ff', .16 * f); } P.cone(90, 14, 310, 34, .2, '#a8d0ff', .05 * f); P.a(0, 0, W, H, '#000008', f > .5 ? 0 : .35); P.glow(90, 84, 16, '#8ab0ff', .16 * f); P.a(79, 145, 22, 2, '#ff4040', .35 + .2 * Math.sin(t / 500)); }],

  roof: [P => {
    P.grad(0, 180, ['#080c1c', '#121836', '#2a2450', '#5a3058']); seed = 11; P.stars(24, 70); P.skyline(176, '#1a1836', '#d89a58', 40, 84, .3); P.skyline(186, '#100e24', '#78a8d8', 18, 50, .28); for (const [x, c] of [[24, '#ff4f8a'], [96, '#4ac0f0'], [150, '#ffb03a']]) P.r(x, 122, 3, 16, c);
    P.grad(186, H, ['#2c2a3a', '#16141e', '#0a090e']); P.r(0, 184, W, 7, '#3e3c4e'); P.r(0, 184, W, 1, '#6a6880'); for (const [x, h] of [[14, 74], [28, 52], [160, 88], [172, 60]]) { P.r(x, 184 - h, 1, h, '#0a0812'); for (let k = 0; k < 5; k++) P.r(x - 7 + k, 188 - h + k * 5, 15 - k * 2, 1, '#0a0812'); }
    P.r(120, 128, 40, 40, '#3a4458'); P.r(120, 128, 5, 40, '#566078'); P.r(152, 128, 8, 40, '#262e3e'); for (const y of [136, 150, 162]) P.r(120, y, 40, 1, '#1e2432'); P.r(116, 125, 48, 4, '#4e586e'); for (const x of [122, 138, 155]) P.r(x, 168, 3, 20, '#1a1e2a');
    P.r(20, 140, 1, 46, '#1a1822'); P.r(86, 140, 1, 46, '#1a1822'); P.r(20, 142, 67, 1, '#8a8490'); P.grad(222, 232, ['#1e1c28', '#26242f']);
  }, (P, t) => { [['#c8c0b0', 11, 22], ['#7a3038', 10, 18], ['#4a5a78', 12, 24], ['#a89868', 9, 16]].forEach(([c, w, h], i) => { const x = 25 + i * 15; for (let y = 0; y < h; y++) P.r(x + Math.sin(t / 480 + y * .2 + i) * (y / h) * 3, 143 + y, w, 1, c); }); const u = (t / 9000) % 1.6; if (u < 1) { const x = -40 + u * 260, y = 60 - u * 18; P.r(x, y, 30, 4, '#0a0a14'); P.r(x + 26, y - 1, 8, 4, '#0a0a14'); P.r(x - 2, y - 7, 5, 8, '#0a0a14'); P.r(x + 8, y + 3, 14, 3, '#0a0a14'); for (let k = 0; k < 5; k++) P.p(x + 6 + k * 4, y + 1, '#ffe8a8'); if (Math.floor(t / 300) % 2) { P.r(x + 33, y + 1, 2, 2, '#ff4040'); P.glow(x + 34, y + 2, 7, '#ff4040', .4); } P.glow(x + 12, y + 7, 6, '#ffffff', .3); } for (const [x, c, s] of [[25, '#ff4f8a', 1], [97, '#4ac0f0', 2], [151, '#ffb03a', 3]]) P.glow(x, 130, 18, c, .24 * flick(t, s)); }],

  tea: [P => {
    P.grad(0, 200, ['#1c1408', '#33240e', '#4a3616']); P.r(0, 26, W, 5, '#6a4a22'); for (const x of [8, 66, 124]) { P.r(x, 36, 48, 88, '#5a3c1c'); P.grad(39, 121, ['#e0b058', '#c88a3a', '#a8662a'], x + 3, x + 45); for (let k = 0; k < 5; k++) P.r(x + 3 + k * 10, 39, 2, 82, '#5a3c1c'); for (let k = 0; k < 8; k++) P.r(x + 3, 44 + k * 10, 42, 2, '#5a3c1c'); P.r(x + 14, 66, 20, 24, '#5a3c1c'); P.r(x + 16, 68, 16, 20, '#e8c070'); }
    P.r(0, 128, W, 4, '#6a4a22'); P.r(0, 132, W, 66, '#38260f'); for (let x = 0; x < W; x += 18) P.r(x, 134, 2, 62, '#2a1c0a');
    for (const [x, y, w] of [[2, 158, 58], [118, 158, 60]]) { P.r(x, y, w, 5, '#8a5c2c'); P.r(x, y, w, 1, '#c08a48'); P.r(x + w / 2 - 3, y + 5, 6, 36, '#4a2e14'); P.r(x + 12, y - 12, 14, 12, '#e8e0d0'); P.r(x + 26, y - 9, 4, 5, '#e8e0d0'); P.r(x + 16, y - 15, 6, 3, '#3a6aa0'); P.r(x + 13, y - 7, 12, 2, '#3a6aa0'); for (const k of [36, 46]) { P.r(x + k, y - 5, 6, 5, '#e8e0d0'); P.r(x + k + 1, y - 5, 4, 1, '#8a5a20'); } }
    P.floor(198, '#5a4020', '#150e06', 8); sign(P, 80, 21, '茶', 18, '#ffcc60', '#1c1204');
  }, (P, t) => { for (const [x, y, s] of [[34, 78, 0], [146, 78, 2]]) { birdcage(P, x + Math.sin(t / 1300 + s) * 1.4, y); const h = Math.floor(t / 900 + s) % 3 ? 0 : 1; P.r(x - 3, y + 6 - h, 6, 4, s ? '#e8c040' : '#7ac070'); P.r(x + 2, y + 4 - h, 3, 3, s ? '#e8c040' : '#7ac070'); P.p(x + 5, y + 5 - h, '#e07030'); } steam(P, 22, 142, t, 5, '#f0e4c8'); steam(P, 138, 142, t + 900, 5, '#f0e4c8'); P.glow(90, 80, 90, '#ffcc60', .08); lit(P, 80, 21, 24, 25, '#ffcc60', 1); }],

  qiao: [P => {
    P.grad(0, 200, ['#120718', '#260c34', '#3e1450']); P.disc(90, 78, 46, '#c890e0'); P.disc(90, 78, 43, '#3a1650'); P.grad(37, 120, ['#2a1448', '#5a2a78', '#9a4a90'], 60, 120); P.clip(47, 35, 86, 86, () => { P.r(40, 30, 100, 92, '#2c1244'); P.disc(90, 78, 42, '#4a2068'); P.disc(104, 62, 11, '#f0e0f8'); seed = 5; P.skyline(122, '#1e0c30', '#e8a0c8', 12, 32, .3); P.r(58, 60, 34, 2, '#1a0a26'); P.r(66, 52, 2, 22, '#1a0a26'); for (const [x, y] of [[60, 57], [70, 50], [80, 57], [88, 63], [64, 67], [76, 65]]) P.disc(x, y, 3, '#e06aa8'); });
    for (let a = 0; a < 200; a++) { const q = a / 200 * 6.283; P.r(90 + Math.cos(q) * 45, 78 + Math.sin(q) * 45, 2, 2, '#c89040'); } for (const [x0, m] of [[0, 1], [140, -1]]) for (let i = 0; i < 8; i++) { const x = x0 + i * 5; P.r(x, 0, 5, 196 - (m > 0 ? i : 7 - i) * 3, i % 2 ? '#5a1a78' : '#6e2492'); P.r(x + 1, 0, 1, 190 - (m > 0 ? i : 7 - i) * 3, '#8a3ab0'); } P.r(0, 0, W, 10, '#4a1464'); for (let i = 0; i < 23; i++) P.disc(4 + i * 8, 10, 4, i % 2 ? '#6e2492' : '#5a1a78'); P.r(0, 140, 40, 3, '#c89040'); P.r(140, 140, 40, 3, '#c89040');
    P.r(36, 152, 108, 6, '#8a3a2a'); P.r(36, 152, 108, 1, '#c86a48'); P.r(42, 158, 5, 42, '#4a1a18'); P.r(133, 158, 5, 42, '#4a1a18'); P.r(52, 138, 12, 14, '#d8b060'); P.r(54, 135, 8, 3, '#a87a30'); P.r(116, 134, 18, 18, '#a8e0e0'); P.r(118, 136, 14, 8, '#3a8a90'); P.floor(200, '#3a1448', '#0e0514', 8); sign(P, 22, 22, '喬', 20, '#e070ff', '#1a0626');
  }, (P, t) => { lit(P, 22, 22, 26, 27, '#e070ff', flick(t, 7)); for (let k = 0; k < 40; k++) { const u = k / 40; P.a(58 + Math.sin(u * 9 - t / 700) * 5 * u, 134 - u * 70, 2, 2, '#e8d0f0', .32 * (1 - u)); } P.glow(90, 78, 70, '#c070e0', .1); P.glow(125, 146, 22, '#a8e0e0', .16); }],

  fire: [P => {
    P.grad(0, 200, ['#180404', '#4a1006', '#a83c0c', '#f08a28']); P.skyline(190, '#3a0e06', '#ffb040', 60, 120, .3); flats(P, 0, 30, 50, 176, '#1c0a08', '#0e0606', 4, .55); flats(P, 130, 14, 50, 192, '#180a08', '#0e0606', 9, .5); P.r(46, 60, 4, 146, '#0a0404'); P.r(130, 40, 4, 166, '#0a0404'); cables(P, [[0, 70, 180, 60, 16], [0, 90, 120, 180, 6]]);
    P.grad(200, H, ['#4a1a0c', '#1c0a08', '#0a0404']); seed = 7; for (let i = 0; i < 26; i++) P.r(ri(0, W), ri(204, 300), ri(3, 12), ri(2, 5), '#0a0404');
  }, (P, t) => { for (let i = 0; i < 46; i++) { const x = i * 4, n = Math.sin(t / 130 + i * 1.7) + Math.sin(t / 210 + i * .9), e = i < 12 || i > 33 ? 34 : 16, h = e + n * 9; P.r(x, 206 - h, 4, h, '#d8400c'); P.r(x, 206 - h * .68, 4, h * .68, '#ff8a1c'); P.r(x + 1, 206 - h * .36, 3, h * .36, '#ffe070'); } for (const [x, y] of [[14, 74], [29, 126], [140, 58], [158, 110], [150, 160]]) { const h = 11 + Math.sin(t / 110 + x) * 4; P.r(x, y - h, 9, h, '#e8500c'); P.r(x + 2, y - h * .7, 5, h * .7, '#ffb030'); P.glow(x + 4, y - 6, 20, '#ff7a20', .25); } for (let i = 0; i < 30; i++) { const u = ((t / 2600 + i * .137) % 1); P.r((i * 43 + Math.sin(u * 7 + i) * 10) % W, 210 - u * 210, i % 3 ? 1 : 2, i % 3 ? 1 : 2, u < .5 ? '#ffd060' : '#e8601c'); } P.a(0, 0, W, H, '#ff6a1c', .05 + .04 * Math.sin(t / 160)); wet(P, 30, 120, '#ff8a2c', t, 208, .3); }],

  busan: [P => {
    P.grad(0, 140, ['#6a7480', '#8a949c', '#aab0b0', '#c0beb4']); for (const [x, y, w] of [[10, 30, 60], [80, 20, 80], [40, 52, 90], [130, 60, 60]]) P.a(x, y, w, 5, '#5a646e', .35); P.r(0, 116, W, 24, '#7a8690'); for (let i = 0; i < 12; i++) P.disc(i * 17, 124 + i % 3 * 3, 12, '#6a7680'); P.r(0, 128, W, 14, '#66727c'); P.grad(140, 200, ['#5a6a76', '#45545f', '#36434e']);
    for (const [x, s] of [[22, 1], [66, .8]]) { P.r(x, 140 - 84 * s, 4, 84 * s, '#a84a34'); P.r(x + 18 * s, 140 - 84 * s, 4, 84 * s, '#a84a34'); P.r(x - 16, 140 - 78 * s, 60 * s, 4, '#c05a40'); P.r(x, 140 - 44 * s, 20 * s, 3, '#a84a34'); P.r(x + 8, 140 - 108 * s, 3, 30 * s, '#a84a34'); P.r(x - 10, 140 - 74 * s, 1, 40, '#3a3a40'); }
    P.r(96, 126, 84, 20, '#2a3a4e'); P.r(92, 126, 90, 4, '#3e5268'); P.r(96, 142, 84, 4, '#7a2a26'); seed = 3; for (let j = 0; j < 3; j++) for (let i = 0; i < 6 - j; i++) { P.r(100 + i * 10, 119 - j * 7, 9, 6, ['#a84a34', '#3a6a7a', '#c0a050', '#5a6a5a'][ri(0, 3)]); } P.r(162, 98, 14, 28, '#d8d4c8'); P.r(164, 102, 10, 4, '#2a3a4e');
    P.grad(200, H, ['#6a6c6c', '#464a4c', '#2a2e32']); P.r(0, 197, W, 4, '#8a8c88'); for (let x = 0; x < W; x += 26) P.a(x, 200, 1, 120, '#000000', .16); for (const x of [24, 140]) { P.r(x, 184, 10, 14, '#2a2e34'); P.r(x - 2, 183, 14, 3, '#4a4e54'); }
  }, (P, t) => { for (let i = 0; i < 26; i++) P.a((i * 37 + Math.sin(t / 900 + i) * 5) % W, 148 + (i * 11) % 48, 4 + i % 7, 1, '#a8b4b8', .3 + .2 * Math.sin(t / 420 + i)); for (let i = 0; i < 4; i++) { const x = (t / (70 + i * 12) + i * 55) % (W + 20) - 10, y = 46 + i * 13 + Math.sin(t / 500 + i) * 4, f = Math.floor(t / 220 + i) % 2; P.r(x, y, 3, 1, '#f0f0ec'); P.r(x - 3, y - (f ? 2 : 0), 3, 1, '#f0f0ec'); P.r(x + 3, y - (f ? 2 : 0), 3, 1, '#f0f0ec'); } }],

  dawn: [P => {
    P.grad(0, 138, ['#1c2850', '#4a4478', '#a8607a', '#f09a70', '#ffd090']); seed = 2; P.stars(10, 30); for (const [x, y, w] of [[0, 52, 70], [96, 40, 84], [40, 74, 80], [120, 86, 60]]) { P.a(x, y, w, 3, '#ffb890', .4); P.a(x + 8, y + 3, w - 20, 2, '#d87a80', .35); } P.skyline(140, '#7a4a68', '#ffd090', 10, 30, .1); P.disc(90, 104, 19, '#fff0c0'); P.skyline(140, '#3a2a4c', '#ffd090', 5, 22, .16); P.grad(140, 206, ['#e8986e', '#a86478', '#4a4470', '#262e50']);
    P.grad(202, H, ['#4a3e52', '#241e30', '#100e18']); P.r(0, 200, W, 4, '#6a586a'); for (const x of [10, 50, 90, 130, 170]) { P.r(x, 174, 3, 28, '#2a2234'); } P.r(0, 178, W, 2, '#2a2234'); P.r(0, 188, W, 2, '#2a2234');
  }, (P, t) => { P.glow(90, 104, 74, '#ffe0a0', .16 + Math.sin(t / 1500) * .02); for (let y = 142; y < 200; y += 3) { const w = 24 + Math.sin(y + t / 420) * 9 - (y - 142) * .1; P.a(90 - w / 2 + Math.sin(y * 1.7 + t / 600) * 3, y, w, 1, '#fff0c0', .6 - (y - 142) * .006); } for (let i = 0; i < 3; i++) { const x = (t / (90 + i * 20) + i * 60) % (W + 20) - 10, y = 60 + i * 11 + Math.sin(t / 600 + i) * 3, f = Math.floor(t / 240 + i) % 2; P.r(x, y, 3, 1, '#2a2040'); P.r(x - 3, y - (f ? 2 : 0), 3, 1, '#2a2040'); P.r(x + 3, y - (f ? 2 : 0), 3, 1, '#2a2040'); } P.r(0, 178, W, 2, '#2a2234'); P.r(0, 188, W, 2, '#2a2234'); }],
};
const OUT = ['pier', 'street', 'mansion', 'roof', 'fire'];

/* ───── 붙이기 ───── */
let cur = null, cv = null, base = null, raf = 0, last = 0;
function draw(now) {
  if (now - last < 45) { raf = requestAnimationFrame(draw); return; } last = now; // 초당 20장이면 충분하다
  if (!cur || !cv) { raf = 0; return; }
  const x = cv.getContext('2d'); x.drawImage(base, 0, 0);
  const anim = (SC[cur] || SC.black)[1]; if (anim) anim(brush(x), now);
  raf = requestAnimationFrame(draw);
}
window.CAGE_PIXBG = {
  has: k => !!SC[k], outdoor: k => OUT.includes(k),
  set(el, k) {
    if (!cv) { cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.className = 'pix'; el.insertBefore(cv, el.querySelector('.fog')); }
    if (cur === k) return; cur = k;
    base = document.createElement('canvas'); base.width = W; base.height = H; seed = 1;
    const P = brush(base.getContext('2d')); (SC[k] || SC.black)[0](P);
    if (!raf) raf = requestAnimationFrame(draw);
  },
};
})();
