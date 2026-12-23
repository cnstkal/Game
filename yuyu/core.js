// 유유키우기 — 규칙 (화면 없이도 돌아간다)
// 대본 문법: 이름(표정): 대사 · ~ 생각 · > 큰 글자 · [[창]] · [조건] 줄 · ? 질문 / * [조건] 선택지 > 장면 | 효과 · @명령
//   @room 배경 · @set 이름:x:자세 … (없는 사람은 나간다) · @move 이름:x · @face 이름:표정 · @fx 효과 · @game · @card 제목 | 줄 ;; 줄 · @frag 단서 · @goto · @end
(() => {
const S = window.YU_SCENES, A = window.YU_ACTS, STATS = ['st', 'fa', 'an', 'ob'], cache = {};
const split = s => { const m = s.match(/^\[([\w!&|<>= ]+)\] (.*)$/); return m ? [m[1], m[2]] : [null, s]; };
function parse(id) {
  if (cache[id]) return cache[id];
  const out = [], L = S[id].split('\n').map(s => s.trim()).filter(Boolean);
  for (let i = 0; i < L.length; i++) {
    const [cond, s] = split(L[i]); let x, m;
    if (s.startsWith('?')) { x = { k: 'ask', t: s.slice(1).trim(), o: [] }; while (L[i + 1] && L[i + 1].startsWith('* ')) { let [c, o] = split(L[++i].slice(2)), fx = '', to = ''; const p = o.lastIndexOf(' | '); if (p >= 0) { fx = o.slice(p + 3); o = o.slice(0, p); } if ((m = o.match(/^(.*?) > (\S+)$/))) { o = m[1]; to = m[2]; } x.o.push({ t: o, c, fx, to }); } }
    else if ((m = s.match(/^\[\[(.*)\]\]$/))) x = { k: 'sys', t: m[1].trim() };
    else if (s.startsWith('~ ')) x = { k: 'think', t: s.slice(2) };
    else if (s.startsWith('> ')) x = { k: 'big', t: s.slice(2) };
    else if ((m = s.match(/^@(\w+) ?(.*)$/))) x = { k: 'cmd', c: m[1], a: m[2] };
    else if ((m = s.match(/^(윤호|성화|홍중|점장님|선배|후배)(?:\(([^)]+)\))?: (.+)$/))) x = { k: 'say', who: m[1], face: m[2] || '', t: m[3] };
    else x = { k: 'nar', t: s };
    x.c0 = cond; x.key = id + i; out.push(x);
  }
  return cache[id] = out;
}
const avg = V => Math.round(STATS.reduce((a, k) => a + V[k], 0) / 4);
const val = (V, k) => k === 'secret' ? 1 : k === 'avg' ? avg(V) : k === 'fr' ? (window.YU_FR ? window.YU_FR() : 0) : V[k] || 0;
const test = (V, c) => !c || c.split('|').some(q => q.split('&').every(p => { const m = p.trim().match(/^(!?)(\w+?)(?:(>=|<=|==)(\d+))?$/); if (!m) return false; const v = val(V, m[2]); const r = m[3] === '>=' ? v >= +m[4] : m[3] === '<=' ? v <= +m[4] : m[3] === '==' ? v === +m[4] : !!v; return m[1] ? !r : r; }));
function apply(V, fx, half) {
  const D = {}; (fx || '').split(' ').filter(Boolean).forEach(f => {
    const m = f.match(/^([a-z]+)([+-]\d+)?(0)?$/); if (!m) return; const k = m[1]; if (m[3]) return V[k] = 0; if (!m[2]) return V[k] = 1;
    let n = +m[2]; if (STATS.includes(k)) { if (V.lock) return; if (n < 0) n = Math.round(n * (1 + .07 * Math.min(4, V.bk || 0)) * (half ? .6 : 1)); V[k] = Math.max(0, Math.min(100, V[k] + n)); } else V[k] = Math.max(0, (V[k] || 0) + n); D[k] = (D[k] || 0) + n;
  }); return D;
}
const start = () => ({ st: 80, fa: 20, an: 50, ob: 100, lv: 0, my: 0, hj: 0, dn: 0, bk: 0, won: 9 });
// 하룻밤 자고 나면 조금씩 오른다
const drift = V => apply(V, 'st+4 fa+4 an+3 ob+4');
const NIGHT = { 6: 'd6n', 8: 'd8n', 13: 'd13n' };
// 고를 수 있는 행동: [id, 막힌 이유]
function acts(V, ph) {
  if (ph === 'night' && V.lock) return [['wait', '']];
  return Object.keys(A).filter(k => A[k][2] === ph).map(k => [k, V.lock && ['follow'].includes(k) ? '선택창이 뜨지 않습니다' : k === 'cook' && V.won < 1 ? '재료비가 없습니다' : k === 'hong' && !V.hong ? '아직 모르는 사람입니다' : '']).filter(a => !(a[0] === 'hong' && !V.hong));
}
// 행동을 고르면 [장면, 효과, 반감]
function act(V, k) {
  if (k === 'wait') return ['wait1', '', 0]; if (k === 'book' && !V.book) return ['buy', '', 0];
  const n = V['n_' + k] = (V['n_' + k] || 0) + 1; return [k + Math.min(5, n), A[k][3], n > 4];
}
const judge = (V, two) => !two && V.my >= 60 ? 'endE' : !two && V.deal ? 'review' : avg(V) <= 20 ? 'good' : 'endC';
window.YU_CORE = { parse, test, apply, avg, start, drift, NIGHT, acts, act, judge, STATS };
})();
