// 유유키우기 — 미니게임: salt(간 맞추기, 3번) → taste · dance(박자 맞추기, 12번) → step
window.YU_MINI = {
  salt({ el, alive }) {
    return new Promise(res => {
      el.innerHTML = '<div class="mg"><h3>적당히를 찾아라</h3><p>바늘이 초록 칸에 왔을 때 누르세요. 세 번 넣습니다.</p><canvas width="140" height="110"></canvas><div class="ms"></div><button class="btn hot" data-h>넣는다</button></div>';
      const c = el.querySelector('canvas'), P = YU_ART.brush(c.getContext('2d')), I = YU_ART.INK, N = ['소금', '고춧가루', '물'], C = ['#ffffff', '#ff6a4a', '#8ad4f4'], ms = el.querySelector('.ms'); let n = 0, ok = 0, z = 50, pour = 0, done = 0, pos = 0, t0 = performance.now();
      const next = () => { z = 24 + Math.random() * 76; ms.textContent = N[n] + '을 넣을 차례'.replace('을', N[n] === '고춧가루' ? '를' : '을'); }; next();
      el.querySelector('[data-h]').onclick = () => { if (done || performance.now() < pour) return; const hit = Math.abs(pos - z) < 12 - n; if (hit) ok++; pour = performance.now() + 600; ms.textContent = hit ? '딱 적당히!' : pos > z ? '너무 많이 넣었다' : '너무 조금 넣었다'; n++; if (n > 2) { done = 1; setTimeout(() => res(ok), 1100); } else setTimeout(next, 700); };
      (function fr(t) { if (!alive() || !c.isConnected) return; pos = 60 + Math.sin((t - t0) / (520 - n * 90)) * 58; P.r(0, 0, 140, 110, '#ffe9b0'); for (let i = 0; i < 9; i++) for (let k = 0; k < 5; k++) P.r(i * 16 + (k % 2) * 8, k * 16, 2, 2, '#fff6d4'); P.box(0, 76, 140, 12, '#8fd6c0'); P.disc(70, 70, 4, '#ff9a4a'); P.box(42, 40, 56, 30, '#ff7a6a'); P.r(45, 43, 4, 22, '#ffb0a4'); P.box(38, 36, 64, 6, '#ff9a8a'); P.r(46, 37, 48, 4, '#e8a04a'); P.r(33, 46, 8, 5, I); P.r(99, 46, 8, 5, I); for (let i = 0; i < 4; i++) P.disc(52 + i * 12, 38 + Math.sin(t / 160 + i * 2) * 1.5, 2, '#ffd08a'); for (let i = 0; i < 3; i++) P.a(56 + i * 14 + Math.sin(t / 300 + i) * 3, 30 - (t / 50 + i * 9) % 26, 4, 4, '#fff', .8);
        if (t < pour) for (let i = 0; i < 8; i++) P.r(62 + (i * 7) % 18, 8 + (t / 8 + i * 9) % 28, 2, 3, C[Math.max(0, n - 1)]); P.box(9, 94, 122, 10, '#fffdf4'); P.r(10 + z - 12 + n, 95, 24 - n * 2, 8, '#7ed69a'); P.r(10 + pos - 1, 91, 4, 16, I); P.r(10 + pos, 92, 2, 14, '#ff6a7a'); requestAnimationFrame(fr); })(t0);
    });
  },
  dance({ el, alive, hard }) {
    return new Promise(res => {
      el.innerHTML = `<div class="mg"><h3>${hard ? '정기 공연' : '박자 맞추기'}</h3><p>바깥 네모가 안쪽 네모와 겹치는 순간, 같은 방향을 누르세요.</p><canvas width="280" height="240"></canvas><div class="ms">하나, 둘</div><div class="g3"><button class="btn" data-d="0">왼쪽</button><button class="btn" data-d="1">위</button><button class="btn" data-d="2">오른쪽</button></div></div>`;
      const c = el.querySelector('canvas'), P = YU_ART.brush(c.getContext('2d')), I = YU_ART.INK, ms = el.querySelector('.ms'), T = hard ? 900 : 1080, N = 12, D = Array.from({ length: N }, () => Math.random() * 3 | 0), R = Array(N).fill(0), t0 = performance.now() + 1300, col = ['#ff8aa8', '#ffc83a', '#5ab8ea']; c.getContext('2d').scale(2, 2); let ok = 0, fl = 0, fc = '', dir = -1, done = 0;
      const hit = d => { const t = performance.now(), i = Math.round((t - t0) / T); if (done || i < 0 || i >= N || R[i]) return; const q = Math.abs(t - t0 - i * T); if (q > T * .46) return; const g = d === D[i] && q < 250; R[i] = g ? 2 : 1; if (g) ok++; dir = d; fl = t + 200; fc = g ? '#7ed69a' : '#e85a4a'; ms.textContent = g ? (q < 110 ? '딱!' : '좋아!') : d === D[i] ? '박자가 엇갈렸다' : '방향이 달랐다'; };
      const key = e => { const d = { ArrowLeft: 0, ArrowUp: 1, ArrowRight: 2 }[e.key]; if (d != null) { e.preventDefault(); hit(d); } }; addEventListener('keydown', key);
      el.querySelectorAll('[data-d]').forEach(b => b.onpointerdown = () => hit(+b.dataset.d));
      const arrow = (x, y, d, k) => { for (let i = 0; i < 6; i++) { if (d === 1) P.r(x - i, y - 6 + i, i * 2 + 1, 1, k); else P.r(d ? x + 6 - i : x - 6 + i, y - i, 1, i * 2 + 1, k); } if (d === 1) P.r(x - 2, y, 5, 6, k); else P.r(d ? x - 5 : x, y - 2, 6, 5, k); };
      (function fr(t) { if (!alive() || !c.isConnected) { removeEventListener('keydown', key); return; } const b = Math.floor((t - t0) / T + .5); P.grad(0, 92, hard ? ['#4a2c60', '#8a4a84'] : ['#e4dcf4', '#c8d8f0'], 0, 140); P.r(0, 92, 140, 28, hard ? '#d89a60' : '#e8b888'); P.r(0, 92, 140, 1, I); if (hard) { P.r(0, 0, 10, 92, '#d8485a'); P.r(130, 0, 10, 92, '#d8485a'); }
        YU_ART.put(c.getContext('2d'), 104, 113, '윤호', t < fl || b >= 0 ? 'dance' : 'idle', t < fl && fc === '#7ed69a' ? '웃음' : '', dir === 0 ? 0 : dir === 2 ? 1 : ((b % 2) + 2) % 2, 0, window.YU_FIT || 0);
        const i = Math.max(0, Math.min(N - 1, Math.round((t - t0) / T))), q = (t - t0 - i * T) / T, cx = 42, cy = 50; P.box(cx - 13, cy - 13, 26, 26, t < fl ? fc : '#fffdf4'); arrow(cx, cy, D[i], col[D[i]]); const s = 13 + Math.max(0, -q) * 46; c.getContext('2d').strokeStyle = col[D[i]]; c.getContext('2d').lineWidth = 2; if (!R[i]) c.getContext('2d').strokeRect(cx - s, cy - s, s * 2, s * 2);
        for (let k = 0; k < N; k++) { P.r(9 + k * 10, 106, 9, 7, I); P.r(10 + k * 10, 107, 7, 5, R[k] === 2 ? '#7ed69a' : R[k] || k < i ? '#e88a7a' : '#fffdf4'); }
        if (!done && t > t0 + N * T - T * .4) { done = 1; removeEventListener('keydown', key); ms.textContent = `${N}번 중 ${ok}번 맞췄다`; setTimeout(() => res(ok), 1200); } requestAnimationFrame(fr); })(performance.now());
    });
  },
};
