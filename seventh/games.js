// 일곱번째 새엄마 — 미니게임. @climb 냉장고 나르기 → climb 0~2 · @grill 고기 굽기 → grill 0~8
window.RS_AUTO = { climb: () => ({ climb: 2 }), grill: () => ({ grill: 8 }) };
window.RS_GAMES = {
  climb({ game, cover, $, brush, put, who, alive, set }) {
    return new Promise(res => {
      const INK = '#35271f', cv = game('냉장고를 옥탑으로', '냉장고가 기우는 반대쪽을 눌러 균형을 잡으세요. 끝까지 오르면 성공입니다.'), g = cv.getContext('2d'), P = brush(g);
      $('.gb', cover).outerHTML = '<div class="gb g2"><button data-d="-1">← 왼쪽</button><button data-d="1">오른쪽 →</button></div><button class="gq" data-m="quit">그만하기</button>';
      const s = $('.gs', cover); let a = 0, v = .1, up = 0, drops = 0, done = false, last = performance.now(), slip = 0;
      const end = () => { if (done) return; done = true; cover.onclick = null; removeEventListener('keydown', key); const r = up < 100 ? 0 : drops === 0 ? 2 : drops < 3 ? 1 : 0; set('climb', r); s.textContent = r === 2 ? '흠집 하나 없이 도착!' : r === 1 ? '조금 찌그러졌지만 도착!' : '윤호가 한 손으로 받쳤다'; setTimeout(() => { cover.className = ''; res(); }, 1100); };
      const push = d => { if (!done) v += d * .75; }, key = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); push(d); } }; addEventListener('keydown', key);
      cover.onclick = e => { const b = e.target.closest('[data-d]'); if (b) push(+b.dataset.d); else if (e.target.closest('[data-m=quit]')) end(); };
      (function fr(now) {
        if (!alive()) { removeEventListener('keydown', key); return; }
        const dt = Math.min(.05, (now - last) / 1000); last = now;
        if (!done) { v += (a * 1.5 + Math.sin(now / 610) * .55) * dt; v *= 1 - .5 * dt; a += v * dt; if (Math.abs(a) > .62) { drops++; a = 0; v = Math.random() < .5 ? -.15 : .15; slip = now; up = Math.max(0, up - 6); if (drops >= 3) end(); } else up = Math.min(100, up + 6.4 * dt); if (!done) s.textContent = `${Math.floor(up)}% 올라감 · 부딪힌 횟수 ${drops} / 3`; if (up >= 100) end(); }
        const o = up * 4 % 16; P.grad(0, 170, ['#ffb870', '#ffd9a0', '#fff0d0'], 0, 150); P.disc(118, 28, 11, '#fff4c0');
        for (let i = 0; i < 5; i++) { const y = 40 + i * 24, x = i % 2 ? 104 : -8; P.r(x - 1, y - 1, 58, 40, INK); P.r(x, y, 56, 38, ['#d88a6a', '#8ab0a0', '#e0c080', '#a08ab0', '#c0a088'][i]); P.r(x + 18, y + 10, 14, 12, '#ffe9a8'); P.r(x + 24, y + 10, 1, 12, INK); }
         for (let i = -1; i < 12; i++) { const y = i * 16 + o; P.r(16, y, 118, 16, i % 2 ? '#c8b8a4' : '#c0ae98'); P.r(16, y, 118, 3, '#e8dcc8'); P.r(16, y + 14, 118, 2, '#8a7460'); }
        const st = done ? 1 : now / 170 | 0, hurt = now - slip < 350, by = st % 2, lift = a * 26, fc = hurt ? '놀람' : '기본'; for (const X of [36, 114]) P.a(X - 14, 137, 28, 5, '#000000', .25);
        put(g, '성화', { x: 34, y: 140 - lift, pose: 'carry', f: st % 2, face: fc }); put(g, who('윤호'), { x: 116, y: 140 + lift, pose: 'carry', f: (st + 1) % 2, face: fc, flip: true });
        g.save(); g.translate(75, 112 - by); g.rotate(a * .62); for (const [q, x, y, w, h] of [[INK, -27, -17, 54, 34], [hurt ? '#ffb0a0' : '#dcebe6', -25, -15, 50, 30], ['#ffffff', -25, -15, 50, 4], ['#b8ccc8', -25, 11, 50, 4], [INK, -9, -15, 1.5, 30], ['#6a7a78', -18, 6, 7, 2], ['#6a7a78', -4, 6, 13, 2], ['#ffcf5a', -20, -8, 6, 6], ['#e0463c', 4, -8, 8, 7]]) { g.fillStyle = q; g.fillRect(x, y, w, h); } g.restore();
        for (const [X, Y] of [[53, 116 - lift * .75], [97, 116 + lift * .75]]) { P.disc(X, Y - by, 3, INK); P.disc(X, Y - by, 2, '#f6cba8'); }
        if (hurt) for (let i = 0; i < 6; i++) P.r(75 + Math.cos(i) * 36, 110 + Math.sin(i) * 26, 4, 4, '#ffcf5a');
        P.r(5, 20, 7, 132, INK); P.r(6, 150 - up * 1.28, 5, up * 1.28 + 1, '#ffcf5a'); P.r(35, 6, 80, 7, INK); P.r(36, 7, 78, 5, '#fffaf0'); P.r(69, 7, 12, 5, '#8ad0a0'); P.r(73 + a / .62 * 36, 5, 4, 9, '#e0463c');
        if (!done || now - slip < 1000) requestAnimationFrame(fr);
      })(performance.now());
    });
  },
  grill({ game, cover, $, brush, alive, set }) {
    return new Promise(res => {
      const INK = '#35271f', N = 8, cv = game('유튜브로 배운 굽기', '고기가 노릇해지면 눌러서 접시로 옮기세요. 빨간 건 덜 익은 것, 검은 건 탄 것입니다.'), P = brush(cv.getContext('2d'));
      $('.gb', cover).outerHTML = '<button class="gq" data-m="quit">그만하기</button>';
      const s = $('.gs', cover), S = []; for (let i = 0; i < 6; i++) S.push({ x: 40 + (i % 3) * 35, y: 72 + Math.floor(i / 3) * 34, m: null });
      let ok = 0, out = 0, put = 0, done = false, pop = null, next = performance.now() + 500; const hud = m => { s.textContent = m || `접시 ${ok}점 · 남은 고기 ${N - out}점`; }; hud();
      const end = () => { if (done) return; done = true; cover.onclick = null; set('grill', ok); hud(`${N}점 중 ${ok}점 성공`); setTimeout(() => { cover.className = ''; res(); }, 1100); };
      const take = c => { const k = c.m.k; out++; if (k >= .52 && k <= .84) { ok++; pop = ['노릇!', performance.now()]; } else pop = [k < .52 ? '덜 익었다' : '탔다', performance.now()]; c.m = null; hud(pop[0]); if (out >= N) end(); };
      cover.onclick = e => { if (e.target.closest('[data-m=quit]')) return end(); if (e.target !== cv || done) return; const b = cv.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 150, y = (e.clientY - b.top) / b.height * 170; const c = S.filter(c => c.m && Math.hypot(c.x - x, c.y - y) < 21).sort((p, q) => Math.hypot(p.x - x, p.y - y) - Math.hypot(q.x - x, q.y - y))[0]; if (c) take(c); };
      let last = performance.now();
      (function fr(now) {
        if (!alive()) return; const dt = Math.min(.05, (now - last) / 1000); last = now;
        if (!done) { if (now > next && put < N) { const f = S.filter(c => !c.m); if (f.length) { f[Math.floor(Math.random() * f.length)].m = { k: 0, v: .15 + Math.random() * .07 + put * .008 }; put++; } next = now + 1050; } for (const c of S) if (c.m) { c.m.k += c.m.v * dt; if (c.m.k > 1.05) take(c); if (done) break; } }
        P.r(0, 0, 150, 170, '#b06a3a'); for (let i = 0; i < 9; i++) P.r(0, i * 20, 150, 1, '#8e5028'); P.disc(75, 89, 62, INK); P.disc(75, 89, 60, '#8a8480'); P.disc(75, 89, 54, '#3a3230'); P.glow(75, 89, 50, '#ff6a2a', .35 + Math.sin(now / 200) * .06); for (let i = -4; i <= 4; i++) P.r(75 - Math.sqrt(2700 - i * i * 144), 89 + i * 12, 2 * Math.sqrt(2700 - i * i * 144), 2, '#7a726e');
        for (const c of S) if (c.m) { const k = c.m.k, [a, b] = k < .3 ? ['#e8606a', '#ffc8c0'] : k < .52 ? ['#d8806a', '#f0c4a8'] : k <= .84 ? ['#c07a38', '#f4cf8a'] : ['#3c2a24', '#5a443c']; P.r(c.x - 14, c.y - 8, 28, 16, INK); P.r(c.x - 13, c.y - 7, 26, 14, a); P.r(c.x - 13, c.y - 3, 26, 3, b); P.r(c.x - 13, c.y + 4, 26, 1, b); if (k >= .52 && k <= .84) { P.p(c.x - 9, c.y - 6, '#fff'); P.p(c.x + 7, c.y + 2, '#fff'); } for (let i = 0; i < 2; i++) P.a(c.x - 6 + i * 9 + Math.sin(now / 200 + i) * 2, c.y - 12 - (now / 40 + i * 7) % 14, 2, 5, k > .84 ? '#201818' : '#ffffff', .55); }
        P.r(8, 3, 134, 17, INK); P.r(9, 4, 132, 15, '#fffaf0'); for (let i = 0; i < ok; i++) { P.r(14 + i * 15, 8, 12, 7, '#c07a38'); P.r(14 + i * 15, 10, 12, 2, '#f4cf8a'); }
        if (!done || now - last < 1000) requestAnimationFrame(fr);
      })(performance.now());
    });
  },
};
