// 라이브 — 우요의 인터넷 방송 화면
// 이야기 속 방송 장면(LIVE.scene)과, 직접 켜는 방송(LIVE.play) 둘 다 여기서 그린다. 엔진과 맞추려고 window.DSG 로도 내보낸다.
(() => {
'use strict';
const W = 144, H = 108;
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const hash = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const rng = seed => { let x = seed >>> 0 || 1; return () => ((x = (x * 1103515245 + 12345) >>> 0) % 100000) / 100000; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const won = n => n.toLocaleString() + '원';

/* ───────── 효과음 ───────── */
let AC = null; const MUTE = () => { try { return localStorage.getItem('wooyo.mute') === '1'; } catch { return false; } };
function tone(f, d, type = 'sine', v = .05, slide = 0, at = 0) {
  if (MUTE()) return;
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime + at, o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + .02); } catch {}
}
const sfx = {
  don: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, .16, 'triangle', .06, 1, i * .07)),
  chat: () => tone(1400, .03, 'sine', .015),
  in: () => tone(660, .08, 'sine', .03),
  good: () => [659, 880].forEach((f, i) => tone(f, .1, 'triangle', .05, 1, i * .08)),
  bad: () => tone(220, .25, 'sawtooth', .03, .6),
  tap: () => tone(880, .05, 'square', .03),
  sizzle: () => { for (let i = 0; i < 6; i++) tone(3000 + Math.random() * 3000, .05, 'square', .006, .5, i * .04); },
  note: f => tone(f, .25, 'triangle', .06),
  end: () => [523, 392, 330, 262].forEach((f, i) => tone(f, .2, 'sine', .05, 1, i * .12)),
};

