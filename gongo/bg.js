// 광석공고 배움 동아리 — 도트 배경(bgpx.js)에 얹는 움직임: 염소, 소각장 불, 미러볼, 손전등, 김
(() => {
const W = 89, H = 249, fl = (t, n, a, b = .03) => a + Math.sin(t / n) * b;
const dust = (P, t, x, y, w, h, n, c = '#fff2cc') => { for (let i = 0; i < n; i++) P.a(Math.round(x + (i * 37 + t / 260) % w), Math.round(y + (i * 53 + Math.sin(t / 1500 + i) * 5 + h) % h), 1, 1, c, .35 + Math.sin(t / 500 + i * 2) * .3); };
const steam = (P, t, x, y, n, c, r, a) => { for (let i = 0; i < n; i++) { const k = (t / 45 + i * r / n) % r; P.a(Math.round(x + Math.sin(k / 6 + i) * 2 + k * .25), Math.round(y - k), 2 + k / 10 | 0, 3, c, a * (1 - k / r)); } };
const leaf = (P, t, n, c, y0, y1) => { for (let i = 0; i < n; i++) { const k = (t / 60 + i * 67) % (y1 - y0); P.r(Math.round((i * 29 + 12 + Math.sin(t / 600 + i) * 8 + W) % W), Math.round(y0 + k), 2, 1, c[i % c.length]); } };
const tube = (P, t, x, y, r) => { const q = (t / 80 | 0) % 97; P.glow(x, y, r, '#ffffff', q === 0 || q === 2 ? .02 : fl(t, 1600, .12, .015)); };
// 염소: 글자 하나가 한 칸
const GP = { k: '#2a2036', w: '#fbf6ee', s: '#dccfd6', d: '#b3a2b8', h: '#8a6a58', H: '#b8957a', p: '#f0a8a8', c: '#d9483b', y: '#ffc93c' };
const HEAD = ['...kk.kk....', '..khHkhHk...', '..khk.khk...', '..khkkkhkk..', 'kkkwwwwwwwk.', 'kdswwwwwwwwk', '.kkswwwkwwwk', '..kswwwwwwpk', '..ksswwwwwkk', '...ksswwkkk.', '...kcccckdk.', '....kykk.kk.'];
const BODY = ['..............kkk....', '.kk..kkkkkkkkkwwwk...', 'kwwkkwwwwwwwwwwwwk...', 'kswwwwwwwwwwwwwwwk...', '.kkwwwwwwwwwwwwwwk...', '..kwwswwwwwwwwwwsk...', '..kwwwwwswwwwswwsk...', '..kswwwwwwwwwwwssk...', '..ksswwwwwwwwwssdk...', '..kdsssssssssssdk....', '..kdskkkkkkkkdskk....'];
const LEGS = [['..kwskds...kwskds....', '..kwskdk...kwskdk....', '..kwskdk...kwskdk....', '..kkk.kk...kkk.kk....'], ['..kwskds...kwskds....', '.kwsk.kdk..kwsk.kdk..', '.kwsk.kdk.kwsk..kdk..', '.kkk..kkk.kkk...kkk..']];
const put = (P, a, x, y, m) => a.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (GP[r[i]]) P.p(m ? x - i : x + i, y + j, GP[r[i]]); });
const goat = (P, x, y, t, m) => { x = Math.round(x); const S = (a, dx, dy) => put(P, a, m ? x + 29 - dx : x + dx, y + dy, m), eat = Math.floor(t / 1500) % 4 === 0, n = eat ? 5 + (t / 260 | 0) % 2 : (t / 700 | 0) % 2; P.a(x + 3, y + 21, 21, 2, '#5a3a48', .35); S(LEGS[(t / 260 | 0) % 2 && !eat ? 1 : 0], 1, 18); S(BODY, 1, 8); S(HEAD, 15, n); };
const M = {
  gate(P, t) { leaf(P, t, 5, ['#7aa844', '#4a8a4a'], 40, 235); },
  class(P, t) { tube(P, t, 38, 30, 16); dust(P, t, 8, 60, 74, 130, 12); },
  class2(P, t) { P.glow(38, 50, 13, '#ffffff', .1); dust(P, t, 5, 80, 60, 90, 5); },
  club(P, t) { P.glow(22, 90, 30, '#ffc27a', fl(t, 1900, .11, .02)); dust(P, t, 5, 70, 78, 130, 14, '#ffd89a'); },
  hall(P, t) { tube(P, t, 55, 28, 16); dust(P, t, 20, 130, 50, 90, 9); },
  office(P, t) { tube(P, t, 41, 22, 18); dust(P, t, 5, 60, 78, 80, 6); },
  street(P, t) { P.glow(19, 125, 24, '#ffd080', fl(t, 1200, .15)); P.glow(41, 113, 10, '#ffe08a', (t / 100 | 0) % 53 < 2 ? .03 : .24); steam(P, t, 14, 118, 4, '#ffffff', 34, .4); },
  store(P, t) { P.glow(68, 120, 32, '#fff2c8', fl(t, 1500, .13, .015)); for (let i = 0; i < 3; i++) P.p(Math.round(40 + Math.sin(t / 200 + i * 2) * 9), Math.round(88 + Math.cos(t / 170 + i) * 6), '#fff'); },
  hospital(P, t) { tube(P, t, 48, 29, 18); },
  karaoke(P, t) { for (let i = 0; i < 14; i++) { const a = t / 1500 + i * .45; P.a(Math.round(44 + Math.cos(a) * 44), Math.round(100 + Math.sin(a * 1.3 + i) * 95), 3, 3, ['#ff7ad0', '#ffe07a', '#7ae0ff'][i % 3], .45); } for (let i = 0; i < 7; i++) { const k = (i * 7 + (t / 180 | 0)) % 23; P.r(34 + i * 3, 20 + k % 24, 2, 2, '#ffffff'); } P.glow(74, 110, 20, ['#7ae0ff', '#ff8ad8', '#b08aff'][(t / 900 | 0) % 3], .14); },
  back(P, t) { P.glow(69, 148, 16, '#ff9a3a', .26 + Math.sin(t / 130) * .06 + Math.sin(t / 57) * .03); for (let i = 0; i < 4; i++) P.r(65 + i * 3, 148 - Math.abs(Math.sin(t / 110 + i * 2)) * 4, 2, 4, i % 2 ? '#ffe07a' : '#ff9a3a'); steam(P, t, 55, 34, 6, '#5a4862', 46, .5); for (let i = 0; i < 4; i++) { const k = (t / 28 + i * 21) % 80; P.a(Math.round(68 + Math.sin(k / 7 + i) * 7), Math.round(140 - k), 1, 1, '#ffc05a', 1 - k / 80); } },
  yard(P, t) { leaf(P, t, 4, ['#a8c848', '#6a9a3a'], 60, 235); goat(P, 30 + Math.sin(t / 4600) * 24, 145, t, Math.cos(t / 4600) < 0); },
  night(P, t) { P.glow(66, 25, 20, '#e8ecff', fl(t, 1800, .12, .02)); const k = (t / 70) % 130; if (k < 44) P.glow(48 + k, 84, 8, '#fff4a0', .5); for (const [x, y, n] of [[12, 14, 700], [30, 22, 900], [44, 8, 1100], [83, 12, 800]]) P.a(x, y, 1, 1, '#ffffff', .5 + Math.sin(t / n) * .5); },
  bakery(P, t) { P.glow(60, 56, 22, '#ffe2a0', fl(t, 1400, .16)); for (const x of [12, 40, 68]) steam(P, t + x * 90, x, 100, 3, '#ffffff', 26, .45); },
  hall2(P, t) { for (const [x, i] of [[41, 0], [54, 1], [66, 2], [80, 3]]) P.glow(x, 72 - i * 2, 7, '#fff0c0', fl(t, 900 + i * 170, .24, .06)); dust(P, t, 5, 70, 78, 110, 14); },
  home(P, t) { P.glow(44, 114, 22, '#ffe2a0', fl(t, 1500, .16, .02)); for (const [x, y, n] of [[8, 74, 700], [20, 82, 900], [14, 64, 1100]]) P.a(x, y, 1, 1, '#ffffff', .5 + Math.sin(t / n) * .5); },
};
const o = {}; for (const k in GG_BG) o[k] = RS_PIXBG.dots(GG_BG[k], M[k]);
RS_PIXBG.add(o, ['gate', 'street', 'store', 'back', 'yard', 'night']);
})();
