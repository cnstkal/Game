// 광석공고 배움 동아리 — 미니게임. @snack 몰래 먹기 0~10 · @exam 시험 0~6 · @sing 노래 0~100 · @dict 받아쓰기 0~7 · @dice 교내 방송 뽑기
{
const INK = '#16181d', rnd = n => Math.floor(Math.random() * n), mix = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(v => v[1]);
// 이야기에 나오는 배경을 미니게임 화면에 깐다
const back = (k, y, brush) => { const c = document.createElement('canvas'); c.width = 89; c.height = 101; const x = c.getContext('2d'); x.translate(0, -y); RS_PIXBG.dots(GG_BG[k])[0](brush(x)); return c; };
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
  snack({ game, cover, $, brush, put, alive, set }) {
    return new Promise(res => {
      const cv = game('성화가 잘 때만', '버튼을 누르고 있으면 과자를 먹습니다. 성화가 뒤척이면 얼른 손을 떼세요. 눈을 떴을 때 먹고 있으면 들킵니다.'), g = cv.getContext('2d'), P = brush(g), room = back('club', 30, brush); g.imageSmoothingEnabled = false; $('[data-m=hit]', cover).textContent = '꾹 눌러 먹기';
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
        g.drawImage(room, 0, 0, 150, 170); P.a(0, 0, 150, 170, '#1a1024', .18);
        const nap = st !== 'awake', jx = st === 'stir' ? Math.sin(now / 35) * 1.2 : 0;
        // 부실 소파와 성화
        P.r(0, 118, 150, 52, INK); P.r(0, 119, 150, 51, '#a86a4c'); for (let y = 128; y < 170; y += 10) P.r(0, y, 150, 1, '#84503a'); P.r(22, 66, 106, 60, INK); P.r(24, 68, 102, 56, '#8a3440'); P.r(26, 70, 98, 4, '#b8505a'); P.r(74, 72, 2, 34, '#6a2430'); P.r(24, 104, 102, 14, '#a8424e'); P.r(24, 104, 102, 2, '#cc6670'); P.r(16, 88, 14, 38, INK); P.r(18, 90, 10, 34, '#9a3a46'); P.r(120, 88, 14, 38, INK); P.r(122, 90, 10, 34, '#9a3a46'); P.a(50, 126, 50, 5, '#000000', .3);
        put(g, '성화', { x: 75 + jx, y: 128, pose: 'sit', f: nap ? st === 'sleep' && now % 2200 < 1100 ? 2 : 1 : 0, eye: nap ? 'b' : 'n', face: nap ? '기본' : '삐짐' });
        if (st === 'sleep') for (let i = 0; i < 3; i++) { const z = (now / 900 + i / 3) % 1, q = 4 + i, X = 106 + i * 7, y = 48 - z * 26; g.globalAlpha = 1 - z; g.fillStyle = '#ffffff'; for (const [dx, dy, w, h] of [[0, 0, q, 1.5], [0, q, q, 1.5], [q - 1.5, 0, 1.5, 2], [q / 2 - 1, q / 2, 2, 1.5], [0, q - 1, 1.5, 2]]) g.fillRect(X + dx, y + dy, w, h); g.globalAlpha = 1; } else if (st === 'stir') { P.r(109, 28, 8, 24, INK); P.r(111, 30, 4, 12, '#ffc800'); P.r(111, 45, 4, 5, '#ffc800'); } else for (const [a, b] of [[104, 32], [112, 32], [104, 40], [112, 40]]) P.r(a, b, 5, 5, '#d9302b');
        P.r(8, 128, 34, 30, INK); P.r(10, 130, 30, 26, '#ffc800'); P.r(10, 136, 30, 8, '#d9622b'); for (let i = 0; i < 10 - n; i++) P.disc(13 + (i % 5) * 6, 128 - (i / 5 | 0) * 4, 3, i % 2 ? '#e8a23a' : '#f4c25a');
        if (eat) { const h = Math.sin(now / 90) * 4; P.r(0, 116 + h, 24, 9, INK); P.r(0, 118 + h, 22, 5, '#f2cdb0'); for (let i = 0; i < 4; i++) P.r(28 + i * 5, 122 - (now / 20 + i * 9) % 14, 2, 2, '#e8a23a'); }
        P.r(8, 160, 134, 6, INK); P.r(9, 161, 132 * (n + k) / 10, 4, '#2f7d5b'); if (now - shock < 260) P.a(0, 0, 150, 170, '#d9302b', .45);
        if (!done || now - last < 900) requestAnimationFrame(fr);
      })(performance.now());
    });
  },
  sing({ game, cover, $, brush, put, alive, set }) {
    return new Promise(res => {
      const N = 14, cv = game('18번 애창곡', '음표가 노란 선에 닿는 순간 누르세요. 축축 늘어지는 발라드라 박자가 조금씩 느려집니다.'), P = brush(cv.getContext('2d')), s = $('.gs', cover); $('[data-m=hit]', cover).textContent = '열창';
      const L = []; let at = 1600; for (let i = 0; i < N; i++) { L.push({ t: at, y: 40 + (i * 37 % 5) * 8, s: 0 }); at += i % 4 === 3 ? 1250 : i % 3 ? 640 + i * 14 : 820 + i * 14; }
      const t0 = performance.now(); let pt = 0, pop = ['', -9999], done = false; const LY = ['그대 떠난', '빈자리에', '나 홀로', '비를 맞네', '우우우', '돌아와 줘', '내 앞머리'];
      const hud = () => { s.textContent = `점수 ${Math.round(pt / N * 100)}`; }; hud();
      const end = () => { if (done) return; done = true; cover.onclick = null; removeEventListener('keydown', key); const r = Math.round(pt / N * 100); set('sing', r); s.textContent = `${r}점!`; setTimeout(() => { if (alive()) cover.className = ''; res(); }, 1300); };
      const tapN = () => { if (done) return; const t = performance.now() - t0, a = L.filter(n => !n.s).sort((p, q) => Math.abs(p.t - t) - Math.abs(q.t - t))[0]; if (!a) return; const d = Math.abs(a.t - t); if (d < 110) { a.s = 1; pt += 1; pop = ['완벽', t]; } else if (d < 230) { a.s = 1; pt += .6; pop = ['좋다', t]; } else pop = ['삑사리', t]; hud(); };
      const key = e => { if (e.key === ' ') { e.preventDefault(); tapN(); } }; addEventListener('keydown', key);
      cover.onclick = e => { const b = e.target.closest('[data-m]'); if (b && b.dataset.m === 'quit') end(); else if (b || e.target === cv) tapN(); };
      const x = cv.getContext('2d'), room = back('karaoke', 60, brush);
      (function fr(now) {
        if (!alive()) return removeEventListener('keydown', key); const t = now - t0; for (const n of L) if (!n.s && t > n.t + 240) { n.s = -1; pop = ['놓쳤다', t]; } if (t > L[N - 1].t + 700) end();
        x.imageSmoothingEnabled = false; x.drawImage(room, 0, 0, 150, 170); P.a(0, 0, 150, 170, '#140a28', .3); for (let i = 0; i < 6; i++) P.glow(15 + i * 24, 4, 12, ['#d9622b', '#ffc800', '#2b5fc4'][(i + (t / 400 | 0)) % 3], .35); P.r(6, 8, 138, 72, INK); P.r(8, 10, 134, 68, '#1c3a6a'); for (let i = 0; i < 5; i++) P.r(8, 38 + i * 8, 134, 1, '#4a6aa0');
        x.fillStyle = '#fff'; x.font = '700 11px Pretendard,sans-serif'; x.textAlign = 'center'; x.fillText(LY[Math.min(6, L.filter(n => n.s).length >> 1)], 75, 25); P.r(33, 29, 3, 47, '#ffc800');
        const bad = pop[0] === '삑사리' || pop[0] === '놓쳤다', now1 = t - pop[1] < 500, bt = t / 330 | 0;
        P.r(0, 154, 150, 16, INK); P.r(0, 156, 150, 14, '#4a2f6a'); P.r(0, 156, 150, 2, '#d08ae0'); P.a(20, 160, 40, 5, '#000000', .35); P.a(88, 160, 40, 5, '#000000', .35);
        put(x, '윤호', { x: 108, y: 163, pose: 'tamb', f: bt & 1, face: '웃음' }); put(x, '원빈', { x: 40, y: 163, pose: 'sing', f: bt >> 1 & 1, face: now1 && bad ? '놀람' : '노래', eye: now1 && !bad ? 'b' : 'n' });
        for (const n of L) { const X = 34 + (n.t - t) * .055; if (n.s || X > 142 || X < 6) continue; P.disc(X, n.y, 4, INK); P.disc(X, n.y, 3, '#ff8a5a'); P.r(X + 3, n.y - 13, 2, 13, '#ff8a5a'); P.r(X + 4, n.y - 13, 5, 2, '#ff8a5a'); }
        if (t - pop[1] < 420) { x.fillStyle = bad ? '#ff9a9a' : '#ffe07a'; x.font = '900 14px Pretendard,sans-serif'; x.fillText(pop[0], 104, 72 - (t - pop[1]) / 60); }
        if (!done || t - pop[1] < 600) requestAnimationFrame(fr);
      })(performance.now());
    });
  },
};
}
