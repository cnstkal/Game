// 로맨스 게임 공용 — 픽셀 배경 (144×256 캔버스에 한 칸씩 그려서 크게 키운다. 잿빛도시와 같은 방식)
(() => {
'use strict';
const W = 144, H = 256, HZ = 160; // HZ: 바닥선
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
    ring(cx, cy, r, c) { for (let a = 0; a < 64; a++) P.p(cx + Math.round(Math.cos(a / 64 * 6.283) * r), cy + Math.round(Math.sin(a / 64 * 6.283) * r), c); },
    stars(n, y1, c = '#d8d4e0') { for (let i = 0; i < n; i++) P.p(ri(0, W - 1), ri(0, y1), rnd() < .25 ? c : rgba(hex(c), .4)); },
    bldg(bx, by, w, h, body, win, lit = .35, edge = null) {
      P.r(bx, by, w, h, body); if (edge) P.r(bx, by, w, 1, edge);
      for (let y = by + 3; y < by + h - 2; y += 4) for (let xx = bx + 2; xx < bx + w - 2; xx += 3) if (rnd() < lit) P.r(xx, y, 1, 2, win);
    },
    skyline(baseY, body, win, hmin, hmax, lit = .3, edge = null) { let bx = -4; while (bx < W) { const w = ri(8, 18), h = ri(hmin, hmax); P.bldg(bx, baseY - h, w, h, body, win, lit, edge); if (rnd() < .25) P.r(bx + (w >> 1), baseY - h - ri(3, 8), 1, 8, body); bx += w + ri(0, 2); } },
    tile(x0, y0, w, h, a, b, s) { for (let y = y0; y < y0 + h; y += s) for (let xx = x0; xx < x0 + w; xx += s) P.r(xx, y, s, s, ((xx / s + y / s) & 1) ? a : b); },
    floor(y0, a, b, lines = 6) { P.grad(y0, H, [a, b]); for (let i = 1; i < lines; i++) { const y = y0 + Math.round((H - y0) * (i / lines) ** 1.6); P.a(0, y, W, 1, '#000000', .18); } },
    win(wx, wy, w, h, frame, sky) { P.r(wx - 2, wy - 2, w + 4, h + 4, frame); P.grad(wy, wy + h, sky, wx, wx + w); },
    // 네온 간판 글자 대신 막대 조합 (도트 느낌)
    sign(sx, sy, w, h, c, al = 1) { P.a(sx, sy, w, h, c, al); },
    clip(px, py, w, h, f) { x.save(); x.beginPath(); x.rect(px, py, w, h); x.clip(); f(); x.restore(); },
    // 등받이 의자 / 탁자
    table(px, py, w, c, leg) { P.r(px, py, w, 5, c); P.a(px, py + 4, w, 1, '#000000', .25); P.r(px + 3, py + 5, 3, 26, leg); P.r(px + w - 6, py + 5, 3, 26, leg); },
    plant(px, py) { P.r(px - 5, py - 9, 11, 9, '#c8745a'); for (const [a, b] of [[-6, -20], [0, -25], [6, -19], [-3, -15], [4, -14]]) P.disc(px + a, py + b, 4, a % 2 ? '#4a9a5a' : '#5ab46a'); },
    person(px, py, c, s = 1) { P.r(px - 2 * s, py - 12 * s, 4 * s, 4 * s, c); P.r(px - 3 * s, py - 8 * s, 6 * s, 8 * s, c); },
  };
  return P;
}

const night = (P, base, s, sky) => { P.grad(0, base, sky || ['#141a3a', '#2a3468', '#5a5a94']); seed = s; P.stars(26, 80); P.skyline(base, '#1a2044', '#f0d088', 30, 72, .3); P.grad(base, 180, ['#1a2044', '#2c2852', '#3c3560']); };
// 네 모서리 전구 줄
const bulbs = (P, t, y, n = 12) => { for (let i = 0; i < n; i++) { const bx = 6 + i * (W - 12) / (n - 1), by = y + Math.sin(i / (n - 1) * Math.PI) * 9, on = Math.floor(t / 500 + i) % 3; P.r(bx, by, 2, 3, on ? '#ffe49a' : '#d8a860'); if (on) P.glow(bx + 1, by + 1, 5, '#ffe49a', .25); } };
const roomBase = (P, wall, wood) => { P.grad(0, HZ, wall); P.r(0, HZ - 5, W, 5, '#f0e6da'); P.floor(HZ, wood[0], wood[1], 7); };
const crowd = (P, y, s, n = 16) => { seed = s; for (let i = 0; i < n; i++) { const px = i * W / n + ri(0, 6); P.disc(px, y + ri(-3, 3), 6, '#0e0c1c'); P.r(px - 8, y + 5, 17, H - y, '#0e0c1c'); } };

