// 미완결 — S-NET 한국센티넬센터 내부망 (탐색형)
(() => {
'use strict';
const D = window.SN, NODES = D.NODES;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const wait = ms => new Promise(r => setTimeout(r, ms));
const store = { get: (k, v) => { try { return JSON.parse(localStorage.getItem(k)) ?? v; } catch { return v; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const SAVE = 'sentinel.save.v2', ENDS = 'sentinel.ends.v1';
const hm = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const avOf = (k, c) => (c && c.av) || k[k.length - 1];

/* ───── 글씨 크기 (가 / 가+ / 가++) ───── */
const FS_LV = [1.15, 1.3, 1.45];
let fsLv = +store.get('sentinel.fs', 0); if (!(fsLv >= 0 && fsLv < FS_LV.length)) fsLv = 0;
const fsLabel = () => `Aa<small>${['', '+', '++'][fsLv]}</small>`;
const applyFs = () => { document.documentElement.style.setProperty('--fs', FS_LV[fsLv]); $$('[data-fs]').forEach(b => { b.innerHTML = fsLabel(); }); };
document.addEventListener('click', e => { if (e.target.closest('[data-fs]')) { fsLv = (fsLv + 1) % FS_LV.length; store.set('sentinel.fs', fsLv); applyFs(); } });
const fsBtn = () => `<button class="fsb" data-fs title="글씨 크기">${fsLabel()}</button>`;
applyFs();

/* ───── 소리 ───── */
let AC = null, mute = store.get('sentinel.mute', false);
function beep(f = 880, d = .08, type = 'sine', v = .05) {
  if (mute) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, AC.currentTime); g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + d); o.connect(g).connect(AC.destination); o.start(); o.stop(AC.currentTime + d); } catch {}
}
const buzz = p => { try { if (!mute && navigator.vibrate) navigator.vibrate(p); } catch {} };
const sfx = { msg: () => { beep(1046, .07); setTimeout(() => beep(1318, .09), 70); }, mail: () => beep(660, .2, 'triangle'), clue: () => { beep(784, .08); setTimeout(() => beep(1046, .08), 80); setTimeout(() => beep(1568, .14), 160); },
  err: () => beep(180, .2, 'square', .04), key: () => beep(1400, .02, 'square', .015), alarm: () => { beep(520, .25, 'sawtooth', .05); setTimeout(() => beep(520, .25, 'sawtooth', .05), 320); buzz([200, 100, 200]); } };

/* ───── 상태 ───── */
const fresh = () => ({ t: D.START, clues: {}, flags: {}, read: {}, th: {}, unread: {}, fired: {}, mails: [], mread: {}, posts: [], bp: [], probe: {}, sim: 0, admin: false, unlocked: {}, decision: null, log: [], noti: [], brief: 0 });
let S = fresh();
const save = () => store.set(SAVE, S);
const has = k => !!S.clues[k];
const flag = k => !!S.flags[k];
const talked = n => !!(S.th[n] && S.th[n].log.length);
function need(n) { if (!n) return true; return n.split(',').every(x => { x = x.trim(); if (x.startsWith('flag:')) return flag(x.slice(5)); if (x === 'admin') return S.admin; if (x === 'leaked') return flag('leaked'); return has(x); }); }

/* ───── 화면 뼈대 ───── */
const app = $('#app');
const TABS = [
  ['home', '홈', '◉', '홈'], ['msg', '메신저', '✉', '메신저'], ['lg', '라이프 가더', '♡', '가더'], ['map', '현장 지도', '⌖', '지도'],
  ['db', '인사 DB', '☰', '인사'], ['docs', '문서함', '▤', '문서'], ['mail', '메일', '@', '메일'], ['board', '대나무숲', '#', '숲'], ['sim', '훈련', '✦', '훈련'],
];
let tab = 'home', curThread = null, docTag = '전체';

function boot() {
  app.innerHTML = '';
  const sv = store.get(SAVE, null), E = store.get(ENDS, {});
  const cont = sv && sv.t > D.START;
  const t = el('div', 'boot', `${fsBtn()}
    <div class="bt-in">
      <div class="seal">KSC</div>
      <small>한국센티넬센터 · 내부망</small>
      <h1>미완결</h1>
      <p class="sub">S-NET v4.2 — 라이프 가더 통합 관리 시스템</p>
      <div class="prev"><b>지난 이야기</b>
        <p>스물다섯에 발현한 정윤호는 국내 세 번째 A급 센티넬이 되었다. 빙결. 사수는 화염의 박성화.</p>
        <p>첫 출전에서 손목을 잃었고, 두 번째엔 배가 뚫렸다. 죽지 않으려면 받아야 했던 가이딩은, 그에게 지울 수 없는 기억이 됐다.</p>
        <p>"그럼 우리는 계속 이렇게 살아야 되는 거예요? 도구처럼 망가지면 새로 구하면 된다는 생각으로?"</p>
        <p>50m급 지능형 괴수와의 교전 중, 윤호가 사라졌다. 피를 흘리며 그를 찾던 성화의 눈에 익숙한 군복이 보였다.</p>
        <p class="now">— 그리고 02:10. 당신은 정윤호의 담당 연구원, <b>강여상</b>이다.</p>
      </div>
      <div class="bt-btn">${cont ? `<button data-x="cont">이어서 접속 · ${hm(sv.t)}</button>` : ''}<button data-x="new">${cont ? '처음부터' : '접속하기'}</button></div>
      <div class="warn">이 이야기에는 신체 훼손, 강압적 의료 처치에 대한 언급이 있습니다. 직접 묘사하지 않습니다.<br>제한 시간은 06:00. 모든 행동에는 시간이 듭니다.</div>
      <h3 class="sec">등장인물</h3>
      <div class="cast">${D.CAST.map((c, i) => `<div class="cs rise" style="--c:${c.col};animation-delay:${(.1 * i).toFixed(1)}s"><i>${esc(c.k.slice(-1))}</i><div><b>${esc(c.k)}</b><small>${esc(c.a)}</small><p>${esc(c.d)}</p></div></div>`).join('')}</div>
      <h4>엔딩 ${Object.keys(E).length} / ${D.ENDINGS.length}</h4>${endList(E)}
    </div>`);
  app.appendChild(t);
  t.onclick = e => { const b = e.target.closest('[data-x]'); if (!b) return; beep(880, .05);
    if (b.dataset.x === 'cont') { S = { ...fresh(), ...sv }; os(); } else { S = fresh(); login(); } };
}
const endList = E => `<div class="ends">${D.ENDINGS.map(e => `<div class="en${E[e.k] ? ' got' : ''}" style="--c:${e.col}"><b>${E[e.k] ? esc(e.t) : '???'}</b><small>${esc(e.hint)}</small></div>`).join('')}</div>`;

function login() {
  app.innerHTML = '';
  let fails = 0;
  const l = el('div', 'login', `${fsBtn()}
    <form class="lg-box" autocomplete="off">
      <div class="seal">KSC</div><b>S-NET 로그인</b><small>인가된 인원만 접속할 수 있습니다</small>
      <label>사번<input value="R-0927" readonly></label>
      <label>비밀번호<span class="pwr"><input type="text" class="pwm" name="pw" placeholder="한글로 입력" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" lang="ko"><button type="button" class="eye" title="보기">👁</button></span></label>
      <p class="hint">비밀번호 힌트: <i>내가 유일하게 싫어하는 것 (2글자)</i></p>
      <p class="err"></p>
      <button>접속</button>
      <div class="note">포스트잇 — <i>"커피 줄일 것. 병원이 그랬음."</i></div>
    </form>`);
  app.appendChild(l);
  const f = $('form', l);
  f.pw.oninput = () => sfx.key();
  $('.eye', l).onclick = () => { f.pw.classList.toggle('pwm'); f.pw.focus(); };
  f.onsubmit = e => { e.preventDefault();
    const v = f.pw.value.trim();
    if (['야근', '야근.', '야 근', 'dkrms'].includes(v.toLowerCase())) { beep(1046, .1); l.classList.add('ok'); setTimeout(() => { os(); fire('start'); }, 700); return; }
    const JOKE = { '커피': '커피는… 싫어하는 게 아니잖아요. 병원에서 줄이랬을 뿐.', '아메리카노': '그건 사약이죠. 싫은 건 아니고.', '0927': '그건 사번이에요.', '윤호': '…지금 그럴 때가 아니에요.', '정윤호': '…지금 그럴 때가 아니에요.', '박성화': '그 사람이 싫은 건 아니잖아요.', '정우영': '친구예요. 시끄럽긴 해도.', '우영': '친구예요. 시끄럽긴 해도.', '국장': '싫어하는 사람 말고, 싫어하는 "것"이요.', '출근': '거의 정답. 근데 출근은 할 만해요. 문제는 그 뒤죠.', '퇴근': '퇴근은 좋아하죠. 해 본 지 오래돼서 그렇지.', '야식': '야식은 좋아해요. 컵라면도.', '월요일': '요일 말고요. 일주일째 반복 중인 것.' };
    if (JOKE[v]) { sfx.err(); $('.err', l).textContent = JOKE[v]; return; }
    fails++; sfx.err(); f.classList.remove('shk'); void f.offsetWidth; f.classList.add('shk');
    $('.err', l).textContent = fails >= 2 ? '힌트: 일주일째 집에 못 가게 만든 그것. (ㅇㄱ)' : '비밀번호가 일치하지 않습니다.'; };
}

function os() {
  app.innerHTML = `
  <div class="os">
    <header class="top">
      <div class="brand"><span class="seal sm">KSC</span><b>S-NET</b></div>
      <div class="clock"><b id="clk"></b><small id="dl"></small></div>
      <button id="bell" title="알림함">🔔<b></b></button>
      <button id="wait" title="10분 기다리기">⏳</button>
      ${fsBtn()}
      <button id="snd">${mute ? '🔇' : '🔊'}</button>
      <div class="prog" id="pbar"><i></i></div>
    </header>
    <div id="obj"></div>
    <nav class="nav">${TABS.map(([k, n, i, sh]) => `<button data-t="${k}"><i>${i}</i><span class="l">${n}</span><span class="s">${sh}</span><em></em></button>`).join('')}</nav>
    <main id="main"></main>
    <div id="clues"><button id="cbtn">단서 <b>0</b></button></div>
    <div id="toasts"></div>
  </div>`;
  $('.nav').onclick = e => { const b = e.target.closest('[data-t]'); if (b) go(b.dataset.t); };
  $('#wait').onclick = () => { tick(10); toast('10분이 지났다'); if (tab === 'home' && !$('.modal')) PAGES.home($('#main')); };
  $('#snd').onclick = e => { mute = !mute; store.set('sentinel.mute', mute); e.target.textContent = mute ? '🔇' : '🔊'; };
  $('#cbtn').onclick = cluePanel;
  $('#bell').onclick = notiPanel;
  $('#obj').onclick = e => { if (e.target.closest('[data-ow]')) { $('#wait').click(); return; } openGo($('#obj').dataset.go); };
  hud(); go(tab);
  if (!S.brief) briefing();
}
function hud() {
  if (!$('#clk')) return;
  $('#clk').textContent = hm(S.t);
  const left = D.DEADLINE - S.t;
  $('#dl').innerHTML = S.decision === 'reject' ? '억제 반려됨' : flag('yunho_on') ? '정윤호 연락됨' : `억제 집행까지 <b>${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}</b>`;
  const hot = left <= 60 && !S.decision && !flag('yunho_on');
  $('#dl').className = hot ? 'hot' : '';
  const pb = $('#pbar'); if (pb) { pb.firstElementChild.style.width = Math.max(0, Math.min(100, (S.t - D.START) / (D.DEADLINE - D.START) * 100)) + '%'; pb.classList.toggle('hot', hot); }
  $('#cbtn b').textContent = Object.keys(S.clues).length;
  const badge = { msg: Object.values(S.unread).reduce((a, b) => a + b, 0), mail: S.mails.filter(m => !S.mread[m.id]).length, board: S.bp.filter(i => !S.read['lp' + i]).length };
  $$('.nav button').forEach(b => { const n = badge[b.dataset.t] || 0; $('em', b).textContent = n || ''; b.classList.toggle('on', b.dataset.t === tab); });
  bell(); objBar(); const os = $('.os'); if (os) os.classList.toggle('inchat', tab === 'msg' && !!curThread);
}
function briefing() {
  S.brief = 1; save();
  modal(`<div class="md-h"><b>접속 안내</b></div>
    <ol class="brief"><li><b>화면 위 「지금 할 일」만 따라가세요.</b><span>막히면 「이동 ›」을 누르면 해당 화면으로 갑니다.</span></li>
    <li><b>모든 행동에는 시간이 듭니다.</b><span>06:00이 되면 억제가 자동 집행됩니다. 상단 막대가 남은 시간이에요.</span></li>
    <li><b>알림은 🔔에 모입니다.</b><span>한꺼번에 와도 놓치지 않아요. 눌러서 바로 이동할 수 있어요.</span></li>
    <li><b>단서는 📎로 첨부해 보냅니다.</b><span>누구에게 무엇을 보내느냐에 따라 이야기가 달라집니다.</span></li></ol>
    <button class="btn" data-close>시작하기</button>`, 'brf');
}

/* ───── 알림: 한 번에 하나만 · 몰리면 요약 · 전부 🔔 알림함에 보관 ───── */
const NOTI_KIND = { msg: ['✉', '메시지'], mail: ['@', '메일'], clue: ['🔎', '단서'], red: ['⚠', '경보'], board: ['#', '대나무숲'] };
let tBatch = [], tTimer = 0, tHide = 0;
function toast(t, cls = '', go = null) {
  if (NOTI_KIND[cls]) { S.noti = S.noti || []; S.noti.unshift({ t: hm(S.t), h: t, c: cls, go, r: 0 }); if (S.noti.length > 80) S.noti.length = 80; }
  tBatch.push({ t, cls, go }); clearTimeout(tTimer); tTimer = setTimeout(flushToast, 350); bell();
}
function flushToast() {
  const b = tBatch; tBatch = []; if (!b.length) return;
  const logged = b.filter(x => NOTI_KIND[x.cls]);
  let it;
  if (b.length === 1) it = b[0];
  else if (logged.length <= 1) it = logged[0] || b[b.length - 1];
  else {
    const cnt = {}; logged.forEach(x => { cnt[x.cls] = (cnt[x.cls] || 0) + 1; });
    const red = logged.find(x => x.cls === 'red');
    it = { t: `${red ? `⚠ ${red.t}<br>` : ''}<b>새 알림 ${logged.length}건</b> <span class="tsum">${Object.entries(cnt).map(([k, n]) => `${NOTI_KIND[k][0]} ${NOTI_KIND[k][1]} ${n}`).join(' · ')}</span><small>눌러서 알림함 보기</small>`, cls: red ? 'red' : 'sum', go: '__noti' };
  }
  const box = $('#toasts'); if (!box) return;
  box.innerHTML = ''; clearTimeout(tHide);
  const n = el('button', 'toast ' + it.cls, (NOTI_KIND[it.cls] && it.go !== '__noti' ? `<i class="ti">${NOTI_KIND[it.cls][0]}</i>` : '') + it.t); box.appendChild(n);
  n.onclick = () => { n.remove(); openGo(it.go || (NOTI_KIND[it.cls] ? '__noti' : null)); };
  tHide = setTimeout(() => { n.classList.add('out'); setTimeout(() => n.remove(), 300); }, it.cls === 'red' || it.cls === 'sum' ? 4200 : 3000);
}
function bell() { const b = $('#bell'); if (!b) return; const n = (S.noti || []).filter(x => !x.r).length; $('b', b).textContent = n || ''; b.classList.toggle('has', !!n); }
function notiPanel() {
  const list = S.noti || [];
  const md = modal(`<div class="md-h"><b>🔔 알림함 <small class="mute">${list.length}건</small></b><button data-close>닫기</button></div>
    ${list.length ? `<div class="nl">${list.map((x, i) => `<button class="ni k-${x.c}${x.r ? '' : ' un'}" data-i="${i}"><i>${NOTI_KIND[x.c][0]}</i><span>${x.h}</span><time>${x.t}</time></button>`).join('')}</div>` : '<p class="mute">아직 알림이 없다.</p>'}
    <p class="mute tip">알림을 누르면 해당 화면으로 이동합니다.</p>`);
  list.forEach(x => { x.r = 1; }); save(); bell();
  md.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; md.remove(); openGo(list[+b.dataset.i].go); });
}
function openGo(g) {
  if (!g || !$('.os')) return; $$('.modal').forEach(x => x.remove());
  if (g === '__noti') return notiPanel();
  if (g === 'clues') return cluePanel();
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'msg') { const c = D.CONTACTS[v]; curThread = c && (!c.hidden || flag(c.hidden)) ? v : null; if (curThread) S.unread[v] = 0; return go('msg'); }
  if (k === 'mail') { go('mail'); return renderMail($('#main'), v); }
  if (k === 'lg') { go('lg'); return lgYunho($('#main')); }
  if (k === 'doc') return openDoc(v);
  if (k === 'tab') return go(v);
}

