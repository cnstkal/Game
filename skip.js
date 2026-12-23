// 건너뛰기: 안 본 내용과 엔딩이 갈리는 선택지에서 멈추고, 이미 본 것은 알아서 넘긴다 (모든 게임이 같이 쓴다)
// scan(장면 이름들, 읽기) — 읽기(이름)는 [{ end, c } | { to, c } | { ask, opts: [{ to, c, fx }], c }] 를 돌려준다. c = 조건, to가 '.'이면 이어서
(() => {
const count = {}; let id = 'x', seen = new Set(), dirty = false, stops = new Set(), mem = {};
const names = c => (typeof c === 'string' ? c : '').split(/[&,|]/).map(s => s.trim()).map(s => s.replace(/>=1$|<1$|^!/, '')).filter(s => s && !/[<>=]/.test(s));
const sets = fx => (fx || '').split(/\s+/).map(s => s.replace(/=\d+$|\+[12]$/, ''));
window.SKIP = {
  on: false,
  // 게임을 켤 때 부른다. old = 예전에 쓰던 본 기록
  open(game, old) {
    id = game; const g = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
    mem = g('skip.' + id) || {}; seen = new Set([...(old && g(old) || []), ...(g('skip.seen.' + id) || [])]);
    const flush = () => { if (!dirty) return; dirty = false; try { localStorage.setItem('skip.seen.' + id, JSON.stringify([...seen])); } catch {} };
    setInterval(flush, 1500); addEventListener('pagehide', flush); document.addEventListener('visibilitychange', flush);
  },
  saw: k => seen.has(k),
  mark(k) { if (!seen.has(k)) { seen.add(k); dirty = true; } },
  scan(game, ids, read) {
    const S = {}, R = {}; for (const k of ids) { S[k] = read(k); R[k] = new Set(); }
    const add = (o, k) => { for (const e of R[k] || []) o.add(e); };
    const from = (k, i) => { const o = new Set(), L = S[k]; for (; i < L.length; i++) { const x = L[i]; if (x.end) { o.add(x.end); if (!x.c) break; } else if (x.to) { add(o, x.to); if (!x.c) break; } else { x.opts.forEach(q => q.to === '.' || add(o, q.to)); if (!x.c && !x.opts.some(q => q.to === '.')) break; } } return o; };
    for (let ch = 1; ch;) { ch = 0; for (const k of ids) { const n = from(k, 0); if (n.size > R[k].size) { R[k] = n; ch = 1; } } }
    stops = new Set(); const all = [], gate = new Set();
    for (const k of ids) S[k].forEach((x, i) => { if (x.to && x.c && [...R[x.to] || []].sort().join() !== [...from(k, i + 1)].sort().join()) names(x.c).forEach(n => gate.add(n)); if (!x.ask) return; all.push(x); if (new Set(x.opts.map(q => [...(q.to === '.' ? from(k, i + 1) : R[q.to] || [])].sort().join())).size > 1) { stops.add(x.ask); x.opts.forEach(q => names(q.c).forEach(n => gate.add(n))); } });
    // 엔딩 선택지를 열고 닫는 열쇠를 주는 선택지도 멈춘다
    for (const x of all) { const g = x.opts.map(q => sets(q.fx).filter(f => gate.has(f)).sort().join()); if (new Set(g).size > 1) stops.add(x.ask); }
    return stops;
  },
  stop: x => stops.has(x),
  begin() { for (const k in count) delete count[k]; },
  // 전에 고른 것. 같은 자리를 맴돌면 다음 것을 고른다. 처음 보는 선택지거나 고를 게 없으면 -1
  pick(key, ok) { if (mem[key] === undefined) return -1; const L = ok.map((v, i) => v ? i : -1).filter(i => i >= 0), n = count[key] = (count[key] || 0) + 1; if (!L.length || n > L.length * 4) return -1; const a = Math.max(0, L.indexOf(mem[key])); return L[(a + n - 1) % L.length]; },
  note(key, i) { mem[key] = i; try { localStorage.setItem('skip.' + id, JSON.stringify(mem)); } catch {} },
};
})();
