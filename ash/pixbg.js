// 잿빛도시 — 픽셀 배경 (144×256 캔버스에 한 칸씩 그려서 크게 키운다)
(() => {
'use strict';
const W = 144, H = 256;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const rgb = (c, a = 1) => a === 1 ? `rgb(${c[0]},${c[1]},${c[2]})` : `rgba(${c[0]},${c[1]},${c[2]},${a})`;
let seed = 1;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));

/* ───── 붓 ───── */
function mk(x) {
  const P = {
    x,
    r(px, py, w, h, c) { x.fillStyle = c; x.fillRect(px | 0, py | 0, w | 0, h | 0); },
    p(px, py, c) { x.fillStyle = c; x.fillRect(px | 0, py | 0, 1, 1); },
    // 디더링된 단계 그라데이션 (픽셀아트식 띠)
    grad(y0, y1, cols, x0 = 0, x1 = W) {
      const C = cols.map(hex), n = C.length - 1;
      for (let y = y0; y < y1; y++) { const t = (y - y0) / Math.max(1, y1 - y0 - 1) * n, i = Math.min(n - 1, Math.floor(t)), f = t - i;
        for (let xx = x0; xx < x1; xx++) { x.fillStyle = rgb(f > BAYER[(y & 3) * 4 + (xx & 3)] ? C[i + 1] : C[i]); x.fillRect(xx, y, 1, 1); } }
    },
    // 반투명 빛 번짐 (계단식 원)
    glow(cx, cy, r, c, a = .35) { const C = hex(c); for (let k = 3; k >= 1; k--) { const rr = r * k / 3; x.fillStyle = rgb(C, a / k); for (let y = -rr; y <= rr; y++) { const w = Math.round(Math.sqrt(rr * rr - y * y)); x.fillRect(cx - w | 0, cy + y | 0, w * 2, 1); } } },
    disc(cx, cy, r, c) { x.fillStyle = c; for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); x.fillRect(cx - w | 0, cy + y | 0, w * 2 + 1, 1); } },
    stars(n, y1, c = '#d8d4cc') { for (let i = 0; i < n; i++) P.p(ri(0, W - 1), ri(0, y1), rnd() < .2 ? c : rgb(hex(c), .45)); },
    // 건물 하나: 창문 불빛 포함
    bldg(bx, by, w, h, body, win, lit = .35, roof = null) {
      P.r(bx, by, w, h, body); if (roof) P.r(bx, by, w, 1, roof);
      for (let y = by + 3; y < by + h - 2; y += 4) for (let xx = bx + 2; xx < bx + w - 2; xx += 3) if (rnd() < lit) P.r(xx, y, 1, 2, win);
    },
    skyline(baseY, n, body, win, hmin, hmax, lit = .3, roof = null) { let bx = -4; while (bx < W) { const w = ri(9, 20), h = ri(hmin, hmax); P.bldg(bx, baseY - h, w, h, body, win, lit, roof); if (rnd() < .3) P.r(bx + (w >> 1), baseY - h - ri(3, 8), 1, 8, body); bx += w + ri(-1, 2); } },
    noise(x0, y0, w, h, cols, d = .25) { for (let y = y0; y < y0 + h; y++) for (let xx = x0; xx < x0 + w; xx++) if (rnd() < d) P.p(xx, y, cols[ri(0, cols.length - 1)]); },
    tile(x0, y0, w, h, c1, c2, s = 8) { P.r(x0, y0, w, h, c1); for (let y = y0; y < y0 + h; y += s) P.r(x0, y, w, 1, c2); for (let xx = x0; xx < x0 + w; xx += s) P.r(xx, y0, 1, h, c2); },
    win(wx, wy, w, h, frame, sky) { P.r(wx - 1, wy - 1, w + 2, h + 2, frame); P.grad(wy, wy + h, sky, wx, wx + w); P.r(wx + (w >> 1), wy, 1, h, frame); },
    lamp(lx, ly, c) { P.r(lx, ly, 1, 6, '#2a2a2a'); P.r(lx - 2, ly + 6, 5, 2, '#1a1a1a'); P.r(lx - 1, ly + 8, 3, 1, c); },
  };
  return P;
}

