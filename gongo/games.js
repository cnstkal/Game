// 광석공고 배움 동아리 — 미니게임. @snack 몰래 먹기 0~10 · @exam 시험 0~6 · @sing 노래 0~100 · @dict 받아쓰기 0~7 · @dice 교내 방송 뽑기
{
const INK = '#16181d', rnd = n => Math.floor(Math.random() * n), mix = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(v => v[1]);
window.RS_AUTO = { dice: () => ({ dice: 1 + rnd(6) }), snack: () => ({ snack: 7 }), exam: () => ({ exam: 4 }), sing: () => ({ sing: 80 }), dict: () => ({ dict: 6 }) };
const quiz = (key, title, tip, Q, end) => ({ game, cover, $, alive, set }) => new Promise(res => {
  game(title, tip); const cv = $('canvas', cover), gb = $('.gb', cover), gs = $('.gs', cover); const q = document.createElement('div'); q.className = 'qz'; cv.replaceWith(q); gb.className = 'gv';
  const L = mix(Q).slice(0, key === 'exam' ? 6 : 7); let i = 0, ok = 0, busy = false;
  const fin = () => { busy = true; cover.onclick = null; set(key, ok); gs.textContent = end(ok, L.length); setTimeout(() => { if (alive()) cover.className = ''; res(); }, 1500); };
  const show = () => { q.innerHTML = `<small>${i + 1} / ${L.length}</small><b>${L[i][0]}</b>`; gs.textContent = `맞힌 문제 ${ok}개`; gb.innerHTML = mix(L[i][1].map((t, k) => [t, k])).map(([t, k]) => `<button data-k="${k}">${t}</button>`).join('') + '<button class="gq" data-m="quit">그만하기</button>'; };
  show(); cover.onclick = e => { const b = e.target.closest('button'); if (!b || busy) return; if (b.dataset.m) return fin(); busy = true; const good = b.dataset.k === '0'; if (good) ok++; b.className = good ? 'ok' : 'no'; if (!good) $('[data-k="0"]', gb).className = 'ok'; gs.textContent = good ? '딩동댕' : '땡'; setTimeout(() => { if (!alive()) return; busy = false; if (++i < L.length) show(); else fin(); }, good ? 550 : 1000); };
});
window.RS_GAMES = {
  async dice({ set }) { set('dice', 1 + rnd(6)); },
  exam: quiz('exam', '중간고사', '배움 동아리의 명예가 걸린 시험입니다. 알맞은 답을 고르세요.', [
    ['3/4 ÷ 1/2 의 값은?', ['3/2', '3/8', '염소']], ['훈민정음을 만든 왕은?', ['세종', '태조', '교장 선생님']], ['용접할 때 반드시 써야 하는 것은?', ['보안면', '선글라스', '오토바이 헬멧']], ['지렁이는 어떤 동물인가?', ['환형동물', '절지동물', '파충류']],
    ['"library" 의 뜻은?', ['도서관', '자유', '간']], ['물의 끓는점은? (1기압)', ['100℃', '90℃', '성화 선배']], ['다음 중 가장 큰 수는?', ['0.7', '2/3', '0.69']], ['시 「진달래꽃」을 쓴 사람은?', ['김소월', '윤동주', '송은석']], ['직각삼각형에서 가장 긴 변은?', ['빗변', '밑변', '똥변']], ['"졸다"의 반대말로 알맞은 것은?', ['깨어 있다', '자다', '눕다']],
  ], (n, m) => `${m}문제 중 ${n}개. 교실에서 끝까지 푼 사람은 원빈뿐이다`),
  dict: quiz('dict', '받아쓰기', '바르게 쓴 쪽을 고르세요. 은석이 정답지를 들고 있습니다.', [
    ['다쳤을 때', ['괜찮아', '괜찬아', '갠찮아']], ['분식집 메뉴판', ['떡볶이', '떡볶기', '떡뽂이']], ['오랜만에 만났을 때', ['오랜만이야', '오랫만이야']], ['며칠이 지났나', ['며칠', '몇일']], ['약속할 때', ['이따가 봐', '있다가 봐']], ['김치로 끓인다', ['김치찌개', '김치찌게']], ['지각한 이유', ['왠지 늦었다', '웬지 늦었다']], ['성화 선배 앞에서', ['안 돼요', '안 되요']], ['윤호의 약속', ['금방 갈게', '금방 갈께']], ['발표를 앞두고', ['설렌다', '설레인다']], ['문을 닫을 때', ['문 잠갔어', '문 잠궜어']],
  ], (n, m) => `${m}개 중 ${n}개!`),
  snack({ game, cover, $, brush, alive, set }) {
    return new Promise(res => {
      const cv = game('성화가 잘 때만', '버튼을 누르고 있으면 과자를 먹습니다. 성화가 뒤척이면 얼른 손을 떼세요. 눈을 떴을 때 먹고 있으면 들킵니다.'), P = brush(cv.getContext('2d')); $('[data-m=hit]', cover).textContent = '꾹 눌러 먹기';
      const hit = $('[data-m=hit]', cover), s = $('.gs', cover); let n = 0, k = 0, life = 3, eat = false, st = 'sleep', until = performance.now() + 2200, last = performance.now(), T = last + 28000, done = false, shock = 0;
      const hud = () => { s.textContent = `먹은 과자 ${n} / 10 · 들킬 수 있는 횟수 ${life}`; }; hud();
      const off = () => { eat = false; }, on = e => { e.preventDefault(); if (!done) eat = true; };
      const kd = e => { if (e.key === ' ') { e.preventDefault(); eat = e.type === 'keydown' && !done; } };
      hit.addEventListener('pointerdown', on); for (const v of ['pointerup', 'pointercancel']) addEventListener(v, off); addEventListener('keydown', kd); addEventListener('keyup', kd); hit.oncontextmenu = e => e.preventDefault(); hit.style.touchAction = 'none'; hit.style.userSelect = hit.style.webkitUserSelect = 'none';
      const clean = () => { for (const v of ['pointerup', 'pointercancel']) removeEventListener(v, off); removeEventListener('keydown', kd); removeEventListener('keyup', kd); };
      const end = m => { if (done) return; done = true; eat = false; clean(); cover.onclick = null; set('snack', n); s.textContent = m; setTimeout(() => { if (alive()) cover.className = ''; res(); }, 1200); };
      cover.onclick = e => { if (e.target.closest('[data-m=quit]')) end('봉지를 도로 밀어 넣었다'); };
      (function fr(now) {
        if (!alive()) return clean(); const dt = Math.min(.05, (now - last) / 1000); last = now;
        if (!done) {
          if (now > until) { if (st === 'sleep') { st = 'stir'; until = now + 620; } else if (st === 'stir') { st = Math.random() < .75 ? 'awake' : 'sleep'; until = now + (st === 'awake' ? 1100 : 1300 + Math.random() * 1200); } else { st = 'sleep'; until = now + 1200 + Math.random() * 2200; } }
          if (eat) { if (st === 'awake') { life--; eat = false; shock = now; hud(); if (life <= 0) end('들켰다!'); } else { k += dt * 1.15; if (k >= 1) { k = 0; n++; hud(); if (n >= 10) end('한 봉지 완식!'); } } }
          if (now > T) end('성화가 기지개를 켠다. 여기까지!');
        }
        P.r(0, 0, 150, 170, '#e9dfc6'); for (let i = 0; i < 6; i++) P.r(0, i * 18, 150, 1, '#d8ccb0'); P.r(12, 10, 44, 34, INK); P.r(14, 12, 40, 30, '#9fd0ea'); P.r(33, 12, 2, 30, INK); P.r(66, 12, 72, 30, INK); P.r(68, 14, 68, 26, '#2f5a4a'); P.r(74, 20, 34, 2, '#cfe4d8'); P.r(74, 26, 24, 2, '#cfe4d8');
        P.r(0, 112, 150, 58, INK); P.r(0, 114, 150, 56, '#c08a50'); for (let y = 122; y < 170; y += 11) P.r(0, y, 150, 1, '#a87440');
        const b = st === 'sleep' ? Math.sin(now / 500) * 1.5 : 0, jx = st === 'stir' ? Math.sin(now / 35) * 1.5 : 0, X = 75 + jx, up = st === 'awake' ? -14 : 0;
        P.r(X - 36, 92 + b, 72, 24, INK); P.r(X - 34, 94 + b, 68, 22, '#2c3850'); P.r(X - 34, 110, 68, 7, '#3a4866'); // 엎드린 몸
        P.r(X - 23, 62 + b + up, 46, 42, INK); P.r(X - 21, 64 + b + up, 42, 38, '#e8bb98'); P.r(X - 23, 60 + b + up, 46, 16, '#1c1b22'); P.r(X - 25, 66 + b + up, 6, 20, '#1c1b22'); P.r(X + 19, 66 + b + up, 6, 20, '#1c1b22'); P.r(X - 12, 63 + b + up, 14, 2, '#4a4a5c');
        const ey = 85 + b + up; if (st === 'awake') { for (const q of [-13, 7]) { P.r(X + q, ey - 3, 8, 7, '#fff'); P.r(X + q + 2, ey - 3, 4, 7, INK); P.r(X + q - 1, ey - 5, 10, 2, INK); } P.r(X - 14, ey - 9, 9, 2, INK); P.r(X + 6, ey - 9, 9, 2, INK); P.r(X - 4, ey + 10, 8, 2, '#8a4a3a'); } else { P.r(X - 13, ey, 8, 2, INK); P.r(X + 6, ey, 8, 2, INK); P.r(X - 2, ey + 9, 4, 2, '#8a4a3a'); if (st === 'sleep') for (let i = 0; i < 3; i++) { const z = (now / 900 + i / 3) % 1; P.a(X + 26 + i * 6, 66 - z * 26, 6, 1, '#2b5fc4', 1 - z); P.a(X + 29 + i * 6, 68 - z * 26, 2, 2, '#2b5fc4', 1 - z); P.a(X + 26 + i * 6, 71 - z * 26, 6, 1, '#2b5fc4', 1 - z); } else { P.r(X + 30, 52, 4, 12, '#d9622b'); P.r(X + 30, 67, 4, 4, '#d9622b'); } }
        P.r(52, 126, 46, 34, INK); P.r(54, 128, 42, 30, '#ffc800'); P.r(54, 134, 42, 9, '#d9622b'); for (let i = 0; i < 10 - n; i++) P.disc(60 + (i % 5) * 7, 125 - (i / 5 | 0) * 4, 3, i % 2 ? '#e8a23a' : '#f4c25a');
        if (eat) { const h = Math.sin(now / 90) * 4; P.r(98, 138 + h, 30, 10, INK); P.r(100, 140 + h, 28, 6, '#f2cdb0'); for (let i = 0; i < 4; i++) P.r(92 + i * 5, 122 - (now / 20 + i * 9) % 14, 2, 2, '#e8a23a'); }
        P.r(8, 160, 134, 6, INK); P.r(9, 161, 132 * (n + k) / 10, 4, '#2f7d5b'); if (now - shock < 260) P.a(0, 0, 150, 170, '#d9302b', .45);
        if (!done || now - last < 900) requestAnimationFrame(fr);
      })(performance.now());
    });
  },
  sing({ game, cover, $, brush, alive, set }) {
    return new Promise(res => {
      const N = 14, cv = game('18번 애창곡', '음표가 노란 선에 닿는 순간 누르세요. 축축 늘어지는 발라드라 박자가 조금씩 느려집니다.'), P = brush(cv.getContext('2d')), s = $('.gs', cover); $('[data-m=hit]', cover).textContent = '열창';
      const L = []; let at = 1600; for (let i = 0; i < N; i++) { L.push({ t: at, y: 58 + (i * 37 % 5) * 11, s: 0 }); at += i % 4 === 3 ? 1250 : i % 3 ? 640 + i * 14 : 820 + i * 14; }
      const t0 = performance.now(); let pt = 0, pop = ['', -9999], done = false; const LY = ['그대 떠난', '빈자리에', '나 홀로', '비를 맞네', '우우우', '돌아와 줘', '내 앞머리'];
      const hud = () => { s.textContent = `점수 ${Math.round(pt / N * 100)}`; }; hud();
      const end = () => { if (done) return; done = true; cover.onclick = null; removeEventListener('keydown', key); const r = Math.round(pt / N * 100); set('sing', r); s.textContent = `${r}점!`; setTimeout(() => { if (alive()) cover.className = ''; res(); }, 1300); };
      const tapN = () => { if (done) return; const t = performance.now() - t0, a = L.filter(n => !n.s).sort((p, q) => Math.abs(p.t - t) - Math.abs(q.t - t))[0]; if (!a) return; const d = Math.abs(a.t - t); if (d < 110) { a.s = 1; pt += 1; pop = ['완벽', t]; } else if (d < 230) { a.s = 1; pt += .6; pop = ['좋다', t]; } else pop = ['삑사리', t]; hud(); };
      const key = e => { if (e.key === ' ') { e.preventDefault(); tapN(); } }; addEventListener('keydown', key);
      cover.onclick = e => { const b = e.target.closest('[data-m]'); if (b && b.dataset.m === 'quit') end(); else if (b || e.target === cv) tapN(); };
      const x = cv.getContext('2d');
      (function fr(now) {
        if (!alive()) return removeEventListener('keydown', key); const t = now - t0; for (const n of L) if (!n.s && t > n.t + 240) { n.s = -1; pop = ['놓쳤다', t]; } if (t > L[N - 1].t + 700) end();
        P.r(0, 0, 150, 170, '#241a3a'); for (let i = 0; i < 6; i++) P.glow(15 + i * 24, 12, 13, ['#d9622b', '#ffc800', '#2b5fc4'][(i + (t / 400 | 0)) % 3], .35); P.r(6, 24, 138, 96, INK); P.r(8, 26, 134, 92, '#1c3a6a'); for (let i = 0; i < 5; i++) P.r(8, 58 + i * 11, 134, 1, '#4a6aa0');
        x.fillStyle = '#fff'; x.font = '700 11px Pretendard,sans-serif'; x.textAlign = 'center'; x.fillText(LY[Math.min(6, L.filter(n => n.s).length >> 1)], 75, 42); P.r(33, 50, 3, 62, '#ffc800');
        for (const n of L) { const X = 34 + (n.t - t) * .055; if (n.s || X > 142 || X < 6) continue; P.disc(X, n.y, 4, INK); P.disc(X, n.y, 3, '#ff8a5a'); P.r(X + 3, n.y - 13, 2, 13, '#ff8a5a'); P.r(X + 4, n.y - 13, 5, 2, '#ff8a5a'); }
        if (t - pop[1] < 420) { x.fillStyle = pop[0] === '삑사리' || pop[0] === '놓쳤다' ? '#ff9a9a' : '#ffe07a'; x.font = '900 14px Pretendard,sans-serif'; x.fillText(pop[0], 104, 106 - (t - pop[1]) / 60); }
        P.r(0, 134, 150, 36, '#3a2a56'); const m = (X, c, h, big, f) => { const j = Math.abs(Math.sin(t / 380 + X)) * 2; P.r(X - 8 * big, 170 - 18 * big - j, 16 * big, 24, c); P.disc(X, 146 - j - big * 3, 7 * big, INK); P.disc(X, 146 - j - big * 3, 6 * big, f); P.r(X - 6 * big, 139 - j - big * 3, 12 * big, 5, h); }; m(48, '#2c3850', '#2a2026', 1, '#f2cdb0'); m(108, '#2c3850', '#6a4630', 1.25, '#f0c8a8'); P.r(56, 146, 3, 9, '#c8ccd8'); P.disc(57, 145, 3, '#8a90a0'); if ((t / 260 | 0) % 2) { P.disc(128, 146, 7, '#ffc800'); P.disc(128, 146, 5, '#fff2b8'); } else { P.disc(130, 140, 7, '#ffc800'); P.disc(130, 140, 5, '#fff2b8'); }
        if (!done || t - pop[1] < 600) requestAnimationFrame(fr);
      })(performance.now());
    });
  },
};
}