/* ───── 지금 할 일 (한 줄 가이드) ───── */
const CHAPTERS = ['', '찾기', '지키기', '만나기'];
function steps() {
  const sRead = !!(S.th['박성화'] && S.th['박성화'].log.length && !S.unread['박성화']);
  return [
    { ch: 1, t: '박성화 대위의 메시지 읽기', sub: '메신저에 와 있다', go: 'msg:박성화', ok: sRead },
    { ch: 1, t: '정윤호의 라이프 가더 기록 열기', sub: '라이프 가더 → 정윤호 카드', go: 'lg:y', ok: has('lost') },
    { ch: 1, t: '관리자 권한으로 원시 로그 열기', sub: '비밀번호 단서: 문서함의 전산팀 정비 일지 + 홈의 개소일 공지', go: 'lg:y', ok: has('raw') },
    { ch: 1, t: '현장 지도에서 위치 찾기', sub: '세 중계탑의 원이 모두 지나는 칸에 수습반 파견', go: 'tab:map', ok: has('loc') },
    { ch: 1, t: '박성화 대위에게 위치 보내기', sub: '메신저 → 박성화 → 📎 단서 첨부 → 「추정 위치」', go: 'msg:박성화', ok: flag('sent_loc') },
    { ch: 2, t: '국장의 억제 승인 요청에 답하기', sub: '반려하려면 근거 2개: ① 생존 증거 + ② 부당 근거', go: 'mail:m_kuk1', ok: !!S.decision, wait: !S.fired.kuk1, waitT: '03:00쯤 국장 메일이 온다' },
    { ch: 3, t: '정윤호와 이야기하기', sub: '마지막 선택은 지금까지 모은 것에 따라 달라진다', go: 'msg:정윤호', ok: false, wait: !flag('yunho_on'), waitT: flag('sent_loc') ? '수색대가 F6로 이동 중 · ⏳로 시간을 보낼 수 있다' : '먼저 정윤호를 찾아야 한다' },
  ];
}
function curStep() { const st = steps(); return st.find(s => !s.ok && !s.wait) || st.find(s => !s.ok) || null; }
function objBar() {
  const o = $('#obj'); if (!o) return;
  const s = curStep(); if (!s) { o.innerHTML = ''; return; }
  const st = steps(), done = st.filter(x => x.ok).length;
  o.innerHTML = `<span class="oc">${s.ch}장 · ${CHAPTERS[s.ch]}</span><div class="ot"><b>${esc(s.t)}</b><small>${esc(s.wait ? s.waitT : s.sub)}</small></div><span class="onum">${done}/${st.length}</span>${s.wait ? `<button data-ow>⏳ 10분</button>` : `<button data-og>이동 ›</button>`}`;
  o.dataset.go = s.go;
}


/* ───── 시간 · 사건 ───── */
const latePost = i => { if (S.bp.includes(i)) return; S.bp.push(i); toast(`대나무숲 새 글 · ${esc(D.LATE_POSTS[i].t)}`, 'board', 'tab:board'); save(); hud(); if (tab === 'board' && !$('.post')) renderBoard($('#main')); };
const TIMELINE = [
  { at: 0, id: 'start', run: () => { addMail('m_sys'); addMail('m_cafe'); trigger('s1'); } },
  { at: 145, id: 'c1', run: () => trigger('c1') },
  { at: 150, id: 'bp0', run: () => latePost(0) },
  { at: 160, id: 'w1', run: () => trigger('w1') },
  { at: 170, id: 'ms', run: () => trigger('m_s') },
  { at: 175, id: 'bleed', run: () => { if (!flag('yunho_on')) trigger('s_bleed'); } },
  { at: 180, id: 'kuk1', run: () => addMail('m_kuk1') },
  { at: 185, id: 'ha', run: () => trigger('h_a') },
  { at: 190, id: 'mom', run: () => addMail('m_mom') },
  { at: 195, id: 'swalk', run: () => { if (!flag('yunho_on')) trigger('s_walk'); } },
  { at: 200, id: 'm1', run: () => trigger('m1') },
  { at: 205, id: 'ccup', run: () => trigger('c_cup') },
  { at: 210, id: 'bp1', run: () => latePost(1) },
  { at: 220, id: 'h1', run: () => trigger('h1') },
  { at: 230, id: 'hr', run: () => addMail('m_hr') },
  { at: 240, id: 'c2', run: () => trigger('c2') },
  { at: 250, id: 'wmid', run: () => trigger('w_mid') },
  { at: 255, id: 'bp2', run: () => latePost(2) },
  { at: 265, id: 'hwoo', run: () => trigger('h_woo') },
  { at: 270, id: 'kuk2', run: () => { if (!S.decision) addMail('m_kuk2'); } },
  { at: 280, id: 'dust', run: () => { toast('K-0419 잔류 분진 재결집 징후 · 매립지 북측', 'red', 'tab:home'); sfx.alarm(); if (!flag('yunho_on')) trigger('h_dust'); } },
  { at: 285, id: 'med', run: () => addMail('m_med') },
  { at: 290, id: 'sice', run: () => { if (!flag('yunho_on')) trigger('s_ice'); } },
  { at: 295, id: 'bp3', run: () => latePost(3) },
  { at: 300, id: 'vital', run: () => { if (!flag('yunho_on')) { toast('A-03 폭주 지수 상승 0.31 → 0.58', 'red', 'lg:y'); sfx.alarm(); S.flags.rising = 1; } } },
  { at: 310, id: 'wlate', run: () => { if (!flag('yunho_on')) trigger('w_late'); } },
  { at: 315, id: 'mlate', run: () => { if (!flag('mingi_go') && !flag('yunho_on')) trigger('m_late'); } },
  { at: 325, id: 'bp4', run: () => latePost(4) },
  { at: 330, id: 'kuk3', run: () => { if (!S.decision) addMail('m_kuk3'); } },
  { at: 345, id: 'last', run: () => { if (!S.decision && !flag('yunho_on')) { toast('억제 집행 15분 전', 'red', 'mail:m_kuk1'); sfx.alarm(); } } },
];
function fire(id) { const ev = TIMELINE.find(e => e.id === id); if (ev && !S.fired[id]) { S.fired[id] = 1; ev.run(); } }
function tick(min) {
  S.t += min;
  TIMELINE.forEach(e => { if (e.at && e.at <= S.t && !S.fired[e.id]) { S.fired[e.id] = 1; e.run(); } });
  if (S.goAt && S.t >= S.goAt && !S.fired.found) { S.fired.found = 1; trigger('s_found'); }
  save(); hud();
  if (S.t >= D.DEADLINE && !flag('yunho_on') && !S.ending) {
    if (S.decision === 'reject') return ending('lost');
    return ending('kill');
  }
}

