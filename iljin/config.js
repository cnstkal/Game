const lv = (a, w) => v => w[a.findIndex(n => v < n) < 0 ? w.length - 1 : a.findIndex(n => v < n)];
window.RS_CFG = {
  id: 'iljin', mainPov: '윤호', start: { pov: '윤호', gut: 0, hj: 0, yh: 0, rc: 0, hc: 0 },
  colors: { 윤호: '#2467b8', 홍중: '#d3263a', 우영: '#c26a12', 지혜: '#b8468a', 철수: '#5a5f6e', 태식: '#4a4a52', 담임: '#3c7a5a', 학주: '#7a5230', 문지기: '#5a5f6e', 어머니: '#8a5a86', 재단사: '#5a5f6e', 학생: '#5a5f6e' },
  stats: [
    ['gut', '윤호의 깡', '#ff8a2a', 60, lv([8, 20, 38], ['있는 듯 없는 듯', '할 말은 하는 반장', '피하지 않는 반장', '신임 일짱 후보'])],
    ['hj', '홍중의 신경', '#ff4a5e', 90, lv([10, 30, 55], ['패고 싶은 애', '자꾸 눈에 띄는 애', '지켜야 하는 애', '귀가 작은 애'])],
    ['yh', '윤호의 마음', '#4a90e0', 36, lv([4, 16, 28], ['무섭다', '덜 무섭다', '안 무섭다', '좋아한다, 이번에는 진짜로'])],
  ],
  statNote: '깡이 세질수록 할 수 있는 일이 늘어납니다. 소문은 수첩에 적어 두고 직접 확인하세요.',
  names: { gut: '깡', hj: '홍중', yh: '윤호', hc: '의외의 점' },
  bookBtn: '수첩', bookName: '반장 수첩',
  columns: { r: { name: '들은 소문', toast: '소문을 적었다', col: '#4a4a52' }, c: { name: '확인한 소문', toast: '소문 확인 완료', col: '#2467b8', count: 'rc' }, h: { name: '김홍중의 의외의 점', toast: '의외의 점 발견', col: '#d3263a', count: 'hc' }, n: { name: '나의 메모', toast: '수첩에 적었다', col: '#b8741a' } },
  pickFrom: 'h', pickFx: 'hj+4', pickLine: r => r + '.',
  places: { gate: '교문', hall: '복도', class: '교실', pasta: '파스타집', stop: '버스 정류장', multi: '다목적실', home: '윤호의 방', back: '학교 뒤편', town: '번화가', bench: '자판기 앞', roof: '옥상', yard: '폐차장', office: '교무실', shop: '홍중수선', cover: '' },
  sprite: (w, V) => w === '홍중' && V.gl ? '홍중안경' : w,
  titleBg: 'cover',
  title: '<div class="ti"><h1><i>내 남자친구는</i><br>일진짱</h1><p class="tag">반 년만 조용히 버티려던 반장 정윤호. 맞아 죽기 직전, 일짱에게 고백해 버렸다.</p>',
  titleArt() {},
};
