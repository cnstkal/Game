// 미니게임용 SD 전신 인물. 그림 파일 없이 여기서 한 칸씩 찍어 만든다
// RS_SD.put(화면, 이름, { x 발 가운데, y 발바닥, s 배율, pose, f 동작 번호, face, eye, rot, flip })
(() => {
'use strict';
const W = 96, H = 100, CX = 48, BY = 96;
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mul = (c, k) => '#' + hex(c).map(v => Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k))).toString(16).padStart(2, '0')).join('');
const cool = (c, k) => { const [r, g, b] = hex(c); return '#' + [r * k * .94, g * k * .9, b * k + 8].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); };

/* ── 인물 ── */
// hair [기본색, 모양], eye 눈동자, skin 피부, top 겉옷, inner 안옷, open 앞섶 너비
const BLZ = { top: '#3a4468', inner: '#f6f4f2', open: 5, pipe: '#aab2cc', pants: '#39425f', shoe: '#2a2430', badge: '#d8a850', lapel: 1 };
const WHO = {
  gongo: {
    성화: { hair: '#2c2a3a', eye: '#3a3a4c', skin: '#e8c0a4', sharp: 1, long: 1, top: '#2e2c3a', inner: '#f4f0ee', open: 5, pipe: '#6c6a80', lapel: 1, zip: 1, vee: 1, pants: '#33313f', shoe: '#1f1c28' },
    원빈: { hair: '#40384c', eye: '#33334a', skin: '#fbdccb', sharp: 1, ...BLZ, tie: '#2c3558' },
    윤호: { hair: '#94786c', eye: '#5a4038', skin: '#fde0ce', mole: 1, ...BLZ, inner: '#f08a3c', hood: '#f08a3c', cord: 1, collar: 1 },
  },
  seventh: {
    윤호: { hair: '#7c5236', eye: '#4a3020', skin: '#fbd3b4', mole: 1, top: '#5a7cae', neck: '#f4f0ea', pants: '#4a5474', shoe: '#f0ece6', rib: 1 },
    어린윤호: { hair: '#7c5236', eye: '#4a3020', skin: '#fbd3b4', mole: 1, ...BLZ, tie: '#5a6a94' },
    성화: { hair: '#38302e', eye: '#3a2c28', skin: '#e9b48c', top: '#5c7c56', inner: '#f6f0e4', open: 5, plaid: '#c4cca0', cuff: '#f0e8d8', pants: '#4a5a80', shoe: '#7a5a40', collar: 1 },
  },
  iljin: {
    윤호: { hair: '#4a3a40', eye: '#4a3438', skin: '#fde0d2', mole: 1, aid: 'cheek', ...BLZ, top: '#36467e', pants: '#34406c', tie: '#c8304a', band: '#ffd050' },
    홍중: { hair: '#e2b27c', eye: '#5a4048', skin: '#fddccb', sharp: 1, aid: 'nose', ring: 1, top: '#c43044', inner: '#f8f4f4', open: 6, stripe: '#fff4f0', collarUp: 1, tie: '#3a3244', loose: 1, pants: '#3c4058', shoe: '#f4f0f0' },
    태식: { hair: '#2e2c3a', eye: '#3a3040', skin: '#f6cdb6', sharp: 1, slick: 1, grin: 1, ...BLZ, top: '#4c4858', inner: '#2a2834', open: 6, pipe: '#8c8798', pants: '#45414f' },
  },
  android: {
    홍중: { hair: '#8ea4d6', eye: '#5678c8', skin: '#fbe6e2', top: '#c2c6d6', inner: '#f8fafe', open: 5, tail: 1, btn: '#8088a4', pants: '#6a7494', shoe: '#eef0f8', code: 1, collar: 1 },
    윤호: { hair: '#94786e', eye: '#6a4c44', skin: '#fce0d6', mole: 1, top: '#f0a0a2', neck: '#ffffff', hood: '#f0a0a2', cord: 1, rib: 1, pants: '#56608a', shoe: '#ffffff' },
  },
  reason: {
    성화: { hair: '#322a34', eye: '#5a3838', skin: '#fbd6c4', ring: 1, top: '#f8f2f8', inner: '#3a3440', open: 4, epau: '#c8b078', btn: '#c0a0b8', chain: 1, pants: '#3a3440', shoe: '#2a2430' },
    리더: { hair: '#c8303c', eye: '#5a3030', skin: '#fbd6c4', sharp: 1, top: '#4a3440', neck: '#4a3440', pants: '#33303e', shoe: '#22202a', ring: 1 },
  },
  hanako: { 하나코: { girl: 1, hair: '#f4c888', eye: '#7a3c3c', skin: '#fee4d4', mole: 1, top: '#fffaf4', sailor: '#48547c', bow: '#e8483c', skirt: '#48547c', sock: '#ffffff', shoe: '#7a4438' } },
};
WHO.iljin.홍중안경 = { ...WHO.iljin.홍중, glass: 1 };
['#4c8ce0', '#e6c238', '#54b468'].forEach((h, i) => { WHO.reason['멤버' + (i + 1)] = { ...WHO.reason.리더, hair: h, sharp: i === 1, top: ['#38405c', '#5a4a34', '#34483e'][i], neck: ['#38405c', '#5a4a34', '#34483e'][i] }; });
const DB = WHO[location.pathname.split('/').slice(-2)[0]] || {};

