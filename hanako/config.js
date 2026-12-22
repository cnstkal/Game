const lv = (a, w) => v => w[a.findIndex(n => v < n) < 0 ? w.length - 1 : a.findIndex(n => v < n)];
window.RS_CFG = {
  id: 'hanako', start: { pov: '성화', yh: 0, hk: 0, df: 0, sis: 0 },
  colors: { 성화: '#2c5f8a', 윤호: '#a8482a', 하나코: '#c23a62', 누나: '#7a4ab0', 교수: '#5c6470', 조원: '#2f8a5c' },
  stats: [
    ['yh', '윤호의 마음', '#ff8a4a', 90, lv([10, 30, 50, 75], ['옆자리 사람', '친한 형', '자꾸 찾는 형', '기다리는 형', '좋아하는 형'])],
    ['hk', '하나코 필터', '#ffd22e', 100, lv([20, 45, 65, 85], ['거의 벗겨졌다', '가끔 겹쳐 보인다', '자꾸 겹쳐 보인다', '하나코쨩으로 보인다', '하나코쨩이다'])],
  ],
  statNote: '하나코 필터가 짙으면 윤호가 하나코쨩으로 보입니다. 윤호만의 점을 하나씩 알아갈수록 옅어집니다.',
  names: { yh: '윤호', hk: '하나코 필터' },
  bookBtn: '수첩', bookName: '하나코쨩 싱크로율',
  columns: { h: { name: '하나코쨩과 같은 점', toast: '하나코쨩과 같은 점', col: '#ffd22e' }, y: { name: '윤호만의 점', toast: '하나코쨩과 다른 점', col: '#ffa87a', count: 'df', fx: 'hk-3' } },
  pickFrom: 'y', pickFx: 'yh+4', pickLine: r => r + '...',
  sprite: w => w === '성화' ? '성화사복' : w === '윤호' ? '윤호점' : w,
  places: { otaku: '성화의 자취방', class: '강의실', cafe: '카페', gym: '체육관', street: '번화가', library: '도서관', food: '돈까스집', fest: '대학 축제', campus: '캠퍼스', studio: '작업실' },
  titleBg: 'otaku',
  title: '<div class="ti"><h1>하나코쨩이<br>살아있다?</h1><p class="tag">개강 첫날, 옆자리에 최애가 앉아 있었다. 눈 밑의 점 두 개까지 똑같은, 186cm 사회체육과 남학우가.</p>',
  titleArt(box, crop, SPR) { [['하나코', 'half'], ['윤호점', 'half2']].forEach(([n, c]) => { const k = document.createElement('canvas'); k.width = 224; k.height = 205; k.getContext('2d').drawImage(SPR[n].base, 0, 0); k.className = c; box.appendChild(k); }); },
};