/* ───── 메신저 ───── */
const thread = who => S.th[who] || (S.th[who] = { log: [], wait: null });
const typingQ = {};
async function trigger(id, opt = {}) {
  const n = NODES[id]; if (!n) return;
  if (n.once) { const key = 'n_' + id; if (S.fired[key]) return; S.fired[key] = 1; }
  const who = n.who, th = thread(who);
  if (n.give) n.give.forEach(gain);
  if (n.flag) S.flags[n.flag] = 1;
  th.wait = null;
  await say(who, n.msgs, opt);
  if (n.replies) th.wait = id;
  if (id === 's_found') { thread('정윤호'); trigger('y1'); }
  if (n.end) { await wait(1500); return ending(n.end); }
  save(); hud(); if (tab === 'msg') renderMsg();
}
async function say(who, msgs, opt = {}) {
  const th = thread(who);
  typingQ[who] = (typingQ[who] || 0) + 1;
  for (const m of msgs) {
    if (tab === 'msg' && curThread === who) { renderMsg(); await wait(Math.min(1400, 350 + m.length * 25)); }
    th.log.push({ f: who, m, t: hm(S.t) });
    if (!(tab === 'msg' && curThread === who)) { S.unread[who] = (S.unread[who] || 0) + 1; }
  }
  typingQ[who]--;
  sfx.msg();
  if (!(tab === 'msg' && curThread === who)) toast(`<b>${esc(who)}</b> ${esc(String(msgs[msgs.length - 1]).replace(/\[img:\w+\]/, '사진'))}`, 'msg', 'msg:' + who);
  save(); hud(); if (tab === 'msg') renderMsg();
}
function replyOpts(who) {
  const th = thread(who); if (!th.wait) return [];
  const n = NODES[th.wait];
  if (n.replies === 'HINT') return [{ t: '뭐부터 해야 할까요?', go: '__hint' }];
  if (n.replies === 'FINAL') {
    const o = [
      { t: '돌아와요. 살아 있어야 하니까.', go: 'y_return' },
      { t: '아니요. 바꿀 거예요. 이미 시작했어요.', go: 'y_true', need: 'spring,leaked', lock: '진실을 밖으로 알려야 한다' },
      { t: '가요. 당신 신호, 내가 지울게요.', go: 'y_free', need: 'admin,flag:woo_key', lock: '관리자 키 + 현장 지휘관 키' },
    ];
    if (!flag('told')) o.push({ t: '윤호 씨 발현, 사고가 아니었어요.', go: 'y_spring', need: 'spring', lock: '아직 모르는 것이 있다' });
    if (!flag('y_woo') && flag('woo_out')) o.push({ t: '우영 중령이 근처에 있어요. 걱정하더라고요.', go: 'y_woo' });
    if (!flag('y_hong') && flag('hong_answer')) o.push({ t: '홍중 대령님이 대답을 준비해 놨대요.', go: 'y_hong' });
    if (!flag('mom_told') && flag('mom_on')) o.push({ t: '어머니가 밥은 먹었냐고 전해 달래요.', go: 'y_mom', need: 'flag:mom_msg', lock: '어머니의 말을 들어야 한다' });
    return o;
  }
  return n.replies;
}
function hint() {
  if (!has('lost')) return '라이프 가더 탭에서 정윤호 기록부터 봐. 신호가 어떻게 끊겼는지.';
  if (!S.admin) return '원시 로그는 관리자 계정(lg-admin)이 필요해. 비번은 정비 일지에 투덜댄 거 있어. 개소일? 공지에 있잖아.';
  if (!has('raw')) return '관리자로 들어갔으면 정윤호 카드에서 원시 로그 열어 봐.';
  if (!has('loc')) return '현장 지도에서 중계탑 원 켜. 세 원이 다 겹치는 칸에 수습반 보내. 정수장 도면도 문서함에 있어.';
  if (!flag('sent_loc')) return '위치 나왔으면 박성화 대위한테 첨부해서 보내. 제일 빨라.';
  if (!S.decision) return '국장 메일, 반려하려면 근거 두 개 붙여. 살아 있다는 증거, 그리고 억제가 부당하다는 증거. 상담 요청서나 보호자 진술도 쓸 만해.';
  if (!has('spring')) return '회의록 봤어? 가려진 프로젝트… 열람 코드 규칙이 적혀 있더라. 대상자 번호는 인사 DB에.';
  if (!flag('mom_msg') && flag('mom_on')) return '어머님이 아직 답을 기다리실 거야. 윤호한테 전할 말씀 여쭤봐.';
  return '난 여기까지. 나머진 여상 씨 감이 좋잖아.';
}
async function reply(who, o) {
  const th = thread(who); if (!th.wait) return;
  if (o.need && !need(o.need)) return;
  th.wait = null;
  th.log.push({ f: '나', m: o.t, t: hm(S.t) }); beep(1200, .04);
  tick(4); renderMsg();
  await wait(700);
  if (o.go === '__hint') { await say(who, [hint()]); th.wait = 'c1'; renderMsg(); return; }
  trigger(o.go);
}
async function attach(who, ck) {
  const th = thread(who);
  th.log.push({ f: '나', m: `📎 ${D.CLUES[ck].n}`, t: hm(S.t), att: ck }); beep(1200, .04);
  tick(4); renderMsg(); await wait(800);
  const map = D.ONCLUE[who] || {};
  const r = map[ck] !== undefined ? map[ck] : map['*'];
  const key = who + ':' + ck;
  if (!r) return say(who, [D.DEFAULT_REPLY[Math.floor(Math.random() * D.DEFAULT_REPLY.length)]]);
  if (Array.isArray(r)) return say(who, r);
  if (r.go === 'GO') { if (S.fired[key]) return say(who, ['이미 가는 중이야.']); S.fired[key] = 1; S.flags.sent_loc = 1; S.goAt = S.t + 20; await say(who, r.msgs); return; }
  if (r.go) { const nn = NODES[r.go]; if (nn && nn.once && S.fired['n_' + r.go]) return say(who, ['(이미 이야기했다)']); return trigger(r.go); }
  if (r.flag) S.flags[r.flag] = 1;
  return say(who, r.msgs);
}
function renderMsg() {
  const m = $('#main'); if (!m || tab !== 'msg') return;
  const list = Object.entries(D.CONTACTS).filter(([k, c]) => !c.hidden || flag(c.hidden));
  if (!curThread) {
    m.innerHTML = `<h2 class="pg">메신저</h2><div class="clist">${list.map(([k, c]) => { const th = S.th[k]; const last = th && th.log[th.log.length - 1];
      return `<button class="ct${S.unread[k] ? ' has' : ''}" data-c="${k}" style="--c:${c.col}"><i>${esc(avOf(k, c))}</i><div><b>${k} <small>${c.rank}</small></b><p>${last ? esc(String(last.m).replace(/\[img:\w+\]/, '📷 사진')) : `<span class="mute">${c.sub}</span>`}</p></div>${S.unread[k] ? `<em>${S.unread[k]}</em>` : ''}${typingQ[k] ? '<span class="typ">입력 중</span>' : ''}</button>`; }).join('')}</div>`;
    m.onclick = e => { const b = e.target.closest('[data-c]'); if (b) { curThread = b.dataset.c; S.unread[curThread] = 0; hud(); renderMsg(); } };
    return;
  }
  const who = curThread, c = D.CONTACTS[who], th = thread(who);
  const ro = replyOpts(who);
  m.innerHTML = `<div class="chat" style="--c:${c.col}">
    <div class="ch-h"><button class="back">‹</button><i>${esc(avOf(who, c))}</i><div><b>${who}</b><small class="${typingQ[who] ? 'ty' : ''}">${typingQ[who] ? '입력 중…' : `${c.rank} · ${c.sub}`}</small></div></div>
    <div class="ch-b">${th.log.length ? `<div class="dv">${th.log[0].t} · 대화 시작</div>` : ''}${th.log.map((l, i) => bubble(l, th.log[i + 1] && th.log[i + 1].f === l.f, i > 0 && th.log[i - 1].f === l.f)).join('')}${typingQ[who] ? '<div class="bb them typing"><span></span><span></span><span></span></div>' : ''}</div>
    <div class="ch-f">${ro.length ? `<div class="rep">${ro.map((o, i) => { const ok = need(o.need); return `<button data-r="${i}" ${ok ? '' : 'disabled'}>${esc(o.t)}${ok ? '' : `<small>🔒 ${esc(o.lock || '조건 부족')}</small>`}</button>`; }).join('')}</div>` : ''}
      <div class="att"><button class="clip">📎 단서 첨부</button><span>${ro.length ? '답장을 고르거나 단서를 보낼 수 있어요' : '단서를 보내 반응을 볼 수 있어요'}</span></div></div></div>`;
  const b = $('.ch-b', m); b.scrollTop = b.scrollHeight;
  m.onclick = e => {
    if (e.target.closest('.back')) { curThread = null; renderMsg(); return; }
    const r = e.target.closest('[data-r]'); if (r && !r.disabled) { reply(who, ro[+r.dataset.r]); return; }
    if (e.target.closest('.clip')) { pickClue(ck => attach(who, ck)); }
  };
}
function bubble(l, groupNext, groupPrev) {
  const me = l.f === '나';
  let body = esc(l.m);
  if (/^\[img:(\w+)\]$/.test(l.m)) body = `<div class="photo ph-${l.m.slice(5, -1)}"><span>정윤호</span></div>`;
  else if (/^\(.+\)$/.test(l.m)) return `<div class="bb dim">${esc(l.m)}</div>`;
  return `<div class="bb ${me ? 'me' : 'them'}${l.att ? ' att' : ''}${groupPrev ? ' g' : ''}">${body}${groupNext ? '' : `<small>${l.t}</small>`}</div>`;
}