/* ── 찍기 ── */
const MW = 101, MH = 142, box = (v, r = 0) => { const a = v.map(q => q[0]), b = v.map(q => q[1]); return [Math.floor(Math.min(...a) - r), Math.floor(Math.min(...b) - r), Math.ceil(Math.max(...a) + r), Math.ceil(Math.max(...b) + r)]; };
function pad() {
  const px = new Array(W * H).fill(null);
  const T = { px, dx: 0, dy: 0,
    dot(x, y, c) { x = Math.round(x + T.dx) + CX; y = Math.round(y + T.dy) + BY; if (x >= 0 && y >= 0 && x < W && y < H) px[y * W + x] = c; },
    // 안쪽 판정 함수로 한 덩어리를 칠하고 테두리를 두른다
    fill(inn, c, line = cool(c, .42)) {
      const [x0, y0, x1, y1] = inn.bb || [-47, -96, 47, 40], m = new Uint8Array(MW * MH), all = [], ink = []; for (let y = Math.max(-96, y0); y <= Math.min(40, y1); y++) for (let x = Math.max(-47, x0); x <= Math.min(47, x1); x++) if (inn(x, y)) { m[(y + 98) * MW + x + 50] = 1; all.push(x, y); }
      for (let i = 0; i < all.length; i += 2) { const x = all[i], y = all[i + 1], k = (y + 98) * MW + x + 50, e = !(m[k - 1] && m[k + 1] && m[k - MW] && m[k + MW]); if (!e) ink.push(x, y); T.dot(x, y, e && line ? line : typeof c === 'function' ? c(x, y) : c); }
      T.in = ink; return T;
    },
    // 방금 칠한 덩어리 안쪽만 덧칠
    over(test, c, ink = T.in) { for (let i = 0; i < ink.length; i += 2) if (test(ink[i], ink[i + 1])) T.dot(ink[i], ink[i + 1], c); return T; },
    path(p, c, line) { return T.fill(poly(p), c, line); },
    line(p, c) { for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [d, e] = p[i], n = Math.ceil(Math.max(Math.abs(d - a), Math.abs(e - b))) || 1; for (let k = 0; k <= n; k++) T.dot(a + (d - a) * k / n, b + (e - b) * k / n, c); } },
    map(x, y, rows, pal, flip) { rows.forEach((r, j) => [...r].forEach((t, i) => { if (pal[t]) T.dot(x + (flip ? r.length - 1 - i : i), y + j, pal[t]); })); },
  };
  return T;
}
// [x,y] 직선, [cx,cy,x,y] 곡선으로 이어지는 닫힌 모양
function poly(p) {
  const v = []; let [a, b] = p[0].slice(-2); for (const q of [...p.slice(1), p[0]]) { if (q.length === 4) for (let i = 1; i <= 8; i++) { const t = i / 8, u = 1 - t; v.push([u * u * a + 2 * u * t * q[0] + t * t * q[2], u * u * b + 2 * u * t * q[1] + t * t * q[3]]); } else v.push(q); [a, b] = q.slice(-2); }
  const g = (x, y) => { let r = false; for (let i = 0, j = v.length - 1; i < v.length; j = i++) { const [X, Y] = v[i], [U, V] = v[j]; if ((Y > y + .01) !== (V > y + .01) && x < (U - X) * (y + .01 - Y) / (V - Y) + X) r = !r; } return r; }; g.bb = box(v); return g;
}
// 굵기가 변하는 팔다리
const limb = (p, r0, r1) => { const L = []; for (let i = 1; i < p.length; i++) for (let k = 0; k <= 6; k++) { const t = (i - 1 + k / 6) / (p.length - 1); L.push([p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / 6, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / 6, r0 + (r1 - r0) * t]); } const g = (x, y) => L.some(([a, b, r]) => (x - a) ** 2 + (y - b) ** 2 <= r * r); g.bb = box(L, 6); return g; };

