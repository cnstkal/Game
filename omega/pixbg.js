// 미등록 — 픽셀 배경 (144×256 캔버스에 한 칸씩 그려서 크게 키운다. 잿빛도시와 같은 방식)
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
    person(px, py, c, s = 1) { P.r(px - 2 * s, py - 12 * s, 4 * s, 4 * s, c); P.r(px - 3 * s, py - 8 * s, 6 * s, 8 * s, c); },
  };
  return P;
}

/* ───── 장면: [정지 그림, 움직임] ───── */
const SC = {
  black: [P => P.r(0, 0, W, H, '#000')],

  room: [P => {
    P.grad(0, HZ, ['#2a2018', '#3a2c20', '#2e2218']);
    for (let xx = 0; xx < W; xx += 12) P.a(xx, 0, 1, HZ, '#000000', .15);
    P.win(14, 34, 50, 56, '#1a140e', ['#0a0c18', '#1a1e34', '#2a2440']); seed = 3; P.skyline(90, '#10121e', '#d8b070', 10, 34, .3);
    P.r(14, 61, 50, 2, '#1a140e'); P.r(38, 34, 2, 56, '#1a140e');
    P.r(80, 40, 22, 30, '#d8ccb0'); P.r(82, 42, 18, 26, '#efe6d0'); P.r(84, 46, 14, 1, '#a89878'); P.r(84, 50, 10, 1, '#a89878'); P.r(84, 54, 12, 1, '#a89878'); // 벽 달력
    P.floor(HZ, '#3a2a1c', '#1e140c');
    P.r(0, 150, 60, 30, '#4a3a4a'); P.r(0, 146, 60, 6, '#e8e0d0'); P.r(2, 140, 18, 8, '#d8d0c4'); // 침대
    P.r(96, 128, 44, 4, '#5a4028'); P.r(100, 132, 3, 40, '#3a2818'); P.r(134, 132, 3, 40, '#3a2818'); // 책상
    P.r(118, 110, 2, 18, '#2a2a2a'); P.r(112, 106, 12, 5, '#3a3a3a'); // 스탠드
    P.r(102, 122, 7, 6, '#c8c0b0'); P.r(103, 120, 5, 2, '#e04040'); // 약통(위장약)
    P.r(124, 120, 10, 8, '#202028'); P.r(125, 121, 8, 5, '#6a8ab0');
  }, (P, t) => { const f = .32 + Math.sin(t / 900) * .03; P.glow(118, 116, 26, '#ffcc80', f); P.a(110, 111, 16, 14, '#ffd890', .25); }],

  shop: [P => {
    P.grad(0, HZ, ['#2a2a2c', '#3a3a3c', '#303032']);
    for (let s = 0; s < 3; s++) { const sy = 40 + s * 26; P.r(4, sy, 64, 2, '#5a4a3a'); for (let i = 0; i < 8; i++) { const c = ['#e8e4dc', '#d8d0c0', '#c84a4a', '#4a6aa8', '#e8d070'][ri(0, 4)]; P.r(6 + i * 8, sy - ri(6, 12), 6, 12, c); P.r(6 + i * 8, sy - 2, 6, 2, '#b8b0a0'); } }
    P.r(80, 30, 56, 34, '#e8e0cc'); P.r(84, 34, 48, 22, '#c8bca0'); P.r(86, 36, 20, 18, '#4a3a5a'); P.r(110, 38, 18, 2, '#3a3028'); P.r(110, 42, 14, 2, '#3a3028'); P.r(110, 46, 16, 2, '#3a3028'); // 포스터 시안
    P.r(20, 4, 100, 3, '#d8e0e8'); // 형광등
    P.floor(HZ, '#3a3634', '#1a1818');
    P.r(70, 108, 70, 52, '#d8d8d4'); P.r(70, 108, 70, 6, '#b8b8b4'); P.r(78, 118, 40, 8, '#2a2a2e'); P.r(124, 116, 10, 6, '#4a4a50'); P.r(70, 152, 70, 8, '#8a8a88'); // 인쇄기
    P.r(0, 136, 60, 24, '#6a5040'); P.r(0, 132, 60, 5, '#8a6a50'); P.r(10, 124, 22, 8, '#e8e4dc'); P.r(36, 126, 16, 6, '#f0eee8'); // 작업대
  }, (P, t) => { const on = Math.floor(t / 90) % 37 !== 0; P.a(0, 0, W, 60, '#e8f4ff', on ? .07 : 0); if (on) P.r(20, 4, 100, 3, '#f4faff'); P.r(128, 118, 3, 2, Math.floor(t / 400) % 2 ? '#40ff80' : '#104020'); const k = (t / 30) % 40; P.r(80 + k, 120, 2, 4, '#e8e4dc'); }],

  street: [P => {
    P.grad(0, 120, ['#06070e', '#0e1020', '#1c1a30']); seed = 7; P.stars(14, 40);
    P.skyline(118, '#0c0e1a', '#5a5a80', 40, 90, .2);
    P.bldg(0, 50, 40, 110, '#181a26', '#e0c080', .35, '#24263a'); P.bldg(104, 40, 40, 120, '#16182a', '#c0d0ff', .3, '#262a40');
    P.r(44, 70, 56, 90, '#1e1e2c'); P.r(44, 70, 56, 2, '#2c2c40'); P.r(48, 120, 48, 40, '#0e1c18'); P.r(50, 122, 44, 36, '#1a3a2e'); // 약국 가게
    P.r(60, 84, 24, 22, '#0a1410'); // 간판 자리
    P.grad(HZ, H, ['#141420', '#0a0a12']); for (let y = HZ + 6; y < H; y += 12) P.a(0, y, W, 1, '#ffffff', .04);
    P.r(68, HZ + 30, 8, 2, '#e8e0c0'); P.r(30, HZ + 30, 8, 2, '#e8e0c0'); P.r(106, HZ + 30, 8, 2, '#e8e0c0'); // 차선
    P.r(20, 96, 2, 64, '#2a2a34'); P.r(14, 94, 10, 3, '#3a3a44'); P.r(122, 96, 2, 64, '#2a2a34'); P.r(120, 94, 10, 3, '#3a3a44'); // 가로등
  }, (P, t) => {
    const on = Math.sin(t / 300) > -.6; const c = '#40ff90';
    if (on) { P.r(70, 86, 4, 18, c); P.r(63, 93, 18, 4, c); P.glow(72, 95, 22, c, .25); P.a(44, HZ, 56, 40, c, .08); }
    P.glow(17, 98, 14, '#ffd890', .22); P.glow(125, 98, 14, '#ffd890', .22); P.a(10, HZ, 16, 60, '#ffd890', .05); P.a(118, HZ, 16, 60, '#ffd890', .05);
    const cx = ((t / 9) % (W + 60)) - 30; P.r(cx, HZ + 14, 22, 8, '#1a1a24'); P.r(cx + 20, HZ + 17, 2, 2, '#fff4c0'); P.glow(cx + 24, HZ + 18, 10, '#fff4c0', .2); P.r(cx, HZ + 17, 1, 2, '#ff3030');
  }],

  subway: [P => {
    P.grad(0, H, ['#2a3038', '#3a4450', '#2a3038']);
    P.r(0, 20, W, 6, '#c8ccd4'); for (let xx = 8; xx < W; xx += 20) { P.r(xx, 26, 1, 14, '#8a8e96'); P.ring(xx, 44, 3, '#d8dce4'); }
    for (let i = 0; i < 3; i++) P.win(6 + i * 48, 56, 36, 44, '#5a606a', ['#06080c', '#0e1218', '#06080c']);
    for (let i = 0; i < 3; i++) { P.r(4 + i * 48, 50, 40, 4, '#e0c060'); P.a(4 + i * 48, 50, 40, 4, '#000000', .2); } // 박화 광고 띠
    P.r(0, 124, W, 20, '#3a5a8a'); P.r(0, 122, W, 3, '#4a6a9a'); for (let xx = 0; xx < W; xx += 24) P.a(xx, 124, 1, 20, '#000000', .3); // 좌석
    P.floor(HZ - 12, '#5a5e66', '#2a2c30');
    P.person(24, 124, '#1a1c22', 2); P.person(110, 124, '#22242a', 2); P.person(70, 150, '#101218', 3);
  }, (P, t) => { for (let i = 0; i < 3; i++) { const k = ((t / 6) + i * 50) % 120; for (let j = 0; j < 3; j++) { const xx = 6 + j * 48 + ((k + j * 13) % 36); P.r(xx, 70, 3, 1, '#fff0b0'); P.a(xx - 6, 70, 6, 1, '#fff0b0', .3); } } }],

  clinic: [P => {
    P.grad(0, H, ['#e8f0f2', '#d4e0e4', '#c0ced4']);
    P.tile(0, 70, W, 90, '#dfe8ea', '#d2dde0', 8);
    P.r(0, 0, W, 10, '#f4f8fa'); for (let xx = 10; xx < W; xx += 40) P.r(xx, 10, 24, 3, '#ffffff');
    P.r(10, 20, 50, 30, '#1a2028'); P.r(12, 22, 46, 26, '#2a5aa8'); P.r(14, 26, 30, 3, '#f0f4f8'); P.r(14, 32, 22, 2, '#c0d4f0'); P.r(44, 34, 10, 10, '#e0c060'); // 박화 광고 모니터
    P.floor(HZ, '#e0e8ea', '#a8b8be', 8);
    P.r(78, 70, 6, 92, '#a8b4bc'); P.r(118, 70, 6, 92, '#a8b4bc'); P.r(78, 66, 46, 8, '#8a98a2'); P.r(84, 76, 34, 1, '#6a7a86'); // 감지 게이트
    for (let i = 0; i < 4; i++) { P.r(6 + i * 14, 134, 12, 4, '#4a7aa8'); P.r(6 + i * 14, 124, 12, 10, '#5a8ab8'); P.r(8 + i * 14, 138, 2, 14, '#7a8a94'); } // 대기 의자
  }, (P, t) => { const beep = Math.floor(t / 1200) % 5 === 0; const c = beep ? '#ff3a3a' : '#3aff8a'; P.r(98, 68, 6, 3, c); P.glow(101, 70, 10, c, .35); if (beep) P.a(84, 74, 34, 86, '#ff4040', .06); const k = Math.floor(t / 700) % 3; P.r(14, 40 + k * 2, 20, 1, '#ffffff'); }],

  hospital: [P => {
    P.grad(0, HZ, ['#04080e', '#0a1620', '#14283a']); seed = 11; P.stars(20, 50);
    P.skyline(HZ, '#0a121a', '#4a6a80', 20, 50, .2);
    P.r(36, 14, 72, 146, '#0e1a24'); P.r(36, 14, 72, 2, '#3a5a6a'); for (let y = 22; y < 150; y += 6) for (let xx = 40; xx < 104; xx += 5) P.r(xx, y, 3, 4, rnd() < .55 ? '#2a4a5a' : '#bfe8ff');
    P.r(30, 140, 84, 20, '#162630'); P.r(56, 144, 32, 16, '#9ad8f0'); P.r(58, 146, 28, 14, '#d8f4ff'); // 입구
    P.grad(HZ, H, ['#0e1a22', '#06090e']);
  }, (P, t) => { const a = .55 + Math.sin(t / 700) * .25; P.a(52, 4, 40, 10, '#80e0ff', a); P.r(56, 6, 3, 6, '#e8fcff'); P.r(56, 6, 6, 2, '#e8fcff'); P.r(60, 6, 2, 4, '#e8fcff'); P.r(66, 6, 2, 6, '#e8fcff'); P.r(70, 6, 2, 6, '#e8fcff'); P.r(66, 8, 6, 2, '#e8fcff'); P.glow(72, 9, 30, '#80e0ff', .15 * a); P.a(56, HZ, 32, 50, '#9ad8f0', .07); }],

  mansion: [P => {
    P.grad(0, HZ, ['#1a1208', '#2a1e10', '#20160c']);
    for (let xx = 0; xx < W; xx += 16) { P.r(xx, 0, 2, HZ, '#140e06'); P.r(xx + 2, 0, 1, HZ, '#3a2a16'); }
    P.win(56, 20, 32, 70, '#3a2810', ['#0a0c1a', '#141a30', '#1a2040']); P.disc(78, 34, 5, '#e8e4d0'); P.r(71, 20, 2, 70, '#3a2810');
    for (const [fx, fy] of [[10, 30], [104, 30]]) { P.r(fx, fy, 30, 40, '#c8a050'); P.r(fx + 2, fy + 2, 26, 36, '#2a1e14'); P.disc(fx + 15, fy + 16, 6, '#8a6a50'); P.r(fx + 8, fy + 24, 14, 14, '#1a120a'); } // 초상화
    P.floor(HZ, '#3a2410', '#140c04', 5);
    P.r(0, 150, W, 14, '#4a2e14'); P.r(0, 148, W, 3, '#6a4420'); for (let xx = 14; xx < W; xx += 30) { P.r(xx, 140, 8, 8, '#e8e4d8'); P.r(xx + 3, 136, 2, 4, '#c8a050'); } // 긴 식탁 + 잔
    P.r(66, 0, 12, 6, '#c8a050'); P.r(60, 6, 24, 3, '#d8b060');
  }, (P, t) => { for (let i = 0; i < 5; i++) { const xx = 62 + i * 5, f = .4 + Math.sin(t / 120 + i * 2) * .15; P.r(xx, 10, 1, 2, '#fff0b0'); P.glow(xx, 11, 6, '#ffcc60', f * .4); } P.glow(72, 12, 40, '#ffcc60', .12); }],

  gala: [P => {
    P.grad(0, HZ, ['#1a0e18', '#2e1a28', '#24141e']);
    for (const cx of [14, 130]) { P.r(cx - 6, 10, 12, 150, '#c8a050'); P.r(cx - 4, 10, 2, 150, '#e8c870'); }
    P.r(30, 40, 84, 16, '#4a1a2a'); P.r(32, 42, 80, 12, '#6a2a3a'); for (let xx = 36; xx < 108; xx += 6) P.r(xx, 46, 4, 4, '#e8c870'); // 현수막
    P.floor(HZ, '#3a2028', '#140a10');
    seed = 21; for (let i = 0; i < 11; i++) { const px = ri(10, 134), py = ri(176, 236), s = py > 210 ? 3 : 2; P.person(px, py, ['#0a0608', '#140a10', '#1e1018'][ri(0, 2)], s); if (rnd() < .5) P.r(px + 3 * s, py - 9 * s, 1, 3 * s, '#e8e0c8'); }
  }, (P, t) => { const cx = 72; P.r(cx - 16, 6, 32, 2, '#e8c870'); P.r(cx - 12, 8, 24, 4, '#f0d880'); P.r(cx - 6, 12, 12, 4, '#f0d880'); P.glow(cx, 12, 46, '#ffe0a0', .18); for (let i = 0; i < 8; i++) { const on = Math.sin(t / 200 + i * 1.3) > .6; if (on) P.p(cx - 14 + i * 4, 12 + (i & 1) * 3, '#ffffff'); } }],

  auction: [P => {
    P.grad(0, H, ['#08030a', '#140610', '#08030a']);
    for (let xx = 0; xx < W; xx += 6) { P.r(xx, 0, 3, 120, '#3a0a1a'); P.r(xx + 3, 0, 3, 120, '#280614'); }
    P.r(20, 110, 104, 12, '#1a0a12'); P.r(20, 108, 104, 3, '#3a1424'); // 무대
    P.r(0, 122, W, H, '#0a0408');
    for (let row = 0; row < 4; row++) for (let i = 0; i < 9; i++) P.person(8 + i * 16 + (row & 1) * 8, 160 + row * 26, row > 1 ? '#000000' : '#0e0610', 2 + (row > 1 ? 1 : 0));
  }, (P, t) => { const sx = 72 + Math.sin(t / 1600) * 6; P.x.fillStyle = 'rgba(255,220,240,.1)'; for (let y = 0; y < 108; y++) { const w = 4 + y * .22; P.x.fillRect(sx - w, y, w * 2, 1); } P.glow(sx, 106, 22, '#ffd0e0', .25); P.r(sx - 2, 90, 4, 18, '#c8a8b0'); P.r(sx - 1, 86, 2, 4, '#d8b8c0'); P.r(sx - 2, 96, 4, 1, '#ff4a7a'); }],

  laundry: [P => {
    P.grad(0, HZ, ['#1a221c', '#26302a', '#1e2620']);
    for (let i = 0; i < 4; i++) { const mx = 6 + i * 34; P.r(mx, 96, 30, 64, '#c8ccc4'); P.r(mx, 96, 30, 8, '#a8aca4'); P.disc(mx + 15, 128, 10, '#5a5e5a'); P.disc(mx + 15, 128, 8, '#2a3a3a'); P.r(mx + 22, 99, 4, 2, '#40ff80'); }
    P.r(0, 40, W, 1, '#6a6a60'); seed = 5; for (let i = 0; i < 8; i++) { const cx = 6 + i * 18; P.r(cx, 41, 12, ri(18, 30), ['#4a5a8a', '#8a4a4a', '#d8d4c8', '#3a3a3a', '#6a7a5a'][ri(0, 4)]); P.r(cx + 5, 39, 2, 3, '#a8a8a0'); }
    P.floor(HZ, '#2a322c', '#0e120e');
    P.r(108, 60, 34, 36, '#3a3a34'); for (let y = 62; y < 94; y += 8) P.r(110, y, 30, 6, '#4a4a42'); // 서류 캐비닛
  }, (P, t) => { for (let i = 0; i < 4; i++) { const mx = 6 + i * 34 + 15, a = t / (300 + i * 40); for (let k = 0; k < 3; k++) P.p(mx + Math.round(Math.cos(a + k * 2.1) * 5), 128 + Math.round(Math.sin(a + k * 2.1) * 5), '#a8c8c8'); } for (let k = 0; k < 6; k++) { const y = 80 - ((t / 40 + k * 14) % 60), xx = 30 + k * 16 + Math.sin(t / 500 + k) * 3; P.a(xx, y, 6, 3, '#e8f0e8', .12); } }],

  car: [P => {
    P.grad(0, 150, ['#04040a', '#0a0a18', '#141428']);
    seed = 13; for (let i = 0; i < 26; i++) { const c = ['#ffd890', '#ff6a6a', '#8ab0ff', '#ffffff'][ri(0, 3)]; P.glow(ri(0, W), ri(60, 140), ri(3, 7), c, .25); }
    P.r(0, 0, W, 14, '#050508'); P.r(0, 0, 10, 160, '#08080c'); P.r(134, 0, 10, 160, '#08080c');
    P.grad(150, H, ['#1a1a22', '#0a0a0e']); P.r(0, 150, W, 4, '#24242e');
    P.r(14, 168, 50, 24, '#101016'); P.ring(40, 192, 22, '#2a2a34'); P.r(92, 166, 36, 16, '#101016'); P.r(96, 170, 28, 8, '#0a1a2a');
  }, (P, t) => { P.a(96, 170, 28, 8, '#40a0ff', .5 + Math.sin(t / 600) * .1); P.r(98, 172, 10, 1, '#a0e0ff'); P.glow(110, 174, 16, '#40a0ff', .12); const w = (Math.sin(t / 700) + 1) / 2; P.x.strokeStyle = '#000'; P.x.lineWidth = 2; P.x.beginPath(); P.x.moveTo(30, 150); P.x.lineTo(30 + Math.cos(Math.PI - w * 2.6) * 60, 150 + Math.sin(Math.PI - w * 2.6) * -60); P.x.stroke(); }],

  pent: [P => {
    P.grad(0, H, ['#06080e', '#0e1220', '#1a1e34']);
    seed = 17; P.stars(30, 60); P.skyline(200, '#0a0c16', '#c0b080', 30, 120, .4); P.skyline(220, '#0e1020', '#ffd090', 10, 60, .5);
    for (let xx = 0; xx < W; xx += 36) P.r(xx, 0, 2, 180, '#1a1c24');
    P.r(0, 180, W, H, '#0e0e14'); P.r(0, 180, W, 2, '#2a2a34'); P.a(0, 182, W, 40, '#c0b080', .05);
    P.r(8, 196, 70, 20, '#2a2228'); P.r(8, 188, 70, 10, '#3a3036'); P.r(100, 200, 30, 4, '#3a3a44'); P.r(112, 192, 3, 8, '#a8c8d8'); // 소파, 탁자, 잔
  }, (P, t) => { for (let i = 0; i < 12; i++) { const xx = (i * 37 + 11) % W, y = 120 + (i * 29) % 70; if (Math.sin(t / 400 + i * 3) > .7) P.p(xx, y, '#fff4d0'); } P.glow(113, 196, 8, '#a8d8ff', .2); }],

  lab: [P => {
    P.grad(0, H, ['#e4ece9', '#cfdbd7', '#b8c8c2']);
    P.r(0, 0, W, 8, '#f4f8f6'); for (let xx = 8; xx < W; xx += 34) P.r(xx, 8, 22, 2, '#ffffff');
    for (let i = 0; i < 4; i++) { const px = 8 + i * 34; P.r(px, 40, 28, 110, '#a8bab4'); P.r(px + 2, 44, 24, 98, '#cfeee2'); P.r(px + 2, 44, 24, 98, 'rgba(60,180,140,.25)'); P.r(px, 142, 28, 10, '#7a8c86'); P.r(px + 10, 146, 8, 2, '#2aff9a'); }
    P.floor(HZ, '#c8d6d0', '#8a9e96', 7);
    P.r(100, 172, 40, 30, '#3a4a46'); P.r(104, 176, 32, 18, '#0a2a20'); for (let y = 178; y < 192; y += 3) P.r(106, y, ri(10, 26), 1, '#2aff9a');
  }, (P, t) => { for (let i = 0; i < 4; i++) { const px = 8 + i * 34; for (let k = 0; k < 4; k++) { const y = 140 - ((t / 25 + k * 24 + i * 9) % 96); P.p(px + 6 + ((k * 7 + i * 3) % 16), y, '#ffffff'); } P.glow(px + 14, 96, 20, '#40e0a0', .08 + Math.sin(t / 900 + i) * .03); } }],

  roof: [P => {
    P.grad(0, 140, ['#060a18', '#10183a', '#2a2450', '#4a2e58']); seed = 19; P.stars(50, 90);
    P.skyline(140, '#0a0c1a', '#b0a070', 20, 60, .25); P.skyline(150, '#0e1020', '#e8c080', 8, 30, .35);
    P.r(0, 150, W, H, '#1e1e26'); P.r(0, 150, W, 2, '#3a3a44'); for (let y = 160; y < H; y += 10) P.a(0, y, W, 1, '#000000', .2);
    for (let xx = 0; xx < W; xx += 10) P.r(xx, 136, 1, 16, '#4a4a54'); P.r(0, 136, W, 2, '#5a5a64'); // 난간
    P.r(96, 92, 36, 50, '#6a7a8a'); P.r(96, 92, 36, 4, '#8a9aaa'); P.r(100, 142, 3, 10, '#3a3a44'); P.r(125, 142, 3, 10, '#3a3a44'); // 물탱크
    P.r(10, 170, 50, 10, '#4a3a2a'); P.r(10, 168, 50, 3, '#6a5040'); // 평상
  }, (P, t) => { for (let i = 0; i < 6; i++) { const xx = (i * 41) % W, y = (i * 17) % 80; if (Math.sin(t / 500 + i * 2.3) > .8) P.p(xx, y, '#ffffff'); } const cx = ((t / 60) % (W + 60)) - 50; P.a(cx, 30, 50, 6, '#3a3460', .5); P.a(cx + 10, 26, 30, 4, '#3a3460', .5); }],

  mgroom: [P => {
    P.grad(0, HZ, ['#1e140c', '#2a1c12', '#22160e']);
    P.win(96, 30, 40, 50, '#140e08', ['#06080e', '#10142a', '#1a1a34']); seed = 23; P.skyline(80, '#0a0c16', '#e0b070', 6, 26, .35);
    P.r(10, 30, 26, 34, '#3a2a1e'); P.r(12, 32, 22, 30, '#d8c8a8'); P.r(14, 34, 18, 12, '#8a6a4a'); // 포스터
    P.floor(HZ, '#3a281a', '#140c06');
    P.r(10, 132, 80, 30, '#4a3a2e'); P.r(10, 122, 80, 12, '#5a463a'); P.r(14, 126, 18, 6, '#6a5446'); // 소파
    P.r(104, 116, 34, 24, '#101014'); P.r(106, 118, 30, 18, '#1a2030'); P.r(118, 140, 6, 8, '#202024'); // TV
    for (const bx of [40, 46, 60]) { P.r(bx, 172, 4, 7, '#c8d0d8'); P.r(bx, 172, 4, 2, '#3a8a4a'); } // 맥주캔
  }, (P, t) => { const f = Math.floor(t / 160) % 6; const c = ['#3a5aa8', '#4a6ab8', '#5a4aa8', '#3a5aa8', '#6a8ac8', '#2a4a98'][f]; P.r(106, 118, 30, 18, c); P.glow(121, 127, 34, c, .14); P.a(60, 120, 84, 60, c, .04); }],

  dawn: [P => {
    P.grad(0, 150, ['#141a38', '#3a3a6a', '#8a5a7a', '#d8907a', '#f8d0a0']); P.disc(72, 132, 14, '#fff0c8'); P.glow(72, 132, 44, '#ffd8a0', .25);
    seed = 29; P.skyline(150, '#1a1a2e', '#f8d8a0', 30, 80, .15); P.skyline(160, '#121224', '#ffe0b0', 10, 40, .2);
    P.grad(160, H, ['#1a1a2a', '#0a0a14']); P.a(50, 160, 44, 96, '#ffd8a0', .06);
  }, (P, t) => { for (let i = 0; i < 3; i++) { const bx = ((t / (40 + i * 7)) + i * 50) % (W + 20) - 10, by = 50 + i * 12 + Math.sin(t / 300 + i) * 2, up = Math.floor(t / 200 + i) % 2; P.p(bx, by, '#1a1a2a'); P.p(bx - 1, by - up, '#1a1a2a'); P.p(bx + 1, by - up, '#1a1a2a'); } }],
};

/* ───── 붙이기 ───── */
let cur = null, cv = null, base = null, raf = 0;
function draw(now) {
  if (!cur || !cv) { raf = 0; return; }
  const x = cv.getContext('2d'); x.drawImage(base, 0, 0);
  const anim = SC[cur][1]; if (anim) anim(brush(x), now);
  raf = requestAnimationFrame(draw);
}
window.OMEGA_PIXBG = {
  has: k => !!SC[k],
  set(el, k) {
    if (!cv) { cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.className = 'pix'; el.insertBefore(cv, el.querySelector('.fog')); }
    if (cur === k) return; cur = k;
    base = document.createElement('canvas'); base.width = W; base.height = H; seed = 1;
    const P = brush(base.getContext('2d')); SC[k][0](P);
    if (!raf) raf = requestAnimationFrame(draw);
  },
};
})();