/* ───── 장면: [정지 그림, 움직임] ───── */
const SC = {
  black: [P => P.r(0, 0, W, H, '#000')],

  food: [P => {
    P.grad(0, HZ, ['#f6dcae', '#eec890', '#e4b478']); P.r(0, 100, W, 60, '#a86a40'); for (let x = 0; x < W; x += 10) P.a(x, 100, 1, 60, '#000000', .15); P.r(0, 98, W, 3, '#c88a58');
    for (let i = 0; i < 6; i++) { P.r(8 + i * 22, 22, 15, 34, '#fff6e2'); P.r(8 + i * 22, 22, 15, 5, ['#d8503a', '#e8983a', '#4a8a5a'][i % 3]); for (let k = 0; k < 4; k++) P.r(14 + i * 22, 31 + k * 6, 3, 4, '#5a4038'); }
    P.r(52, 66, 40, 26, '#3a2a2a'); P.r(54, 68, 36, 22, '#2a4a7a');
    P.floor(HZ, '#c89868', '#7a5236'); P.table(4, 150, 60, '#d8a870', '#6a4630'); P.table(80, 150, 60, '#d8a870', '#6a4630');
    for (const x of [16, 40, 92, 116]) { P.r(x, 146, 15, 4, '#ffffff'); P.r(x + 2, 142, 10, 5, '#c07a34'); P.r(x + 2, 142, 10, 1, '#e8a858'); }
  }, (P, t) => { for (const x of [22, 98]) for (let k = 0; k < 4; k++) P.a(x + Math.sin(t / 400 + k) * 3, 138 - ((t / 60 + k * 9) % 34), 2, 4, '#ffffff', .3); P.r(56, 70, 32, 18, ['#4a7ab8', '#5a8ac8', '#7a6ab8'][Math.floor(t / 700) % 3]); }],

  stage: [P => {
    P.grad(0, 138, ['#58a8e8', '#8ac8f0', '#d8eef4']); for (const [a, b, r] of [[22, 30, 8], [34, 27, 11], [46, 32, 7], [112, 48, 8], [122, 45, 10]]) P.disc(a, b, r, '#ffffff');
    P.r(6, 58, 132, 6, '#5a6078'); P.r(6, 58, 5, 110, '#5a6078'); P.r(133, 58, 5, 110, '#5a6078'); for (let x = 12; x < 132; x += 8) { P.r(x, 60, 4, 2, '#9aa2b8'); } for (let y = 68; y < 160; y += 8) { P.r(7, y, 3, 3, '#9aa2b8'); P.r(134, y, 3, 3, '#9aa2b8'); }
    P.r(18, 70, 108, 68, '#2a2050'); P.r(21, 73, 102, 62, '#6a4ab8'); for (let i = 0; i < 9; i++) P.a(21, 73 + i * 7, 102, 3, '#ff8ac8', .12 + i * .05);
    P.r(0, 138, W, 8, '#e8e2ee'); P.r(0, 146, W, 26, '#3a3450'); for (let x = 0; x < W; x += 9) P.r(x, 150, 5, 18, '#4a4468'); P.r(0, 112, 15, 40, '#22202e'); P.r(129, 112, 15, 40, '#22202e'); for (const x of [7, 136]) for (const y of [122, 138]) P.disc(x, y, 5, '#45425a');
    P.floor(172, '#8a8088', '#4a424c'); crowd(P, 190, 9); crowd(P, 214, 14, 11);
  }, (P, t) => { for (let i = 0; i < 6; i++) { const c = ['#ff6a9a', '#ffd84a', '#6ad8ff'][(i + Math.floor(t / 400)) % 3]; P.disc(18 + i * 22, 66, 3, c); P.glow(18 + i * 22, 68, 13, c, .35); } for (let i = 0; i < 8; i++) { const h = 6 + Math.abs(Math.sin(t / 180 + i)) * 26; P.a(28 + i * 12, 130 - h, 7, h, '#ffe0f0', .5); } for (let i = 0; i < 9; i++) P.r(6 + i * 16, 180 + Math.sin(t / 200 + i * 2) * 4, 2, 9, i % 2 ? '#8af0e0' : '#ffa0c0'); }],

  train: [P => {
    P.grad(0, H, ['#dce4e6', '#c4d0d6', '#98a8b4']); P.r(0, 18, W, 4, '#f4f8fa'); for (let x = 10; x < W; x += 21) { P.r(x, 22, 1, 14, '#8896a2'); P.ring(x, 40, 4, '#e89a4a'); }
    for (let i = 0; i < 2; i++) P.win(8 + i * 70, 54, 58, 50, '#8a9aa8', ['#2a3468', '#8a5a8a', '#f0a07a']);
    for (let i = 0; i < 4; i++) P.r(4 + i * 36, 42, 30, 8, ['#ffb0b8', '#b0d8f0', '#f8e098', '#c8e8b8'][i]);
    P.r(0, 128, W, 22, '#3a8a7a'); P.r(0, 125, W, 5, '#4aa28e'); for (let x = 0; x < W; x += 24) P.a(x, 128, 1, 22, '#000000', .25); P.r(0, 150, W, 12, '#5a6a74'); P.floor(162, '#a8b0b4', '#5a6468');
  }, (P, t) => { for (let i = 0; i < 2; i++) P.clip(8 + i * 70, 54, 58, 50, () => { for (let k = 0; k < 9; k++) { const x = ((k * 27 - t / 18) % 243 + 243) % 243 - 40 + i * 3; P.r(x, 82 - (k * 7) % 16, 18, 40, '#241c40'); P.r(x + 4, 88, 2, 3, '#ffd88a'); P.r(x + 11, 95, 2, 3, '#ffd88a'); } }); }],

  bbq: [P => {
    P.grad(0, HZ, ['#5a3024', '#7a4430', '#8a5236']); for (let i = 0; i < 5; i++) { P.r(6 + i * 28, 20, 20, 28, '#f8e8c0'); P.r(8 + i * 28, 23, 16, 4, '#c83a2a'); for (let k = 0; k < 3; k++) P.r(9 + i * 28, 31 + k * 5, 14 - k * 3, 2, '#7a5a48'); }
    P.r(0, 116, W, 44, '#4a261c'); P.r(0, 114, W, 3, '#a86844'); P.floor(HZ, '#6a4030', '#28140e'); P.r(66, 0, 12, 92, '#a8b0b8'); P.r(68, 0, 3, 92, '#d8dee4'); P.r(60, 88, 24, 8, '#8a929c');
    P.r(14, 148, 116, 9, '#c89a6a'); P.r(20, 157, 5, 50, '#5a3a28'); P.r(118, 157, 5, 50, '#5a3a28'); P.disc(72, 147, 17, '#30282a'); P.disc(72, 146, 14, '#58504e'); for (const [x, y] of [[62, 142], [72, 139], [79, 145], [66, 149]]) { P.r(x, y, 8, 4, '#a84434'); P.r(x, y, 8, 1, '#e8a08a'); }
    for (const x of [22, 34, 104, 116]) { P.disc(x, 146, 5, '#f4efe6'); P.disc(x, 145, 3, ['#d8402a', '#5a9a4a'][x % 4 ? 1 : 0]); }
  }, (P, t) => { P.glow(72, 146, 30, '#ff8a3a', .25 + Math.sin(t / 110) * .06); for (let k = 0; k < 7; k++) { const h = (t / 38 + k * 9) % 62; P.a(66 + Math.sin(t / 380 + k * 2) * 6 + k, 136 - h, 5, 5, '#ffffff', .26 * (1 - h / 62)); } P.glow(28, 60, 22, '#ffd08a', .15); P.glow(116, 60, 22, '#ffd08a', .15); }],

  room: [P => {
    roomBase(P, ['#e4dcd0', '#dccfc0', '#d0c0ae'], ['#b88a5e', '#6a482e']);
    P.win(14, 28, 48, 58, '#fffaf0', ['#2a3870', '#5a5a9a', '#c08aa0']); P.clip(14, 28, 48, 58, () => { seed = 3; P.skyline(86, '#232a54', '#ffd88a', 12, 32, .35); }); P.r(37, 28, 2, 58, '#fffaf0'); P.r(8, 22, 60, 4, '#a87a54'); P.r(6, 26, 9, 72, '#8ab4c8'); P.r(61, 26, 9, 72, '#8ab4c8'); for (const x of [9, 64]) P.a(x, 26, 2, 72, '#ffffff', .3);
    P.r(90, 38, 46, 122, '#a87a54'); for (let i = 0; i < 4; i++) { P.r(93, 42 + i * 29, 40, 25, '#7a5438'); seed = 5 + i; for (let x = 94; x < 130;) { const w = ri(2, 5), h = ri(15, 22); P.r(x, 67 + i * 29 - h, w, h, ['#e87a6a', '#f4e4c8', '#5a8ac0', '#e8b84a', '#7ab89a', '#b89ad8'][ri(0, 5)]); x += w + 1; } }
    P.r(4, 126, 80, 24, '#7a94b4'); P.r(4, 140, 80, 18, '#8fa8c6'); P.r(0, 132, 8, 28, '#6a84a4'); P.r(80, 132, 8, 28, '#6a84a4'); P.r(14, 128, 18, 14, '#f4d8a0'); P.r(56, 128, 18, 14, '#e8a0a0'); P.r(44, 178, 56, 5, '#e8d0a8'); P.r(48, 183, 3, 20, '#8a6040'); P.r(93, 183, 3, 20, '#8a6040'); for (const x of [58, 66, 82]) { P.r(x, 169, 5, 9, '#d8dfe6'); P.r(x, 171, 5, 4, '#3a9a5a'); }
  }, (P, t) => { P.glow(78, 108, 40, '#ffe0a0', .13 + Math.sin(t / 1100) * .02); P.r(77, 98, 2, 28, '#6a5040'); P.r(70, 88, 16, 11, '#fff0c0'); const m = Math.floor(t / 800) % 5; P.clip(14, 28, 48, 58, () => P.r(20 + m * 8, 70, 1, 2, '#fff6d0')); }],

  fansign: [P => {
    P.grad(0, HZ, ['#ffd8e4', '#f8c0d8', '#d8b0e8']); P.r(12, 24, 120, 62, '#ffffff'); P.r(15, 27, 114, 56, '#7a6ae0'); for (let i = 0; i < 7; i++) P.a(15, 27 + i * 8, 114, 4, '#ff9ad0', .1 + i * .07); for (let i = 0; i < 9; i++) { const h = [12, 18, 12, 18, 14, 18, 12, 18, 14][i]; P.r(28 + i * 10, 62 - h, 6, h, '#ffffff'); P.r(30 + i * 10, 60 - h / 2, 2, 3, '#a88af0'); }
    for (const x of [4, 126]) { for (const [a, b, c] of [[0, 0, '#ff8ab0'], [8, 6, '#ffe08a'], [2, 14, '#8ad0ff'], [10, 20, '#ffb0d0']]) P.disc(x + a + 3, 96 + b, 7, c); }
    P.floor(HZ, '#e8d0dc', '#9a7a98'); P.r(0, 140, W, 9, '#ffffff'); P.r(0, 149, W, 34, '#f4e8f4'); for (let x = 0; x < W; x += 12) P.a(x, 149, 4, 34, '#c8a0d0', .22); for (const x of [16, 52, 94]) { P.r(x, 134, 17, 6, '#6a5ac8'); P.r(x + 3, 135, 11, 3, '#ffd0e4'); P.r(x + 21, 132, 2, 8, '#2a2438'); }
  }, (P, t) => { for (let i = 0; i < 14; i++) { const y = (t / 45 + i * 23) % 160; P.a((i * 37 + Math.sin(t / 600 + i) * 6) % W, y, 2, 3, ['#ffffff', '#ff8ab8', '#ffe08a'][i % 3], .75); } if (Math.floor(t / 90) % 23 === 0) P.a(0, 0, W, H, '#ffffff', .16); }],

  pub: [P => {
    P.grad(0, HZ, ['#2e1e2e', '#4a2c36', '#5c3638']); for (let y = 0; y < 100; y += 8) for (let x = (y / 8 % 2) * 8; x < W; x += 16) P.a(x, y, 15, 7, '#d87a5a', .13);
    P.r(8, 34, 60, 3, '#a8704a'); P.r(8, 62, 60, 3, '#a8704a'); seed = 8; for (const y of [34, 62]) for (let i = 0; i < 9; i++) { const c = ['#5aa86a', '#e8a84a', '#8ac8d8', '#c85a4a'][ri(0, 3)]; P.r(11 + i * 6, y - 12, 4, 12, c); P.r(12 + i * 6, y - 16, 2, 4, c); }
    P.win(88, 26, 44, 56, '#1e1420', ['#1a2450', '#3a4a88']); P.clip(88, 26, 44, 56, () => { seed = 4; P.skyline(82, '#121a38', '#ffd070', 14, 34, .4); });
    P.floor(HZ, '#5a3a34', '#1c1014'); P.table(18, 144, 108, '#b07a4c', '#4a2c20'); for (const x of [36, 98]) { P.r(x, 128, 10, 16, '#f0b03a'); P.r(x, 126, 10, 5, '#fff8ea'); P.r(x + 10, 132, 3, 8, '#e8e0d0'); } P.r(60, 140, 22, 4, '#ffffff'); P.r(62, 136, 18, 4, '#d88a3a');
  }, (P, t) => { for (const x of [40, 104]) { P.r(x, 0, 1, 96, '#1a1018'); P.r(x - 6, 96, 13, 6, '#e8604a'); P.glow(x, 104, 30, '#ffb860', .22 + Math.sin(t / 700 + x) * .02); } for (const x of [36, 98]) for (let k = 0; k < 3; k++) P.p(x + 2 + k * 3, 142 - ((t / 90 + k * 5) % 11), '#fff0c0'); }],

  alley: [P => {
    night(P, 96, 11); P.r(0, 44, 46, 132, '#5a4a62'); P.r(98, 30, 46, 146, '#4a4060'); for (let y = 44; y < 176; y += 7) P.a(0, y, 46, 1, '#000000', .16); for (let y = 30; y < 176; y += 7) P.a(98, y, 46, 1, '#000000', .16);
    for (const [x, y, l] of [[8, 58, 1], [28, 58, 0], [8, 92, 0], [28, 92, 1], [106, 46, 0], [126, 46, 1], [106, 82, 1], [126, 82, 0]]) { P.r(x - 1, y - 1, 13, 17, '#2a2238'); P.r(x, y, 11, 15, l ? '#ffd88a' : '#38406a'); P.r(x + 5, y, 1, 15, '#2a2238'); }
    P.r(112, 128, 20, 48, '#7a4a3a'); P.r(115, 131, 14, 42, '#94604a'); P.p(126, 152, '#ffe08a'); P.r(0, 60, W, 1, '#1a1428'); P.r(0, 67, W, 1, '#1a1428');
    P.grad(176, H, ['#5e566e', '#2a2438']); for (let i = 0; i < 6; i++) P.a(0, 184 + i * 12, W, 1, '#000000', .2); P.plant(18, 178); P.r(34, 166, 14, 12, '#4a7a6a'); P.r(33, 164, 16, 3, '#5a907e');
  }, (P, t) => { const f = Math.floor(t / 80) % 71 === 0 ? .08 : .3; P.r(70, 58, 3, 122, '#241e34'); P.r(70, 56, 16, 3, '#241e34'); P.r(80, 59, 9, 4, '#fff4c8'); P.x.fillStyle = `rgba(255,224,140,${f * .5})`; for (let y = 63; y < 200; y++) { const w = 4 + (y - 63) * .32; P.x.fillRect(84 - w | 0, y, w * 2 | 0, 1); } P.glow(84, 62, 22, '#ffe08a', f); for (let i = 0; i < 3; i++) P.p(84 + Math.cos(t / 260 + i * 2) * 9, 68 + Math.sin(t / 190 + i * 3) * 6, '#fff8d8'); }],

  car: [P => {
    P.grad(0, 142, ['#101638', '#2a2e60', '#4a3a68']); seed = 13; for (let i = 0; i < 22; i++) { const c = ['#ffd890', '#ff7a7a', '#8ab8ff', '#ffb0d8'][ri(0, 3)]; P.glow(ri(0, W), ri(50, 132), ri(3, 8), c, .3); }
    P.r(0, 0, W, 16, '#17151f'); P.r(0, 0, 9, 170, '#17151f'); P.r(135, 0, 9, 170, '#17151f'); P.r(54, 12, 36, 10, '#2a2734'); P.r(57, 14, 30, 6, '#4a5a80'); P.grad(142, H, ['#33303e', '#15131b']); P.r(0, 142, W, 4, '#4a4658'); P.r(20, 176, 46, 80, '#4a3f4c'); P.r(24, 160, 38, 20, '#5a4d5a'); P.r(82, 176, 46, 80, '#4a3f4c'); P.r(86, 160, 38, 20, '#5a4d5a');
  }, (P, t) => { for (let i = 0; i < 4; i++) { const k = ((t / 1600 + i / 4) % 1), s = k * k; P.glow(72 + (i % 2 ? 1 : -1) * (6 + s * 90), 110 - s * 80, 2 + s * 12, '#ffd890', .45); } P.r(64, 150, 18, 8, '#1a3a50'); P.r(66, 153, 4 + (t / 200) % 11, 2, '#6ae0ff'); }],

  cafe: [P => {
    P.grad(0, HZ, ['#f4ead8', '#ecd8bc', '#e0c4a0']); P.win(56, 26, 80, 72, '#8a5e40', ['#a8d8f0', '#d8f0f4', '#f4f0d8']); P.clip(56, 26, 80, 72, () => { for (const [x, y, r] of [[66, 86, 13], [84, 92, 11], [122, 84, 15], [104, 94, 10]]) P.disc(x, y, r, y % 4 ? '#7ab87a' : '#94cc88'); }); P.r(95, 26, 2, 72, '#8a5e40');
    P.r(6, 22, 40, 50, '#3a4a40'); P.r(8, 24, 36, 46, '#2e3a34'); for (let k = 0; k < 6; k++) { P.r(12, 30 + k * 6, 16 - k % 3 * 3, 2, '#f0ead0'); P.r(34, 30 + k * 6, 6, 2, '#f0c878'); }
    P.r(0, 106, 48, 54, '#a87048'); P.r(0, 103, 50, 5, '#d8a878'); P.r(8, 86, 24, 17, '#d8dde0'); P.r(12, 90, 6, 5, '#4a5058'); P.r(22, 90, 6, 5, '#4a5058'); P.floor(HZ, '#c89a70', '#7a5238'); P.table(62, 146, 72, '#f0dcc0', '#8a5e40'); for (const x of [76, 108]) { P.r(x, 137, 10, 9, '#ffffff'); P.r(x + 1, 138, 8, 2, '#6a4030'); P.r(x + 10, 139, 3, 4, '#ffffff'); } P.plant(136, 168);
  }, (P, t) => { for (const x of [80, 112]) for (let k = 0; k < 3; k++) P.a(x + Math.sin(t / 420 + k * 2) * 2, 132 - ((t / 70 + k * 8) % 22), 1, 4, '#ffffff', .55); P.x.fillStyle = 'rgba(255,248,210,.1)'; for (let y = 98; y < 210; y++) P.x.fillRect(48 - (y - 98) * .25 | 0, y, 70, 1); }],

  street: [P => {
    night(P, 112, 7, ['#1a1a44', '#43367a', '#c06a90']); P.bldg(0, 40, 42, 130, '#3a3462', '#ffd890', .4, '#5a5290'); P.bldg(102, 30, 42, 140, '#322e58', '#b8d8ff', .35, '#524c84');
    for (const [x, y, w, c] of [[4, 96, 34, '#ff5a8a'], [4, 116, 34, '#4ac8e8'], [106, 88, 34, '#ffc03a'], [106, 110, 34, '#6ae08a']]) { P.r(x, y, w, 14, '#1c1836'); P.r(x + 1, y + 1, w - 2, 12, c); for (let k = 0; k < 3; k++) { P.r(x + 5 + k * 9, y + 4, 6, 1, '#ffffff'); P.r(x + 5 + k * 9, y + 6, 2, 4, '#ffffff'); P.r(x + 9 + k * 9, y + 6, 2, 4, '#ffffff'); } }
    P.r(2, 134, 38, 36, '#ffe8b8'); P.r(104, 130, 38, 40, '#d8f0ff'); for (const x of [14, 27, 116, 129]) P.r(x, 130, 1, 40, '#4a4068'); P.grad(170, H, ['#5a5078', '#241e3a']); for (let i = 0; i < 5; i++) P.r(50 + i * 10, 200, 6, 30, '#8a80a8');
  }, (P, t) => { for (const [x, y, c, s] of [[21, 103, '#ff5a8a', 0], [21, 123, '#4ac8e8', 1], [123, 95, '#ffc03a', 2], [123, 117, '#6ae08a', 3]]) if (Math.sin(t / 420 + s * 2) > -.7) P.glow(x, y, 24, c, .2); const cx = ((t / 16) % (W + 80)) - 40; P.person(cx, 184, '#241e3e', 2); P.person(W - cx, 190, '#1c1832', 2); }],

  company: [P => {
    night(P, 110, 17); P.r(22, 18, 100, 142, '#6a7aa0'); P.r(22, 18, 100, 3, '#94a4c8'); seed = 6; for (let y = 28; y < 104; y += 12) for (let x = 28; x < 116; x += 13) P.r(x, y, 9, 8, rnd() < .4 ? '#ffe8a8' : '#33426e'); P.r(44, 108, 56, 9, '#f0f4ff'); for (let i = 0; i < 6; i++) P.r(49 + i * 8, 110, 5, 5, '#6a5ac8');
    P.r(50, 120, 44, 40, '#22305a'); P.r(52, 122, 19, 38, '#a8d0e8'); P.r(73, 122, 19, 38, '#a8d0e8'); P.grad(160, H, ['#8a90a8', '#3a3e58']); for (let i = 0; i < 4; i++) { P.r(30 - i * 6, 160 + i * 9, 84 + i * 12, 9, ['#c0c6d8', '#aab0c6', '#949ab4', '#7e84a0'][i]); P.a(30 - i * 6, 167 + i * 9, 84 + i * 12, 2, '#000000', .2); } P.plant(12, 168); P.plant(132, 168);
  }, (P, t) => { P.glow(72, 122, 40, '#e8f4ff', .16); P.glow(72, 112, 16, '#c8c0ff', .16 + Math.sin(t / 600) * .05); const c = (t / 90) % (W + 60) - 40; P.a(c, 14, 40, 4, '#8a94c8', .4); P.a(c + 8, 11, 24, 3, '#8a94c8', .4); }],

  practice: [P => {
    P.grad(0, HZ, ['#e8e2da', '#dcd2c8']); P.r(6, 26, 132, 118, '#8a94a0'); P.grad(29, 141, ['#c8dce4', '#dce8ea', '#b8ccd4'], 9, 135); P.r(9, 118, 126, 23, '#c49a70'); for (const x of [50, 92]) P.r(x, 29, 2, 112, '#8a94a0'); for (let i = 0; i < 5; i++) { P.a(16 + i * 26, 29, 7, 112, '#ffffff', .25); } for (const x of [30, 72, 114]) { P.r(x - 14, 12, 28, 4, '#ffffff'); P.r(x - 14, 40, 28, 3, '#ffffff'); }
    P.floor(HZ, '#d8a878', '#94683e', 8); for (let x = 0; x < W; x += 16) P.a(x, HZ, 1, 96, '#000000', .1); P.r(0, 128, 14, 32, '#2a2a34'); P.disc(6, 138, 4, '#55556a'); P.disc(6, 151, 5, '#55556a'); P.r(112, 166, 5, 11, '#a8d8f0'); P.r(113, 163, 3, 3, '#4a8ac8'); P.r(120, 170, 18, 8, '#ff8a8a');
  }, (P, t) => { P.a(9, 29, 126, 112, '#ffffff', .05 + Math.sin(t / 900) * .03); const k = Math.abs(Math.sin(t / 240)) * 3; for (let i = 0; i < 4; i++) P.person(30 + i * 28, 128 - (i % 2 ? k : 3 - k), '#5a6078', 2); for (const y of [138, 151]) P.ring(6, y, 5 + Math.floor(t / 150) % 3, '#8a8aa8'); }],

  dorm: [P => {
    roomBase(P, ['#c8d4e8', '#bcc8e0', '#b0bcd8'], ['#a88468', '#5e4434']); for (const x of [0, 96]) { P.r(x, 44, 48, 6, '#f0f0f4'); P.r(x, 50, 48, 14, '#7a9ad0'); P.r(x, 104, 48, 6, '#f0f0f4'); P.r(x, 110, 48, 16, '#e8a8a8'); P.r(x, 40, 4, 120, '#d8dce8'); P.r(x + 44, 40, 4, 120, '#d8dce8'); P.r(x + 6, 38, 16, 8, '#ffffff'); P.r(x + 6, 98, 16, 8, '#ffffff'); }
    P.win(56, 32, 32, 44, '#f8f8fc', ['#2a3468', '#6a5a9a']); P.disc(78, 42, 4, '#fff4c8'); P.r(54, 122, 36, 38, '#d8b890'); P.r(56, 126, 32, 14, '#c8a478'); P.r(56, 142, 32, 14, '#c8a478'); P.r(70, 132, 4, 2, '#7a5a40'); P.r(70, 148, 4, 2, '#7a5a40'); P.disc(66, 112, 6, '#ffffff'); P.r(61, 98, 3, 11, '#ffffff'); P.r(68, 98, 3, 11, '#ffffff'); P.p(64, 112, '#3a3040'); P.p(68, 112, '#3a3040'); P.r(65, 114, 2, 1, '#ff8a9a');
  }, (P, t) => { P.glow(82, 112, 28, '#ffe4a8', .2); P.r(80, 108, 9, 7, '#fff0c0'); P.r(84, 115, 2, 7, '#8a7060'); if (Math.floor(t / 1500) % 3 === 0) { P.r(24, 118, 6, 9, '#2a2a38'); P.glow(27, 122, 9, '#8ac8ff', .4); } }],

  concert: [P => {
    P.grad(0, H, ['#120e30', '#2e1a5c', '#4a2068']); P.r(12, 34, 120, 74, '#1a1240'); P.grad(37, 105, ['#5a3ac8', '#c85ac0', '#ffa8a0'], 15, 129); P.r(0, 112, W, 10, '#e8d8ff'); P.r(0, 122, W, 30, '#241a44'); for (let i = 0; i < 5; i++) P.person(28 + i * 22, 112, '#1c1436', 2); crowd(P, 176, 4); crowd(P, 204, 6, 12);
  }, (P, t) => { for (let i = 0; i < 5; i++) { const a = Math.sin(t / 900 + i * 1.3) * .5, c = ['#ff8ac8', '#8ad8ff', '#ffe08a'][i % 3]; P.x.fillStyle = rgba(hex(c), .1); for (let y = 0; y < 150; y += 2) { const w = 2 + y * .1; P.x.fillRect(14 + i * 29 + a * y - w | 0, y, w * 2 | 0, 2); } } for (let i = 0; i < 26; i++) { const x = (i * 29) % W, y = 166 + (i * 17) % 66 + Math.sin(t / 260 + i) * 3; P.r(x, y, 2, 7, i % 2 ? '#a0f4ff' : '#ffb8e0'); P.glow(x + 1, y + 2, 5, i % 2 ? '#a0f4ff' : '#ffb8e0', .3); } }],

  radio: [P => {
    P.grad(0, HZ, ['#3a4a6a', '#4e6284', '#5e7494']); for (let y = 0; y < 120; y += 12) for (let x = 0; x < W; x += 12) { P.a(x, y, 11, 11, '#000000', .14); P.a(x + 3, y + 3, 5, 5, '#ffffff', .06); } P.win(30, 34, 84, 48, '#28344e', ['#8aa8c8', '#c0d4e4']); P.person(56, 82, '#4a5a78', 2); P.person(90, 82, '#5a6a88', 2);
    P.floor(HZ, '#56627e', '#20283a'); P.r(0, 142, W, 12, '#e0b888'); P.r(0, 154, W, 22, '#a87c54'); for (const x of [26, 72, 118]) { P.r(x, 122, 2, 20, '#20242e'); P.r(x - 4, 108, 10, 15, '#2c313e'); P.r(x - 3, 110, 8, 1, '#8a94a8'); P.r(x - 3, 113, 8, 1, '#8a94a8'); P.r(x - 4, 118, 10, 3, '#e85a6a'); }
  }, (P, t) => { const on = Math.floor(t / 900) % 5; P.r(54, 14, 36, 13, '#2a1a20'); P.r(56, 16, 32, 9, on ? '#ff4a4a' : '#8a2a2a'); for (let i = 0; i < 4; i++) P.r(60 + i * 7, 18, 4, 5, '#ffffff'); if (on) P.glow(72, 20, 24, '#ff5a5a', .2); for (let i = 0; i < 12; i++) P.r(38 + i * 6, 78 - Math.abs(Math.sin(t / 160 + i)) * 9, 3, 2, '#5af0a0'); }],

  campus: [P => {
    P.grad(0, 137, ['#7ac0f0', '#b0dcf4', '#f8ecdc']); for (const [a, b, r] of [[30, 26, 8], [42, 23, 11], [54, 28, 7]]) P.disc(a, b, r, '#ffffff'); P.r(34, 62, 90, 76, '#d88a68'); P.r(34, 60, 90, 4, '#f4e8d8'); for (let y = 72; y < 126; y += 18) for (let x = 40; x < 118; x += 14) { P.r(x, y, 9, 11, '#f4e8d8'); P.r(x + 1, y + 1, 7, 9, '#7aa8c8'); } P.r(70, 40, 18, 22, '#e09a78'); P.r(66, 38, 26, 4, '#f4e8d8'); P.disc(79, 51, 5, '#ffffff'); P.r(79, 47, 1, 5, '#3a3040'); P.r(79, 51, 4, 1, '#3a3040');
    P.grad(136, H, ['#94cc7a', '#5a9a54']); for (let y = 138; y < H; y++) { const w = 10 + (y - 138) * .36; P.r(79 - w, y, w * 2, 1, (y >> 3) & 1 ? '#e8d8c0' : '#dccab0'); }
    for (const x of [12, 132]) { P.r(x - 2, 104, 5, 54, '#7a5240'); seed = x; for (let i = 0; i < 26; i++) P.disc(x + ri(-20, 20), 88 + ri(-24, 18), ri(4, 8), ['#ffc0d4', '#ffb0c8', '#ffd8e4'][ri(0, 2)]); }
  }, (P, t) => { for (let i = 0; i < 16; i++) P.r((i * 31 + t / 45) % W, (i * 43 + t / 32) % 210, 2, 2, i % 2 ? '#ffd0e0' : '#ffffff'); }],

  otaku: [P => {
    roomBase(P, ['#d8dcf0', '#ccd0ea', '#c0c4e2'], ['#b08a68', '#5c4232']); P.r(4, 40, 44, 120, '#b0835c'); for (let i = 0; i < 4; i++) { P.r(7, 44 + i * 29, 38, 25, '#7c5a40'); seed = 40 + i; for (let x = 8; x < 42; x += 4) P.r(x, 48 + i * 29, 3, 21, i === 1 ? ['#f3c993', '#ff8aa8'][x / 4 % 2 | 0] : ['#6ab0e8', '#f4f0e4', '#e87a8a', '#8ad0a0'][ri(0, 3)]); }
    for (const [x, y, c] of [[60, 28, '#ffb0c8'], [100, 22, '#a8d8f8']]) { P.r(x, y, 32, 44, '#ffffff'); P.r(x + 2, y + 2, 28, 40, c); P.disc(x + 16, y + 20, 10, '#f3c993'); P.disc(x + 16, y + 22, 7, '#fbe2d4'); P.r(x + 9, y + 13, 14, 5, '#f3c993'); P.p(x + 13, y + 22, '#302030'); P.p(x + 19, y + 22, '#302030'); P.r(x + 4, y + 16, 4, 18, '#f3c993'); P.r(x + 24, y + 16, 4, 18, '#f3c993'); P.r(x + 9, y + 32, 14, 10, '#6a9ad8'); }
    P.table(56, 126, 84, '#e8ccA0', '#7c5a40'); P.r(78, 92, 42, 30, '#2a2a3a'); P.r(96, 122, 6, 4, '#2a2a3a'); P.r(64, 114, 7, 12, '#ffffff'); P.disc(130, 118, 4, '#f3c993'); P.r(127, 121, 7, 5, '#6a9ad8'); P.r(26, 184, 76, 14, '#8a9ad8'); P.r(26, 196, 76, 10, '#7484c4');
  }, (P, t) => { const k = Math.floor(t / 1400) % 3; P.r(80, 94, 38, 26, ['#a8e0ff', '#ffd0e0', '#ffe8a8'][k]); P.disc(99 + k * 3, 108, 7, '#f3c993'); P.disc(99 + k * 3, 110, 5, '#fbe2d4'); P.p(97 + k * 3, 110, '#302030'); P.p(101 + k * 3, 110, '#302030'); P.glow(99, 107, 36, '#c8e8ff', .14); }],

  class: [P => {
    P.grad(0, HZ, ['#f0ece0', '#e4dcca']); P.r(14, 34, 88, 52, '#a87c54'); P.r(17, 37, 82, 46, '#3a7a5e'); for (let k = 0; k < 4; k++) P.a(24, 44 + k * 9, 50 - k * 9, 2, '#ffffff', .7); P.win(114, 30, 28, 64, '#ffffff', ['#8accf4', '#d0ecf8']); P.r(127, 30, 2, 64, '#ffffff'); P.r(44, 104, 34, 36, '#b88a60'); P.r(42, 101, 38, 5, '#d8ae82');
    P.floor(HZ - 14, '#cfa87e', '#7c5a3e'); for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) { const x = -6 + i * 54 - r * 3, y = 156 + r * 30; P.r(x, y, 44 + r * 3, 6, '#e8cfa8'); P.r(x, y + 6, 44 + r * 3, 3, '#b8916a'); P.r(x + 4, y + 9, 3, 18, '#7a8090'); P.r(x + 38 + r * 3, y + 9, 3, 18, '#7a8090'); }
  }, (P, t) => { P.x.fillStyle = 'rgba(255,250,214,.13)'; for (let y = 94; y < 220; y++) P.x.fillRect(112 - (y - 94) * .6 | 0, y, 34, 1); for (let i = 0; i < 7; i++) P.a(60 + (i * 23) % 70, 100 + (i * 31 + t / 90) % 90, 1, 1, '#ffffff', .8); }],

  gym: [P => {
    P.grad(0, 140, ['#e8d8bc', '#dcc49c']); for (let i = 0; i < 5; i++) { P.win(8 + i * 27, 16, 20, 24, '#a08058', ['#5a6aa8', '#8a90c0']); } P.r(0, 50, W, 3, '#a08058'); P.r(52, 58, 40, 28, '#ffffff'); P.r(62, 66, 20, 14, '#e85a4a'); P.r(64, 68, 16, 10, '#ffffff'); P.r(63, 84, 18, 2, '#ff7a3a'); for (let i = 0; i < 5; i++) { P.r(64 + i * 3 + (i > 2 ? 1 : 0), 86, 1, 12, '#f4f0ea'); } P.r(65, 90, 14, 1, '#f4f0ea'); P.r(66, 95, 12, 1, '#f4f0ea'); P.r(0, 112, W, 28, '#4a7ab0'); P.r(0, 112, W, 2, '#7aa8d8');
    P.grad(140, H, ['#e8b070', '#b87a42']); for (let x = 0; x < W; x += 12) P.a(x, 140, 1, 116, '#000000', .08); P.r(0, 146, W, 2, '#ffffff'); for (let y = 148; y < 214; y++) { const w = 20 + (y - 148) * .3; P.r(72 - w, y, 2, 1, '#ffffff'); P.r(72 + w, y, 2, 1, '#ffffff'); } P.r(32, 214, 82, 2, '#ffffff');
  }, (P, t) => { const k = Math.abs(Math.sin(t / 330)); P.a(107, 187, 12, 3, '#000000', .25); P.disc(113, 180 - k * 38, 6, '#e8743a'); P.r(107, 180 - k * 38, 13, 1, '#5a2a1a'); P.r(113, 174 - k * 38, 1, 13, '#5a2a1a'); P.glow(72, 30, 60, '#fff0c0', .08); }],

  library: [P => {
    P.grad(0, HZ, ['#4a4468', '#5c5278', '#6a5c80']); for (let c = 0; c < 3; c++) { const x = 2 + c * 48; P.r(x, 22, 44, 122, '#8a5e44'); for (let i = 0; i < 5; i++) { P.r(x + 3, 26 + i * 23, 38, 19, '#4c3228'); seed = c * 9 + i + 1; for (let b = x + 4; b < x + 38;) { const w = ri(2, 4), h = ri(12, 17); P.r(b, 45 + i * 23 - h, w, h, ['#c86a5a', '#e0c088', '#5a88a8', '#7a9a6a', '#a87ab0', '#e8e0d0'][ri(0, 5)]); b += w + (rnd() < .1 ? 4 : 0); } } }
    P.floor(HZ, '#7a5a4c', '#2c2028'); P.table(8, 148, 128, '#c89468', '#5c3c2c'); P.r(30, 138, 24, 3, '#c8ccd8'); P.r(32, 124, 20, 14, '#3a4050'); P.r(34, 126, 16, 10, '#a8d0f0'); for (let i = 0; i < 3; i++) P.r(88 + i, 143 - i * 4, 24 - i * 2, 4, ['#e87a6a', '#5a9ab8', '#e8c86a'][i]);
  }, (P, t) => { P.r(70, 126, 2, 22, '#d8a83a'); P.r(62, 120, 18, 7, '#4aa078'); P.glow(71, 132, 44, '#ffe0a0', .2 + Math.sin(t / 1300) * .02); if (Math.floor(t / 600) % 2) P.r(37, 129, 6, 1, '#ffffff'); }],

  fest: [P => {
    night(P, 100, 21, ['#1c1a4a', '#4a3a80', '#d07a90']); for (const [x, c] of [[-10, '#ff7a8a'], [92, '#6ac0e8']]) { P.r(x, 88, 62, 72, '#4a3458'); P.r(x + 3, 104, 56, 30, '#ffe0a8'); for (let i = 0; i < 8; i++) { P.r(x + i * 8, 78, 8, 20, i % 2 ? '#ffffff' : c); P.disc(x + 4 + i * 8, 98, 3, i % 2 ? '#ffffff' : c); } P.r(x, 134, 62, 5, '#d8a070'); for (let i = 0; i < 4; i++) { P.r(x + 8 + i * 14, 126, 6, 8, ['#5ab06a', '#f0b03a', '#e86a5a', '#ffffff'][i]); } }
    P.r(50, 60, 44, 16, '#ffd84a'); P.r(52, 62, 40, 12, '#ff6a9a'); for (let i = 0; i < 4; i++) { P.r(56 + i * 9, 65, 6, 2, '#ffffff'); P.r(58 + i * 9, 67, 2, 5, '#ffffff'); } P.grad(160, H, ['#6a7a5a', '#2c3438']); crowd(P, 206, 12, 10);
  }, (P, t) => { bulbs(P, t, 40); bulbs(P, t + 700, 52, 9); P.glow(20, 118, 26, '#ffd890', .18); P.glow(122, 118, 26, '#ffd890', .18); const k = (t / 1500) % 3, cx = [34, 104, 70][Math.floor(t / 1500) % 3]; if (k % 1 < .8) for (let a = 0; a < 14; a++) { const d = (k % 1) * 24; P.p(cx + Math.cos(a * .45) * d, 22 + Math.sin(a * .45) * d, ['#ffd84a', '#ff8ac0', '#8ae8ff'][Math.floor(t / 1500) % 3]); } }],

  studio: [P => {
    roomBase(P, ['#f8e8d8', '#f0dcc8', '#e8ceb4'], ['#b88a64', '#6c4a34']); P.win(8, 28, 42, 54, '#ffffff', ['#a8dcf4', '#f8f0d8']); seed = 31; for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { const x = 62 + i * 19, y = 22 + r * 25; P.r(x, y, 16, 21, '#ffffff'); P.r(x + 1, y + 1, 14, 8, ['#d8dce8', '#ffe08a', '#ffc8d8'][ri(0, 2)]); P.r(x + 1, y + 11, 6, 8, '#c8ccd8'); P.r(x + 9, y + 11, 6, 8, '#a8acbc'); }
    P.table(20, 134, 110, '#e8c89c', '#8a6044'); P.r(36, 116, 46, 18, '#3a3a4a'); P.r(38, 118, 42, 14, '#ffffff'); P.disc(54, 125, 5, '#ffd84a'); P.disc(54, 126, 3, '#fbe2d4'); P.r(98, 120, 10, 14, '#6a9ad8'); for (let i = 0; i < 4; i++) P.r(99 + i * 2, 110 + i % 2 * 3, 1, 12, ['#e85a5a', '#3a3040', '#ffd84a', '#5ab06a'][i]); P.plant(12, 172); for (let i = 0; i < 5; i++) P.r(112, 172 - i * 5, 24, 4, i % 2 ? '#ffd84a' : '#ff8aa8');
  }, (P, t) => { P.r(62 + (t / 60) % 14, 121 + Math.sin(t / 200) * 4, 1, 1, '#3a3040'); P.glow(88, 112, 34, '#ffe8b0', .14); }],
};
const OUT = ['alley', 'street', 'company', 'campus'];