/* ── 자세 ── 손·팔꿈치·발은 어깨 [±10,-32], 골반 [±5,-17] 기준 화면 좌표 (왼쪽, 오른쪽) */
const POSE = {
  stand: f => ({ h: [0, f % 2], arm: [[[-14, -25], [-14, -17]], [[14, -25], [14, -17]]], leg: [[[-5, -9], [-5, -2]], [[5, -9], [5, -2]]] }),
  sit: f => ({ y: 7, h: [f ? 2 : 0, f === 2 ? 3 : f], arm: [[[-15, -25], [-7, -20]], [[15, -25], [7, -19]]], leg: [[[-9, -16], [-9, -8]], [[9, -16], [9, -8]]], sit: 1 }),
  sing: f => ({ h: [f % 2 ? 1 : -1, f % 2], arm: [[[-17, -26], [-6, -33]], [[17, -30], [f % 2 ? 23 : 20, f % 2 ? -41 : -36]]], leg: [[[-6, -9], [-7, -2]], [[6, -9], [7, -2]]], mic: 1 }),
  tamb: f => ({ h: [f % 2 ? 1 : -1, -(f % 2)], arm: [[[-17, -27], [-20, f % 2 ? -38 : -32]], [[18, -30], [23, f % 2 ? -46 : -40]]], leg: [[[-6, -9], [f % 2 ? -8 : -6, -2]], [[6, -9], [f % 2 ? 6 : 9, -2]]], tamb: 1 }),
  dance: f => [{ h: [-1, 0], arm: [[[-18, -29], [-21, -40]], [[16, -25], [11, -18]]], leg: [[[-7, -9], [-9, -2]], [[6, -9], [7, -2]]] }, { h: [0, 1], arm: [[[-16, -25], [-10, -19]], [[16, -25], [10, -19]]], leg: [[[-6, -9], [-6, -2]], [[6, -9], [6, -2]]] }, { h: [1, 0], arm: [[[-16, -25], [-11, -18]], [[18, -29], [21, -40]]], leg: [[[-6, -9], [-7, -2]], [[7, -9], [9, -2]]] }][f % 3],
  wave: f => ({ h: [0, f % 2], arm: [[[-15, -25], [-13, -18]], [[18, -32], [f % 2 ? 24 : 20, -45]]], leg: [[[-5, -9], [-5, -2]], [[5, -9], [5, -2]]] }),
  // 싸움: 0 준비, 1 왼손 당김, 2 오른손 당김, 3 몸을 숙임
  fight: f => ({ h: [[0, -2, 2, 0][f], [0, 1, 1, 4][f]], tw: [0, -2, 2, 0][f], arm: [f === 1 ? [[-20, -31], [-22, -40]] : [[-17, -25], [-9, -31]], f === 2 ? [[20, -31], [22, -40]] : [[17, -25], [9, -31]]], leg: [[[-8, -9], [-10, -2]], [[8, -9], [10, -2]]], fist: 1 }),
  // 뒷모습: 0 자세 잡기, 1 숙이기
  back: f => ({ back: 1, y: f ? 8 : 0, h: [0, f ? 3 : 0], arm: f ? [[[-19, -27], [-17, -42]], [[19, -27], [17, -42]]] : [[[-18, -25], [-17, -33]], [[18, -25], [17, -33]]], leg: f ? [[[-12, -13], [-10, -10]], [[12, -13], [10, -10]]] : [[[-7, -9], [-8, -2]], [[7, -9], [8, -2]]] }),
  // 옆으로 든다 (오른쪽을 보고)
  carry: f => ({ turn: 4, h: [1, f % 2], arm: [[[4, -24], [19, -22]], [[14, -24], [22, -26]]], leg: f % 2 ? [[[-7, -10], [-8, -2]], [[5, -11], [6, -5]]] : [[[-5, -11], [-4, -5]], [[6, -10], [7, -2]]], front: 1 }),
  run: f => ({ turn: 4, h: [3, [0, 1, 0, 1][f % 4]], lean: 2, arm: [[[-13, -26], [-17, -20]], [[13, -26], [19, -31]]].map((a, i) => [0, 3].includes(f % 4) ? a : i ? [[11, -24], [8, -18]] : [[-16, -28], [-9, -24]]), leg: [[[[-9, -11], [-17, -10]], [[9, -13], [13, -5]]], [[[-6, -10], [-10, -4]], [[6, -10], [5, -3]]], [[[4, -13], [12, -5]], [[-3, -10], [-13, -10]]], [[[-3, -10], [-2, -3]], [[3, -11], [-4, -7]]]][f % 4] }),
  ride: f => ({ turn: 4, h: [4, f % 2], arm: [[[0, -27], [14, -27]], [[13, -28], [20, -27]]], leg: [[[4, -15], [8, -8]], [[12, -17], [16, -9]]], front: 1 }),
  hold: f => ({ turn: 4, h: [3, f % 2], lean: 2, arm: [[[-15, -24], [-13, -16]], [[15, -24], [9, -16]]], leg: POSE.run(f).leg }),
  doll: f => ({ y: 8, h: [0, 0], arm: f ? [[[-16, -31], [-19, -39]], [[16, -31], [19, -39]]] : [[[-14, -26], [-13, -19]], [[14, -26], [13, -19]]], leg: [[[-7, -14], [-9, -9]], [[7, -14], [9, -9]]] }),
};

