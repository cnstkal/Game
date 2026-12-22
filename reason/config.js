const lv = (a, w) => v => w[a.findIndex(n => v < n) < 0 ? w.length - 1 : a.findIndex(n => v < n)];
window.RS_CFG = {
  id: 'reason', start: { pov: '윤호', yh: 0, sh: 0, rm: 0, rs: 0 },
  colors: { 윤호: '#2f6fb8', 성화: '#c43c48', 민주: '#2f8a5c', 진욱: '#a0641e', 리더: '#6a52b0', 멤버: '#6a52b0', 매니저: '#5c6470', 디제이: '#a8407c' },
  stats: [
    ['yh', '윤호의 마음', '#4a90dc', 110, lv([10, 30, 60, 90], ['그냥 셔터맨', '입덕 부정기', '최애', '최애보다 조금 더', '좋아하는 사람'])],
    ['sh', '성화의 마음', '#e8505a', 150, lv([12, 35, 70, 110], ['눈에 띄는 팬', '자꾸 생각나는 애', '번호를 물어본 사이', '짝사랑', '너라서'])],
    ['rm', '소문', '#8a8496', 6, lv([1, 3, 4], ['조용하다', '누가 봤을지도', '위태롭다', '카메라가 붙었다'])],
  ],
  statNote: '두 사람의 시점을 오가며 이야기가 진행됩니다. 소문이 커지면 밤 골목도 안전하지 않습니다.',
  names: { yh: '윤호', sh: '성화', rm: '소문' },
  bookBtn: '이유', bookName: '이유 수첩',
  columns: { yh: { name: '윤호가 성화를', toast: '이유가 하나 늘었다', col: '#2f6fb8', count: 'rs' }, sh: { name: '성화가 윤호를', toast: '이유가 하나 늘었다', col: '#c43c48', count: 'rs' } },
  pickFrom: 'yh', pickFx: 'sh+10 yh+5', pickLine: r => r.replace(/서$/, '서요.'),
  sprite: (w, V, bg) => w === '성화' ? '성화' + (/^(stage|fansign|concert)$/.test(bg) ? '' : '사복') : w,
  places: { food: '돈까스집', stage: '특설무대', train: '전철', bbq: '고깃집', room: '윤호의 자취방', fansign: '팬사인회', pub: '술집', alley: '골목', car: '차 안', cafe: '카페', street: '밤거리', company: '소속사', practice: '연습실', dorm: '숙소', concert: '공연장', radio: '라디오', campus: '캠퍼스' },
  titleBg: 'campus',
  title: '<div class="ti"><h1>널 사랑할 수밖에<br>없는 이유</h1><p class="tag">한우 한 끼에 넘어간 일일 대타 홈마 정윤호. 카메라 너머의 흑발과 눈이 마주쳤다.</p>',
  titleArt(box, crop) { [['성화', 'p1'], ['윤호', 'p2']].forEach(([n, c]) => { const d = document.createElement('div'); d.className = 'pola ' + c; d.appendChild(crop(n, n === '성화' ? '웃음' : '부끄')); box.appendChild(d); }); },
};