/* ───── 붙이기 ───── */
let cur = null, cv = null, base = null, raf = 0, last = 0;
function draw(now) {
  if (now - last < 45) { raf = requestAnimationFrame(draw); return; } last = now; // 초당 20장이면 충분하다
  if (!cur || !cv) { raf = 0; return; }
  const x = cv.getContext('2d'); x.drawImage(base, 0, 0);
  const anim = (SC[cur] || SC.black)[1]; if (anim) anim(brush(x), now);
  raf = requestAnimationFrame(draw);
}
window.RS_PIXBG = {
  // 게임별 배경 추가: add({이름: [정지 그림, 움직임]}, [바깥 배경 이름]) · 도우미는 kit
  add(o, out = []) { Object.assign(SC, o); OUT.push(...out); },
  // 칸마다 색이 정해진 배경: d = { pal: [색], px: [줄] }
  dots(d, anim) { const C = Array.from({ length: 94 }, (_, i) => String.fromCharCode(33 + i)).filter(c => !'.,"\\<'.includes(c)).join(''), o = [P => d.px.forEach((r, y) => { for (let x = 0; x < r.length; x++) { P.x.fillStyle = '#' + d.pal[C.indexOf(r[x])]; P.x.fillRect(x, y, 1, 1); } }), anim]; o.size = [d.px[0].length, d.px.length]; return o; },
  kit: { W, H, HZ, night, bulbs, roomBase, crowd, rnd, ri, seed: n => { seed = n; } },
  has: k => !!SC[k], outdoor: k => OUT.includes(k), brush,
  set(el, k) {
    if (!cv) { cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.className = 'pix'; el.insertBefore(cv, el.querySelector('.fog')); }
    if (cur === k) return; cur = k;
    const [w, h] = SC[k] && SC[k].size || [W, H]; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    base = document.createElement('canvas'); base.width = w; base.height = h; seed = 1;
    const P = brush(base.getContext('2d')); (SC[k] || SC.black)[0](P);
    if (!raf) raf = requestAnimationFrame(draw);
  },
};
})();