/* ── 얼굴 ── */
const EYE = {
  open: ['.LLLLL.', 'LLLLLLL', 'LwHHDDw', '.wHHDDw', '.wDDDDw', '.wDIIDw', '..iIIi.', '..lll..'],
  sharp: ['LLLLL..', 'LLLLLLL', '.wHHDDL', '.wHHDDw', '.wDDDDw', '..DIID.', '..lll..'],
  sleep: ['.......', '.......', '.......', 'L.....L', 'LL...LL', '.LLLLL.', '..L.L..'],
  happy: ['.......', '.......', '..LLL..', '.LLLLL.', 'LL...LL', 'L.....L'],
  wide: ['.LLLLL.', 'LwwwwwL', 'LwHDDwL', '.wDDDw.', '.wDDDw.', '.wwwww.', '..lll..'],
};
function face(T, c, o, eye, turn) {
  const pal = { L: '#2c2230', w: '#fffdfb', H: '#ffffff', D: cool(c.eye, .55), I: mul(c.eye, 1.25), i: c.eye, l: cool(c.skin, .72) }, X = turn;
  let k = c.sharp ? 'sharp' : 'open', brow = c.sharp ? 1 : 0; if (o === '웃음') k = 'happy', brow = -1; if (o === '놀람') k = 'wide', brow = -2; if (o === '삐짐') k = 'sharp', brow = 2; if (o === '시무룩') brow = -3; if (eye === 'b') k = 'sleep', brow = 0;
  const E = EYE[k], ey = k === 'sharp' ? 1 : 0; T.map(-12 + X, ey, E, pal); const far = turn > 0 ? E.map(r => r.slice(1)) : E; // 오른눈은 반짝임이 같은 쪽에 오도록 다시 찍는다
  T.map(turn > 0 ? 6 + X : 6, ey, far, pal, true); if (k !== 'sleep' && k !== 'happy') { for (const [a, b] of [[8 + X, 2 + ey]]) for (const i of [0, 1]) for (const j of [0, 1]) { T.dot(a + i, b + j, '#ffffff'); T.dot(a + 2 + i, b + j, pal.D); } }
  const bc = cool(c.hair, .6), by = -5 + (brow === -2 ? -2 : 0); for (let i = 0; i < 6; i++) { const s = brow > 0 ? Math.round(i * brow / 2.4) : brow === -3 ? -Math.round(i / 2) + 1 : i > 0 && i < 5 ? -1 : 0; T.dot(-12 + i + X, by + s, bc); T.dot(11 - i + X, by + s, bc); }
  const bl = mul(c.skin, .99), pk = '#' + hex(bl).map((v, i) => Math.round(v * [1, .82, .82][i]).toString(16).padStart(2, '0')).join(''); for (const a of [-14, 11]) for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) if (o === '부끄' || (i + j) % 4 !== 3) T.dot(a + i + X, 8 + j, pk);
  if (c.mole) T.dot(-9 + X, 10, '#6a3c34');
  const mx = -1 + X, dk = '#7a3440'; if (o === '웃음' || o === '노래') { T.map(mx - 2, 9, ['kkkkkk', 'krrrrk', 'krrrrk', '.kppk.', '..kk..'].slice(o === '웃음' ? 0 : 0), { k: dk, r: '#c04450', p: '#ff9a98' }); } else if (o === '놀람') T.map(mx, 9, ['.kk.', 'krrk', 'krrk', '.kk.'], { k: dk, r: '#c04450' }); else if (o === '삐짐') T.map(mx - 1, 10, ['.kkk.', 'k...k'], { k: dk }); else if (c.grin) T.map(mx - 1, 10, ['.....k', 'kkkkk.'], { k: dk }); else if (eye === 'b') T.map(mx, 11, ['kkk'], { k: dk }); else if (c.sharp) T.map(mx, 11, ['kkkk'], { k: dk }); else T.map(mx - 1, 10, ['k....k', '.kkkk.'], { k: dk });
  if (c.aid === 'nose') T.map(-3 + X, 6, ['.nnnnn.', 'nnmnmnn', '.nnnnn.'], { n: '#e8a878', m: '#c07e54' }); if (c.aid === 'cheek') T.map(-15 + X, 8, ['..nn', '.nmn', 'nmn.', 'nn..'], { n: '#f0b070', m: '#c88848' });
  if (c.glass) for (const a of [-14, 3]) for (let q = 0; q < 40; q++) T.dot(a + 5.5 + X + Math.cos(q * .157) * 5.5, 4 + Math.sin(q * .157) * 5, '#8a6a50');
}
/* ── 머리카락 ── */
function hairPaint(c, ox, oy) {
  const p = [cool(c.hair, .66), cool(c.hair, .82), c.hair, mul(c.hair, 1.17), mul(c.hair, 1.42)];
  return (x, y) => { const dx = x - ox, dy = y - oy + 5, q = Math.atan2(dx, dy), l = Math.hypot(dx, dy), v = q + Math.sin(l * .12) * .14, n = Math.sin(v * 11 + .6) + Math.sin(v * 19 + 2) * .55, ring = 17 + Math.sin(v * 7) * 1.8; if (Math.abs(l - ring) < 1.7 && n > -.35) return p[4]; if (n < -1.28 && l > 11) return p[0]; if (l > 29) return n > .5 ? p[2] : p[1]; return n > .75 ? p[3] : n > -.55 ? p[2] : p[1]; };
}
function headFront(T, c, o, eye, turn) {
  const line = cool(c.hair, .34), hp = hairPaint(c, 1 + turn * .5, -23), t = turn * .7;
  // 뒷머리
  if (c.girl) { T.fill(poly([[0, -28], [-24, -28, -24, -4], [-24, 10, -17, 16], [17, 16], [24, 10, 24, -4], [24, -28, 0, -28]]), hp, line); }
  else T.fill(poly([[-20, -6], [-22, 5, -19, 12], [-15, 13], c.long ? [-15, 20] : [-14, 16], [-10, 15], [10, 15], c.long ? [15, 20] : [14, 16], [15, 13], [19, 12], [22, 5, 20, -6]]), cool(c.hair, .66), line);
  // 귀, 얼굴
  const sl = cool(c.skin, .52); for (const m of turn ? [-1] : [-1, 1]) { T.fill((x, y) => ((x - m * 18) / 3.6) ** 2 + ((y - 4) / 4.6) ** 2 <= 1, c.skin, sl); T.dot(m * 18, 4, mul(c.skin, .84)); T.dot(m * 18, 5, mul(c.skin, .84)); if (c.ring) { T.dot(m * 20, 8, '#ffffff'); T.dot(m * 20, 9, '#c8ccd8'); } }
  T.fill(poly([[-17, -8], [-18, 3, -15, 8], [-11, 14, -3 + t, 16], [3 + t, 16], [11, 14, 15, 8], [18, 3, 17, -8], [14, -20, 0, -20], [-14, -20, -17, -8]]), c.skin, sl);
  T.over((x, y) => y < -1 - Math.abs(x) * .05 && y > -7, mul(c.skin, .9)); face(T, c, o, eye, turn);
  // 앞머리: 정수리에서 갈라져 내려온다
  const tip = c.girl
    ? [[-23, 5, -21, 13], [-17, 4, -16, -1], [-15, 1, -14, 2], [-11, -2, -10, -4], [-8, 0, -6, 1], [-4, -2, -3, -5], [-1, 0, 1, 1], [3, -2, 4, -5], [6, 0, 8, 1], [10, -2, 11, -4], [13, 1, 15, 2], [16, 4, 21, 13], [24, 5, 23, -6]]
    : c.slick ? [[-23, -2, -20, 5], [-17, -3, -15, -9], [-11, -13, -5, -14], [-4, -8, -8, 0], [1, -5, 3, -13], [10, -13, 14, -9], [17, -3, 20, 5], [23, -2, 23, -7]]
    : [[-24, 0, -22, 8], [-19, 5, -17, 0], [-17, 3, -15, 4], [-12, 0, -11, -5], [-10, -1, -8, 1], [-3, -5, -1, -13], [2, -6, 7, -1], [8, -4, 8, -7], [11, 0, 15, 4], [16, 1, 17, -1], [19, 5, 22, 8], [24, 0, 23, -7]];
  const sh = p => p.map((v, i) => i % 2 ? v : v + (Math.abs(v) < 16 ? t : t * .3)), top = [[24, -20, 17, -25], [18, -25], [12, -30, 3, -30], [4, -32], [-2, -31, -5, -29], [-14, -29, -18, -23], [-20, -24], [-23, -18, -23, -8]];
  T.fill(poly([[-23, -8], ...tip.map(sh), ...top]), hp, line);
  T.line([[1 + t, -30], [0 + t, -24], [-1 + t, -14]], cool(c.hair, .55)); if (!c.slick && !c.girl) { T.line([[2, -31], [5, -34], [9, -33]], line); T.line([[-22, 2], [-24, 4]], line); T.line([[22, 2], [24, 4]], line); }
  // 양갈래
  if (c.girl) for (const m of [-1, 1]) { T.fill(poly([[m * 19, 13], [m * 30, 16, m * 27, 26], [m * 25, 32, m * 28, 36], [m * 20, 38, m * 18, 30], [m * 15, 22, m * 19, 13]]), hp, line); T.fill((x, y) => ((x - m * 20) / 4) ** 2 + ((y - 13) / 3) ** 2 <= 1, '#fff6f0', '#b89890'); }
}
function headBack(T, c) {
  const line = cool(c.hair, .34); for (const m of [-1, 1]) T.fill((x, y) => ((x - m * 20) / 3.6) ** 2 + ((y - 4) / 4.6) ** 2 <= 1, c.skin, cool(c.skin, .52));
  T.fill(poly([[-23, -8], [-24, 2, -21, 7], [-18, 6], [-16, 11], [-13, 9], [-10, 14], [-7, 11], [-4, 15], [-1, 12], [3, 15], [6, 11], [10, 14], [12, 9], [16, 11], [17, 6], [21, 7], [24, 2, 23, -8], [24, -20, 17, -25], [18, -25], [12, -30, 3, -30], [4, -32], [-2, -31, -5, -29], [-14, -29, -18, -23], [-20, -24], [-23, -18, -23, -8]]), hairPaint(c, -2, -19), line); T.line([[2, -31], [5, -34], [9, -33]], line);
}

