// 미등록 도트 초상 — spr/<src>.webp (768×960, 머리 꼭대기 높이 통일)
// b = 눈 감은 조각(<src>_b.webp)의 위치, bw = 그 너비. 눈 깜빡임은 style.css의 blink가 맡는다
window.OMEGA_SPR = {
  '성화': { src: 'seonghwa', b: [267, 201], bw: 220 },
  '윤호': { src: 'yunho', b: [266, 184], bw: 233 },
  '민기': { src: 'mingi', b: [268, 200], bw: 235 },
  '도현': { src: 'dohyun', b: [274, 198], bw: 222 },
  '태원': { src: 'taewon', b: [266, 195], bw: 239 },
  '수진': { src: 'sujin', b: [295, 201], bw: 182 },
  '지호': { src: 'jiho', b: [291, 199], bw: 212 }
};
for (const [k, s] of Object.entries(window.OMEGA_SPR)) s.el = ['', '_b'].map(v => {
  const m = new Image(); m.src = `spr/${s.src}${v}.webp`; m.alt = v ? '' : k;
  if (v) { m.className = 'bl'; m.style.cssText = `left:${s.b[0] / 7.68}%;top:${s.b[1] / 9.6}%;width:${s.bw / 7.68}%`; }
  return m;
});