/* ───────── 웹캠 화면 (도트) ───────── */
const px = (c, col, x, y, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x | 0, y | 0, w, h); };
function disc(c, cx, cy, r, col) { c.fillStyle = col; for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); c.fillRect(cx - w, cy + y, w * 2 + 1, 1); } }
const BGS = {
  // 쪽방: 벗겨진 벽지, 형광등
  room(c, t, o) {
    px(c, o.lit ? '#d9c7a8' : '#a9a99a', 0, 0, W, H);
    for (let x = 0; x < W; x += 12) px(c, o.lit ? '#cdb998' : '#9d9d8e', x, 0, 6, H);
    px(c, '#8a7a5a', 14, 18, 10, 8); px(c, o.lit ? '#cbb896' : '#97978a', 16, 20, 6, 4); // 벗겨진 벽지
    px(c, '#3a4a6a', 104, 10, 30, 24); px(c, o.night ? '#121a34' : '#9cc4e8', 106, 12, 26, 20); px(c, '#3a4a6a', 118, 12, 2, 20);
    px(c, '#5a4632', 0, 66, 40, 4); px(c, '#6a5640', 4, 54, 8, 12); px(c, '#c84a3a', 14, 58, 6, 8); px(c, '#3a7a5a', 22, 56, 5, 10); // 선반
    if (!o.lit) { c.fillStyle = 'rgba(160,200,255,.08)'; c.fillRect(0, 0, W, H); }
    if (o.lit) { c.fillStyle = 'rgba(255,200,140,.10)'; c.fillRect(0, 0, W, H); }
  },
  kitchen(c, t, o) {
    px(c, '#e8e4dc', 0, 0, W, H); for (let y = 0; y < 70; y += 8) for (let x = (y / 8 % 2) * 4; x < W; x += 8) px(c, '#d8d2c6', x, y, 7, 7);
    px(c, '#8a8f99', 0, 70, W, 38); px(c, '#6a6f79', 0, 70, W, 2);
    px(c, '#bfc3c9', 98, 12, 34, 22); px(c, '#9aa0a8', 100, 32, 30, 2); // 후드
    if (o.lit) { c.fillStyle = 'rgba(255,210,150,.10)'; c.fillRect(0, 0, W, H); }
  },
  night(c, t) {
    px(c, '#1a1c2e', 0, 0, W, H); px(c, '#2a2e4a', 0, 0, W, 60);
    px(c, '#0c0e1a', 104, 10, 30, 24); for (let k = 0; k < 6; k++) px(c, '#ffd86a', 108 + k * 4, 16 + (k % 2) * 6, 1, 1);
    c.fillStyle = 'rgba(120,160,255,.14)'; c.fillRect(0, 0, W, H);
  },
  black(c) { px(c, '#000', 0, 0, W, H); },
};
// 우영: 까무잡잡, 검은 머리, 입술 위 점. 표정이 바뀐다
const SKIN = '#c08a62', SKIN2 = '#a87450', HAIR = '#16110e';
function wooyoung(c, t, o) {
  const f = o.face || 'base', talk = o.talkUntil > t && Math.floor(t / 110) % 2, sway = Math.round(Math.sin(t / 900) * 1);
  const x = 72 + sway, y = 40;
  // 몸 (후드티)
  px(c, o.cook ? '#f2f2f2' : '#5a6270', x - 30, y + 46, 60, 30); px(c, o.cook ? '#e0e0e0' : '#4a515e', x - 30, y + 46, 60, 3);
  if (o.cook) { px(c, '#3a3a3a', x - 18, y + 50, 36, 26); px(c, '#4a4a4a', x - 16, y + 52, 32, 2); }
  px(c, SKIN2, x - 7, y + 36, 14, 12); // 목
  // 얼굴
  disc(c, x, y + 18, 20, SKIN); px(c, SKIN, x - 18, y + 18, 36, 14); disc(c, x, y + 30, 14, SKIN);
  px(c, SKIN2, x - 21, y + 20, 3, 8); px(c, SKIN2, x + 18, y + 20, 3, 8); // 귀
  // 머리
  disc(c, x, y + 6, 21, HAIR); px(c, HAIR, x - 22, y + 4, 44, 8);
  for (let k = 0; k < 7; k++) px(c, HAIR, x - 18 + k * 6, y + 12 + (k % 2) * 2, 5, 4 + (k % 3)); // 앞머리
  px(c, '#2a2220', x - 10, y - 12, 3, 4); px(c, '#2a2220', x + 6, y - 13, 2, 3); // 삐친 머리
  // 눈
  const ey = y + 24, blink = Math.floor(t / 2600) % 7 === 0 && (t % 2600) < 140;
  if (f === 'smile' || f === 'blush') { px(c, '#1b1410', x - 12, ey, 6, 1); px(c, '#1b1410', x - 13, ey + 1, 1, 1); px(c, '#1b1410', x - 6, ey + 1, 1, 1); px(c, '#1b1410', x + 6, ey, 6, 1); px(c, '#1b1410', x + 5, ey + 1, 1, 1); px(c, '#1b1410', x + 12, ey + 1, 1, 1); }
  else if (blink) { px(c, '#1b1410', x - 12, ey + 1, 6, 1); px(c, '#1b1410', x + 6, ey + 1, 6, 1); }
  else {
    const big = f === 'panic' ? 1 : 0;
    px(c, '#fff', x - 12, ey - big, 6, 4 + big); px(c, '#fff', x + 6, ey - big, 6, 4 + big);
    px(c, '#1b1410', x - 10, ey, 3, 4); px(c, '#1b1410', x + 8, ey, 3, 4);
    if (o.lit) { px(c, '#fff', x - 9, ey, 1, 1); px(c, '#fff', x + 9, ey, 1, 1); }
  }
  // 눈썹
  if (f === 'sad') { px(c, HAIR, x - 13, ey - 4, 3, 1); px(c, HAIR, x - 10, ey - 5, 4, 1); px(c, HAIR, x + 6, ey - 5, 4, 1); px(c, HAIR, x + 10, ey - 4, 3, 1); }
  else if (f === 'mad') { px(c, HAIR, x - 13, ey - 6, 3, 1); px(c, HAIR, x - 10, ey - 5, 4, 1); px(c, HAIR, x + 6, ey - 5, 4, 1); px(c, HAIR, x + 10, ey - 6, 3, 1); }
  else { px(c, HAIR, x - 13, ey - 5, 7, 1); px(c, HAIR, x + 6, ey - 5, 7, 1); }
  // 코
  px(c, SKIN2, x - 1, y + 30, 2, 3);
  // 입 + 입술 점
  const my = y + 37;
  if (talk || f === 'sing') { px(c, '#5a2018', x - 4, my - 1, 8, 4); px(c, '#c86a5a', x - 3, my + 2, 6, 1); }
  else if (f === 'smile' || f === 'blush') { px(c, '#5a2018', x - 5, my, 10, 1); px(c, '#5a2018', x - 6, my - 1, 1, 1); px(c, '#5a2018', x + 5, my - 1, 1, 1); }
  else if (f === 'sad') { px(c, '#5a2018', x - 4, my + 1, 8, 1); px(c, '#5a2018', x - 5, my + 2, 1, 1); px(c, '#5a2018', x + 4, my + 2, 1, 1); }
  else if (f === 'panic') { px(c, '#5a2018', x - 3, my - 1, 6, 4); }
  else px(c, '#7a3a2a', x - 4, my, 8, 1);
  px(c, '#3a1e12', x + 5, my - 2, 1, 1); // 점
  if (f === 'blush') { c.fillStyle = 'rgba(255,90,90,.35)'; c.fillRect(x - 16, y + 30, 6, 3); c.fillRect(x + 10, y + 30, 6, 3); }
  if (f === 'panic' || f === 'sweat') { px(c, '#9fd4ff', x + 17, y + 12 + (Math.floor(t / 200) % 3), 2, 3); }
}
function cook(c, t, o) {
  // 앞쪽 가스레인지와 프라이팬
  px(c, '#2a2a2e', 30, 92, 84, 16); px(c, '#3a3a40', 30, 92, 84, 2);
  disc(c, 72, 96, 14, '#202024'); disc(c, 72, 96, 12, '#34343a'); px(c, '#202024', 86, 95, 22, 3);
  if (o.dish === 'egg' || o.dish === 'rice') { disc(c, 70, 95, 7, '#fffaf0'); disc(c, 70, 95, 3, '#ffb21a'); }
  if (o.dish === 'rice') { for (let k = 0; k < 14; k++) px(c, '#f6f0e0', 60 + (k * 7) % 22, 90 + (k * 5) % 10, 2, 1); }
  if (o.dish === 'burnt') disc(c, 72, 96, 9, '#2a1a10');
  if (o.dish) for (let k = 0; k < 3; k++) { const s = (t / 30 + k * 17) % 30; px(c, 'rgba(255,255,255,.5)', 64 + k * 7 + Math.sin(t / 200 + k) * 2, 86 - s, 2, 2); }
}
function draw(c, t, map, o) {
  (BGS[map] || BGS.room)(c, t, o);
  if (map === 'black') return;
  if (map !== 'empty') wooyoung(c, t, { ...o, cook: map === 'kitchen' });
  if (map === 'kitchen') cook(c, t, o);
  if (o.guest) { // 화면 구석에 손 하나 (윤호)
    px(c, '#f0d8c8', 120, 88, 14, 8); px(c, '#f0d8c8', 118, 84, 4, 6); px(c, '#2f3a58', 132, 86, 12, 22);
  }
}
function Cam(stage, map, opt = {}) {
  const cv = el('canvas'); cv.width = W; cv.height = H; stage.prepend(cv);
  const c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
  const w = { map, opt, t: 0, dead: false, onTick: null };
  let last = performance.now();
  const frame = now => { if (w.dead) return; const dt = Math.min(.05, (now - last) / 1000); last = now; w.t += dt * 1000; w.onTick && w.onTick(dt); draw(c, w.t, w.map, w.opt); requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
  w.talk = ms => { w.opt.talkUntil = w.t + ms; };
  w.destroy = () => { w.dead = true; };
  return w;
}
const thumbs = {};
function thumb(map, opt = {}) {
  const key = map + JSON.stringify(opt); if (thumbs[key]) return thumbs[key];
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; draw(cv.getContext('2d'), 1000, map, { lit: map !== 'room', ...opt });
  return (thumbs[key] = cv.toDataURL());
}

/* ───────── 방송 틀 ───────── */
function frame(cls, title) {
  const n = el('div', 'app lv ' + cls);
  n.innerHTML = `<div class="lv-top"><span class="lv-live">LIVE</span><b class="lv-title">${esc(title || '')}</b><span class="lv-view"><i></i><em>0</em></span></div>
    <div class="lv-cam"><div class="lv-sub"></div><div class="lv-cap"></div><div class="lv-don"></div><div class="lv-fx"></div><div class="lv-end"></div><span class="lv-time">00:00:00</span></div>
    <div class="lv-chat"></div>`;
  return n;
}
const NAMECOL = n => ['#7ab8ff', '#ff9f7a', '#9cff8a', '#ffd86a', '#d6a0ff', '#6ae0d0', '#ff8fbf'][hash(n) % 7];
function chatLine(n, who, text, cls = '') {
  const log = $('.lv-chat', n); const p = el('p', cls, who ? `<b style="color:${who === '포도송이99' ? '#c99bff' : who === '정윤호' ? '#8fd0ff' : NAMECOL(who)}">${esc(who)}</b> ${esc(text)}` : esc(text));
  log.appendChild(p); while (log.children.length > 60) log.firstElementChild.remove(); log.scrollTop = log.scrollHeight; return p;
}
function donation(n, who, amount, msg) {
  const d = $('.lv-don', n); d.innerHTML = `<div class="dn"><small>${esc(who)}님</small><b>${won(amount)} 후원!</b>${msg ? `<p>${esc(msg)}</p>` : ''}</div>`;
  d.classList.remove('on'); void d.offsetWidth; d.classList.add('on'); sfx.don();
  chatLine(n, '', `${who}님이 ${won(amount)}을 후원했습니다${msg ? ' — ' + msg : ''}`, 'don');
  clearTimeout(d._t); d._t = setTimeout(() => d.classList.remove('on'), 3800);
}
function floaty(n, txt, cls = '') { const f = $('.lv-fx', n), s = el('span', cls, esc(txt)); s.style.left = 55 + Math.random() * 38 + '%'; f.appendChild(s); setTimeout(() => s.remove(), 2200); }
function setViewers(n, v) { $('.lv-view em', n).textContent = Math.max(0, Math.round(v)).toLocaleString(); }

/* ───────── 이야기 속 방송 장면 ───────── */
// [접속] 제목 @room | 시청자수  →  map: room / kitchen / night / black
function scene({ place, map, actors = [], opt = {} }) {
  const n = frame('story', place);
  const cam = $('.lv-cam', n);
  const o = { lit: /lit|kitchen/.test(map) || opt.lit, night: map === 'night' };
  const w = Cam(cam, map.replace('lit', '') || 'room', o);
  let viewers = 0, timeS = 0;
  const vm = actors.find(a => /^\d+$/.test(a)); if (vm) { viewers = +vm; setViewers(n, viewers); }
  w.onTick = dt => { timeS += dt * 12; const s = Math.floor(timeS); $('.lv-time', n).textContent = `00:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
  const ctl = {
    node: n, world: w,
    say(who, text) {
      if (who === '우영' || who === '우요') { const sub = $('.lv-sub', n); sub.textContent = text; sub.classList.add('on'); w.talk(400 + text.length * 70); clearTimeout(sub._t); sub._t = setTimeout(() => sub.classList.remove('on'), 2600 + text.length * 60); return; }
      chatLine(n, who, text); sfx.chat();
    },
    typing() { return () => {}; },
    sys(text) { chatLine(n, '', text, 'sys'); },
    cap(text, think) { const cap = $('.lv-cap', n); const p = el('p', think ? 'think' : ''); cap.appendChild(p); while (cap.children.length > 2) cap.firstElementChild.remove(); return p; },
    clearCap() { $('.lv-cap', n).innerHTML = ''; },
    enter(name) { chatLine(n, '', `${name}님이 입장했습니다`, 'sys'); viewers++; setViewers(n, viewers); sfx.in(); },
    leave(name) { viewers = Math.max(0, viewers - 1); setViewers(n, viewers); },
    fx(name) {
      let m;
      if ((m = name.match(/^후원\s+(\S+)\s+(\d+)\s*(.*)$/))) return donation(n, m[1], +m[2], m[3]);
      if ((m = name.match(/^시청자\s+(\d+)$/))) { viewers = +m[1]; setViewers(n, viewers); return; }
      if ((m = name.match(/^표정\s+(\S+)$/))) { w.opt.face = { 기본: 'base', 웃음: 'smile', 울상: 'sad', 당황: 'panic', 빡침: 'mad', 부끄: 'blush', 노래: 'sing', 땀: 'sweat' }[m[1]] || 'base'; return; }
      if (name === '조명') { w.opt.lit = 1; return; }
      if (name === '요리') { w.map = 'kitchen'; w.opt.lit = 1; return; }
      if (name === '계란') { w.opt.dish = 'egg'; sfx.sizzle(); return; }
      if (name === '밥') { w.opt.dish = 'rice'; sfx.sizzle(); return; }
      if (name === '탄내') { w.opt.dish = 'burnt'; return; }
      if (name === '하트') { for (let i = 0; i < 6; i++) setTimeout(() => floaty(n, '♥', 'h'), i * 120); return; }
      if (name === '노래') { w.opt.face = 'sing'; for (let i = 0; i < 5; i++) setTimeout(() => { floaty(n, pick(['♪', '♫']), 'nt'); sfx.note(pick([523, 587, 659, 784])); }, i * 300); return; }
      if (name === '손님') { w.opt.guest = 1; return; }
      if (name === '종료') { sfx.end(); n.classList.add('ended'); $('.lv-end', n).innerHTML = '<p>방송이 종료되었습니다.</p>'; $('.lv-live', n).textContent = 'OFF'; return; }
    },
    destroy() { w.destroy(); },
  };
  return ctl;
}

/* ───────── 직접 켜는 방송 ───────── */
const CROWD = ['감자튀김왕', '야간알바생', '고3탈출', '라면조아', '김치찌개', '퇴근하고싶다', '고양이집사', '새벽세시', '월급루팡', '자취9년차', '눈팅족', '흑우', '치킨은반반', '편의점털이'];
const POOL = {
  idle: ['ㅎㅇ', '방금옴', '뭐하는방송임?', '얼굴 잘생겼네', '조명 실화냐', '노잼', 'ㅋㅋㅋㅋ', '배고프다', '목소리 좋네', '여기 몇명 봄?', '구독 누름'],
  bored: ['왜 말안함??', '뭐라도하셈', '노잼 지리노', '나간다', '컨셉인가 ㅋㅋ', '방종각?'],
  happy: ['ㅋㅋㅋㅋㅋㅋ', '이 방송 뭔데 재밌냐', '친구 데려옴', '우요 미쳤다', '레전드', '클립 따야됨'],
  podo: ['조명좀 조절해라;', '그걸 왜 물어봐영', '알아서좀해라', '좀하네ㅋ', '오늘은 괜찮네', '편집 좀 배워라', '말 좀 해 말'],
  yunho: ['…', '잘생겼어요', '맛있겠다', '나도 해 줘'],
};
const Q = [
  { q: '뭐 잘함?', a: [['요리 조금 해요', 8], ['잘하는 거 없는데요…', -4], ['얼굴?', 5]] },
  { q: '나이 몇임', a: [['스물넷이요', 4], ['비밀이에요', -2], ['님 몇 살인데요', 6]] },
  { q: '여친 있음?', a: [['없어요', 3], ['님은요?', 6], ['…그런 거 묻지 마세요', -5]] },
  { q: '방송 왜 함?', a: [['알바 잘려서요', 8], ['돈 벌려고요', 2], ['외로워서…', 5]] },
  { q: '게임 안함?', a: [['컴이 없어요', 6], ['폰겜은 해요', 1], ['다음에요', -3]] },
  { q: '노래 한 곡 ㄱ', a: [['(노래한다)', 0, 'sing'], ['목 쉬었어요', -4], ['후원하면요', 3]] },
  { q: '자취 몇 년차?', a: [['7년이요', 5], ['열일곱부터요', 7], ['그건 왜요', -3]] },
  { q: '반말 해도 됨?', a: [['네 편하게', 4], ['존대 써 주세요', -2], ['저도 반말할게요', 6]] },
];
const RECIPE = [['밥', '찬밥 한 공기'], ['계란', '계란 프라이'], ['간장', '간장 한 숟갈'], ['버터', '버터 조금'], ['참기름', '참기름 두 방울'], ['김가루', '김가루']];
const TITLES = [
  { t: '오늘은 소통만.....', k: 'talk', v: 4, m: 0 },
  { t: '자취생 오천원 요리', k: 'cook', v: 7, m: 5, need: 2 },
  { t: '노래 신청 받아요', k: 'sing', v: 6, m: 0 },
  { t: '인생역전 썰 풀기 (진짜임)', k: 'aggro', v: 12, m: -10 },
];
function play({ ch = 1, done, onHome, toast, onEarn }) {
  const SAVE = 'wooyo.live.v1';
  const sv = (() => { try { return JSON.parse(localStorage.getItem(SAVE)) || {}; } catch { return {}; } })();
  const put = () => { try { localStorage.setItem(SAVE, JSON.stringify(sv)); } catch {} };
  sv.fame = sv.fame || 0; sv.n = sv.n || 0; sv.total = sv.total || 0; sv.best = sv.best || 0; sv.light = sv.light || 0;
  const n = frame('play', '방송 준비 중');
  n.insertAdjacentHTML('afterbegin', `<header class="lv-hd"><button class="lv-x" data-x="home">홈</button><span>우요 · 방송 ${sv.n}회 · 누적 ${won(sv.total)}</span><button class="lv-snd" data-x="snd">${MUTE() ? '소리 끔' : '소리 켬'}</button></header>`);
  n.insertAdjacentHTML('beforeend', `<div class="lv-bar"><span>분위기</span><i class="mood"><i></i></i><span class="lv-earn">0원</span></div>
    <div class="lv-act"></div>
    <form class="lv-in"><input maxlength="40" placeholder="채팅에 말하기 (우요로)" autocomplete="off" enterkeyhint="send"><button>말하기</button></form>`);
  const cam = $('.lv-cam', n);
  const w = Cam(cam, 'room', { lit: !!sv.light, face: 'base' });
  const ctl = { node: n, destroy: () => { w.destroy(); clearTimers(); } };
  const act = $('.lv-act', n);
  let on = false, mood = 50, viewers = 0, peak = 0, earn = 0, clock = 0, nextChat = 0, quiet = 0, nextQ = 6, busy = false, liveTitle = null, timers = [], said = 0;
  const T = (f, ms) => { const id = setTimeout(() => !w.dead && f(), ms); timers.push(id); return id; };
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  const sub = text => { const s = $('.lv-sub', n); s.textContent = text; s.classList.add('on'); w.talk(300 + text.length * 60); clearTimeout(s._t); s._t = setTimeout(() => s.classList.remove('on'), 2200 + text.length * 50); };
  const setMood = d => { mood = Math.max(0, Math.min(100, mood + d)); $('.mood i', n).style.width = mood + '%'; $('.mood i', n).style.background = mood > 66 ? '#6aff8a' : mood > 33 ? '#ffd86a' : '#ff6a6a';
    if (d >= 6) { w.opt.face = 'smile'; T(() => w.opt.face = 'base', 1600); floaty(n, '♥', 'h'); } if (d <= -5) { w.opt.face = 'sweat'; T(() => w.opt.face = 'base', 1600); } };
  const give = (who, amt, msg) => { donation(n, who, amt, msg); earn += amt; $('.lv-earn', n).textContent = won(earn); w.opt.face = 'smile'; T(() => w.opt.face = 'base', 2000); };

  /* 방송 전: 제목 고르기 */
  function setup() {
    act.innerHTML = `<p class="lv-tip">방송 제목을 고르세요</p>` + TITLES.map((t, i) => `<button data-t="${i}" ${t.need && ch < t.need ? 'disabled' : ''}>${esc(t.t)}${t.need && ch < t.need ? ' · 2장부터' : ''}</button>`).join('') +
      (sv.light ? '' : `<button data-x="light" class="sub">다이소 조명 사기 (3,000원)</button>`);
    $('.lv-sub', n).textContent = ''; if (!setup.done) { setup.done = 1; chatLine(n, '', sv.n ? `지난 방송 최고 시청자 ${sv.best}명. 오늘은?` : '첫 방송. 일단 켜 보자.', 'sys'); }
  }
  function start(t) {
    liveTitle = t; on = true; sv.n++; put(); $('.lv-hd span', n).textContent = `우요 · ${sv.n}번째 방송 · 누적 ${won(sv.total)}`; $('.lv-title', n).textContent = t.t; n.classList.add('on');
    mood = 50 + t.m; setMood(0); viewers = 0;
    act.innerHTML = `<button data-a="talk">소통하기</button><button data-a="sing">노래</button><button data-a="cook" ${ch < 2 ? 'disabled' : ''}>요리</button><button data-a="thanks">감사 인사</button><button data-a="end" class="sub">방송 종료</button>`;
    chatLine(n, '', '방송을 시작했습니다. 시청자를 기다리는 중…', 'sys');
    if (t.k === 'aggro') T(() => { msg('흑우', '썰 언제 품?'); msg('고3탈출', '인생역전 했음?'); }, 4000);
    if (t.k === 'cook') T(() => { w.map = 'kitchen'; w.opt.lit = 1; }, 300);
  }
  function msg(who, text) { chatLine(n, who, text); sfx.chat(); }
  w.onTick = dt => {
    if (!on) return;
    clock += dt; const s = Math.floor(clock * 30); $('.lv-time', n).textContent = `0${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    // 시청자: 제목 · 유명도 · 분위기에 따라
    const target = liveTitle.v + sv.fame * 1.5 + (mood - 50) / 4 + (sv.light ? 3 : 0);
    if (Math.random() < dt * 1.2) { const d = Math.sign(target - viewers + (Math.random() - .5) * 3); if (d > 0) { viewers++; if (Math.random() < .4) chatLine(n, '', `${pick(CROWD)}님이 입장했습니다`, 'sys'); } else if (d < 0 && viewers > 0) viewers--; setViewers(n, viewers); peak = Math.max(peak, viewers); }
    // 가만히 있으면 지루해한다
    quiet += dt; if (quiet > 9 && !busy) { quiet = 4; setMood(-6); msg(pick(CROWD), pick(POOL.bored)); }
    if (clock > nextChat && viewers > 0) {
      nextChat = clock + 1.6 + Math.random() * 2.4;
      const r = Math.random();
      if (r < .18) msg('포도송이99', pick(POOL.podo));
      else if (r < .24 && ch >= 3) msg('정윤호', pick(done ? ['우영아 밥은', '오늘 몇 시에 끝나', '잘생겼어요', '…'] : POOL.yunho));
      else msg(pick(CROWD), pick(mood > 66 ? POOL.happy : mood < 33 ? POOL.bored : POOL.idle));
      if (mood > 60 && Math.random() < .12 + mood / 600) give(Math.random() < .35 ? '포도송이99' : pick(CROWD), pick([1000, 1000, 2000, 3000, 5000, 10000]), pick(['', '재밌어요', '조명값', '밥 사드세요', '노래 한 곡 더', '구독함']));
    }
    if (clock > nextQ && !busy && viewers > 1) { nextQ = clock + 10 + Math.random() * 8; question(); }
    if (clock > 150 && !busy) end('시간이 늦었다. 오늘은 여기까지.');
  };
  function question() {
    const q = pick(Q), who = Math.random() < .3 ? '포도송이99' : pick(CROWD); msg(who, q.q); busy = true;
    const card = el('div', 'lv-q', `<small>${esc(who)}의 질문</small><b>${esc(q.q)}</b>${q.a.map((a, i) => `<button data-q="${i}">${esc(a[0])}</button>`).join('')}<i class="tm"></i>`);
    cam.appendChild(card);
    const to = T(() => { card.remove(); busy = false; setMood(-8); msg(who, '읽씹 ㅋㅋ'); sfx.bad(); }, 8000);
    card.addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; e.stopPropagation(); clearTimeout(to); card.remove(); busy = false; quiet = 0;
      const a = q.a[+b.dataset.q]; sub(a[0].replace(/[()]/g, '')); if (a[2] === 'sing') return sing(); setMood(a[1]); a[1] > 0 ? sfx.good() : sfx.bad();
      T(() => msg(pick(CROWD), a[1] > 4 ? pick(['ㅋㅋㅋㅋㅋ', '오 솔직', '센스 뭐임']) : a[1] < 0 ? pick(['노잼', '갑분싸', ';;']) : pick(['ㅇㅇ', '그렇구나'])), 900); });
  }
  /* 노래: 동그라미가 줄어들어 테두리에 닿을 때 누르기 */
  function sing() {
    busy = true; quiet = 0; w.opt.face = 'sing'; sub('그럼… 한 곡 할게요');
    const g = el('div', 'lv-game', '<p>원이 테두리에 닿을 때 눌러요</p><div class="ring"><i></i></div><b class="sc"></b>'); cam.appendChild(g);
    const notes = [523, 587, 659, 784, 659, 587, 523, 784]; let k = 0, hit = 0, t0 = 0, dur = 1100;
    const ring = $('.ring i', g);
    const next = () => { if (k >= notes.length) return finish(); t0 = performance.now(); ring.style.transition = 'none'; ring.style.transform = 'scale(2.6)'; void ring.offsetWidth; ring.style.transition = `transform ${dur}ms linear`; ring.style.transform = 'scale(1)'; g._miss = T(() => { $('.sc', g).textContent = '놓침'; k++; next(); }, dur + 260); };
    g.addEventListener('click', e => { e.stopPropagation(); const d = Math.abs(performance.now() - t0 - dur); clearTimeout(g._miss);
      if (d < 140) { hit++; sfx.note(notes[k]); floaty(n, '♪', 'nt'); $('.sc', g).textContent = d < 60 ? '완벽!' : '좋아요'; } else { sfx.bad(); $('.sc', g).textContent = '삑사리'; }
      k++; T(next, 250); });
    const finish = () => { g.remove(); busy = false; w.opt.face = 'base';
      if (hit >= 6) { setMood(18); msg('포도송이99', '노래는 좀 하네'); T(() => give(pick(['포도송이99', pick(CROWD)]), hit === 8 ? 10000 : 3000, '노래 잘하네'), 900); }
      else if (hit >= 3) { setMood(6); msg(pick(CROWD), '나쁘지 않음'); } else { setMood(-10); msg(pick(CROWD), '귀 터짐 ㅋㅋㅋ'); } };
    T(next, 700);
  }
  /* 요리: 간장계란밥. 순서대로 넣고, 계란은 반숙에서 멈추기 */
  function cookGame() {
    busy = true; quiet = 0; w.map = 'kitchen'; w.opt.lit = 1; w.opt.dish = null; sub('자취생 최애 요리, 간장계란밥 갑니다');
    const order = RECIPE.map(r => r[0]); const shuffled = order.slice().sort(() => Math.random() - .5); let k = 0, mistakes = 0;
    const g = el('div', 'lv-game cook', `<p>순서대로 넣어요: <b>${order.join(' → ')}</b></p><div class="ings">${shuffled.map(x => `<button data-i="${x}">${x}</button>`).join('')}</div><div class="gauge" hidden><i class="zone"></i><i class="pin"></i></div><b class="sc"></b>`);
    cam.appendChild(g);
    let gaugeOn = false, gx = 0, gd = 1, raf;
    const pin = $('.pin', g);
    const runGauge = () => { gx += gd * 1.6; if (gx > 100 || gx < 0) gd *= -1; pin.style.left = gx + '%'; raf = requestAnimationFrame(runGauge); };
    g.addEventListener('click', e => {
      e.stopPropagation();
      if (gaugeOn) { cancelAnimationFrame(raf); gaugeOn = false; $('.gauge', g).hidden = true;
        if (gx > 40 && gx < 62) { $('.sc', g).textContent = '완벽한 반숙!'; sfx.good(); setMood(8); } else { $('.sc', g).textContent = gx >= 62 ? '탔다…' : '날계란…'; mistakes++; sfx.bad(); if (gx >= 62) w.opt.dish = 'burnt'; msg(pick(CROWD), gx >= 62 ? '탄내 여기까지 남' : '살모넬라균 ㄷㄷ'); }
        k++; return; }
      const b = e.target.closest('[data-i]'); if (!b) return;
      if (b.dataset.i !== order[k]) { mistakes++; sfx.bad(); $('.sc', g).textContent = `지금은 ${order[k]} 차례`; msg('포도송이99', pick(['순서 실화냐', '레시피 보고 하셈'])); setMood(-3); return; }
      b.disabled = true; sfx.tap(); sfx.sizzle();
      if (order[k] === '밥') w.opt.dish = w.opt.dish === 'burnt' ? 'burnt' : 'rice';
      if (order[k] === '계란') { w.opt.dish = 'egg'; gaugeOn = true; gx = 0; $('.gauge', g).hidden = false; $('.sc', g).textContent = '노른자가 반숙일 때 화면을 눌러요!'; runGauge(); return; }
      k++; $('.sc', g).textContent = `${b.dataset.i} 넣었다`;
      if (k >= order.length) { g.remove(); busy = false; w.opt.dish = w.opt.dish === 'burnt' ? 'burnt' : 'rice';
        if (mistakes === 0) { sub('완성! 이게 진짜 맛있거든요'); setMood(20); msg('포도송이99', '좀하네ㅋ'); T(() => give('포도송이99', 10000, '자취생요리?? 같은 거 컨셉으로 잡아도 ㄱㅊ을듯'), 1200); }
        else if (mistakes <= 2) { sub('…먹을 만해요'); setMood(6); } else { sub('이건… 제가 먹을게요'); setMood(-6); msg(pick(CROWD), 'ㅋㅋㅋㅋㅋㅋ'); }
      }
    });
  }
  function end(why) {
    if (!on) return; on = false; clearTimers(); busy = true; sfx.end();
    $('.lv-q', cam) && $('.lv-q', cam).remove(); $('.lv-game', cam) && $('.lv-game', cam).remove();
    const fee = Math.round(earn * .3 / 10) * 10, net = earn - fee;
    sv.total += net; sv.best = Math.max(sv.best, peak); sv.fame += peak >= 10 ? 1 : 0; put();
    onEarn && net > 0 && onEarn(net);
    n.classList.add('ended'); $('.lv-live', n).textContent = 'OFF';
    $('.lv-end', n).innerHTML = `<div class="settle"><small>${esc(why || '방송이 종료되었습니다.')}</small><h3>오늘의 정산</h3>
      <p><span>최고 시청자</span><b>${peak}명</b></p><p><span>후원</span><b>${won(earn)}</b></p><p><span>수수료 30%</span><b>-${won(fee)}</b></p><p class="tot"><span>들어올 돈</span><b>${won(net)}</b></p>
      <em>${net === 0 ? '하…… 로또나 살 걸.' : net < 3000 ? `삼각김밥 ${Math.max(1, Math.floor(net / 1200))}개 값.` : net < 20000 ? '오늘 저녁은 해결.' : '꿀직장이 따로 없다.'}</em>
      <button data-x="again">다시 켜기</button></div>`;
  }
  n.addEventListener('click', e => {
    const b = e.target.closest('[data-x],[data-t],[data-a]'); if (!b) return; e.stopPropagation();
    if (b.dataset.x === 'home') { ctl.destroy(); return onHome(); }
    if (b.dataset.x === 'snd') { try { localStorage.setItem('wooyo.mute', MUTE() ? '0' : '1'); } catch {} b.textContent = MUTE() ? '소리 끔' : '소리 켬'; return; }
    if (b.dataset.x === 'light') { sv.light = 1; put(); w.opt.lit = 1; toast && toast('다이소 조명 설치. 미모가 좀 살아난다.'); return setup(); }
    if (b.dataset.x === 'again') { ctl.destroy(); const g = play({ ch, done, onHome, toast, onEarn }); g.node.classList.add('scr'); n.replaceWith(g.node); return; }
    if (b.dataset.t != null) return start(TITLES[+b.dataset.t]);
    const a = b.dataset.a; if (!on || (busy && a !== 'end')) return;
    quiet = 0;
    if (a === 'talk') { sub(pick(['오늘 알바 썰 풀어 드려요?', '다들 저녁 드셨어요?', '조명 괜찮아요?', '사장님이 크림빵 주고 잘랐어요', '로또 오천원 당첨된 썰'])); setMood(4); T(() => msg(pick(CROWD), pick(POOL.idle)), 1200); }
    if (a === 'sing') sing();
    if (a === 'cook') cookGame();
    if (a === 'thanks') { if (earn === 0) { sub('감사합… 아직 후원이 없네요'); setMood(-2); } else { sub('후원 감사합니당!!'); setMood(6); for (let i = 0; i < 4; i++) T(() => floaty(n, '♥', 'h'), i * 150); } }
    if (a === 'end') end();
  });
  $('.lv-in', n).addEventListener('submit', e => {
    e.preventDefault(); e.stopPropagation(); const i = $('input', e.target), t = i.value.trim(); if (!t) return; i.value = '';
    if (!on) return toast && toast('먼저 방송을 켜요');
    sub(t); quiet = 0; said++; setMood(t.length > 6 ? 5 : 2);
    T(() => msg(pick(Math.random() < .2 ? ['포도송이99'] : CROWD), /배고|밥/.test(t) ? '나도 배고픔' : /노래/.test(t) ? '불러봐' : /\?|요\?/.test(t) ? 'ㅇㅇ' : pick(POOL.idle)), 1100);
  });
  window.__live = { get mood() { return mood; }, get viewers() { return viewers; }, sv, end };
  setup();
  return ctl;
}

window.LIVE = window.DSG = { scene, play, thumb, W, H };
})();