/* ───── 단서 ───── */
function gain(k) {
  if (S.clues[k]) return; S.clues[k] = S.t; sfx.clue();
  toast(`단서 획득 · <b>${esc(D.CLUES[k].n)}</b>`, 'clue', 'clues'); hud(); save();
  const b = $('#cbtn'); if (b) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
}
function modal(html, cls = '') {
  const m = el('div', 'modal ' + cls, `<div class="md">${html}</div>`); $('.os').appendChild(m);
  m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-close]')) m.remove(); });
  return m;
}
function cluePanel() {
  const ks = Object.keys(S.clues);
  modal(`<div class="md-h"><b>단서 ${ks.length} / ${Object.keys(D.CLUES).length}</b><button data-close>닫기</button></div>
    ${ks.length ? clueList(ks, false) : '<p class="mute">아직 아무것도 없다.</p>'}
    <p class="mute tip">단서는 메신저·메일에 📎로 첨부할 수 있어요. 누구에게 무엇을 보내느냐에 따라 반응이 달라집니다.</p>`);
}
function pickClue(cb, filter) {
  const ks = Object.keys(S.clues).filter(k => !filter || filter(k));
  const m = modal(`<div class="md-h"><b>무엇을 첨부할까</b><button data-close>취소</button></div>
    ${ks.length ? clueList(ks, true) : '<p class="mute">첨부할 단서가 없다.</p>'}`);
  m.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; m.remove(); cb(b.dataset.k); });
}

/* ───── 페이지 ───── */
function go(t) { tab = t; if (t !== 'msg') curThread = null; const m = $('#main'); m.onclick = null; m.scrollTop = 0; hud(); PAGES[t](m); }
function stepper() {
  const st = steps(), cur = curStep();
  let ch = 0, h = '';
  st.forEach(s => { if (s.ch !== ch) { ch = s.ch; h += `<p class="stc">${ch}장 · ${CHAPTERS[ch]}</p>`; }
    const now = !!cur && s.t === cur.t;
    h += `<button class="stp${s.ok ? ' ok' : ''}${now ? ' now' : ''}" ${s.ok || s.wait ? '' : `data-go="${s.go}"`}><i>${s.ok ? '✓' : now ? '▶' : '·'}</i><span><b>${esc(s.t)}</b>${now ? `<small>${esc(s.wait ? s.waitT : s.sub)}</small>` : ''}</span></button>`; });
  return `<div class="stl">${h}</div>`;
}
function knowSum() {
  const L = [];
  L.push(['정윤호', flag('yunho_on') ? '발견됨. 박성화 대위의 단말로 대화할 수 있다.' : has('loc') ? 'F6 구 성수 정수장 배수로에 있을 가능성이 높다.' : has('vitals') ? '살아 있다. 01:52 기준 안정적. 위치는 아직 모른다.' : has('lost') ? '23:14에 라이프 가더 신호가 끊겼다. 생사 불명.' : '실종. 군복만 발견됐다.']);
  const left = D.DEADLINE - S.t;
  L.push(['국장', S.decision === 'reject' ? '억제를 보류했다. 06:00까지 귀환하지 않으면 탈영 수배.' : S.decision ? '억제를 승인했다.' : S.fired.kuk1 ? `최종 억제 승인을 요구 중. 회신이 없으면 ${Math.floor(left / 60)}시간 ${left % 60}분 뒤 자동 집행.` : '정윤호를 "이탈"로 몰아가는 중이라고 한다.']);
  const g = clueGroups();
  L.push(['근거', `생존 증거 ${g.alive.length}개 · 부당 근거 ${g.unjust.length}개${g.alive.length && g.unjust.length ? ' — <span class="amber">반려할 수 있다</span>' : ''}`]);
  if (has('spring')) L.push(['진실', '정윤호의 발현은 사고가 아니었다. 「프로젝트 늦은 봄」.']);
  else if (has('hong')) L.push(['진실', '최종 억제는 처음이 아니다. 김홍중 대령이 받은 적이 있다.']);
  return L.map(([k, v]) => `<p class="row kn"><span>${k}</span><b>${v}</b></p>`).join('');
}
function sideGoals() {
  const G = [
    [has('hong'), '김홍중 대령의 과거 알아내기', '본인이 비밀번호를 알려 준다'],
    [has('spring'), '가려진 프로젝트의 정체 밝히기', '회의록의 열람 코드 규칙 + 인사 DB'],
    [flag('leaked'), '진실을 센터 밖으로 알리기', '대나무숲, 또는 기자의 메일 주소'],
    [flag('mom_msg'), '어머니의 말 전해 듣기', '민원 메일 이후 어머니와 대화'],
    [flag('mingi_go'), '송민기 중위를 움직이기', '그에게 필요한 건 근거와 용기'],
    [flag('woo_key'), '현장 지휘관 키 받기', '정우영에게 억제 프로토콜을 보여 주면'],
  ];
  return `<div class="sg">${G.map(([ok, t, h]) => `<p class="${ok ? 'ok' : ''}"><i>${ok ? '★' : '☆'}</i><span><b>${t}</b>${ok ? '' : `<small>${h}</small>`}</span></p>`).join('')}</div>`;
}
const UNJUST_SET = ['hong', 'report', 'spring', 'mingi', 'counsel', 'consent', 'mom', 'shred'];
const CLUE_CAT = [['alive', '① 생존 증거', '반려 근거 ①'], ['unjust', '② 억제 부당 근거', '반려 근거 ②'], ['where', '위치 · 현장', ''], ['etc', '기록 · 사람', '']];
const catOf = k => k === 'vitals' ? 'alive' : UNJUST_SET.includes(k) ? 'unjust' : ['loc', 'water', 'jacket', 'raw', 'lost'].includes(k) ? 'where' : 'etc';
function clueGroups(keys = Object.keys(S.clues)) { const g = { alive: [], unjust: [], where: [], etc: [] }; keys.forEach(k => g[catOf(k)].push(k)); return g; }
function clueList(keys, pick, sel = []) {
  const g = clueGroups(keys);
  return CLUE_CAT.filter(([c]) => g[c].length).map(([c, n, tag]) => `<p class="cg">${n}</p>${g[c].map(k => `<${pick ? 'button' : 'div'} class="cl${pick ? ' pick' : ''}${sel.includes(k) ? ' on' : ''} c-${c}" data-k="${k}"><b>${esc(D.CLUES[k].n)}${tag ? `<em>${tag}</em>` : ''}</b><p>${esc(D.CLUES[k].d)}</p>${!pick && S.clues[k] ? `<small>${hm(S.clues[k])} 획득</small>` : ''}</${pick ? 'button' : 'div'}>`).join('')}`).join('');
}
const firstRead = (k, min = 3) => { if (!S.read[k]) { S.read[k] = 1; tick(min); } };
const PAGES = {
  home(m) {
    const sit = D.SITREP.filter(s => s.at <= S.t && !(s.unless && flag(s.unless))).slice(-4).reverse();
    const lv = S.t >= 300 ? 4 : S.t >= 220 ? 3 : 2;
    const st = {
      sung: flag('yunho_on') ? '<span class="amber">정윤호 발견 · 대기</span>' : flag('sent_loc') ? '<span class="amber">F6 이동 중</span>' : '<span class="amber">현장 수색 중</span>',
      hong: S.fired.med ? '<span class="amber">의무실 부재 (행방 확인 중)</span>' : '의무실 (우측 발목)',
      woo: flag('woo_out') ? '<span class="amber">매립지 북측 (비번 · 무단)</span>' : '비번',
      min: flag('mingi_go') ? '<span class="amber">현장 이동</span>' : '의무실 대기',
    };
    m.innerHTML = `<h2 class="pg">상황판 <small>${hm(S.t)} 기준</small></h2>
    <div class="alert"><b>긴급</b> K-0419(50m급, 지능형) 토벌 완료 01:05 · <b class="red">A-03 정윤호 일병 실종</b> · 라이프 가더 신호 소실 23:14</div>
    <div class="grid2">
      <section class="card"><h3>진행 단계</h3>${stepper()}<p class="mute">막히면 메신저의 <b>최 연구원</b>에게 「뭐부터 해야 할까요?」</p></section>
      <section class="card"><h3>출동 현황</h3>
        <p class="row"><span>박성화 대위</span><b>${st.sung}</b></p>
        <p class="row"><span>김홍중 대령</span><b>${st.hong}</b></p>
        <p class="row"><span>정우영 중령</span><b>${st.woo}</b></p>
        <p class="row"><span>송민기 중위</span><b>${st.min}</b></p>
        <p class="row"><span>정윤호 일병</span><b class="red">${flag('yunho_on') ? '발견' : 'MIA'}</b></p></section>
    </div>
    <section class="card"><h3>지금까지 알게 된 것</h3>${knowSum()}</section>
    <section class="card"><h3>선택 목표 <small class="mute">엔딩이 달라집니다</small></h3>${sideGoals()}</section>
    <section class="card"><h3>상황 보고 <small class="mute">최근 4건</small></h3>${sit.map(s => `<div class="sit"><time>${hm(s.at)}</time><span>${esc(s.t)}</span></div>`).join('')}</section>
    <section class="card"><h3>공지</h3>
      <button class="ln" data-d="d_notice">[공지] 센터 개소 12주년 — 기념 떡은 3층 휴게실에</button>
      <button class="ln" data-d="d_menu">[식당] 이번 주 식단 — 금요일 냉면 개시</button>
      <p class="ln">[보안] 라이프 가더 임의 조작 시 징계 (전산팀)</p>
      <p class="ln">[교육] 40m급 이상 지능형 개체 대응 교범 개정 예정</p></section>
    <section class="card kaiju"><h3>괴수 경보 레벨</h3><div class="kl lv${lv}"><i></i></div><p class="mute">현재 ${lv}단계 · ${lv === 2 ? '해안 매립지 잔류 분진 정리 중' : lv === 3 ? '저온 구역 확대, 분진 이동 관측' : '분진 재결집 징후 · 매립지 북측 경계'}</p></section>`;
    m.onclick = e => { const g = e.target.closest('[data-go]'); if (g) return openGo(g.dataset.go); const b = e.target.closest('[data-d]'); if (b) { tab = 'docs'; hud(); openDoc(b.dataset.d); } };
  },
  msg() { renderMsg(); },
  lg(m) {
    m.innerHTML = `<h2 class="pg">라이프 가더 모니터 <small>${S.admin ? '<span class="amber">관리자</span>' : '일반 열람'}</small></h2>
    <div class="lgs">${D.PEOPLE.filter(p => p.grade !== '—').map(p => {
      const y = p.k === '정윤호'; const hr = { 박성화: 96, 정우영: 64, 김홍중: 58, 송민기: 72 }[p.k];
      const tmp = { 박성화: '39.4', 정우영: '36.5', 김홍중: '36.2', 송민기: '36.6' }[p.k];
      return `<button class="lgc${y ? ' lost' : ''}" data-p="${p.k}" style="--c:${p.col}"><b>${p.k} <small>${p.no} · ${p.attr}</small></b>
        ${y ? `<div class="flat">SIGNAL LOST<small>23:14</small></div>` : `<canvas class="ecg" data-hr="${hr}"></canvas><p><span>♥ ${hr}</span><span>${tmp}℃</span><span>폭주 ${p.k === '박성화' ? '0.22' : '0.04'}</span></p>`}</button>`; }).join('')}</div>
    <p class="mute">라이프 가더는 센티넬의 상태를 분석해 폭주 기미가 보이면 목을 조입니다. 죽지 않을 정도로만. — 라고 매뉴얼에 적혀 있다.</p>`;
    ecgs(m);
    m.onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; if (b.dataset.p === '정윤호') lgYunho(m); else toast({
      박성화: '박성화 · 체온 39.4℃. 평소대로 뜨겁다. 옆구리 출혈 지속 — 본인은 괜찮다고 함.',
      정우영: flag('woo_out') ? '정우영 · 위치: 매립지 북측. 비번인데 왜 거기 있지? (…알 것 같다)' : '정우영 · 비번. 센터 내 위치 신호가 없다. 어디 있지?',
      김홍중: S.fired.med ? '김홍중 · 위치 신호 약함. 의무실에서 반경 1km 밖으로 이동 중. 심박이 너무 고르다.' : '김홍중 · 의무실. 발목 재생 72%. 심박이 너무 고르다.',
      송민기: '송민기 · 의무실. 흡연 감지 3회 (오늘).' }[b.dataset.p] || '정상 범위'); };
  },
  map(m) { renderMap(m); },
  db(m) {
    m.innerHTML = `<h2 class="pg">인사 DB</h2><div class="plist">${D.PEOPLE.map(p => `<button class="pp" data-p="${p.k}" style="--c:${p.col}"><i>${p.grade}</i><div><b>${p.k}</b><small>${p.rank} · ${p.no}</small></div><em class="${p.status === 'MIA' ? 'red' : ''}">${p.status}</em></button>`).join('')}</div>`;
    m.onclick = e => { const b = e.target.closest('[data-p]'); if (b) profile(m, b.dataset.p); };
  },
  docs(m) {
    const tags = ['전체', ...new Set(D.DOCS.map(d => d.tag))];
    const unread = D.DOCS.filter(d => !d.lock && !S.read[d.k]).length;
    m.innerHTML = `<h2 class="pg">문서함 <small>${D.DOCS.length}건 · 안 읽음 ${unread}</small></h2>
      <div class="chips fl">${tags.map(t => `<button class="chip${t === docTag ? ' on' : ''}" data-f="${t}">${t}</button>`).join('')}</div>
      <div class="dlist">${D.DOCS.filter(d => docTag === '전체' || d.tag === docTag).map(d => `<button class="dd" data-d="${d.k}"><span class="tag t-${d.tag} ${d.tag === '기밀' ? 'red' : ''}">${d.tag}</span><b>${esc(d.t)}</b>${d.clue && has(d.clue) ? '<i class="ci">🔎</i>' : ''}${d.lock && !S.unlocked[d.k] ? '<i>🔒</i>' : S.read[d.k] ? '<i class="mute">읽음</i>' : '<i class="new">NEW</i>'}</button>`).join('')}</div>`;
    m.onclick = e => { const f = e.target.closest('[data-f]'); if (f) { docTag = f.dataset.f; return PAGES.docs(m); } const b = e.target.closest('[data-d]'); if (b) openDoc(b.dataset.d); };
  },
  mail(m) { renderMail(m); },
  board(m) { renderBoard(m); },
  sim(m) { renderSim(m); },
};