/* ───── 장면들: [정적 그림, 움직이는 그림(선택)] ───── */
const HZ = 150; // 지평선
const SC = {
  field: [P => { P.grad(0, HZ, ['#2a2a3a', '#6a5a5a', '#c08a6a', '#e8c890']); P.disc(100, HZ - 22, 9, '#f6e2b0'); P.glow(100, HZ - 22, 26, '#ffd890', .25);
    P.r(0, HZ - 10, W, 10, '#3a3a2e'); for (let i = 0; i < 5; i++) { const hx = ri(4, 60); P.r(hx, HZ - 16, 8, 6, '#2a2620'); P.r(hx - 1, HZ - 18, 10, 2, '#3a2a22'); }
    P.grad(HZ, H, ['#4a4a30', '#3a3a24', '#22221a']); P.noise(0, HZ, W, H - HZ, ['#5a5a36', '#6a6a3e', '#2e2e20'], .12);
    for (let y = HZ; y < H; y++) { const w = 2 + (y - HZ) * .35; P.r(72 - w / 2, y, w, 1, '#6a5e44'); } },
    (P, t) => { for (let i = 0; i < 4; i++) { const yy = 60 + i * 9 + Math.sin(t / 900 + i) * 2; P.r((t / 120 + i * 40) % (W + 20) - 20, yy, 12, 1, 'rgba(255,230,200,.25)'); } }],
  home0: [P => { P.grad(0, HZ, ['#1a1618', '#3a2a24', '#7a4a30', '#c07040']); P.stars(14, 40);
    P.r(0, HZ - 22, W, 22, '#2a2018'); P.noise(0, HZ - 22, W, 22, ['#20180f'], .2);
    for (const [hx, hw] of [[6, 26], [40, 20], [70, 30], [108, 28]]) { P.r(hx, HZ - 18, hw, 18, '#1a1410'); for (let k = 0; k < 5; k++) P.r(hx - 3 + k, HZ - 22 - k, hw + 6 - k * 2, 1, '#2e1e18'); if (rnd() < .5) P.r(hx + 6, HZ - 12, 4, 4, '#5a3a20'); }
    P.r(126, HZ - 40, 2, 40, '#120e0c'); for (let k = 0; k < 6; k++) P.r(122 + ri(-6, 6), HZ - 40 + k * 4, ri(4, 10), 1, '#120e0c');
    P.grad(HZ, H, ['#22180f', '#120c08']); P.noise(0, HZ, W, H - HZ, ['#2e2014', '#1a120a'], .15); },
    (P, t) => { for (let i = 0; i < 6; i++) { const k = ((t / 70 + i * 22) % 120); P.r(80 + Math.sin(k / 9 + i) * 4, HZ - 22 - k, 3, 2, `rgba(90,80,76,${.5 - k / 260})`); } }],
  gate: [P => { P.grad(0, HZ, ['#1e2024', '#3a3c44', '#5a5a60']); P.r(0, 40, W, HZ - 40, '#2a2a2e'); for (let y = 44; y < HZ; y += 6) P.r(0, y, W, 1, '#323238');
    for (let x0 = 0; x0 < W; x0 += 12) P.r(x0, 36, 6, 4, '#2a2a2e');
    P.r(0, HZ - 30, W, 1, '#6a6a6a'); for (let x0 = 0; x0 < W; x0 += 4) P.r(x0, HZ - 32, 2, 2, '#888');
    P.r(14, HZ - 34, 26, 34, '#3a3a40'); P.r(18, HZ - 28, 18, 9, '#c8b070'); P.r(14, HZ - 36, 26, 2, '#4a4a52');
    for (let k = 0; k < 11; k++) P.r(44 + k * 8, HZ - 12, 8, 3, k % 2 ? '#e8e4dc' : '#c03028'); P.r(44, HZ - 14, 2, 14, '#888');
    P.grad(HZ, H, ['#3a3a3c', '#222224']); for (let y = HZ + 8; y < H; y += 14) P.r(70, y, 2, 6, '#8a8a70'); },
    (P, t) => { const a = .18 + .06 * Math.sin(t / 300); P.x.fillStyle = `rgba(255,240,200,${a})`; for (let y = 0; y < 110; y++) P.x.fillRect(118 - y * .35, 40 + y, 6 + y * .7, 1); P.glow(120, 40, 5, '#fff4d0', .6); }],
  quar: [P => { P.grad(0, H, ['#dfe6e6', '#c8d2d2', '#9aa8a8']); P.tile(0, 0, W, HZ + 10, '#d4dcdc', '#bcc6c6', 10);
    P.r(0, HZ + 10, W, H, '#a8b4b4'); for (let y = HZ + 10; y < H; y += 12) P.r(0, y, W, 1, '#94a2a2');
    P.r(16, HZ - 12, 60, 16, '#e8eeee'); P.r(16, HZ + 4, 60, 3, '#7a8888'); P.r(18, HZ - 16, 14, 5, '#ffffff'); P.r(16, HZ + 7, 2, 12, '#6a7878'); P.r(74, HZ + 7, 2, 12, '#6a7878');
    P.r(100, HZ - 60, 1, 70, '#7a8888'); P.r(96, HZ - 62, 9, 1, '#7a8888'); P.r(98, HZ - 58, 5, 9, '#c8e0e8');
    P.r(40, 10, 64, 3, '#f8ffff'); },
    (P, t) => { if ((t / 90 | 0) % 37 === 0) { P.r(0, 0, W, H, 'rgba(0,10,10,.25)'); } P.glow(72, 12, 30, '#ffffff', .12); }],
  street: [P => { P.grad(0, HZ, ['#08080e', '#141420', '#2a2430']); P.stars(10, 50); P.skyline(HZ - 20, 0, '#101018', '#4a4430', 60, 110, .2); P.skyline(HZ, 0, '#18181e', '#e8c080', 30, 70, .3, '#24242c');
    P.grad(HZ, H, ['#1e1e22', '#121214']); for (let x0 = 4; x0 < W; x0 += 20) P.r(x0, HZ + 40, 10, 2, '#5a5a4a');
    P.r(0, HZ + 2, W, 3, '#2a2a2e'); for (const lx of [20, 70, 120]) P.lamp(lx, HZ - 40, '#ffe8a0'); },
    (P, t) => { for (const lx of [20, 70, 120]) P.glow(lx, HZ - 31, 14 + Math.sin(t / 500 + lx) , '#ffd890', .22);
      for (let i = 0; i < 3; i++) { const px = (i * 50 + 10), a = .2 + .1 * Math.sin(t / 400 + i); P.r(px, HZ + 60 + i * 12, 18, 1, `rgba(255,220,150,${a})`); } }],
  realty: [P => { P.grad(0, HZ, ['#1a1812', '#2e2a20', '#4a4030']); P.skyline(HZ - 30, 0, '#14120c', '#5a4a30', 40, 90, .2);
    P.r(20, HZ - 70, 104, 70, '#2a2418'); P.r(26, HZ - 64, 92, 14, '#c8a868'); for (let k = 0; k < 3; k++) P.r(46 + k * 18, HZ - 60, 10, 6, '#2a2418');
    P.r(28, HZ - 44, 40, 44, '#3a5060'); P.r(30, HZ - 42, 36, 30, '#5a7488'); for (let k = 0; k < 6; k++) P.r(32 + (k % 3) * 11, HZ - 40 + (k / 3 | 0) * 13, 9, 11, '#e8e0c8');
    P.r(80, HZ - 44, 30, 44, '#1a160e'); P.r(104, HZ - 24, 2, 3, '#c8a868'); P.grad(HZ, H, ['#2a2620', '#16140e']); },
    null],
  shop: [P => { P.grad(0, HZ, ['#0a0c18', '#141a2e', '#1e2a44']); P.skyline(HZ - 30, 0, '#0c1020', '#4a6aa0', 50, 100, .25);
    P.r(14, HZ - 76, 116, 76, '#101830'); P.r(18, HZ - 72, 108, 12, '#2a4a8a'); P.r(22, HZ - 56, 100, 52, '#5a80c0');
    for (let k = 0; k < 5; k++) { P.r(28 + k * 19, HZ - 40, 10, 18, '#101828'); P.r(29 + k * 19, HZ - 39, 8, 15, '#9ac0f0'); }
    P.grad(HZ, H, ['#141a2a', '#0a0e18']); },
    (P, t) => { P.glow(72, HZ - 30, 50, '#80b0ff', .12 + .03 * Math.sin(t / 600)); }],
  room: [P => { P.grad(0, H, ['#2e2a26', '#24201c']); P.tile(0, 0, W, HZ + 6, '#2e2a26', '#34302a', 16);
    P.win(40, 34, 60, 52, '#1a1612', ['#0a0a14', '#1a1a2e', '#2a2640']); seed = 77; P.skyline(86, 0, '#0e0e18', '#e8c080', 8, 30, .3); P.r(39, 33, 62, 1, '#1a1612'); P.r(39, 86, 62, 3, '#3a3228');
    P.r(0, HZ + 6, W, H, '#3a3026'); for (let y = HZ + 10; y < H; y += 7) P.r(0, y, W, 1, '#32281e');
    P.r(4, HZ - 10, 56, 18, '#6a5a50'); P.r(4, HZ - 14, 56, 5, '#8a7a6a'); P.r(6, HZ - 18, 14, 5, '#c8bca8');
    P.r(96, HZ - 26, 40, 4, '#4a3a2c'); P.r(98, HZ - 22, 2, 30, '#3a2c20'); P.r(132, HZ - 22, 2, 30, '#3a2c20'); P.r(110, HZ - 36, 2, 10, '#222'); P.r(106, HZ - 38, 10, 3, '#3a3a3a');
    P.r(14, 20, 12, 16, '#5a4a6a'); P.r(16, 22, 8, 7, '#8a6a8a'); },
    (P, t) => { P.glow(111, HZ - 32, 22, '#ffc070', .2 + .03 * Math.sin(t / 700)); }],
  noodle: [P => { P.grad(0, H, ['#3a2614', '#2a1a0e']); P.tile(0, 0, W, 70, '#4a3018', '#3a2410', 12);
    for (let k = 0; k < 4; k++) { P.r(10 + k * 34, 20, 26, 16, '#e8d8b0'); for (let j = 0; j < 4; j++) P.r(13 + k * 34, 23 + j * 3, ri(10, 20), 1, '#5a3a20'); }
    P.r(0, 70, W, HZ - 70, '#5a3a1e'); P.r(0, HZ - 20, W, 6, '#8a5a2e'); P.r(0, HZ - 14, W, 34, '#6a4020'); for (let x0 = 0; x0 < W; x0 += 16) P.r(x0, HZ - 14, 1, 34, '#4a2a14');
    for (const bx of [24, 62, 100]) { P.r(bx, HZ - 26, 16, 6, '#e8e0d0'); P.r(bx + 2, HZ - 24, 12, 2, '#d8a050'); }
    P.r(0, HZ + 20, W, H, '#2a1a0c'); for (const lx of [30, 72, 114]) { P.r(lx, 0, 1, 50, '#222'); P.r(lx - 6, 50, 13, 6, '#c03020'); P.r(lx - 4, 56, 9, 1, '#ffc060'); } },
    (P, t) => { for (const lx of [30, 72, 114]) P.glow(lx, 58, 16, '#ffb050', .2); for (const bx of [24, 62, 100]) for (let i = 0; i < 3; i++) { const k = (t / 60 + i * 9 + bx) % 26; P.r(bx + 4 + i * 3 + Math.sin(k / 3) * 2, HZ - 28 - k, 2, 2, `rgba(255,255,255,${.35 - k / 80})`); } }],
  gangnam: [P => { P.grad(0, HZ, ['#08040e', '#1a0a2a', '#3a1048']); P.stars(6, 30); seed = 9;
    P.skyline(HZ - 10, 0, '#120a1e', '#d04a8a', 70, 130, .35); P.skyline(HZ, 0, '#1a1024', '#6ae0ff', 40, 90, .35, '#2a1838');
    P.grad(HZ, H, ['#1a0e24', '#0a0610']); for (let x0 = 0; x0 < W; x0 += 18) P.r(x0, HZ + 30, 10, 2, '#4a3a5a'); },
    (P, t) => { const sg = [[10, 60, 18, 6, '#ff4aa0'], [60, 40, 24, 8, '#4af0ff'], [104, 70, 20, 6, '#ffd040'], [30, 100, 14, 5, '#a04aff'], [90, 110, 20, 5, '#ff6a4a']];
      sg.forEach(([sx, sy, w, h, c], i) => { const on = Math.sin(t / 300 + i * 7) > -.85 || (t / 100 | 0) % 2; if (!on) return; P.glow(sx + w / 2, sy + h / 2, w * .9, c, .18); P.r(sx, sy, w, h, c); P.r(sx + 1, sy + 1, w - 2, h - 2, '#fff8'); P.r(sx + 2, sy + 2, w - 4, h - 4, c); });
      for (let i = 0; i < 4; i++) P.r(0, HZ + 20 + i * 18, W, 1, `rgba(255,80,180,${.08 + .05 * Math.sin(t / 500 + i)})`); }],
  ring: [P => { P.grad(0, H, ['#0a0404', '#1a0808', '#0a0404']); for (let i = 0; i < 40; i++) { const cx = ri(0, W), cy = ri(HZ - 20, HZ + 10); P.disc(cx, cy, ri(3, 5), '#140606'); }
    P.r(10, HZ + 10, 124, 40, '#3a1010'); P.r(10, HZ + 10, 124, 3, '#5a1818'); for (const y of [HZ - 14, HZ - 6, HZ + 2]) P.r(10, y, 124, 1, '#d8d0c0');
    for (const px of [10, 133]) P.r(px, HZ - 20, 3, 34, '#8a1a1a'); P.r(0, HZ + 50, W, H, '#080303'); },
    (P, t) => { for (const [cx, ph] of [[40, 0], [104, 2]]) { const a = .14 + .05 * Math.sin(t / 400 + ph); P.x.fillStyle = `rgba(255,220,200,${a})`; for (let y = 0; y < HZ + 10; y++) P.x.fillRect(cx + Math.sin(t / 1200 + ph) * 10 - y * .25, y, 2 + y * .5, 1); } }],
  grill: [P => { P.grad(0, H, ['#3a1a0c', '#2a1008']); P.tile(0, 0, W, 80, '#4a2412', '#3a1c0c', 14);
    P.r(0, 80, W, HZ - 80, '#5a2a12'); for (const tx of [6, 52, 98]) { P.r(tx, HZ - 18, 40, 22, '#3a2214'); P.r(tx + 2, HZ - 18, 36, 4, '#5a3a24'); P.disc(tx + 20, HZ - 20, 7, '#2a2a2a'); P.disc(tx + 20, HZ - 20, 5, '#e05020'); for (let k = -4; k <= 4; k += 2) P.r(tx + 16 + k, HZ - 24, 1, 9, '#555'); }
    P.r(0, HZ + 4, W, H, '#200c06'); for (const lx of [28, 74, 120]) { P.r(lx, 0, 1, 34, '#222'); P.r(lx - 7, 34, 15, 5, '#2a2a2a'); } },
    (P, t) => { for (const tx of [6, 52, 98]) { P.glow(tx + 20, HZ - 20, 10, '#ff7030', .25 + .1 * Math.sin(t / 150 + tx)); for (let i = 0; i < 4; i++) { const k = (t / 50 + i * 12 + tx) % 50; P.r(tx + 16 + i * 3 + Math.sin(k / 5 + i) * 3, HZ - 26 - k, 3, 2, `rgba(200,180,170,${.3 - k / 170})`); } }
      for (const lx of [28, 74, 120]) P.glow(lx, 40, 14, '#ffb060', .18); }],
  club: [P => { P.grad(0, H, ['#06040e', '#120a26', '#06040e']); P.r(0, HZ + 10, W, H, '#0a0614'); for (let y = HZ + 10; y < H; y += 8) for (let x0 = (y / 8 & 1) * 8; x0 < W; x0 += 16) P.r(x0, y, 8, 8, '#140c24');
    for (let i = 0; i < 30; i++) { const cx = ri(0, W); P.disc(cx, HZ + ri(0, 14), ri(3, 5), '#0a0612'); P.r(cx - 2, HZ + 4, 5, 20, '#0a0612'); }
    P.r(50, 30, 44, 4, '#2a2040'); },
    (P, t) => { const C = ['#ff4ad0', '#4af0ff', '#a04aff', '#ffe04a']; for (let i = 0; i < 4; i++) { const ang = Math.sin(t / 700 + i * 1.7) * .8, c = hex(C[i]); P.x.fillStyle = rgb(c, .18); for (let y = 0; y < 150; y++) P.x.fillRect(56 + i * 10 + Math.sin(ang) * y, 34 + y, 2, 1); }
      for (let y = HZ + 10; y < H; y += 8) for (let x0 = (y / 8 & 1) * 8; x0 < W; x0 += 16) if (Math.sin(t / 200 + x0 * .3 + y) > .7) P.r(x0, y, 8, 8, rgb(hex(C[(x0 + y) % 4]), .25)); }],
  hotel: [P => { P.grad(0, H, ['#14100a', '#1e1810']); P.win(10, 16, 124, 110, '#2a2214', ['#06060e', '#12122a', '#2a1e3a']); seed = 31; P.stars(16, 60); P.skyline(126, 0, '#0a0a16', '#ffd080', 20, 60, .45); P.skyline(126, 0, '#0e0e1a', '#e8a060', 8, 26, .5);
    for (let x0 = 10; x0 < 134; x0 += 31) P.r(x0, 16, 2, 110, '#2a2214');
    P.r(0, 128, W, 6, '#3a2e1a'); P.r(0, 134, W, H, '#241c10'); for (let y = 140; y < H; y += 10) P.r(0, y, W, 1, '#2e2414');
    P.r(30, HZ - 4, 84, 14, '#5a1a1a'); P.r(30, HZ - 8, 84, 4, '#7a2a2a'); P.r(66, 0, 2, 8, '#8a7040'); for (let k = 0; k < 5; k++) P.r(58 + k * 4, 8 + (k % 2) * 2, 2, 4, '#f0d890'); },
    (P, t) => { P.glow(68, 12, 16, '#ffe0a0', .22 + .04 * Math.sin(t / 500)); if ((t / 400 | 0) % 6 === 0) P.p(20 + (t / 37 | 0) % 100, 40 + (t / 53 | 0) % 50, '#fff'); }],
  cold: [P => { P.grad(0, H, ['#0a1218', '#142430', '#0a1218']); for (let x0 = 0; x0 < W; x0 += 24) { P.r(x0, 0, 20, HZ + 10, '#1a2a36'); P.r(x0 + 2, 6, 16, HZ, '#22343e'); P.r(x0 + 15, 60, 2, 12, '#5a7080'); }
    P.r(0, 20, W, 3, '#3a4a58'); P.r(0, 26, W, 2, '#2a3a48'); P.r(0, HZ + 10, W, H, '#16222a'); P.noise(0, 0, W, H, ['#a8c8d8'], .005); },
    (P, t) => { for (let i = 0; i < 18; i++) P.p((i * 37 + t / 40) % W, (i * 53 + t / 25) % H, 'rgba(220,240,255,.5)'); if ((t / 80 | 0) % 53 === 0) P.r(0, 0, W, H, 'rgba(0,0,0,.3)'); }],
  clinic: [P => { P.grad(0, H, ['#e8f0f0', '#cfdcde']); P.tile(0, HZ - 50, W, 60, '#dce6e8', '#c6d4d6', 9);
    P.win(14, 20, 50, 44, '#b8c8cc', ['#a8d0e8', '#d8ecf4', '#f0f8f8']); P.r(86, 22, 20, 20, '#e8f0f0'); P.r(93, 25, 6, 14, '#d04040'); P.r(89, 29, 14, 6, '#d04040');
    P.r(0, HZ + 10, W, H, '#b8c6c8'); for (let y = HZ + 14; y < H; y += 10) P.r(0, y, W, 1, '#aab8ba');
    P.r(8, HZ - 10, 64, 14, '#f4f8f8'); P.r(8, HZ + 4, 64, 3, '#7a9098'); P.r(10, HZ - 14, 16, 5, '#fff'); P.r(100, HZ - 46, 30, 56, '#9ab0b8'); for (let k = 0; k < 3; k++) P.r(102, HZ - 44 + k * 18, 26, 16, '#c8d8dc'); },
    (P, t) => { P.x.fillStyle = `rgba(255,255,240,${.12 + .04 * Math.sin(t / 800)})`; for (let y = 0; y < 90; y++) P.x.fillRect(14 + y * .4, 64 + y, 50, 1); }],
  slum: [P => { P.grad(0, HZ, ['#0e0c0a', '#1e1a14', '#3a2e20']); P.stars(12, 40);
    for (let k = 0; k < 9; k++) { const sx = k * 17 - 4, sh = ri(20, 44), sy = HZ - sh; P.r(sx, sy, 18, sh, ['#2a2218', '#22201a', '#2e2416'][k % 3]); for (let y = sy; y < sy + 4; y++) for (let x0 = sx - 1; x0 < sx + 20; x0 += 2) P.p(x0, y, (x0 + y) % 4 ? '#4a3e2c' : '#3a3020'); if (rnd() < .5) P.r(sx + 6, sy + 10, 4, 4, '#c88a3a'); }
    P.r(0, HZ - 52, W, 1, '#555'); for (let k = 0; k < 8; k++) P.r(8 + k * 17, HZ - 51, 6, ri(5, 9), ['#7a5a5a', '#5a6a7a', '#8a8a6a', '#6a5a7a'][k % 4]);
    P.grad(HZ, H, ['#22190f', '#100c08']); P.noise(0, HZ, W, H - HZ, ['#2a2014', '#18120a'], .2); P.r(64, HZ + 6, 14, 18, '#3a3a3a'); P.r(64, HZ + 10, 14, 1, '#555'); P.r(64, HZ + 18, 14, 1, '#555'); },
    (P, t) => { P.glow(71, HZ + 2, 20 + Math.sin(t / 120) * 2, '#ff8030', .3); for (let i = 0; i < 6; i++) { const k = (t / 40 + i * 7) % 24; P.r(66 + ((i * 5) % 10) + Math.sin(k / 3 + i) * 2, HZ + 4 - k, 2, 3, ['#ffd060', '#ff8030', '#e04020'][i % 3]); } }],
  guard: [P => { P.grad(0, H, ['#141418', '#1c1a1e']); P.tile(0, 0, W, HZ + 6, '#1e1c20', '#242226', 20);
    P.r(52, 14, 40, 60, '#6a1a1a'); P.r(56, 18, 32, 52, '#8a2222'); P.disc(72, 38, 9, '#c8b070'); P.disc(72, 38, 7, '#8a2222'); P.r(70, 32, 4, 12, '#c8b070');
    P.r(10, 30, 30, 36, '#0e0e12'); for (let k = 0; k < 5; k++) P.r(13 + k * 6, 30, 2, 36, '#3a3a40'); P.r(104, 30, 30, 36, '#0e0e12'); for (let k = 0; k < 5; k++) P.r(107 + k * 6, 30, 2, 36, '#3a3a40');
    P.r(18, HZ - 14, 108, 6, '#3a2e24'); P.r(22, HZ - 8, 4, 22, '#2a2018'); P.r(118, HZ - 8, 4, 22, '#2a2018'); P.r(40, HZ - 20, 22, 6, '#d8d0c0'); P.r(90, HZ - 24, 10, 10, '#2a2a2a');
    P.r(0, HZ + 6, W, H, '#121214'); },
    (P, t) => { const on = (t / 70 | 0) % 41 > 2; if (on) { P.r(40, 6, 64, 2, '#e8f0f0'); P.glow(72, 8, 40, '#e0f0ff', .1); } else P.r(0, 0, W, H, 'rgba(0,0,0,.35)'); }],
  wall: [P => { P.grad(0, H, ['#0e0e10', '#1a1a1e', '#26262a']); P.stars(20, 40);
    P.r(0, 34, W, HZ - 24, '#3a3a3e'); for (let y = 38; y < HZ + 10; y += 6) { P.r(0, y, W, 1, '#2e2e32'); for (let x0 = (y / 6 & 1) * 6; x0 < W; x0 += 12) P.r(x0, y, 1, 6, '#2e2e32'); }
    for (let x0 = 0; x0 < W; x0 += 10) P.r(x0, 30, 6, 4, '#3a3a3e'); for (let k = 0; k < 7; k++) P.r(8 + k * 20, 44 + (k % 3) * 22, 2, 2, '#ffd870');
    P.r(58, HZ - 30, 28, 40, '#1a1a1c'); P.r(60, HZ - 28, 24, 38, '#28282a'); P.r(71, HZ - 28, 2, 38, '#1a1a1c'); P.r(54, HZ - 34, 36, 4, '#4a4a50');
    P.grad(HZ + 10, H, ['#202022', '#0e0e10']); P.r(30, HZ + 30, 8, 3, '#0a0a0a'); },
    (P, t) => { for (const [cx, ph] of [[20, 0], [124, 1.6]]) { const a = Math.sin(t / 1600 + ph) * .9; P.x.fillStyle = 'rgba(255,250,220,.12)'; for (let r = 0; r < 120; r++) P.x.fillRect(cx + Math.sin(a) * r, 30 - Math.cos(a) * r * .3 - r * .1, 3 + r * .08, 2); P.glow(cx, 30, 4, '#fffae0', .7); } }],
  depot: [P => { P.grad(0, HZ, ['#0a100e', '#142420', '#1e3a30']); P.r(4, HZ - 80, 136, 80, '#1a2420'); P.r(4, HZ - 86, 136, 6, '#24302a');
    for (let k = 0; k < 3; k++) { const dx = 10 + k * 44; P.r(dx, HZ - 60, 38, 60, '#2a3632'); for (let y = HZ - 58; y < HZ; y += 3) P.r(dx, y, 38, 1, '#22302a'); }
    P.r(50, HZ - 78, 44, 10, '#2a8a6a'); for (let k = 0; k < 6; k++) P.r(54 + k * 6, HZ - 75, 4, 4, '#a0f0d0');
    P.grad(HZ, H, ['#1a221e', '#0c1210']); for (const bx of [24, 92]) { P.disc(bx, HZ + 18, 5, '#111'); P.disc(bx + 22, HZ + 18, 5, '#111'); P.r(bx, HZ + 8, 22, 6, '#2a8a6a'); P.r(bx + 14, HZ + 2, 6, 6, '#3a3a3a'); P.r(bx - 2, HZ + 4, 10, 6, '#c8a040'); } },
    (P, t) => { P.glow(72, HZ - 73, 26, '#4af0b0', .14 + .05 * Math.sin(t / 300)); }],
  night: [P => { P.grad(0, HZ, ['#04040a', '#0a0a18', '#1a1a30']); P.stars(60, 110); P.disc(108, 40, 10, '#e8e4d8'); P.disc(112, 37, 9, '#0a0a18'); P.glow(108, 40, 22, '#c8d0ff', .12);
    P.skyline(HZ, 0, '#08080e', '#7a6a50', 30, 80, .08); P.grad(HZ, H, ['#0a0a10', '#040406']); },
    (P, t) => { for (let i = 0; i < 5; i++) if (Math.sin(t / 300 + i * 13) > .9) P.p((i * 29) % W, (i * 17) % 100, '#fff'); }],
  ash: [P => { P.grad(0, HZ, ['#1a1a1a', '#3a3836', '#5a5652']); for (let k = 0; k < 10; k++) { const bx = k * 15 - 4, bh = ri(14, 50); P.r(bx, HZ - bh, ri(8, 14), bh, '#141414'); for (let y = HZ - bh; y < HZ - bh + 4; y++) P.r(bx + ri(0, 4), y, ri(2, 8), 1, '#2a2a2a'); }
    P.grad(HZ, H, ['#2a2826', '#141312']); P.noise(0, HZ, W, H - HZ, ['#3a3836', '#4a4644', '#1e1c1a'], .2); },
    (P, t) => { for (const cx of [30, 96]) for (let i = 0; i < 8; i++) { const k = (t / 60 + i * 15) % 120; P.r(cx + Math.sin(k / 12 + cx) * (6 + k / 8) - k / 10, HZ - 30 - k, 6 + k / 12, 3, `rgba(80,76,72,${.5 - k / 260})`); }
      for (let i = 0; i < 10; i++) { const y = HZ - ((t / 20 + i * 31) % 80); P.p((i * 41 + Math.sin(t / 300 + i) * 4) % W, y, '#ff8030'); } }],
  dawn: [P => { P.grad(0, HZ, ['#1a1428', '#4a2a4a', '#a05a6a', '#e8a07a', '#f8d8a0']); P.disc(72, HZ - 52, 14, '#fff0c8'); P.glow(72, HZ - 52, 40, '#ffd8a0', .25);
    P.skyline(HZ + 2, 0, '#2a1a2a', '#e8a070', 16, 44, .05); P.grad(HZ + 2, H, ['#2a1a28', '#140c14']); },
    (P, t) => { for (let i = 0; i < 3; i++) { const bx = (t / 80 + i * 50) % (W + 10) - 5; P.p(bx, 40 + i * 10 + Math.sin(t / 200 + i) * 2, '#2a1a2a'); P.p(bx + 1, 39 + i * 10 + Math.sin(t / 200 + i) * 2, '#2a1a2a'); P.p(bx - 1, 39 + i * 10 + Math.sin(t / 200 + i) * 2, '#2a1a2a'); } }],
  market: [P => { P.grad(0, H, ['#120e0a', '#1e160e']); P.r(0, 0, W, 34, '#2a2620'); P.r(0, 34, W, 4, '#3a342c'); for (const px of [16, 124]) P.r(px, 38, 8, HZ - 30, '#2a2620');
    P.skyline(HZ - 30, 0, '#16120c', '#6a5030', 20, 60, .2);
    [[6, '#8a3a2a'], [40, '#2a5a6a'], [74, '#7a6a2a'], [108, '#5a2a5a']].forEach(([tx, c]) => { for (let k = 0; k < 10; k++) P.r(tx - k + 10, HZ - 52 + k, 12 + k * 2, 1, c); P.r(tx, HZ - 42, 32, 42, '#1a140e'); P.r(tx + 2, HZ - 20, 28, 6, '#4a3a2a'); for (let j = 0; j < 4; j++) P.r(tx + 4 + j * 7, HZ - 24, 4, 4, ['#c8a040', '#a04030', '#60a060', '#c8c8b0'][j]); });
    P.grad(HZ, H, ['#22180e', '#100a06']); },
    (P, t) => { for (let k = 0; k < 24; k++) { const lx = k * 6 + 2, ly = 44 + Math.round(Math.sin(k / 3.8) * 4); const on = Math.sin(t / 250 + k * 2.1) > -.6; P.p(lx, ly, on ? ['#ffd070', '#ff8a60', '#a0e0ff'][k % 3] : '#3a3020'); if (on && k % 3 === 0) P.glow(lx, ly, 4, '#ffd070', .2); } }],
  river: [P => { P.grad(0, 110, ['#0a1016', '#16242e', '#2a3e48']); P.stars(20, 50); P.skyline(110, 0, '#0c141a', '#8aa0b0', 10, 34, .15);
    P.r(0, 76, W, 4, '#0e161c'); for (let x0 = 0; x0 < W; x0 += 20) P.r(x0 + 8, 80, 4, 30, '#0e161c');
    P.grad(110, 190, ['#1a2a34', '#14222a', '#0e1820']); P.grad(190, H, ['#2a2a26', '#1a1a16']); P.noise(0, 190, W, H - 190, ['#3a3a34', '#22221e'], .25);
    for (const [cx, n] of [[30, 5], [56, 4], [110, 6]]) for (let k = 0; k < n; k++) P.r(cx - 4 + k % 2, 196 - k * 4, 9 - k, 4, ['#6a6a60', '#5a5a50', '#7a7a6c'][k % 3]); },
    (P, t) => { for (let i = 0; i < 26; i++) { const y = 112 + (i * 7) % 76, x0 = ((i * 37) + t / (40 + i % 5 * 10)) % (W + 30) - 30; P.r(x0, y, 8 + i % 4 * 4, 1, `rgba(170,200,215,${.15 + (i % 3) * .08})`); }
      P.x.fillStyle = 'rgba(255,230,180,.08)'; for (let y = 112; y < 188; y += 2) P.x.fillRect(64 + Math.sin(t / 300 + y) * 3, y, 14, 1); }],
};

