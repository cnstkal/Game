// 내 남자친구는 일진짱 — 도트 배경(bgpx.js)에 얹는 움직임: 벚꽃, 네온, 비, 햇살 먼지
(() => {
const W = 101, H = 247, fl = (t, n, a, b = .03) => a + Math.sin(t / n) * b;
const dust = (P, t, x, y, w, h, n, c = '#fff6d0') => { for (let i = 0; i < n; i++) P.a(Math.round(x + (i * 37 + t / 260) % w), Math.round(y + (i * 53 + Math.sin(t / 1500 + i) * 5 + h) % h), 1, 1, c, .35 + Math.sin(t / 500 + i * 2) * .3); };
const birds = (P, t, y, c) => { const x = (t / 90) % 150 - 20; for (const [a, b] of [[0, 0], [7, 3], [13, -1]]) { const f = (t / 220 + a | 0) % 2, X = Math.round(x + a); P.r(X, y + b, 1, 1, c); P.r(X - 1, y + b - f, 1, 1, c); P.r(X + 1, y + b - f, 1, 1, c); } };
const neon = (P, t, x, y, r, c, k) => { const q = (t / 110 + k * 17 | 0) % 43; P.glow(x, y, r, c, q === 0 || q === 2 ? .02 : fl(t, 380 + k * 60, .17, .04)); };
const M = {
  gate(P, t) { for (let i = 0; i < 24; i++) { const x = Math.round((i * 43 + t / (46 + i % 5 * 9) + Math.sin(t / 700 + i) * 6) % (W + 8)) - 4, y = Math.round((i * 59 + t / (38 + i % 4 * 9)) % H), f = (t / 240 + i | 0) % 2; P.r(x, y, 2 - f, 1 + f, i % 3 ? '#ffc4dc' : '#fff0f6'); } },
  hall(P, t) { P.glow(53, 15, 18, '#ffffff', fl(t, 1600, .1, .015)); dust(P, t, 20, 90, 60, 130, 8); },
  class(P, t) { dust(P, t, 8, 60, 80, 120, 12); },
  multi(P, t) { P.glow(31, 31, 12, '#ffd890', fl(t, 1100, .15)); P.glow(82, 31, 12, '#ffd890', fl(t, 1300, .15)); dust(P, t, 10, 60, 80, 140, 18, '#ffd89a'); },
  back(P, t) { for (let i = 0; i < 3; i++) P.p(Math.round(26 + Math.sin(t / 170 + i * 2) * 7 + i * 4), Math.round(164 + Math.cos(t / 230 + i * 3) * 6), '#1c1626'); },
  bench(P, t) { P.glow(34, 124, 18, '#ffffff', fl(t, 1500, .1, .02)); for (let i = 0; i < 4; i++) { const k = (t / 55 + i * 70) % 230; P.r(Math.round((i * 31 + 20 + Math.sin(t / 600 + i) * 9 + W) % W), Math.round(k + 30), 2, 1, i % 2 ? '#b8d860' : '#7aa844'); } },
  roof(P, t) { P.glow(32, 87, 18, '#ffe08a', fl(t, 1700, .12, .02)); birds(P, t, 58, '#4a2c58'); },
  office(P, t) { dust(P, t, 6, 40, 70, 90, 8); },
  pasta(P, t) { P.glow(76, 30, 18, '#ffd890', fl(t, 1300, .15)); P.glow(96, 50, 14, '#ffd890', fl(t, 1500, .14)); dust(P, t, 20, 50, 60, 90, 5); },
  stop(P, t) { P.glow(83, 32, 20, '#ffdc90', fl(t, 1200, .16)); P.glow(44, 82, 24, '#fff0c0', fl(t, 1500, .1, .015)); for (let i = 0; i < 38; i++) { const y = Math.round((t / 4 + i * 71) % 262) - 8; P.a((i * 29 + (y >> 4)) % W, y, 1, 5, '#b8c8f0', .34); } for (let i = 0; i < 7; i++) { const k = (t / 90 + i * 3 | 0) % 6; if (k < 3) P.a((i * 47 + (t / 540 + i / 2 | 0) * 23) % (W - 6), 196 + (i * 19) % 44, 1 + k * 2, 1, '#d8e0ff', .5 - k * .14); } },
  town(P, t) { neon(P, t, 16, 55, 20, '#ff5ab0', 1); neon(P, t, 91, 34, 20, '#ff5ab0', 2); neon(P, t, 87, 67, 18, '#4ad8ff', 3); neon(P, t, 94, 126, 16, '#6ab8ff', 4); for (let i = 0; i < 12; i++) P.a((i * 23 + 28) % 60 + 26, 150 + (i * 31) % 90, 3, 1, i % 2 ? '#ff8ad0' : '#7ae0ff', .16 + Math.sin(t / 300 + i) * .14); },
  yard(P, t) { P.glow(83, 40, 24, '#fff0c0', fl(t, 900, .17)); dust(P, t, 10, 150, 80, 80, 6, '#ffd8a0'); },
  home(P, t) { P.glow(33, 119, 22, '#ffe2a0', fl(t, 1500, .15, .02)); for (const [x, y, n] of [[69, 61, 700], [93, 73, 900], [64, 86, 1100]]) P.a(x, y, 1, 1, '#ffffff', .5 + Math.sin(t / n) * .5); },
  shop(P, t) { P.glow(98, 60, 26, '#ffe8b0', fl(t, 1800, .1, .015)); dust(P, t, 30, 40, 68, 120, 12); },
};
const o = {}; for (const k in IJ_BG) o[k] = RS_PIXBG.dots(IJ_BG[k], M[k]);
RS_PIXBG.add(o, ['gate', 'back', 'bench', 'roof', 'stop', 'town', 'yard']);
})();