/* LG 정윤호 상세 */
function lgYunho(m) {
  gain('lost'); firstRead('lg_y', 2);
  const raw = S.admin;
  m.innerHTML = `<button class="bk">‹ 모니터</button><h2 class="pg">A-03 정윤호 <small class="red">SIGNAL LOST</small></h2>
    <section class="card"><h3>최근 기록</h3>
      <canvas class="ecg big" data-hr="128" data-cut="0.72"></canvas>
      <p class="row"><span>22:52</span><b>폭주 지수 0.44 · 가더 1단계 압박</b></p>
      <p class="row"><span>23:06</span><b>급격한 고도 하강 (추락)</b></p>
      <p class="row"><span>23:09</span><b>체온 급강하 35.1 → 31.9℃ <small>(능력 사용 추정)</small></b></p>
      <p class="row"><span>23:14</span><b class="red">신호 소실</b></p>
      <p class="mute">일반 열람은 여기까지 표시됩니다. 신호 소실 이후 원시 로그는 관리자 권한이 필요합니다.</p></section>
    ${raw ? rawLog() : `<section class="card"><h3>관리자 로그인</h3><form class="adm"><input name="id" value="lg-admin" readonly><input name="pw" type="password" inputmode="numeric" placeholder="비밀번호"><button>확인</button></form><p class="err"></p></section>`}`;
  ecgs(m);
  m.onclick = e => { if (e.target.closest('.bk')) return go('lg'); const t = e.target.closest('[data-x="tomap"]'); if (t) go('map'); };
  const f = $('.adm', m);
  if (f) f.onsubmit = e => { e.preventDefault(); tick(2);
    if (f.pw.value.replace(/\D/g, '') === '20140318') { S.admin = true; beep(1046, .1); toast('관리자 권한 획득'); save(); lgYunho(m); }
    else { sfx.err(); $('.err', m).textContent = '비밀번호 불일치. (전산팀 정비 일지를 참고하세요)'; } };
  if (raw) { gain('raw'); gain('vitals'); }
}
const rawLog = () => `<section class="card raw"><h3>원시 로그 <small class="amber">관리자</small></h3><pre>
23:14:02  LG-A03  carrier lost
23:14:02  LG-A03  fallback → low-band beacon
00:31:47  R2  beacon ACK  rssi -97  dist≈2.8km
00:31:47  R5  beacon ACK  rssi -88  dist≈1.6km
00:31:48  R7  beacon ACK  rssi -84  dist≈1.4km
01:52:10  LG-A03  vitals  HR 51  T 33.8℃  RAMPAGE 0.31
01:52:10  LG-A03  status  ALIVE / STATIONARY
02:00:00  SYS  A-03 탈영 의심 플래그 (국장 계정)</pre>
<p class="mute">중계탑 세 곳이 같은 비콘을 받았다. 1칸 = 0.5km.</p><button class="btn" data-x="tomap">현장 지도에서 위치 추정하기 ›</button></section>`;

/* ECG 애니메이션 */
let ecgRaf = 0;
function ecgs(root) {
  cancelAnimationFrame(ecgRaf);
  const cs = $$('canvas.ecg', root).map(c => { c.width = c.clientWidth * 2 || 300; c.height = c.clientHeight * 2 || 80; return { c, x: c.getContext('2d'), hr: +c.dataset.hr, cut: +c.dataset.cut || 0, p: 0, last: null }; });
  const f = () => { if (!cs.length || !document.body.contains(cs[0].c)) return;
    cs.forEach(o => { const { c, x } = o; const w = c.width, h = c.height; const col = getComputedStyle(c).color;
      o.p += 2; const px = o.p % w; if (px < 2) { x.clearRect(0, 0, w, h); o.last = null; }
      x.clearRect(px, 0, 14, h);
      const beat = (o.p / (6000 / o.hr)) % 1; let y = h / 2;
      if (!(o.cut && px / w > o.cut)) { if (beat < .04) y -= h * .35 * Math.sin(beat / .04 * Math.PI); else if (beat < .07) y += h * .15; else if (beat > .2 && beat < .28) y -= h * .08 * Math.sin((beat - .2) / .08 * Math.PI); }
      x.strokeStyle = col; x.lineWidth = 3; x.beginPath(); if (o.last) x.moveTo(o.last[0], o.last[1]); x.lineTo(px, y); x.stroke(); o.last = [px, y]; });
    ecgRaf = requestAnimationFrame(f); };
  f();
}

/* 인사 프로필 */
function profile(m, k) {
  const p = D.PEOPLE.find(x => x.k === k); firstRead('p_' + k, 2);
  m.innerHTML = `<button class="bk">‹ 인사 DB</button>
    <section class="prof" style="--c:${p.col}"><div class="ph">${p.grade}</div><div><h2>${p.k}</h2><p>${p.rank} · 일련번호 <b>${p.no}</b></p></div></section>
    <section class="card"><p class="row"><span>등급 / 속성</span><b>${p.grade} / ${p.attr}</b></p><p class="row"><span>생년월일</span><b>${p.born}</b></p>
    <p class="row"><span>센터 등록</span><b>${p.join}</b></p><p class="row"><span>첫 출동</span><b>${p.first}</b></p><p class="row"><span>상태</span><b class="${p.status === 'MIA' ? 'red' : ''}">${p.status}</b></p>
    <p class="note">${esc(p.note)}</p></section>
    ${p.trivia ? `<section class="card" style="--c:${p.col}"><h3>알려진 정보</h3><ul class="tv">${p.trivia.map(t => `<li>${esc(t)}</li>`).join('')}</ul></section>` : ''}
    ${p.rel ? `<section class="card"><h3>관계</h3><div class="chips">${p.rel.map(([n, d]) => { const q = D.PEOPLE.find(x => x.k === n); return `<button class="chip" ${q ? `data-p="${n}"` : ''} style="--c:${q ? q.col : '#888'}"><b>${esc(n)}</b><small>${esc(d)}</small></button>`; }).join('')}</div></section>` : ''}
    ${p.lock ? lockBox('p_' + k, p.lock) : ''}`;
  m.onclick = e => { if (e.target.closest('.bk')) return go('db'); const c = e.target.closest('[data-p]'); if (c) { m.scrollTop = 0; profile(m, c.dataset.p); } };
  bindLock(m, 'p_' + k, p.lock, () => profile(m, k));
}
function lockBox(id, L) {
  if (S.unlocked[id]) return `<section class="card secret"><h3>🔓 기밀</h3><pre>${esc(L.body || docBody(id))}</pre></section>`;
  return `<section class="card secret locked"><h3>🔒 기밀 열람</h3><p class="mute">${esc(L.hint)}</p><form class="lk"><input name="c" placeholder="열람 코드" autocomplete="off" autocapitalize="characters"><button>열람</button></form><p class="err"></p></section>`;
}
const docBody = id => (D.DOCS.find(d => d.k === id) || {}).body || '';
function bindLock(m, id, L, rerender) {
  const f = $('.lk', m); if (!f || !L) return;
  f.onsubmit = e => { e.preventDefault(); tick(2);
    const v = f.c.value.toUpperCase().replace(/[\s\-.]/g, '');
    if (v === L.code) { S.unlocked[id] = 1; beep(1046, .12); if (L.clue) gain(L.clue); save(); rerender(); }
    else { sfx.err(); $('.err', m).textContent = '코드 불일치. 접근 시도가 기록됩니다.'; } };
}

