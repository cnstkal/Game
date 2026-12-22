const lv = (a, w) => v => w[a.findIndex(n => v < n) < 0 ? w.length - 1 : a.findIndex(n => v < n)];
window.RS_CFG = {
  id: 'android', start: { pov: '김박사', yh: 0, hj: 0, rk: 0, em: 0, mn: 0, out: 0 },
  colors: { 홍중: '#4a5fd0', 'LK-17': '#4a5fd0', 윤호: '#c0563f', 남자: '#c0563f', 김박사: '#6d7683', 종식: '#8a6a34', 해주: '#a8508a', 보안요원: '#3f6f7a', 조사관: '#4a4f66', 안내음성: '#6a7ad0', 행인: '#7a7480', 기사: '#7a7480', 앵커: '#7a7480', 직원: '#7a7480' },
  stats: [
    ['yh', '윤호의 마음', '#ff8f7a', 110, lv([8, 30, 55, 85], ['기계 주인', '홍중이 형 제발', '맞은편에 앉은 형', '자꾸 손이 가는 형', '덴마크라도 같이 갈 형'])],
    ['hj', '홍중의 마음', '#6f86f5', 110, lv([8, 30, 55, 85], ['데이터 없음', '분석 중', '원인 불명의 따끔거림', '고장이 의심됨', '고장이 아님'])],
    ['rk', '회수 위험', '#8a8496', 8, lv([1, 3, 5], ['없음', '누가 봤을지도', '조사 중', '회수 대상'])],
  ],
  // 그림이 오면: 매대·정비소에서는 LK-17 옷, 바깥에서는 외출복
  sprite: (w, V, bg) => w === 'LK-17' ? '홍중' : w === '남자' && /^(home)$/.test(bg) ? '윤호' : w,
  statNote: '홍중이 감정을 배울수록 할 수 있는 말이 늘어납니다. 회수 위험은 홍중이 혼자 떠안은 일의 크기입니다.',
  names: { yh: '윤호', hj: '홍중', rk: '회수 위험' },
  bookBtn: '설명서', bookName: '정윤호 사용설명서',
  columns: { e: { name: '홍중이 배운 감정', toast: '새로 배운 감정', col: '#5b70e0', count: 'em' }, m: { name: '정윤호 사용설명서', toast: '설명서에 추가', col: '#d8705c', count: 'mn' } },
  pickFrom: 'm', pickFx: 'yh+6 hj+4', pickLine: r => `정윤호 사용설명서. ${r}.`,
  places: { shelf: '할인 매장', lab: '김 박사의 연구실', shop: '정비소', home: '윤호의 집', bed: '윤호의 방', mart: '대형 마트', cinema: '영화관', night: '밤거리', er: '응급실', yard: '응급실 앞', alley: '뒷골목', park: '공원', ward: '병실', hear: '심사실', air: '공항', cph: '코펜하겐', snow: '눈길', walk: '' },
  titleBg: 'walk',
  title: '<div class="ti"><i class="tg">LK-17 <b>판매 완료</b></i><h1>안드로이드도<br>사랑이 하고싶다</h1><p class="tag">하자 없음. 최신식 성능. 접시를 여섯 개쯤 깨고, 손이 차갑고, 슬픔이 뭔지 모른다.</p>',
  titleArt() {},
};
