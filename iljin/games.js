// 일진짱 — 연출(@sfx 효과음 글자 · @vs 대결 화면)과 미니게임(@dodge 1 특훈 / 2 결전 → dodge, dodge2 = 피한 수)
window.RS_FX = {
  async sfx({ $, esc, wait }, a) {
    const s = $('#stage'), e = document.createElement('div'); e.className = 'sfx'; e.innerHTML = `<b>${esc(a)}</b>`; e.style.setProperty('--n', Math.max(2.4, a.length)); s.appendChild(e); await wait(760); e.classList.add('off'); setTimeout(() => e.remove(), 200);
  },
  async vs({ $, esc, tap, wait }, a) {
    const [l, r, s] = a.split(' | '), [x, y] = (s || '').split(' / '), e = document.createElement('div'); e.className = 'vs'; e.innerHTML = `<div class="l"><b>${esc(l)}</b><small>${esc(x || '')}</small></div><i>VS</i><div class="r"><b>${esc(r)}</b><small>${esc(y || '')}</small></div>`; $('#stage').appendChild(e); await wait(700); await tap(); e.classList.add('off'); setTimeout(() => e.remove(), 220);
  },
};
window.RS_GAMES = {
  dodge({ game, cover, $, brush, put, who, alive, set }, a) {
    return new Promise(res => {
      const real = a === '2', N = 10, INK = '#231c30', cv = game(real ? '눈 뜨고, 어깨를 봐' : '피하기 특훈', '주먹이 날아오는 쪽을 보고, 다른 쪽으로 피하세요. 어깨가 먼저 움직입니다.'), x = cv.getContext('2d'), P = brush(x);
      $('.gb', cover).outerHTML = '<div class="gb g3"><button data-d="0">← 왼쪽</button><button data-d="1">숙이기</button><button data-d="2">오른쪽 →</button></div><button class="gq" data-m="quit">그만하기</button>';
      const s = $('.gs', cover); let n = 0, ok = 0, side = 1, mv = -1, t0 = performance.now() + 700, st = 'wait', done = false, at = 0, last = -1; const T = () => (real ? 940 : 1080) - n * (real ? 48 : 42);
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
        P.r(0, 74, 150, 96, INK); P.r(0, 76, 150, 94, real ? '#a8482f' : '#7fb0cc'); P.r(0, 76, 150, 3, real ? '#e08a5a' : '#c4e2f0'); for (let i = 0; i < 4; i++) P.r(0, 96 + i * i * 6, 150, 1, real ? '#863522' : '#6496b4');
        const wind = st === 'go' && k < .42, sx = wind ? (side === 0 ? -4 : side === 2 ? 4 : 0) * Math.sin(k / .42 * 3.14) : 0; P.a(60, 89, 30, 4, '#000000', .3); put(x, real ? '태식' : who('홍중'), { x: 75 + sx, y: 92, pose: 'fight', f: wind ? [1, 3, 2][side] : 0 });
        // 윤호 뒷모습
        const yx = 75 + (mv === 0 ? -38 : mv === 2 ? 38 : 0), yy = 171 + (st === 'hit' ? Math.sin(now / 20) * 3 : 0); P.a(yx - 16, 164, 32, 5, '#000000', .3); put(x, '윤호', { x: yx, y: yy, pose: 'back', f: mv === 1 ? 1 : 0 });
        if (st === 'go' && k > .42) { const q = (k - .42) / .58, e = q * q, fx = [18, 75, 132][side], sx = side === 1 ? 75 : fx, sy = side === 1 ? 60 : 62; fist(sx + (75 - sx) * e * (side === 1 ? 0 : 1), sy + (124 - sy) * e, 7 + e * 11); for (let i = 1; i < 4; i++) P.a(sx + (75 - sx) * e * (side === 1 ? 0 : .8) - 6, sy + (124 - sy) * e - i * 9, 12, 2, '#ffffff', .6); }
        if (st === 'hit') { for (let i = 0; i < 10; i++) { const q = i / 10 * 6.283; P.r(75 + Math.cos(q) * 16, 118 + Math.sin(q) * 13, 5, 5, i % 2 ? '#fff' : '#ffd02a'); } P.disc(75, 118, 9, '#ffffff'); } if (st === 'ok') for (let i = 0; i < 5; i++) P.r(yx - 28 + i * 13, yy - 72 - (now - at) / 30, 2, 5, '#3a90e0');
        P.r(8, 2, 134, 5, INK); P.r(9, 3, 132 * n / N, 3, '#ffd02a');
        if (!done || now - at < 1000) requestAnimationFrame(fr);
      })(performance.now());
    });
  },
};