/* 문서 */
function openDoc(k) {
  const m = $('#main'); const d = D.DOCS.find(x => x.k === k); tab = 'docs'; hud();
  if (!d.lock) { firstRead(k); if (d.clue) gain(d.clue); }
  m.innerHTML = `<button class="bk">‹ 문서함</button><h2 class="pg">${esc(d.t)}</h2>
    ${d.lock ? lockBox(k, d.lock) : `<section class="card doc"><pre>${redact(esc(d.body))}</pre></section>`}`;
  m.onclick = e => { if (e.target.closest('.bk')) go('docs'); const r = e.target.closest('.rd'); if (r) { r.classList.add('peek'); toast('가려진 부분은 볼 수 없다'); } };
  bindLock(m, k, d.lock, () => openDoc(k));
  if (d.lock && S.unlocked[k]) firstRead(k);
}
const redact = s => s.replace(/█+/g, x => `<span class="rd">${x}</span>`);

/* 현장 지도 · 삼각측량 + 수습반 */
const COLS = 'ABCDEFGH';
const TOWERS = [['R2', 1, 2, 5.66], ['R5', 6, 3, 3.16], ['R7', 3, 8, 2.83]];
const FIND = {
  F6: { t: '구 성수 정수장 지하 배수로', b: '배수로 입구부터 물이 얼어 있다. 얼음 위에 발자국 하나. 안쪽에서 아주 희미하게, 숨소리.', clue: 'loc' },
  C4: { t: '헬기 추락 지점 인근', b: '성화가 군복을 발견한 곳. 돌 위의 자국, 그리고 서리.' },
  D5: { t: '매립지 배수관', b: '배수관 안쪽 벽에 서리가 줄지어 맺혀 있다. 누군가 이쪽으로 지나갔다. 서리는 동쪽으로 이어진다.', hint: 1 },
  E6: { t: '폐창고', b: '얼어붙은 손자국 하나가 문고리에. 방향은 동쪽. 바닥에 젖은 군화 자국은 없다. 맨발에 가까운 흔적.', hint: 1 },
  B3: { t: '헬기 잔해', b: '추락한 헬기. 꼬리날개가 부러져 있다. 운전수는 이미 후송됐다. 좌석 위에 박성화의 피 묻은 장갑 한 짝.' },
  A1: { t: '해안 방조제', b: '파도 소리가 크다. 방조제 위에는 아무 흔적도 없다. 누군가 여기서 오래 서 있었다면 알았을 것이다.' },
  G6: { t: '분진 밀집 지대', b: '바닥에 쌓인 분진이 한 방향으로 쏠려 있다. 마치 바람이 아니라 무언가가 끌어당기는 것처럼. 방향은 서쪽, F열.' },
  D3: { t: '무너진 컨테이너', b: '컨테이너 틈에서 컵라면 용기가 나왔다. 수습반원이 먹은 것이다. 보고서에는 적지 않기로 했다.' },
  H2: { t: '해변 웅덩이', b: '낚시꾼 한 명이 얼어붙은 웅덩이를 들여다보고 있다. "원래 이랬어요?" 수습반이 돌려보냈다.' },
  B2: { t: '중계탑 R2', b: '중계탑. 배터리 정상.' }, G3: { t: '중계탑 R5', b: '어제 배터리를 바꾼 중계탑.' }, D8: { t: '중계탑 R7', b: '중계탑. 주변에 괴수 분진.' },
};
const AMBIENT = ['잔해와 괴수 분진뿐이다.', '무너진 컨테이너. 사람 흔적 없음.', '바닷물이 고인 웅덩이. 얼어 있지 않다.', '부서진 펜스. 바람에 비닐이 날린다.', '낡은 타이어 더미. 그 위에 얇은 서리. 이건 자연 현상이다.', '녹슨 크레인 아래. 새 한 마리가 이쪽을 보고 있다.', '굳은 시멘트 바닥. 괴수의 발자국이 깊게 패어 있다.', '바람이 분진을 날려 보내고 있다. 사람의 흔적은 없다.'];
const ambient = id => AMBIENT[(id.charCodeAt(0) * 7 + id.charCodeAt(1)) % AMBIENT.length];
function renderMap(m) {
  const rings = S.admin && has('raw');
  m.innerHTML = `<h2 class="pg">현장 지도 <small>해안 매립지 · 1칸 0.5km</small></h2>
  <div class="fmap"><div class="fgrid">${[...Array(64)].map((_, i) => { const c = i % 8, r = Math.floor(i / 8) + 1, id = COLS[c] + r; const pr = S.probe[id];
      const tw = TOWERS.find(t => t[1] === c && t[2] === r);
      return `<button data-c="${id}" class="${pr ? 'probed' : ''}${pr && FIND[id] && FIND[id].clue ? ' hit' : ''}${tw ? ' tower' : ''}${id === 'C4' ? ' jk' : ''}">${tw ? tw[0] : pr ? '✓' : ''}</button>`; }).join('')}</div>
    ${rings ? `<svg class="rings" viewBox="0 0 8 8">${TOWERS.map(t => `<circle cx="${t[1] + .5}" cy="${t[2] - .5}" r="${t[3]}"/>`).join('')}</svg>` : ''}
    <div class="axis x">${[...COLS].map(c => `<i>${c}</i>`).join('')}</div><div class="axis y">${[1, 2, 3, 4, 5, 6, 7, 8].map(c => `<i>${c}</i>`).join('')}</div></div>
  <div class="legend"><span><i style="background:#4f8cff55"></i>중계탑</span><span><i style="background:#ffffff22"></i>수색 완료</span><span><i style="background:var(--am)"></i>단서 발견</span><span><i style="box-shadow:inset 0 0 0 1px var(--am)"></i>군복 발견 지점</span></div>
  <p class="mute">${rings ? '세 중계탑의 거리 원이 표시됩니다. 세 원이 모두 지나는 칸을 찾으세요.' : '원시 로그가 있으면 중계탑 거리 원이 표시됩니다. 지금은 어림짐작으로 수색해야 한다.'} 칸을 누르면 수습반을 보낼 수 있어요 (25분).</p>
  <div class="plog">${Object.keys(S.probe).map(id => `<p><b>${id}</b> ${esc((FIND[id] || { t: '이상 없음' }).t)}</p>`).join('')}</div>`;
  m.onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; const id = b.dataset.c;
    if (S.probe[id]) { const f = FIND[id] || { t: '이상 없음', b: ambient(id) }; return modal(`<div class="md-h"><b>${id} · ${esc(f.t)}</b><button data-close>닫기</button></div><p>${esc(f.b)}</p>`); }
    const mm = modal(`<div class="md-h"><b>${id} 수색</b><button data-close>취소</button></div><p>수습반을 ${id}로 보낼까요? 25분이 걸립니다.</p><button class="btn" data-go>파견</button>`);
    $('[data-go]', mm).onclick = async () => { mm.remove(); toast(`수습반 ${id} 이동 중…`); tick(25); S.probe[id] = 1;
      const f = FIND[id] || { t: '이상 없음', b: ambient(id) };
      if (f.clue) gain(f.clue); save(); renderMap(m);
      modal(`<div class="md-h"><b>수습반 보고 · ${id}</b><button data-close>확인</button></div><h3>${esc(f.t)}</h3><p>${esc(f.b)}</p>${f.clue ? '<p class="amber">→ 박성화 대위에게 이 위치를 보내세요.</p>' : ''}`); };
  };
}

