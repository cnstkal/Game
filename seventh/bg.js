// 일곱번째 새엄마 — 도트 배경(bgpx.js)에 얹는 움직임: 불빛, 눈, 김, 불꽃
(() => {
const fl = (t, n, a, b = .03) => a + Math.sin(t / n) * b;
const smoke = (P, t, x, y, n, up, a = .22) => { for (let i = 0; i < n; i++) { const k = (t / 60 + i * up / n) % up; P.a(x + Math.round(Math.sin(t / 700 + i * 2) * 2 + (i % 3) - 1), Math.round(y - k), 2, 3, '#fff4e6', a * (1 - k / up)); } };
const dust = (P, t, x, y, w, h, n) => { for (let i = 0; i < n; i++) P.a(Math.round(x + (i * 37 + t / 260) % w), Math.round(y + (i * 53 + Math.sin(t / 1500 + i) * 5 + h) % h), 1, 1, '#fff6d0', .35 + Math.sin(t / 500 + i * 2) * .3); };
const M = {
  table(P, t) { P.glow(75, 17, 26, '#ffe0a0', fl(t, 1300, .1, .02)); P.a(59, 113 + (t / 70 | 0) % 20, 22, 1, '#c8e8f0', .12); smoke(P, t, 113, 184, 3, 14); },
  room(P, t) { P.glow(37, 100, 24, '#ffe2a0', fl(t, 1500, .14, .02)); for (const [x, y] of [[69, 76], [96, 80], [104, 74]]) if ((t / 900 + x | 0) % 4 === 0) P.a(x, y, 1, 1, '#fff', .7); },
  hill(P, t) { P.glow(87, 54, 24, '#ffdf90', fl(t, 1100, .15)); const x = (t / 90) % 170 - 20; for (const [a, b] of [[0, 0], [7, 3], [13, -1]]) { const f = (t / 220 + a | 0) % 2; P.r(Math.round(x + a), 34 + b, 1, 1, '#5a3446'); P.r(Math.round(x + a) - 1, 34 + b - f, 1, 1, '#5a3446'); P.r(Math.round(x + a) + 1, 34 + b - f, 1, 1, '#5a3446'); } },
  roof(P, t) { dust(P, t, 0, 60, 120, 120, 5); },
  roofn(P, t) { P.glow(96, 86, 28, '#ffd888', fl(t, 1200, .16)); for (let i = 0; i < 34; i++) { const s = i % 3 ? 1 : 2; P.a(Math.round((i * 41 + Math.sin(t / 1100 + i) * 5 + 120) % 120), Math.round((t / (s === 2 ? 45 : 70) + i * 61) % 246), s, s, '#ffffff', .85); } },
  okt(P, t) { P.glow(67, 26, 34, '#f4fbff', (t / 90 | 0) % 71 === 0 ? .02 : .13); },
  school(P, t) { dust(P, t, 10, 60, 90, 120, 12); },
  street(P, t) { P.glow(22, 122, 26, '#fff0b8', fl(t, 1700, .1, .015)); P.glow(114, 113, 14, '#ffd888', fl(t, 500, .18)); P.glow(48, 108, 10, '#ffd888', fl(t, 640, .14)); },
  home(P, t) { dust(P, t, 40, 60, 78, 110, 10); },
  grill(P, t) { for (const [x, y] of [[55, 48], [103, 35], [4, 68], [41, 68]]) P.glow(x, y, 14, '#ffc870', fl(t + x * 90, 800, .16)); P.glow(42, 147, 14, '#ff8a3a', fl(t, 170, .16, .05)); smoke(P, t, 42, 143, 8, 46, .3); smoke(P, t, 109, 120, 4, 26); },
  sauna(P, t) { P.glow(43, 110, 26, '#ff8a30', fl(t, 210, .17, .05)); for (let i = 0; i < 6; i++) { const k = (t / 40 + i * 9) % 24; P.a(36 + (i * 5 + (t / 300 | 0)) % 15, Math.round(116 - k), 1, 2, i % 2 ? '#ffe48a' : '#ffb040', 1 - k / 24); } P.glow(51, 17, 20, '#ffe0a0', .1); },
  yard(P, t) { for (let i = 0; i < 2; i++) { const x = Math.round(60 + Math.sin(t / 2300 + i * 3) * 46), y = Math.round(150 + Math.sin(t / 900 + i * 2) * 16), f = (t / 130 | 0) % 2, c = i ? '#ffffff' : '#ffe070'; P.r(x, y, 1, 2, '#4a3428'); P.r(x - 1 - f, y - 1, 1 + f, 2, c); P.r(x + 1, y - 1, 1 + f, 2, c); } dust(P, t, 0, 80, 120, 130, 6); },
};
const o = {}; for (const k in SV_BG) o[k] = RS_PIXBG.dots(SV_BG[k], M[k]);
RS_PIXBG.add(o, ['hill', 'roof', 'roofn', 'street', 'yard']);
})();
