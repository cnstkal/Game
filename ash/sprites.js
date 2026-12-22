// 잿빛도시 도트 초상 — spr/<src>.webp (768×960)
// b = 눈 감은 조각(<src>_b.webp)의 위치, bw = 그 너비. 눈 깜빡임은 style.css의 pblink가 맡는다
(() => {
const W = 768, H = 960;
const IMG = {
  '윤호': { src: 'yunho', b: [287, 201], bw: 205 },
  '성화': { src: 'seonghwa', b: [289, 182], bw: 230 },
  '우영': { src: 'wooyoung', b: [288, 231], bw: 228 },
  '홍중': { src: 'hongjoong', b: [284, 223], bw: 207 },
  '여상': { src: 'yeosang', b: [303, 191], bw: 204 },
  '민기': { src: 'mingi', b: [304, 186], bw: 208 },
  '종호': { src: 'jongho', b: [282, 229], bw: 237 },
  '산': { src: 'san', b: [284, 225], bw: 216 }
};
const pic = (src, alt) => { const m = new Image(); m.src = `spr/${src}.webp`; m.alt = alt; return m; };
window.ASH_SPRITES = {};
for (const [k, s] of Object.entries(IMG)) {
  const lid = pic(s.src + '_b', ''); lid.className = 'bl';
  lid.style.cssText = `left:${s.b[0] / W * 100}%;top:${s.b[1] / H * 100}%;width:${s.bw / W * 100}%`;
  s.el = [pic(s.src, k), lid];
  window.ASH_SPRITES[k] = { url: `spr/${s.src}.webp`, w: W, h: H };
}
window.ASH_PIX = {
  has: who => !!IMG[who],
  // 무대에 초상을 붙인다 (미리 불러 둔 그림을 다시 쓴다)
  mount(root) { root.querySelectorAll('[data-pix]').forEach(el => { const s = IMG[el.dataset.pix]; if (s) el.replaceChildren(...s.el); }); },
};
})();
