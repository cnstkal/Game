const lv = (a, w) => v => w[a.findIndex(n => v < n) < 0 ? w.length - 1 : a.findIndex(n => v < n)];
window.RS_CFG = {
  id: 'seventh', mainPov: '성화', start: { pov: '성화', hb: 0, tr: 0, no: 0, mg: 0, mc: 0, act: 0 },
  colors: { 성화: '#2f6b57', 윤호: '#2f6fb0', 새엄마: '#b23a5e', 아빠: '#6a5a40', 민기: '#c2502a', 두식: '#6a7a10', 하나: '#c46a98', 주인: '#a0622a', 어머니: '#8a5a86', 선생님: '#4a6a8a' },
  stats: [
    ['hb', '성화의 형 노릇', '#2f8a6a', 36, lv([6, 14, 24], ['초보 형', '반찬 배달부', '부모 겸 형', '세상에서 가장 멋진 형'])],
    ['tr', '윤호의 믿음', '#3a86d0', 44, lv([6, 16, 28], ['반찬 주는 사람', '우리 형', '콩으로 메주를 쑨대도 믿는 형', '성은 다른데 우리 형'])],
    ['no', '윤호의 싫다는 말', '#e0702a', 20, lv([3, 8, 14], ['못 한다', '속으로만 한다', '작게 한다', '크게 한다'])],
    ['mg', '민기와의 인연', '#c2502a', 5, lv([1, 3, 5], ['모르는 사람', '고깃집 사장님', '봉투를 모으는 사람', '귀가 빨개지는 사람'])],
  ],
  statNote: '윤호가 싫다는 말을 할 수 있게 될수록 할 수 있는 대답이 늘어납니다. 아줌마들의 행방은 가계부에 모입니다.',
  names: { hb: '형 노릇', tr: '믿음', no: '싫다는 말', mg: '민기' },
  bookBtn: '가계부', bookName: '형의 가계부',
  columns: { y: { name: '정윤호에 대하여', toast: '윤호에 대해 알게 됐다', col: '#2f6fb0' }, m: { name: '아줌마들의 행방', toast: '행방의 실마리', col: '#b23a5e', count: 'mc' }, d: { name: '두식이라는 사람', toast: '두식에 대해 알게 됐다', col: '#6a7a10' }, n: { name: '형의 메모', toast: '가계부에 적었다', col: '#2f6b57' } },
  pickFrom: 'y', pickFx: '', pickLine: r => r + '.',
  places: { table: '성화네 집', room: '성화의 방', hill: '달동네 비탈', roof: '옥탑 마당', roofn: '옥탑 마당', okt: '옥탑방', school: '교실', street: '골목', home: '새 집', grill: '고깃집', sauna: '찜질방', yard: '마당 있는 집', cover: '' },
  titleBg: 'cover',
  title: '<div class="ti"><h1><i>일곱번째</i><br>새엄마</h1><p class="tag">일주일짜리일 줄 알았던 새엄마가 눌러붙었다. 옥탑방에는 그 여자의 아들이 한 달째 혼자 살고 있었다.</p>',
  titleArt() {},
};
