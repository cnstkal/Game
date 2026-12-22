// 안드로이드 — 미니게임 두 개. @dish 설거지(깨뜨린 수 → dish) · @run 달리기(1 혼자, 2 윤호를 업고)
window.RS_GAMES = {
  dish({ game, cover, $, brush, alive, set }) {
    return new Promise(res => {
      const cv = game('설거지 데이터 분석', '접시가 파란 칸에 왔을 때 잡으세요. 여섯 장입니다. 힘 조절이 어렵습니다.'), x = cv.getContext('2d'), P = brush(x);
      const T = ['#ffffff', '#ffd9e0', '#dbe6ff', '#fff1c8', '#ffffff', '#e2f4ea'];
      let i = 0, broke = 0, done = false, st = '', at = 0, t0 = performance.now(), kept = 0, shards = [];
      const btn = $('[data-m=hit]', cover); btn.textContent = '잡는다';
      const hud = m => { $('.gs', cover).textContent = m || `남은 접시 ${6 - i}장 · 깨진 접시 ${broke}장`; }; hud();
      const pos = now => { const v = 900 - i * 85, k = ((now - t0) % (v * 2)) / v; return 14 + (k < 1 ? k : 2 - k) * 122; };
      const end = () => { if (done) return; done = true; cover.onclick = null; removeEventListener('keydown', key); setTimeout(() => { cover.className = ''; set('dish', broke); res(); }, 900); };
      const hit = () => { if (done || st) return; const now = performance.now(), px = pos(now), ok = Math.abs(px - 75) < 13 - i * .8; at = now; dx = px; if (ok) { st = 'ok'; kept++; hud('잡았다'); } else { st = 'no'; broke++; hud('쨍그랑'); shards = Array.from({ length: 9 }, (_, k) => [px, 104, Math.cos(k * .7) * 1.6, -1.5 - Math.random() * 1.6]); } setTimeout(() => { st = ''; i++; t0 = performance.now(); if (i >= 6) { hud(broke ? `깨진 접시 ${broke}장` : '전부 무사함'); end(); } else hud(); }, 620); };
      let dx = 75; const key = e => { if (e.key === ' ') { e.preventDefault(); hit(); } }; addEventListener('keydown', key);
      cover.onclick = e => { const b = e.target.closest('[data-m]'); if (b && b.dataset.m === 'quit') { broke += 6 - i; end(); } else if (b || e.target === cv) hit(); };
      const plate = (px, py, c) => { P.disc(px, py, 10, '#b8c0e0'); P.disc(px, py - 1, 9, c); P.disc(px, py - 1, 5, '#ffffff'); P.r(px - 5, py - 6, 4, 1, '#ffffff'); };
      (function fr(now) {
        if (!alive()) { removeEventListener('keydown', key); return; }
        P.grad(0, 118, ['#f4ecf6', '#e2dcf2'], 0, 150); P.tile(0, 40, 150, 78, '#eef0ff', '#dfe4fb', 15); P.r(8, 14, 134, 4, '#b08a78'); for (let k = 0; k < kept; k++) plate(20 + k * 22, 8, T[k]);
        P.r(60, 118, 30, 5, '#6f8cff'); P.glow(75, 104, 18, '#6f8cff', .2); for (const q of [61, 87]) P.r(q, 84, 2, 34, '#6f8cff');
        P.r(0, 118, 60, 5, '#c8cde6'); P.r(90, 118, 60, 5, '#c8cde6'); P.r(0, 123, 150, 47, '#a9b2d8'); P.r(12, 130, 126, 30, '#8f9ac8'); P.r(14, 132, 122, 26, '#cfe6fb'); for (let k = 0; k < 12; k++) P.disc(20 + k * 10, 138 + Math.sin(now / 300 + k) * 2 + (k % 3) * 4, 3 + k % 3, '#ffffff');
        if (i < 6 && !done) { if (st === 'no') { for (const s of shards) { P.r(s[0], s[1], 4, 3, T[i]); s[0] += s[2]; s[1] += s[3]; s[3] += .22; } } else plate(st === 'ok' ? 75 : pos(now), st === 'ok' ? 106 - Math.min(60, (now - at) / 6) : 106, T[i]); }
        if (!done || now - at < 1200) requestAnimationFrame(fr);
      })(performance.now());
    });
  },
  run({ game, cover, $, brush, alive }, a) {
    return new Promise(res => {
      const two = a === '2', cv = game(two ? '늦지 않게' : '응급실까지 4.2km', two ? '윤호를 업었습니다. 화면을 누르면 발이 빨라집니다.' : '화면을 빠르게 눌러 달리세요.'), x = cv.getContext('2d'), P = brush(x), CAP = 18, L = two ? 100 : 125;
      let v = 7, d = 0, done = false, last = performance.now(), hot = 0, t0 = last; $('[data-m=hit]', cover).textContent = '달린다'; $('[data-m=quit]', cover).textContent = '건너뛰기';
      const s = $('.gs', cover), end = () => { if (done) return; done = true; cover.onclick = null; removeEventListener('keydown', key); s.textContent = '도착'; setTimeout(() => { cover.className = ''; res(); }, 700); };
      const hit = () => { if (done) return; v += 2.6; if (v > CAP) { v = CAP; hot = performance.now(); } }; const key = e => { if (e.key === ' ') { e.preventDefault(); hit(); } }; addEventListener('keydown', key);
      cover.onclick = e => { const b = e.target.closest('[data-m]'); if (b && b.dataset.m === 'quit') end(); else if (b || e.target === cv) hit(); };
      (function fr(now) {
        if (!alive()) { removeEventListener('keydown', key); return; }
        const dt = Math.min(50, now - last); last = now; if (!done) { v = Math.max(7, v - dt * .009); d += v * dt / 1000; } const limit = now - hot < 350;
        if (!done) s.textContent = limit ? (two ? '제어장치 작동 중. 그래도 늦지 않는다' : '제어장치 작동 중. 더 빨라지지 않습니다') : `시속 ${Math.round(v)}km · 남은 거리 ${Math.max(0, (L - d) / L * 4.2).toFixed(1)}km`;
        P.grad(0, 112, two ? ['#4a58a8', '#8f8cd8', '#ffc4b8'] : ['#1a2054', '#343c80', '#6a62a8'], 0, 150); if (!two) for (let k = 0; k < 20; k++) P.p((k * 47) % 150, (k * 31) % 70, '#ffffff'); P.disc(118, 26, 8, two ? '#ffe9c0' : '#fff6da');
        for (let k = 0; k < 8; k++) { const w = 22, px = ((k * 26 - d * 1.6) % 208 + 208) % 208 - 28, h = 26 + (k * 17) % 34; P.r(px, 112 - h, w, h, two ? '#7a78c0' : '#2a3068'); for (let q = 0; q < 6; q++) P.r(px + 3 + (q % 3) * 6, 116 - h + (q >> 1) * 8, 3, 4, (k + q) % 3 ? '#1e2450' : '#ffe0a0'); }
        P.r(0, 112, 150, 58, two ? '#6a6cb4' : '#3c4288'); P.r(0, 112, 150, 3, '#8a8ed0'); for (let k = 0; k < 6; k++) { const px = ((k * 34 - d * 7) % 204 + 204) % 204 - 30; P.r(px, 146, 18, 3, '#a8acea'); } for (let k = 0; k < 3; k++) { const px = ((k * 80 - d * 5) % 240 + 240) % 240 - 20; P.r(px, 62, 2, 52, '#20264e'); P.r(px - 4, 60, 10, 4, '#fff0c0'); P.glow(px + 1, 66, 14, '#ffe8b0', .25); }
        const f = Math.sin(d * 1.3), by = 134 - Math.abs(f) * 4, hx = 62; P.r(hx - 3 + f * 6, by, 4, 12 + Math.abs(f) * 2, '#4a5088'); P.r(hx + 1 - f * 6, by, 4, 12 + Math.abs(f) * 2, '#5a609c'); P.r(hx - 5, by - 18, 12, 20, '#eef0ff'); P.r(hx + 3 + f * 5, by - 14, 9, 4, '#dfe4fb'); P.disc(hx + 2, by - 25, 7, '#a9b4d8'); P.r(hx + 1, by - 26, 7, 7, '#f3d3c2'); P.r(hx + 5, by - 24, 2, 2, '#34386a'); P.r(hx - 4, by - 31, 12, 4, '#a9b4d8'); P.r(hx - 4, by - 19, 2, 2, limit ? '#ff5a6a' : '#5a8cff'); P.glow(hx - 3, by - 18, 7, limit ? '#ff5a6a' : '#5a8cff', .5);
        if (two) { P.r(hx - 12, by - 22, 10, 18, '#f0a596'); P.r(hx - 6, by - 20, 12, 4, '#f0a596'); P.disc(hx - 7, by - 28, 6, '#6b4a44'); P.r(hx - 6, by - 28, 5, 5, '#f3d3c2'); P.r(hx - 9, by - 5, 12, 5, '#48507e'); }
        for (let k = 0; k < Math.round(v / 3); k++) P.a(4 + (k * 37 + now / 3) % 46, by - 22 + (k * 11) % 34, 12, 1, '#ffffff', .5);
        P.r(8, 8, 134, 6, '#1a1e48'); P.r(9, 9, 132 * v / 26, 4, limit ? '#ff5a6a' : '#7fa0ff'); P.r(9 + 132 * CAP / 26, 6, 2, 10, '#ff5a6a'); P.r(8, 160, 134, 3, '#1a1e48'); P.r(8, 160, Math.min(134, 134 * d / L), 3, '#ffe0a0');
        if (d >= L) end(); if (!done || now - t0 < 200) requestAnimationFrame(fr);
      })(performance.now());
    });
  },
};