/* 메일 */
const MAILS = {
  m_sys: { from: 'S-NET 전산팀', t: '[안내] 비밀번호 만료 7일 전', b: '비밀번호를 변경해 주세요. (변경해도 된다는 뜻은 아닙니다 — 관리자 계정은 국장님 승인 필요)' },
  m_cafe: { from: '식당', t: '[식단] 야식 운영 안내', b: '야근자 대상 컵라면 무제한 제공. 단, 박성화 대위는 1인 1개.' },
  m_kuk1: { from: '국장', t: '[승인 요청] A-03 최종 억제 프로토콜', clue: 'protocol', act: 1,
    b: '강여상 연구원.\n\nA-03 정윤호 일병은 교전 중 출전을 거부하고 현장을 이탈, 라이프 가더 신호를 고의로 차단한 것으로 판단됩니다.\n고급 인력의 외부 유출 및 통제 불능 상태의 폭주 위험을 방지하기 위해 최종 억제 프로토콜 집행을 요청합니다.\n\n담당 연구원 승인 시 즉시 집행. 06:00까지 회신이 없을 경우 자동 집행됩니다.\n\n— 국장' },
  m_mom: { from: '민원실', t: '[민원 전달] 정윤호 일병 보호자 문의', fire: 'mom1',
    b: '정윤호 일병 보호자(모친)께서 어제부터 연락이 두절됐다며 전화를 여러 차례 주셨습니다.\n"교육 중"이라는 안내 외에 드릴 말씀이 없어, 담당 연구원님 연락처를 전달했습니다. (개인정보 제공 동의 절차는 생략했습니다. 죄송합니다.)\n\n※ 보호자께서 "제가 모르는 서류가 있다"고 하셨으나 기록하지 못했습니다.\n— 민원실 야간 당직' },
  m_hr: { from: '인사팀', t: '[통보] 비번 중 현장 방문 경위서 제출 요청 (3회차)', b: '대상: 정우영 중령\n사유: 비번 중 매립지 무단 방문 의심 (위치 신호)\n본인 연락 두절. 담당 연구원님께서 확인해 주시기 바랍니다.\n\n※ 본인 진술 예상: "산책".' },
  m_kuk2: { from: '국장', t: '[재요청] 06:00 자동 집행 예정', b: '아직 회신이 없군요. 06:00 자동 집행합니다. 반려하려면 근거를 첨부하십시오. 감정이 아니라.' },
  m_med: { from: '의무실', t: '[상황] 김홍중 대령 병상 이탈 보고', b: '의무실 3번 침대가 비어 있습니다. 창문이 열려 있고 신발이 없습니다. 3층입니다.\n\n※ 국장님께는 아직 보고하지 않았습니다. (김홍중 대령이 메모를 남겼습니다: "산책")' },
  m_kuk3: { from: '국장', t: '[최종] 30분', b: '30분 남았습니다. 연구원님 경력도 생각하십시오.' },
  m_rej: { from: '국장', t: 'RE: [반려] A-03 최종 억제', b: '…자료 확인했습니다.\n억제는 보류합니다. 단, 06:00까지 귀환이 확인되지 않으면 A-03은 탈영 수배로 전환됩니다.\n그리고 이 건은 기록에 남습니다. 연구원님 이름으로.' },
  m_press: { from: '서울일보 사회부', t: 'RE: 제보 감사합니다', b: '자료 확인했습니다. 사실이라면… 아니, 사실이네요. 홍중 대령 측에서도 연락이 왔습니다.\n05:50 온라인 속보로 나갑니다. 제보자 보호는 약속합니다.' },
};
function addMail(id) { if (S.mails.find(m => m.id === id)) return; S.mails.unshift({ id, t: hm(S.t) }); sfx.mail(); toast(`새 메일 · ${esc(MAILS[id].t)}`, 'mail', 'mail:' + id); save(); hud(); if (tab === 'mail' && !$('.mv')) renderMail($('#main')); }
function renderMail(m, open) {
  if (open) {
    const ml = MAILS[open]; S.mread[open] = 1; if (ml.clue) gain(ml.clue); hud(); save();
    if (ml.fire && !S.fired['mf_' + open]) { S.fired['mf_' + open] = 1; setTimeout(() => trigger(ml.fire), 1400); }
    m.innerHTML = `<button class="bk">‹ 받은 메일</button><section class="card mv"><h3>${esc(ml.t)}</h3><p class="mute">${esc(ml.from)} · ${S.mails.find(x => x.id === open).t}</p><pre>${esc(ml.b)}</pre>
      ${ml.act ? (S.decision ? `<p class="amber">처리됨: ${S.decision === 'reject' ? '반려' : '승인'}</p>` : `<div class="acts"><button class="btn red" data-a="ok">승인</button><button class="btn" data-a="no">반려 (근거 첨부)</button></div><p class="mute">반려하려면 근거 두 가지가 필요하다: 살아 있고 안정적이라는 증거, 그리고 억제가 부당하다는 증거.</p>`) : ''}</section>`;
    m.onclick = e => { if (e.target.closest('.bk')) return renderMail(m);
      const a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'ok') { const c = modal(`<div class="md-h"><b>정말 승인합니까?</b><button data-close>취소</button></div><p>A-03 라이프 가더에 최대 압박 명령이 전송됩니다.</p><button class="btn red" data-y>승인</button>`); $('[data-y]', c).onclick = () => { c.remove(); S.decision = 'approve'; save(); ending('kill'); }; }
      else rejectFlow(m, open); };
    return;
  }
  m.innerHTML = `<h2 class="pg">메일 <button class="btn sm" data-x="compose">✎ 쓰기</button></h2><div class="mlist">${S.mails.map(x => { const ml = MAILS[x.id]; return `<button class="mi${S.mread[x.id] ? '' : ' un'}" data-m="${x.id}"><b>${esc(ml.from)}</b><span>${esc(ml.t)}</span><small>${x.t}</small></button>`; }).join('') || '<p class="mute">메일이 없다</p>'}</div>`;
  m.onclick = e => { const b = e.target.closest('[data-m]'); if (b) return renderMail(m, b.dataset.m); if (e.target.closest('[data-x="compose"]')) compose(m); };
}
const UNJUST = ['hong', 'report', 'spring', 'mingi', 'counsel', 'consent', 'mom', 'shred'];
function rejectFlow(m, open) {
  const sel = [];
  const draw = () => { const mm = $('.modal.rej'); if (mm) mm.remove();
    const md = modal(`<div class="md-h"><b>반려 사유 첨부 (${sel.length}/2)</b><button data-close>취소</button></div>
      <p class="mute">① 생존 증거 1개 + ② 부당 근거 1개를 고르세요.</p>
      ${clueList(Object.keys(S.clues), true, sel)}
      <button class="btn" data-send ${sel.length === 2 ? '' : 'disabled'}>반려 회신 보내기</button>`, 'rej');
    md.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { const k = b.dataset.k; const i = sel.indexOf(k); if (i >= 0) sel.splice(i, 1); else if (sel.length < 2) sel.push(k); draw(); }
      if (e.target.closest('[data-send]')) { md.remove(); tick(5);
        const alive = sel.includes('vitals'), unjust = sel.some(k => UNJUST.includes(k));
        if (alive && unjust) { S.decision = 'reject';
          const why = sel.find(k => UNJUST.includes(k));
          MAILS.m_rej.b = '…자료 확인했습니다.\n억제는 보류합니다. 단, 06:00까지 귀환이 확인되지 않으면 A-03은 탈영 수배로 전환됩니다.\n\n첨부하신 「' + D.CLUES[why].n + '」 건은 별도 감사 대상으로 분류합니다.\n그리고 이 건은 기록에 남습니다. 연구원님 이름으로.';
          addMail('m_rej'); toast('반려 회신 전송 — 억제 보류', 'clue'); save(); hud(); renderMail(m, open); }
        else { sfx.err(); addMailOnce('m_bad', { from: '국장', t: 'RE: 반려 사유 불충분', b: alive ? '살아 있는 건 알겠습니다. 그래서 억제가 부당하다는 근거는?' : unjust ? '그래서, 살아는 있습니까? 생존과 안정 상태를 증명하십시오.' : '근거가 아닙니다. 다시 보내십시오.' }); renderMail(m, open); } } });
  };
  draw();
}
function addMailOnce(id, ml) { MAILS[id + S.t] = ml; S.mails.unshift({ id: id + S.t, t: hm(S.t) }); sfx.mail(); toast(`${esc(ml.t)}`, 'mail', 'mail:' + id + S.t); save(); hud(); }
function compose(m) {
  const known = S.read.board_press;
  const md = modal(`<div class="md-h"><b>새 메일</b><button data-close>취소</button></div>
    <label class="fld">받는 사람<select name="to">${known ? '<option value="press">tip@seoul-ilbo.kr (서울일보 제보)</option>' : ''}<option value="kuk">국장</option><option value="it">전산팀</option></select></label>
    <p class="mute">첨부할 단서를 고르세요.</p>
    ${Object.keys(S.clues).map(k => `<button class="cl pick" data-k="${k}"><b>${esc(D.CLUES[k].n)}</b></button>`).join('') || '<p class="mute">단서가 없다</p>'}`);
  md.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; const to = $('select', md).value, k = b.dataset.k; md.remove(); tick(5); toast('메일 전송됨');
    if (to === 'press') { if (['spring', 'hong', 'consent'].includes(k)) { if (!flag('leaked')) { S.flags.leaked = 1; setTimeout(() => addMail('m_press'), 2500); } } else setTimeout(() => addMailOnce('m_pr', { from: '서울일보 사회부', t: 'RE: 제보', b: '감사합니다. 다만 이것만으로는 기사가 어렵습니다. 더 결정적인 자료가 있다면…' }), 2500); }
    else if (to === 'kuk') setTimeout(() => addMailOnce('m_k', { from: '국장', t: 'RE: (제목 없음)', b: k === 'spring' || k === 'consent' ? '…이 문서를 어디서 봤습니까. 지금 당장 제 방으로 오십시오.' : k === 'shred' ? '…누가 그런 말을 했습니까. 당직자 명단을 제출하십시오.' : '용건을 정확히 적으십시오.' }), 2000);
    else setTimeout(() => addMailOnce('m_i', { from: '전산팀', t: 'RE: 문의', b: '관리자 비번 바꾸라고 국장님께 말 좀 해 주세요. 제발.' }), 2000); });
}

/* 대나무숲 */
function boardPosts() { return [...S.posts.map(p => ({ ...p, mine: 1 })), ...S.bp.slice().reverse().map(i => ({ ...D.LATE_POSTS[i], late: i })), ...D.POSTS]; }
function renderBoard(m, open) {
  const posts = boardPosts();
  if (open != null) { const p = posts[open]; if (!p) return renderBoard(m); if (p.t.startsWith('[제보]')) S.read.board_press = 1; if (p.late != null) { S.read['lp' + p.late] = 1; hud(); } firstRead('post_' + p.t, 2);
    m.innerHTML = `<button class="bk">‹ 대나무숲</button><section class="card post"><h3>${esc(p.t)}</h3><p>${esc(p.b)}</p><div class="cm">${p.c.map((c, i) => `<p><b>익명${i + 1}</b> ${esc(c)}</p>`).join('')}</div></section>`;
    m.onclick = e => { if (e.target.closest('.bk')) renderBoard(m); }; return; }
  m.innerHTML = `<h2 class="pg">대나무숲 <small>익명 게시판</small> <button class="btn sm" data-x="write">✎ 글쓰기</button></h2>
    <div class="blist">${posts.map((p, i) => `<button class="bp" data-i="${i}"><b>${p.mine ? '<span class="amber">[내 글]</span> ' : ''}${p.late != null && !S.read['lp' + p.late] ? '<span class="amber">NEW</span> ' : ''}${esc(p.t)}</b><small>댓글 ${p.c.length}</small></button>`).join('')}</div>`;
  m.onclick = e => { const b = e.target.closest('[data-i]'); if (b) return renderBoard(m, +b.dataset.i);
    if (e.target.closest('[data-x="write"]')) { const opts = [
        ['vent', '야근 7일째입니다', '집에 가고 싶어요. 이상.', null],
        ['hong', '라이프 가더 "기기 오작동"의 진실', '작년 S급 휴직, 오작동 아닙니다. 퇴직 의사 다음 날 최종 억제 시험 집행. 심정지 4분.', 'hong'],
        ['spring', '프로젝트 늦은 봄을 아십니까', '15세 검사를 통과한 민간인에게 발현을 "유도"했습니다. 대상자는 본인도 모릅니다. 문서 첨부.', 'spring'],
      ];
      const md = modal(`<div class="md-h"><b>익명 글쓰기</b><button data-close>취소</button></div>${opts.map(o => `<button class="cl pick" data-o="${o[0]}" ${o[3] && !has(o[3]) ? 'disabled' : ''}><b>${o[1]}</b><p>${o[3] && !has(o[3]) ? '🔒 근거가 될 단서가 없다' : esc(o[2])}</p></button>`).join('')}`);
      md.addEventListener('click', ev => { const b = ev.target.closest('[data-o]'); if (!b || b.disabled) return; const o = opts.find(x => x[0] === b.dataset.o); md.remove(); tick(5);
        const p = { t: o[1], b: o[2], c: [] }; S.posts.unshift(p);
        const CM = { vent: ['ㅠㅠ 힘내세요', '저도요', '여상 씨죠? 커피 그만'], hong: ['…진짜?', '그래서 1년을 쉬었구나', '이거 캡처함', '관리자 삭제 전에 다들 봐'], spring: ['뭐야 이거', '나도 15세 검사 민간인이었는데', '이게 사실이면 우리 다', '서울일보 제보함', '센티넬은 소모품이 아니다', '글 삭제되기 전에 백업 완료'] }[o[0]];
        if (o[0] === 'spring') S.flags.leaked = 1;
        CM.forEach((c, i) => setTimeout(() => { p.c.push(c); save(); if (tab === 'board' && !$('.post')) renderBoard($('#main')); if (i === 1) toast(`대나무숲 · 댓글 ${p.c.length}개`); }, 1500 * (i + 1)));
        save(); renderBoard(m); }); } };
}