/* ── 몸 ── */
function draw(c, pose, f, o, eye) {
  const T = pad(), p = POSE[pose](f), y0 = p.y || 0, tw = p.tw || 0, turn = p.turn || 0, ln = p.lean || 0, back = p.back, Y = y => y + y0;
  const pd = cool(c.pants || '#444', .74), leg = i => {
    const [k, a] = p.leg[i].map(q => [q[0], q[1] + (p.sit || y0 ? y0 : 0)]), h = [i ? 5 : -5, Y(-17)];
    if (c.skirt) { T.fill(limb([h, k, a], 3.6, 3), c.skin, cool(c.skin, .5)); T.fill(limb([[(k[0] + a[0]) / 2, (k[1] + a[1]) / 2], a], 3.3, 3.2), c.sock, '#a8a0b4'); }
    else { T.fill(limb([h, k, [a[0], a[1] - 3]], 5.2, 4.2), c.pants); T.over((x, y) => x > (h[0] + a[0]) / 2 + 2, pd); }
    const [X, Z] = a, d = turn ? 2 : i ? 1 : -1; T.fill((x, y) => ((x - X - d) / 5.6) ** 2 + ((y - Z) / 3.6) ** 2 <= 1 && y <= Z + 2, c.shoe, cool(c.shoe, .45)); T.over((x, y) => y >= Z + 1, mul(c.shoe, hex(c.shoe)[0] > 150 ? .8 : 1.35));
  };
  const cuffc = c.cuff, arm = i => {
    const m = i ? 1 : -1, s = [m * 10 + tw + ln, Y(-31)], [e, h] = p.arm[i].map(q => [q[0] + tw, Y(q[1])]);
    T.fill((x, y) => (x - h[0]) ** 2 + (y - h[1]) ** 2 <= (p.fist ? 12 : 9), c.skin, cool(c.skin, .52));
    const w = [h[0] + (e[0] - h[0]) * .32, h[1] + (e[1] - h[1]) * .32]; T.fill(limb([s, e, w], 4.6, 3.9), c.top); const sleeve = T.in;
    T.over((x, y) => (x - s[0]) * m < -1 && y > s[1] + 1, cool(c.top, .8)); if (c.plaid) plaid(sleeve); if (c.stripe) { T.line([[s[0] + m * 2, s[1] - 1], [e[0] + m, e[1]], [w[0] + m, w[1]]], c.stripe); } if (cuffc || c.rib) T.over((x, y) => (x - w[0]) ** 2 + (y - w[1]) ** 2 < 12, cuffc || cool(c.top, .86)); if (c.zip) T.line([[s[0] - m, s[1] - 2], [e[0], e[1]]], '#5a5870');
    if (c.band && i) T.over((x, y) => Math.abs((y - (s[1] + e[1]) / 2 - 1) - (x - (s[0] + e[0]) / 2) * .3) < 2.6, c.band); if (c.epau) T.line([[s[0] - 2, s[1] - 4], [s[0] + 2, s[1] - 4]], c.epau);
    if (c.sailor) T.over((x, y) => (x - w[0]) ** 2 + (y - w[1]) ** 2 < 10, c.sailor);
  };
  const plaid = ink => { T.over((x, y) => ((x + 60) % 5 === 0) !== ((y + 100) % 5 === 0), cool(c.plaid, .82), ink); T.over((x, y) => (x + 60) % 5 === 0 && (y + 100) % 5 === 0, c.plaid, ink); };
  leg(0); leg(1); if (!p.front) { if (!p.fist && !back) { arm(0); arm(1); } }
  if (back) { arm(0); arm(1); }
  if (p.front) arm(0);
  // 목과 몸통
  T.fill((x, y) => Math.abs(x - tw - ln) < 4 && y > Y(-38) && y < Y(-31), mul(c.skin, .86), cool(c.skin, .5));
  const bot = Y(c.tail ? -10 : -15), bw = c.tail ? 12 : 10.5; if (c.skirt) { T.fill(poly([[-9, Y(-21)], [-16, Y(-10)], [16, Y(-10)], [9, Y(-21)]]), c.skirt); T.over((x, y) => (x + 60) % 5 === 0, cool(c.skirt, .7)); }
  T.fill(poly([[-5 + tw + ln, Y(-35)], [-12 + tw + ln, Y(-34), -12 + tw + ln, Y(-29)], [-bw, bot], [bw, bot], [12 + tw + ln, Y(-29)], [12 + tw + ln, Y(-34), 5 + tw + ln, Y(-35)]]), c.top);
  const body = T.in, cx = tw + ln + turn * .5, dk = cool(c.top, .8), lt = mul(c.top, 1.14); T.over((x, y) => x > 7 + cx || y < Y(-31), dk, body); if (c.plaid) plaid(body);
  if (back) { if (!c.plaid) T.over((x, y) => x === 0 && y > Y(-28), dk, body); T.over((x, y) => y < Y(-32), lt, body); if (c.pipe) T.over((x, y) => y === Y(-32), c.pipe, body); }
  else {
    const op = c.open; if (op) {
      T.over((x, y) => Math.abs(x - cx) < (c.vee ? Math.max(1, op - (y - Y(-34)) * .22) : c.lapel ? Math.max(0, op + 1 - (y - Y(-34)) * .42) : op * .72), c.inner, body);
      if (c.vee) T.over((x, y) => Math.abs(x - cx) < 3 - (y - Y(-34)) * .32, c.skin, body);
      T.over((x, y) => { const e = c.vee ? Math.max(1, op - (y - Y(-34)) * .22) : c.lapel ? Math.max(0, op + 1 - (y - Y(-34)) * .42) : op * .72; const q = Math.abs(x - cx) - e; return q >= 0 && q < 1; }, c.pipe || cool(c.top, .6), body);
      if (c.lapel) for (const m of [-1, 1]) { T.dot(cx + m * 8, Y(-28), c.pipe); T.dot(cx + m * 7, Y(-27), c.pipe); T.dot(cx + m * 7, Y(-29), c.pipe); }
      if (c.collar && !c.hood || c.tie) for (const m of [-1, 1]) T.line([[cx + m * 4, Y(-34)], [cx + m * 2, Y(-31)]], '#c8c4d4');
    }
    if (c.tie) { for (let y = -33; y < (c.loose ? -19 : -23); y++) for (let x = -1; x <= (y > -30 ? 1 : 1); x++) T.dot(cx + x, Y(y), x === 1 ? cool(c.tie, .7) : c.tie); }
    if (c.neck) T.over((x, y) => y < Y(-32) && Math.abs(x - cx) < 6, c.neck === c.top ? dk : c.neck, body);
    if (c.rib) T.over((x, y) => y > bot - 4, (x => dk)(), body); if (c.badge) { T.dot(cx + 8, Y(-25), c.badge); T.dot(cx + 7, Y(-25), mul(c.badge, 1.4)); }
    if (c.btn) for (let y = -29; y < bot - y0 - 2; y += 4) { T.dot(cx - (c.epau ? 6 : 5), Y(y), c.btn); if (!c.epau) continue; T.dot(cx - 7, Y(y), '#ffffff'); }
    if (c.chain) { T.line([[cx + 4, Y(-30)], [cx + 7, Y(-26)], [cx + 11, Y(-29)]], '#d8b868'); } if (c.zip) { T.dot(cx + 6, Y(-24), '#e8e8f0'); T.dot(cx - 7, Y(-28), '#e8e8f0'); T.dot(cx + 8, Y(-28), '#e8e8f0'); }
    if (c.sailor) { for (const m of [-1, 1]) T.over((x, y) => (x - cx) * m > 1 && (x - cx) * m < 11 && y < Y(-28) - 0 && (x - cx) * m > (y - Y(-35)) * -.9 + 5, c.sailor, body); T.fill(poly([[0, Y(-28)], [-7, Y(-32)], [-7, Y(-24)]]), c.bow); T.fill(poly([[0, Y(-28)], [7, Y(-32)], [7, Y(-24)]]), c.bow); T.line([[-1, Y(-27)], [-3, Y(-22)]], c.bow); T.line([[1, Y(-27)], [3, Y(-22)]], c.bow); T.dot(0, Y(-28), cool(c.bow, .6)); }
  }
  if (c.hood) { T.fill(poly([[-12 + ln, Y(-34)], [-8 + ln, Y(-40)], [8 + ln, Y(-40)], [12 + ln, Y(-34)], [8 + ln, Y(-29), 1 + cx, Y(-28)], [-8 + ln, Y(-29), -12 + ln, Y(-34)]]), c.hood); if (c.cord && !back) for (const m of [-1, 1]) T.line([[cx + m * 3, Y(-28)], [cx + m * 3, Y(-22)]], '#fff6f0'); }
  if (c.collarUp && !back) for (const m of [-1, 1]) { T.fill(poly([[cx + m * 4, Y(-29)], [cx + m * 6, Y(-38)], [cx + m * 12, Y(-37)], [cx + m * 11, Y(-31)]]), c.top); T.line([[cx + m * 6, Y(-37)], [cx + m * 4, Y(-30)]], c.stripe); }
  if (c.code) { T.dot(5 + cx, Y(-35), '#5a78c8'); }
  // 머리
  T.dx = p.h[0] + tw; T.dy = Y(-51) + p.h[1]; if (back) headBack(T, c); else headFront(T, c, o, eye, turn); T.dx = T.dy = 0;
  if (p.front) arm(1); if (p.fist) { arm(0); arm(1); }
  if (p.mic) { arm(0); const [x, y] = p.arm[0][1]; T.fill((a, b) => Math.abs(a - x) < 2 && b > y - 4 && b < y + 5, '#4a4a5c'); T.fill((a, b) => (a - x) ** 2 + (b - y + 5) ** 2 <= 10, '#d8dce8'); }
  if (p.tamb) { const [x, y] = p.arm[1][1]; T.fill((a, b) => (a - x) ** 2 + (b - y + 5) ** 2 <= 50, '#ffc832'); T.over((a, b) => (a - x) ** 2 + (b - y + 5) ** 2 < 20, '#fff4d0'); for (const [a, b] of [[-6, -5], [6, -5], [0, -11], [0, 1]]) { T.dot(x + a, y + b, '#ffffff'); T.dot(x + a + 1, y + b, '#d86a2c'); } }
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); T.px.forEach((q, i) => { if (q) { g.fillStyle = q; g.fillRect(i % W, i / W | 0, 1, 1); } }); return cv;
}
const memo = {};
const get = (who, pose = 'stand', f = 0, face = '기본', eye = 'n') => { const c = DB[who]; f = Math.max(0, f | 0); return c && (memo[[who, pose, f, face, eye]] ||= draw(c, pose, f, face, eye)); };
function put(g, who, { x = 75, y = 160, s = 1, pose, f, face, eye, rot = 0, flip } = {}) { const c = get(who, pose, f, face, eye); if (!c) return; g.save(); g.translate(Math.round(x * 2) / 2, Math.round(y * 2) / 2); g.rotate(rot); g.scale(flip ? -s : s, s); g.imageSmoothingEnabled = false; g.drawImage(c, -CX, -BY - 2); g.restore(); }
window.RS_SD = { put, get, WHO, draw };
})();