/* ───── 사진 기준 장면 (팔레트+RLE 데이터) ───── */
const ALPHA = [...Array(26)].map((_, i) => String.fromCharCode(65 + i)).concat([...Array(26)].map((_, i) => String.fromCharCode(97 + i)), [...'!#$%&()*+,-./:;<=>?@[]^_{|}~']);
function decodeImg(d) {
  const c = document.createElement('canvas'); c.width = d.w; c.height = d.h; const x = c.getContext('2d'), pal = d.pal;
  const map = {}; ALPHA.forEach((ch, i) => map[ch] = i);
  let pos = 0; const re = /([^\d])(\d*)/g; let m;
  while ((m = re.exec(d.rows))) { const n = m[2] ? +m[2] : 1; x.fillStyle = pal[map[m[1]]]; for (let k = 0; k < n; k++, pos++) x.fillRect(pos % d.w, (pos / d.w) | 0, 1, 1); }
  return c;
}
const IMG = () => window.ASH_PIXIMG || {};
const glowy = (P, cx, cy, r, c, a) => P.glow(cx, cy, r, c, a);
const IMGANIM = {
  home0: (P, t) => {
    P.glow(82, 100, 16, '#ffc080', .10 + .04 * Math.sin(t / 700));
    for (const [bx, by, ph] of [[128, 136, 0], [52, 136, 3], [174, 130, 6]]) for (let i = 0; i < 8; i++) {
      const k = (t / 100 + i * 7 + ph) % 56; P.r(bx + Math.sin(k / 8 + i) * 2 + k * .28, by - k * .8, 2 + k / 18, 2 + k / 22, `rgba(205,185,190,${Math.max(0, .5 - k / 112)})`); }
    for (const [wx, wy, ph] of [[25, 195, 0], [74, 196, 2], [143, 194, 4], [45, 155, 1], [105, 159, 5]]) {
      const f = .12 + .06 * Math.sin(t / 380 + ph) - ((t / 130 | 0) % 47 === ph ? .1 : 0); P.glow(wx, wy, 9, '#ffb868', f); }
    for (let i = 0; i < 3; i++) P.r(66 + ((t / 260 + i * 9) % 32), 252 + i * 4 + Math.round(Math.sin(t / 400 + i)), 6 + i * 3, 1, 'rgba(255,175,135,.35)');
  },
  gate: (P, t) => {
    const a0 = Math.atan2(30.4, 79.4) + Math.sin(t / 1600) * .035, al = .05 + .04 * Math.sin(t / 500);
    for (let r = 4; r < 92; r++) { const hw = 1 + r * .11, cx = 52.6 + Math.cos(a0) * r, cy = 61.6 + Math.sin(a0) * r, nx = -Math.sin(a0), ny = Math.cos(a0);
      for (let w = -hw; w <= hw; w += 1) P.r(cx + nx * w, cy + ny * w, 1, 1, `rgba(235,230,245,${al * (1 - r / 110)})`); }
    const on = (t / 500 | 0) % 2;
    if (on) { P.glow(61, 213, 7, '#ff2020', .45); P.glow(153, 215, 5, '#ff2020', .35); }
    if ((t / 900 | 0) % 3 === 0) P.glow(41, 41, 4, '#ff3030', .5);
    if ((t / 700 | 0) % 2) P.glow(76, 122, 3, '#ff2020', .6);
    P.glow(131, 107, 13, '#fff0d0', .14 + .05 * Math.sin(t / 250));
    P.glow(74, 146, 14, '#ffe0a0', .16 + .05 * Math.sin(t / 600) - ((t / 110 | 0) % 61 === 0 ? .12 : 0));
    P.glow(19, 191, 14, '#ffc070', .09 + .04 * Math.sin(t / 330));
    for (let i = 0; i < 5; i++) P.r(65 + Math.round(Math.sin(t / 500 + i)), 262 + i * 6, 2, 3, `rgba(255,70,70,${.3 - i * .04})`);
  },
  quar: (P, t) => {
    const dip = (t / 90 | 0) % 43; // 형광등이 가끔 깜빡인다
    P.glow(93, 66, 34, '#cfe0ff', .10 + .03 * Math.sin(t / 400));
    if (dip === 0 || dip === 2) P.r(0, 0, 180, 320, 'rgba(0,4,16,.30)');
    if ((t / 500 | 0) % 2) P.glow(19, 77, 3, '#ff2020', .7);
    P.r(104, 129, 17, 10, '#0a1c1e');
    for (let i = 0; i < 17; i++) { const ph = (i + (t / 110 | 0)) % 17; const y = 134 + (ph === 8 ? -4 : ph === 9 ? 3 : ph === 7 ? 1 : 0); P.r(104 + i, y, 1, 1, i < 3 ? '#2a8a70' : '#6af0c0'); }
    for (const [sx, sy, ph] of [[18, 141, 0], [42, 142, 1.7], [82, 142, 3.1]]) P.glow(sx, sy, 5, '#ffb050', .22 + .12 * Math.sin(t / 600 + ph));
    const d = (t / 1100) % 1; P.r(28, 123 + d * 4 | 0, 1, 1, '#9ad0ff');
    P.r(60 + ((t / 90) % 60), 300, 1, 1, 'rgba(200,215,255,.18)');
  },
  street: (P, t) => {
    for (let i = 0; i < 80; i++) { const sp = 150 + (i % 5) * 35, y = ((t / 1000) * sp + i * 47) % 330 - 6, x = (i * 53 + y * .14) % 184; P.r(x, y, 1, 3 + (i % 2), `rgba(185,200,240,${.22 + (i % 3) * .07})`); }
    P.glow(132, 47, 20, '#ffd890', .16 + .05 * Math.sin(t / 300) - ((t / 100 | 0) % 53 === 0 ? .12 : 0));
    const nz = ((t / 120 | 0) % 29 === 3) ? .4 : 1;
    P.glow(32, 108, 15, '#ff60c0', (.14 + .06 * Math.sin(t / 500)) * nz); P.glow(72, 117, 14, '#8888ff', .09 + .03 * Math.sin(t / 700));
    P.glow(84, 169, 10, '#c070ff', .16 + .06 * Math.sin(t / 260)); P.glow(129, 166, 10, '#c070ff', .16 + .06 * Math.sin(t / 310 + 1));
    P.glow(44, 197, 9, '#ffa0c0', .12 + .05 * Math.sin(t / 420)); P.glow(19, 188, 12, '#ffb070', .10 + .03 * Math.sin(t / 800));
    for (const [cx, cy, ph] of [[58, 294, 0], [100, 266, .5], [92, 249, .8], [40, 285, .3]]) { const k = ((t / 1400) + ph) % 1, r = 2 + k * 9, a = .35 * (1 - k);
      for (let q = 0; q < 18; q++) { const an = q / 18 * 6.283; P.r(cx + Math.cos(an) * r, cy + Math.sin(an) * r * .35, 1, 1, `rgba(215,175,255,${a})`); } }
  },
  realty: (P, t) => {
    const buzz = ((t / 110 | 0) % 37 === 5) ? .5 : 1;
    P.glow(99, 111, 34, '#ffc860', (.10 + .04 * Math.sin(t / 500)) * buzz);
    P.glow(76, 57, 14, '#ffb060', .10 + .04 * Math.sin(t / 650)); P.glow(74, 197, 15, '#ffc070', .13 + .05 * Math.sin(t / 420));
    P.glow(61, 168, 7, '#ffe0a0', .15); P.glow(138, 159, 7, '#ffd890', .12 + .04 * Math.sin(t / 300));
    P.glow(148, 149, 14, '#ffd890', .20 + .05 * Math.sin(t / 360) - ((t / 100 | 0) % 71 === 0 ? .15 : 0));
    if ((t / 1600 | 0) % 3) P.r(166, 68, 3, 3, '#e8b060'); if ((t / 2300 | 0) % 2) P.r(150, 82, 3, 3, '#e8b060');
    for (let i = 0; i < 26; i++) { const y = ((t / 1000) * (130 + (i % 4) * 30) + i * 61) % 330 - 4, x = (i * 71 + y * .12) % 184; P.r(x, y, 1, 3, 'rgba(200,190,225,.22)'); }
    for (let i = 0; i < 3; i++) P.r(66 + Math.round(Math.sin(t / 500 + i) * 2), 296 + i * 4, 10 - i * 2, 1, 'rgba(255,190,100,.3)');
    for (let i = 0; i < 2; i++) P.r(136 + Math.round(Math.sin(t / 600 + i) * 2), 286 + i * 4, 9, 1, 'rgba(255,190,100,.25)');
  },
  room: (P, t) => {
    const fl = ((t / 100 | 0) % 67 === 4) ? .5 : 1;
    P.glow(146, 145, 22, '#ffc070', (.16 + .05 * Math.sin(t / 420)) * fl); P.glow(144, 188, 12, '#ffd8a0', .10 * fl);
    P.glow(60, 134, 13, '#ff60e0', .14 + .06 * Math.sin(t / 330)); P.glow(127, 132, 13, '#60a0ff', .14 + .05 * Math.sin(t / 470 + 1)); P.glow(73, 149, 7, '#ff60e0', .15);
    for (const [wx, wy, ph] of [[59, 110, 0], [116, 117, 1.3], [132, 104, 2.1], [124, 124, 3.4], [66, 124, 4.2]]) if (Math.sin(t / 1300 + ph * 5) > -.3) P.r(wx, wy, 1, 2, '#8aa8ff');
    if ((t / 700 | 0) % 2) P.p(57, 103, '#ff3030');
    for (let i = 0; i < 6; i++) { const k = (t / 40 + i * 31) % 70; P.p(140 + Math.sin(k / 9 + i) * 8, 150 - k * .5, `rgba(255,220,160,${.5 - k / 160})`); }
  },
  shop: (P, t) => {
    const fl = ((t / 90 | 0) % 53 === 7) ? .4 : 1;
    P.glow(98, 143, 34, '#60a0ff', (.12 + .05 * Math.sin(t / 400)) * fl);
    for (const [wx, wy, ph] of [[42, 73, 0], [97, 82, 1], [154, 92, 2]]) P.glow(wx, wy, 12, '#bcd8ff', .10 + .04 * Math.sin(t / 900 + ph));
    P.glow(78, 210, 38, '#8ab4ff', (.07 + .03 * Math.sin(t / 700)) * fl);
    const an = t / 160; for (let q = 0; q < 4; q++) { const a = an + q * 1.571; P.r(153 + Math.cos(a) * 6, 61 + Math.sin(a) * 6, 2, 1, 'rgba(160,160,185,.55)'); }
    for (let i = 0; i < 30; i++) { const y = ((t / 1000) * (130 + (i % 4) * 30) + i * 61) % 330 - 4, x = (i * 71 + y * .12) % 184; P.r(x, y, 1, 3, 'rgba(170,195,240,.2)'); }
    for (let i = 0; i < 5; i++) P.r(30 + ((i * 37 + t / 60) % 120), 282 + i * 6 + Math.round(Math.sin(t / 500 + i)), 8 + i * 2, 1, 'rgba(140,180,255,.25)');
  },
};