/* 훈련 시뮬레이터: 눈 → 눈 → 뒷목 */
function renderSim(m) {
  const best = store.get('sentinel.sim', 0);
  const board = [...D.BOARD, ['강여상 (나)', best]].sort((a, b) => b[1] - a[1]);
  m.innerHTML = `<h2 class="pg">훈련 시뮬레이터 <small>40m급 대응</small></h2>
    <section class="card"><p>"제일 처음은 괴수의 시야를 제한해야 해요. 한 눈씩. 그다음이 뒷목." — 강여상, 신입 교육 자료</p>
    <div class="simw"><canvas id="sim"></canvas><div class="sim-o"><button class="btn" data-x="go">훈련 시작 (15분)</button></div></div></section>
    <section class="card"><h3>훈련 기록</h3>${board.map((b, i) => `<p class="row"><span>${i + 1}. ${b[0]}</span><b>${b[1]}</b></p>`).join('')}</section>`;
  m.onclick = e => { if (e.target.closest('[data-x="go"]')) { tick(15); runSim(m); } };
  drawKaiju($('#sim'), null, 0);
}
function drawKaiju(cv, tgt, t) {
  const x = cv.getContext('2d'); cv.width = 320; cv.height = 220; const W = 320, H = 220;
  x.fillStyle = '#0b1220'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#1a2436'; for (let i = 0; i < 12; i++) x.fillRect(i * 28, H - 40 - (i * 37 % 50), 20, 60);
  const sw = Math.sin(t / 500) * 10;
  x.save(); x.translate(W / 2 + sw, H / 2 + 20);
  x.fillStyle = '#2a1e1e'; x.beginPath(); x.ellipse(0, 30, 90, 70, 0, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.ellipse(0, -30, 60, 45, 0, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#3a2a2a'; x.beginPath(); x.moveTo(-50, -60); x.lineTo(-30, -95); x.lineTo(-20, -60); x.moveTo(50, -60); x.lineTo(30, -95); x.lineTo(20, -60); x.fill();
  x.restore();
  if (tgt) { x.strokeStyle = '#ffd36a'; x.lineWidth = 2; x.beginPath(); x.arc(tgt.x + sw, tgt.y, tgt.r, 0, Math.PI * 2); x.stroke(); x.beginPath(); x.arc(tgt.x + sw, tgt.y, tgt.r * (1 - tgt.p), 0, Math.PI * 2); x.stroke(); }
}
function runSim(m) {
  const cv = $('#sim'), o = $('.sim-o', m); o.innerHTML = '';
  const steps = [{ n: '왼쪽 눈', x: 138, y: 100 }, { n: '오른쪽 눈', x: 182, y: 100 }, { n: '뒷목', x: 160, y: 62 }];
  let i = 0, score = 0, rounds = 0, t0 = performance.now(), tgt = null, raf;
  const lbl = el('div', 'sim-l'); o.appendChild(lbl);
  const next = () => { if (rounds >= 3) return done(); const s = steps[i]; tgt = { ...s, x: s.x - 160 + 160 + (Math.random() - .5) * 20, y: s.y + 20 + (Math.random() - .5) * 14, r: 16, p: 0 }; t0 = performance.now(); lbl.textContent = `${rounds + 1}라운드 · ${s.n}!`; };
  const loop = t => { if (!document.body.contains(cv)) return; tgt.p = Math.min(1, (performance.now() - t0) / 1600); drawKaiju(cv, tgt, t);
    if (tgt.p >= 1) { lbl.textContent = '놓쳤다! 괴수가 몸을 비튼다'; sfx.err(); i = 0; rounds++; setTimeout(next, 500); tgt.p = 0; t0 = performance.now() + 500; }
    raf = requestAnimationFrame(loop); };
  cv.onclick = e => { const r = cv.getBoundingClientRect(); const px = (e.clientX - r.left) * 320 / r.width, py = (e.clientY - r.top) * 220 / r.height; const sw = Math.sin(performance.now() / 500) * 10;
    if (Math.hypot(px - tgt.x - sw, py - tgt.y) < tgt.r + 6) { const g = Math.round((1 - tgt.p) * 1000); score += g; beep(900 + i * 200, .06); i++; lbl.textContent = `명중 +${g}`;
      if (i >= 3) { i = 0; rounds++; score += 300; lbl.textContent = '뒷목 관통! 괴수가 분진으로 흩어진다'; beep(1568, .2); }
      setTimeout(next, 250); t0 = performance.now() + 250; } else { score = Math.max(0, score - 100); sfx.err(); } };
  const done = () => { cancelAnimationFrame(raf); cv.onclick = null; const best = store.get('sentinel.sim', 0); if (score > best) store.set('sentinel.sim', score);
    if (score > 8610 && !S.fired.wsim) { S.fired.wsim = 1; setTimeout(() => trigger('w_sim'), 1500); }
    o.innerHTML = `<div class="sim-l">훈련 종료 · <b>${score}</b>점${score > best ? ' · 최고 기록!' : ''}</div><button class="btn" data-x="go">다시 (15분)</button>`;
    setTimeout(() => { if (tab === 'sim') { const keep = o.innerHTML; renderSim(m); $('.sim-o', m).innerHTML = keep; } }, 50); };
  next(); raf = requestAnimationFrame(loop);
}

/* ───── 엔딩 ───── */
function epilogue(k) {
  const L = [], good = ['return', 'true', 'all'].includes(k);
  if (good) {
    L.push('배수로 입구에서, 성화는 헬기에서 하지 못한 대답을 했다. "아니. 너는 도구 아니야."', '윤호는 대답 대신 성화의 옆구리에 손을 댔다. 피가 얼어서 멈췄다.');
    L.push(flag('mingi_go') ? '민기는 의무실 침대 옆에 앉아 손만 잡고 있었다. 윤호가 먼저 말했다. "괜찮아." 처음으로.' : '가이딩은 아직 약물이다. 민기와는 아직, 눈을 못 마주친다.');
    if (flag('mingi_go') && flag('mom_on')) L.push('민기는 사물함에서 장갑을 꺼냈다. 어머니가 사 주신 것이었다. 윤호는 한참 보다가 끼었다.');
    if (talked('정우영')) L.push('우영은 헬기장에서 윤호를 보자마자 어깨부터 쳤다. "야, 정2." "…정1, 아프다." 동갑의 인사는 늘 그런 식이었다.');
    if (talked('김홍중')) L.push('복귀 사유를 "조용해서"라고 적었던 홍중은, 퇴원 서류의 사유란에 "시끄러워서"라고 적었다.');
    if (flag('mom_msg')) L.push('그날 아침, 윤호는 어머니께 처음으로 전화를 걸었다. "밥은 먹었어, 엄마."');
  }
  if ((k === 'true' || k === 'all') && flag('hong_testify')) L.push('청문회 첫 증인은 김홍중이었다. "저는 4분간 죽어 있었습니다."');
  if (k === 'free') {
    if (flag('told')) L.push('그는 떠나기 전에 알았다. 자기가 왜 그렇게 됐는지. 그래서, 돌아오지 않았다.');
    if (flag('woo_key')) L.push('현장 지휘관 키의 사용 기록에는 정우영 중령의 이름이 남았다. 징계위에서 그는 한 줄만 말했다. "산책 중이었습니다."');
    if (flag('mom_msg')) L.push('어머니의 휴대폰에는 일주일 뒤 문자 한 통이 왔다. 발신번호는 없었다. "밥 먹었어."');
  }
  if (k === 'lost') {
    L.push('성화는 매주 일요일 정수장에 갔다. 불을 피우고, 한 시간 앉아 있다 돌아왔다.');
    if (talked('정우영')) L.push('우영은 같은 시간에 헬기장에서 공간을 열었다 닫았다 했다. 어디에도 닿지 않았다.');
  }
  if (k === 'kill') {
    L.push('휴게실 냉동고에는 아이스크림 막대 열두 개가 그대로 남아 있었다. 아무도 먹지 않았다.');
    if (talked('정우영')) L.push('우영은 장례식에 오지 않고 헬기장에 혼자 앉아 있었다. 한 번, "정2" 하고 불렀다. 대답은 없었다.');
    if (flag('mom_on')) L.push('윤호의 어머니는 센터에서 온 서류에 서명하지 않았다. 서명은 이번에도, 사후였다.');
  }
  return L;
}
function ending(k) {
  if (S.ending) return;
  if (k === 'true' && flag('hong_testify') && flag('mingi_go') && flag('woo_ally')) k = 'all';
  S.ending = k; store.set(SAVE, null);
  const e = D.ENDINGS.find(x => x.k === k); const E = store.get(ENDS, {}); const first = !E[k]; E[k] = 1; store.set(ENDS, E);
  if (k === 'kill') sfx.alarm(); else beep(660, .4, 'triangle');
  const lines = [...e.body.split('\n'), ...epilogue(k)].filter(Boolean);
  const docsRead = D.DOCS.filter(d => S.read[d.k]).length;
  const o = el('div', 'endc', `${fsBtn()}<div class="ec-in"><small>ENDING · ${D.ENDINGS.indexOf(e) + 1}</small><h2 style="color:${e.col}">${esc(e.t)}</h2><div class="ep">${lines.map((t, i) => `<p style="animation-delay:${(0.7 + i * 1.0).toFixed(1)}s">${esc(t)}</p>`).join('')}</div>
    <div class="es"><span>종료 ${hm(S.t)}</span><span>단서 ${Object.keys(S.clues).length}/${Object.keys(D.CLUES).length}</span><span>문서 ${docsRead}/${D.DOCS.length}</span></div>${first ? '<em>새 엔딩을 찾았다</em>' : ''}
    <h4>엔딩 ${Object.keys(E).length} / ${D.ENDINGS.length}</h4>${endList(E)}<div class="bt-btn"><button data-x="again">다시 접속</button><button data-x="title">처음 화면</button></div></div>`);
  o.style.setProperty('--ec', e.col);
  app.appendChild(o);
  const ep = $('.ep', o); ep.onclick = () => $$('p', ep).forEach(p => { p.style.animation = 'none'; p.style.opacity = 1; });
  o.onclick = ev => { const b = ev.target.closest('[data-x]'); if (!b) return; S = fresh(); tab = 'home'; curThread = null; if (b.dataset.x === 'again') login(); else boot(); };
}

window.__sn = { get S() { return S; }, set S(v) { S = v; }, tick, trigger, attach, reply, gain, go, ending, need, D, NODES, MAILS, PAGES };
boot();
})();
