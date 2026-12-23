// 일진짱 — 연출(@sfx 효과음 글자 · @vs 대결 화면)과 미니게임(@dodge 1 특훈 / 2 결전 → dodge, dodge2 = 피한 수)
window.RS_FX = {
  async sfx({ $, esc, wait }, a) {
    const s = $('#stage'), e = document.createElement('div'); e.className = 'sfx'; e.innerHTML = `<b>${esc(a)}</b>`; e.style.setProperty('--n', Math.max(2.4, a.length)); s.appendChild(e); await wait(760); e.classList.add('off'); setTimeout(() => e.remove(), 200);
  },
  async vs({ $, esc, tap, wait }, a) {
    const [l, r, s] = a.split(' | '), [x, y] = (s || '').split(' / '), e = document.createElement('div'); e.className = 'vs'; e.innerHTML = `<div class="l"><b>${esc(l)}</b><small>${esc(x || '')}</small></div><i>VS</i><div class="r"><b>${esc(r)}</b><small>${esc(y || '')}</small></div>`; $('#stage').appendChild(e); await wait(700); await tap(); e.classList.add('off'); setTimeout(() => e.remove(), 220);
  },
};
// 등록된 도트로 뒷모습 만들기: 머리 윤곽과 옷은 그대로 두고, 얼굴 자리는 가마에서 내려오는 머릿결로, 앞섶은 등판으로 덮는다
function backOf(src) {
  if (!src) return null; const w = src.width, h = src.height, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(src, 0, 0); const D = g.getImageData(0, 0, w, h), d = D.data, o = new Uint8ClampedArray(d), at = (x, y) => (y * w + x) * 4, on = (x, y) => x >= 0 && x < w && o[at(x, y) + 3] > 0;
  let top = 0, cx = w >> 1; const span = y => { let a = -1, b = -1; for (let x = 0; x < w; x++) if (on(x, y)) { if (a < 0) a = x; b = x; } return [a, b]; }; while (span(top)[1] - span(top)[0] < 60) top++; { const [a, b] = span(top + 40); cx = (a + b) >> 1; }
  const set = (x, y, q) => { const i = at(x, y); for (let k = 0; k < 3; k++) d[i + k] = q[k]; d[i + 3] = 255; }, get = (x, y) => { const i = at(x, y); return [o[i], o[i + 1], o[i + 2]]; };
  const T = [[44, 32, 38], [84, 58, 52], [116, 80, 64], [146, 104, 80], [186, 140, 106]], J = get(cx - 56, Math.min(h - 8, top + 160)), dk = J.map(v => v * .7), lt = J.map(v => Math.min(255, v * 1.25)), nape = top + 96;
  for (let y = nape - 12; y < h; y++) { const half = y < nape + 6 ? 21 : Math.min(62, 25 + (y - nape - 6) * 1.7); for (let x = Math.round(cx - half); x <= cx + half; x++) if (y < nape + 6 || on(x, y)) set(x, y, y < nape + 6 ? (Math.abs(x - cx) > half - 1.5 ? T[0] : x > cx + 9 ? [214, 172, 156] : [240, 208, 192]) : y < nape + 8 ? T[0] : y < nape + 17 ? (y === nape + 16 ? dk : lt) : Math.abs(x - cx) < 1 ? dk : J); }
  // 머리: 앞모습 머리는 지우고 둥근 뒤통수를 새로 그린다
  for (let y = 0; y < nape - 12; y++) for (let x = 0; x < w; x++) if (y < top + 84 || Math.abs(x - cx) < 60) d[at(x, y) + 3] = 0;
  for (let y = nape - 26; y < nape - 11; y++) for (let x = cx - 21; x <= cx + 21; x++) set(x, y, Math.abs(x - cx) > 19 ? T[0] : [214, 172, 156]);
  for (const m of [-1, 1]) for (let y = 0; y < 19; y++) { const n = 9 - Math.abs(y - 7) * .45; for (let x = -4; x < n; x++) { const X = cx + m * (45 + x); if (X > 0 && X < w) set(X, top + 54 + y, x > n - 1.6 || y === 0 || y === 18 ? T[0] : x < 3 ? [206, 158, 142] : [240, 208, 192]); } }
  const ox = cx - 4, oy = top + 20, H = 92, tuft = q => Math.abs(((q * 2.7) % 1 + 1) % 1 - .5) * 2;
  const inn = (x, y) => { const r = y - top, dx = x - cx; if (r < 2) return false; const up = r < 46, e = up ? Math.hypot(dx / 50, (r - 46) / 44) : Math.hypot(dx / (50 - (r - 46) * .1), (r - 46) / (H - 46)), a = Math.atan2(dx, r - 46); return e < 1 - (up ? .05 : .13) * tuft(a * (up ? 1.6 : 2.4) + .3); };
  for (let y = Math.max(0, top); y < top + H + 2; y++) for (let x = cx - 54; x <= cx + 54; x++) {
    if (!inn(x, y)) continue; const dx = x - ox, dy = y - oy, q = Math.atan2(dx, dy + 5), l = Math.hypot(dx, dy), v = q + Math.sin(l * .05) * .16, n = Math.sin(v * 17) + Math.sin(v * 31 + 1.3) * .6;
    let k = n > .75 ? 3 : n > -.7 ? 2 : 1; const ring = 30 + Math.sin(v * 9) * 3; if (Math.abs(l - ring) < 4 && n > -.2) k = 4; if (y - top > 66) k = Math.max(1, k - 1); if (n < -1.3 && l > 14) k = 0;
    set(x, y, !inn(x - 2, y) || !inn(x + 2, y) || !inn(x, y - 2) || !inn(x, y + 2) ? T[0] : T[k]);
  }
  g.putImageData(D, 0, 0); return c;
}
window.RS_GAMES = {
  dodge({ game, cover, $, brush, put, frame, who, alive, set }, a) {
    return new Promise(res => {
      const real = a === '2', N = 10, INK = '#231c30', cv = game(real ? '눈 뜨고, 어깨를 봐' : '피하기 특훈', '주먹이 날아오는 쪽을 보고, 다른 쪽으로 피하세요. 어깨가 먼저 움직입니다.'), x = cv.getContext('2d'), P = brush(x);
      $('.gb', cover).outerHTML = '<div class="gb g3"><button data-d="0">← 왼쪽</button><button data-d="1">숙이기</button><button data-d="2">오른쪽 →</button></div><button class="gq" data-m="quit">그만하기</button>';
      const s = $('.gs', cover); let me = null, n = 0, ok = 0, side = 1, mv = -1, t0 = performance.now() + 700, st = 'wait', done = false, at = 0, last = -1; const T = () => (real ? 940 : 1080) - n * (real ? 48 : 42);
      const next = () => { side = Math.floor(Math.random() * 3); if (side === last && Math.random() < .5) side = (side + 1) % 3; last = side; mv = -1; st = 'go'; t0 = performance.now(); }; const hud = m => { s.textContent = m || `${n + 1} / ${N} · 피한 횟수 ${ok}`; };
      const end = () => { if (done) return; done = true; cover.onclick = null; removeEventListener('keydown', key); set(real ? 'dodge2' : 'dodge', ok); hud(`${N}번 중 ${ok}번 피했다`); setTimeout(() => { cover.className = ''; res(); }, 1000); };
      const act = d => { if (done || st !== 'go' || mv >= 0) return; mv = d; }; const key = e => { const d = { ArrowLeft: 0, ArrowDown: 1, ArrowRight: 2 }[e.key]; if (d != null) { e.preventDefault(); act(d); } }; addEventListener('keydown', key); hud('준비');
      cover.onclick = e => { const b = e.target.closest('[data-d]'); if (b) act(+b.dataset.d); else if (e.target.closest('[data-m=quit]')) end(); };
      const fist = (px, py, r) => { P.disc(px, py, r + 1, INK); P.disc(px, py, r, '#ffe0d0'); for (let i = 0; i < 4; i++) P.r(px - r * .7 + i * r * .38, py - r * .5, 1, r * .7, '#c88a78'); P.r(px - r * .8, py + r * .3, r * 1.4, 1, '#c88a78'); };
      (function fr(now) {
        if (!alive()) { removeEventListener('keydown', key); return; }
        const k = st === 'go' ? (now - t0) / T() : 0;
        if (st === 'wait' && now > t0 && !done) next();
        if (st === 'go' && k >= 1) { const hit = side === 0 ? mv !== 2 && mv !== 1 : side === 2 ? mv !== 0 && mv !== 1 : mv !== 0 && mv !== 2; at = now; st = hit ? 'hit' : 'ok'; if (!hit) ok++; n++; if (n >= N) end(); else { hud(hit ? '맞았다' : '피했다!'); setTimeout(() => { if (!done) { st = 'wait'; t0 = performance.now() + 120; hud(); } }, 420); } }
        // 배경: 집중선
        P.r(0, 0, 150, 170, real ? '#ffb46a' : '#cfeafc'); for (let i = 0; i < 30; i++) { const q = i / 30 * 6.283 + (real ? now / 9000 : 0); for (let r = 58; r < 130; r += 3) P.r(75 + Math.cos(q) * r, 78 + Math.sin(q) * r, r * .05, r * .05, real ? '#e0563c' : '#8fc8ea'); }
        // 상대
        const sh = st === 'go' && k < .42 ? Math.sin(k / .42 * 3.14) : 0; put(x, real ? '태식' : who('홍중'), { x: 75 + (side === 0 ? -7 : side === 2 ? 7 : 0) * sh, y: 12 + (side === 1 ? 9 * sh : 0), w: 118, face: '기본', rot: (side === 0 ? -.09 : side === 2 ? .09 : 0) * sh });
        P.r(0, 112, 150, 58, INK); P.r(0, 114, 150, 56, real ? '#a8482f' : '#7fb0cc'); P.r(0, 114, 150, 3, real ? '#e08a5a' : '#c4e2f0'); for (let i = 0; i < 6; i++) P.r(i * 28 + 6, 117, 2, 53, real ? '#863522' : '#6496b4');
        // 윤호 뒷모습
        if (!me) me = backOf(frame('윤호')); const m = mv < 0 ? 0 : 1, yx = 75 + (mv === 0 ? -36 : mv === 2 ? 36 : 0) * m, yy = 170 + (mv === 1 ? 24 : 0) * m + (st === 'hit' ? Math.sin(now / 20) * 3 : 0); if (me) put(x, me, { x: yx, y: yy - 70, w: 84, rot: (yx - 75) * .003 });
        if (st === 'go' && k > .42) { const q = (k - .42) / .58, e = q * q, fx = [18, 75, 132][side], sx = side === 1 ? 75 : fx, sy = side === 1 ? 70 : 88; fist(sx + (75 - sx) * e * (side === 1 ? 0 : 1), sy + (124 - sy) * e, 7 + e * 11); for (let i = 1; i < 4; i++) P.a(sx + (75 - sx) * e * (side === 1 ? 0 : .8) - 6, sy + (124 - sy) * e - i * 9, 12, 2, '#ffffff', .6); }
        if (st === 'hit') { for (let i = 0; i < 10; i++) { const q = i / 10 * 6.283; P.r(75 + Math.cos(q) * 16, 118 + Math.sin(q) * 13, 5, 5, i % 2 ? '#fff' : '#ffd02a'); } P.disc(75, 118, 9, '#ffffff'); } if (st === 'ok') for (let i = 0; i < 5; i++) P.r(yx - 28 + i * 13, yy - 72 - (now - at) / 30, 2, 5, '#3a90e0');
        P.r(8, 6, 134, 5, INK); P.r(9, 7, 132 * n / N, 3, '#ffd02a');
        if (!done || now - at < 1000) requestAnimationFrame(fr);
      })(performance.now());
    });
  },
};