/* ───── 화면에 붙이기 ───── */
const cache = {};
function baked(k) {
  if (cache[k]) return cache[k];
  if (IMG()[k]) return (cache[k] = decodeImg(IMG()[k]));
  const c = document.createElement('canvas'); c.width = W; c.height = H; seed = [...k].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7) % 2147483646 + 1;
  SC[k][0](mk(c.getContext('2d'))); return (cache[k] = c);
}
let cv = null, ctx = null, cur = null, raf = 0, last = 0, fade = 1;
function loop(t) {
  raf = requestAnimationFrame(loop);
  if (!cv || !document.body.contains(cv)) return;
  if (t - last < 90) return; last = t; // 약 11fps — 도트 느낌
  const s = SC[cur]; if (!s) return;
  const b = baked(cur); if (cv.width !== b.width || cv.height !== b.height) { cv.width = b.width; cv.height = b.height; }
  ctx.globalAlpha = 1; ctx.drawImage(b, 0, 0);
  const an = (IMG()[cur] && IMGANIM[cur]) || s[1];
  if (an) { seed = 99; an(mk(ctx), t); }
  if (fade < 1) { fade = Math.min(1, fade + .12); ctx.fillStyle = `rgba(0,0,0,${1 - fade})`; ctx.fillRect(0, 0, cv.width, cv.height); }
}
window.ASH_PIXBG = {
  has: k => !!SC[k] || !!IMG()[k],
  set(host, k) {
    if (!SC[k] && !IMG()[k]) return false;
    if (!cv || !host.contains(cv)) { cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.className = 'pbg'; host.appendChild(cv); ctx = cv.getContext('2d'); }
    if (cur !== k) { cur = k; fade = 0; }
    if (!raf) raf = requestAnimationFrame(loop);
    return true;
  },
};
})();
