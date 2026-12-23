// 안식처 — 휴대폰 화면으로 진행되는 이야기
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const wait = ms => new Promise(r => setTimeout(r, SKIP.on ? Math.min(ms, 12) : ms));

/* ───────── 아이콘 (직접 그린 벡터) ───────── */
const P = {
  thumb: '<path d="M7 10v10H4V10zM9 20h8.2a2 2 0 002-1.6l1.2-6A2 2 0 0018.4 10H14l.8-3.6A1.8 1.8 0 0013 4.2L9 10z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
  share: '<path d="M14 5l7 6.5-7 6.5v-4c-5 0-8 1.5-10.5 5 .8-5.3 3.8-9.5 10.5-10z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
  globe: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 12h17M12 3.5c2.6 2.6 2.6 14.4 0 17M12 3.5c-2.6 2.6-2.6 14.4 0 17" fill="none" stroke="currentColor" stroke-width="1.5"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5L21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  bookmark: '<path d="M6 3.5h12v17l-6-4.5-6 4.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  dots: '<circle cx="5" cy="12" r="1.7" fill="currentColor"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/><circle cx="19" cy="12" r="1.7" fill="currentColor"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0112 7.5 4.3 4.3 0 0119.5 10c0 5.4-7.5 10-7.5 10z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>',
  bubble: '<path d="M20 11.5a8 8 0 01-11.6 7.1L4 20l1.4-4.2A8 8 0 1120 11.5z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>',
  dm: '<path d="M21 3.5L10.5 13.5M21 3.5l-6.5 17-4-7-7-4z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>',
  rt: '<path d="M7 18V8h9M13 5l3 3-3 3M17 6v10H8M11 19l-3-3 3-3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  views: '<path d="M5 20V12M10 20V6M15 20v-9M20 20V9" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
  home2: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>',
  homef: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" fill="currentColor"/>',
  bell: '<path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15zM10 20.5h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>',
  user: '<circle cx="12" cy="8.5" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4.5 20.5c1.2-4 4-5.5 7.5-5.5s6.3 1.5 7.5 5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  users: '<circle cx="9" cy="9" r="3.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 19.5c.8-3.3 3-4.8 6-4.8s5.2 1.5 6 4.8M15.5 5.8a3.3 3.3 0 010 6.4M17.5 14.9c2 .6 3.1 2.1 3.5 4.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  sqplus: '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
  reel: '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M3.5 8.5h17M9 3.8l2.5 4.7M14.5 3.8L17 8.5M10.5 11.5v5l4-2.5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
  chev: '<path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  compose: '<path d="M4 20h4l10.5-10.5a2.1 2.1 0 00-3-3L5 17z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M13 6h-8v13" fill="none" stroke="currentColor" stroke-width="1.6" opacity=".0"/>',
  tabs: '<rect x="3.5" y="7.5" width="12" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 4.5h10a2 2 0 012 2v10" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  book: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v13" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
  fwd: '<path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  hash: '<path d="M9.5 4L8 20M16 4l-1.5 16M4.5 9h16M3.5 15h16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  emoti: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="9" cy="10.5" r="1.1" fill="currentColor"/><circle cx="15" cy="10.5" r="1.1" fill="currentColor"/><path d="M8.5 14.5c1.8 2 5.2 2 7 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  shop: '<path d="M5 8h14l-1 12H6zM9 8a3 3 0 016 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM18.5 15l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>',
  info: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 11v5.5M12 7.6v.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  video2: '<rect x="3" y="6.5" width="12.5" height="11" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M15.5 10.5l5-3v9l-5-3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  menu3: '<path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',

  talk: '<path d="M12 4C7 4 3 7.1 3 11c0 2.4 1.5 4.5 3.9 5.8L6 20l3.9-2.3c.7.1 1.4.2 2.1.2 5 0 9-3.1 9-7s-4-7-9-7z" fill="currentColor"/>',
  sms: '<path d="M4 5h16a1 1 0 011 1v10a1 1 0 01-1 1H9l-4 3v-3H4a1 1 0 01-1-1V6a1 1 0 011-1z" fill="currentColor"/><path d="M7 9h10M7 12.5h6" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".85"/>',
  phone: '<path d="M7.2 3.5l2.3 3.8-1.6 1.9a10.5 10.5 0 005 5l1.9-1.6 3.8 2.3-.9 3.2c-.2.6-.8 1-1.4.9C10 18.3 5.7 14 4.9 7.8c-.1-.6.3-1.2.9-1.4l1.4-2.9z" fill="currentColor"/>',
  memo: '<rect x="5" y="3" width="14" height="18" rx="2" fill="currentColor"/><path d="M8 8h8M8 11.5h8M8 15h5" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".9"/>',
  photo: '<rect x="3" y="5" width="18" height="14" rx="2" fill="currentColor"/><path d="M5 17l4.5-5 3.2 3.4 2.3-2.4L19 17z" fill="#fff" opacity=".9"/><circle cx="15.5" cy="9" r="1.6" fill="#fff" opacity=".9"/>',
  camera: '<path d="M8.5 5l1.2-1.8h4.6L15.5 5H19a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2z" fill="currentColor"/><circle cx="12" cy="12" r="3.6" fill="none" stroke="#fff" stroke-width="1.8"/>',
  mini: '<path d="M4 11l8-6.5 8 6.5v8a1 1 0 01-1 1h-4.5v-5h-5v5H5a1 1 0 01-1-1z" fill="currentColor"/>',
  music: '<path d="M9 17.5V6.2l10-2.2v11.3" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="7" cy="17.5" r="2.5" fill="currentColor"/><circle cx="17" cy="15.3" r="2.5" fill="currentColor"/>',
  stream: '<circle cx="12" cy="12" r="9" fill="currentColor"/><path d="M10 8.3l6 3.7-6 3.7z" fill="#fff"/>',
  feed: '<circle cx="9" cy="8.5" r="3" fill="currentColor"/><circle cx="16.5" cy="9.5" r="2.4" fill="currentColor" opacity=".7"/><path d="M3.5 19c.6-3.4 2.8-5.2 5.5-5.2s4.9 1.8 5.5 5.2z" fill="currentColor"/><path d="M15 14c2.6-.4 4.7.9 5.5 4.2h-4.3" fill="currentColor" opacity=".7"/>',
  snap: '<rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.8" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17" cy="7" r="1.2" fill="currentColor"/>',
  job: '<rect x="3" y="7.5" width="18" height="12" rx="2" fill="currentColor"/><path d="M9 7.5V5.5a1 1 0 011-1h4a1 1 0 011 1v2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 12.5h18" stroke="#fff" stroke-width="1.4" opacity=".7"/>',
  blue: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0112 7.5 4.3 4.3 0 0119.5 10c0 5.4-7.5 10-7.5 10z" fill="currentColor"/>',
  map: '<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0113 0c0 4.8-6.5 11-6.5 11z" fill="currentColor"/><circle cx="12" cy="10" r="2.4" fill="#fff"/>',
  food: '<path d="M4 13h16a8 8 0 01-16 0z" fill="currentColor"/><path d="M8 9c0-1.5 1-1.5 1-3M12 9c0-1.5 1-1.5 1-3M16 9c0-1.5 1-1.5 1-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  ticket: '<path d="M3 7a1 1 0 011-1h16a1 1 0 011 1v3a2 2 0 000 4v3a1 1 0 01-1 1H4a1 1 0 01-1-1v-3a2 2 0 000-4z" fill="currentColor"/><path d="M14 6.5v11" stroke="#fff" stroke-width="1.4" stroke-dasharray="1.6 1.6"/>',
  fan: '<path d="M12 3.5l2.5 5.3 5.8.7-4.3 4 1.1 5.7L12 16.4l-5.1 2.8 1.1-5.7-4.3-4 5.8-.7z" fill="currentColor"/>',
  trans: '<path d="M4 5h8M8 3.5V5M5.5 5c.5 3 2.5 5.3 5.5 6.5M10.5 5c-.5 3-2.5 5.3-5.5 6.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M12.5 20l3.8-9h.4l3.8 9M14 16.5h5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
  bank: '<path d="M3 9.5L12 4l9 5.5z" fill="currentColor"/><path d="M5.5 11v6M9.8 11v6M14.2 11v6M18.5 11v6" stroke="currentColor" stroke-width="2"/><rect x="3" y="18" width="18" height="2.2" rx=".5" fill="currentColor"/>',
  pay: '<rect x="3" y="6" width="18" height="13" rx="2.5" fill="currentColor"/><path d="M3 10h18" stroke="#fff" stroke-width="2" opacity=".8"/><rect x="6" y="14" width="5" height="2" rx="1" fill="#fff" opacity=".8"/>',
  ai: '<path d="M12 3c.6 4.2 2.8 6.4 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.6 6.4-2.8 7-7z" fill="currentColor"/><path d="M18.5 15.5c.3 1.6 1 2.3 2.5 2.5-1.5.3-2.2 1-2.5 2.5-.3-1.5-1-2.2-2.5-2.5 1.5-.2 2.2-.9 2.5-2.5z" fill="currentColor" opacity=".7"/>',
  calm: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.6" fill="currentColor"/>',
  mail: '<rect x="3" y="5.5" width="18" height="13" rx="2" fill="currentColor"/><path d="M4 7l8 6 8-6" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>',
  weather: '<circle cx="9.5" cy="9.5" r="3.6" fill="currentColor" opacity=".85"/><path d="M8 19.5h9a3.5 3.5 0 000-7 5 5 0 00-9.4 1.5A2.8 2.8 0 008 19.5z" fill="currentColor"/>',
  clock: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3.2 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  gear: '<circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  game: '<path d="M7 8h10a4 4 0 014 4v1.5a3 3 0 01-5.3 1.9L14.5 14h-5l-1.2 1.4A3 3 0 013 13.5V12a4 4 0 014-4z" fill="currentColor"/><path d="M7.5 10.5v3M6 12h3" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>',
  video: '<rect x="3" y="6" width="13" height="12" rx="2" fill="currentColor"/><path d="M16 10.5l5-3v9l-5-3z" fill="currentColor"/>',
  imsg: '<path d="M12 4.5c-4.7 0-8.5 3.1-8.5 7 0 2.2 1.2 4.2 3.2 5.5-.2 1.2-.8 2.3-1.7 3.1 1.7-.1 3.3-.7 4.5-1.7.8.2 1.6.3 2.5.3 4.7 0 8.5-3.1 8.5-7s-3.8-7.2-8.5-7.2z" fill="currentColor"/>',
  handset: '<path d="M7.6 3.8c.5-.3 1.1-.2 1.4.3l1.9 3c.3.5.2 1.1-.2 1.4l-1.4 1.1c.9 1.9 2.4 3.4 4.3 4.3l1.1-1.4c.3-.4.9-.5 1.4-.2l3 1.9c.5.3.6.9.3 1.4l-1.1 1.8c-.6.9-1.7 1.4-2.8 1.1C9.7 17.2 6.8 14.3 5.4 9.5c-.3-1.1.2-2.2 1.1-2.8z" fill="currentColor"/>',
  flower: [ '#f9a830', '#f6dc3a', '#9bd24a', '#36c4a0', '#3a98e0', '#8a68d6', '#e25aa6', '#f0584a' ].map((c, k) => `<ellipse cx="12" cy="7.3" rx="2.5" ry="4.5" fill="${c}" opacity=".82" transform="rotate(${k * 45} 12 12)"/>`).join(''),
  fb: '<path d="M13.6 21v-7.2h2.4l.4-2.8h-2.8V9.3c0-.8.2-1.4 1.4-1.4h1.5V5.4c-.3 0-1.1-.1-2.1-.1-2.1 0-3.6 1.3-3.6 3.7v2h-2.4v2.8h2.4V21z" fill="currentColor"/>',
  kstory: '<circle cx="8.4" cy="10" r="3.1" fill="currentColor"/><path d="M5.4 10.6c.1 3.2 1.7 5.6 4.6 7l.7-1.2c-1.8-1-2.8-2.6-2.9-4.6z" fill="currentColor"/><circle cx="15.6" cy="10" r="3.1" fill="currentColor"/><path d="M12.6 10.6c.1 3.2 1.7 5.6 4.6 7l.7-1.2c-1.8-1-2.8-2.6-2.9-4.6z" fill="currentColor"/>',
  web: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2" stroke="currentColor" stroke-width="1.2"/><path d="M16 8l-2.6 5.4L8 16l2.6-5.4z" fill="currentColor"/>',
  school: '<path d="M12 4L2 9l10 5 10-5z" fill="currentColor"/><path d="M6 11.6v4c0 1.5 2.7 3 6 3s6-1.5 6-3v-4l-6 3z" fill="currentColor" opacity=".85"/><path d="M21 9v5.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  flame: '<path d="M12 21.5c-3.9 0-6.5-2.6-6.5-6.2 0-3.4 2.4-5.5 3.6-8.3.4 1.6 1.3 2.6 2.4 3.2-.2-2.9 1-5.6 3.4-7.2-.3 3 1.2 4.6 2.5 6.3 1 1.4 1.6 2.8 1.6 4.4 0 4.6-3.1 7.8-7 7.8z" fill="currentColor"/>',
  house: '<path d="M3.5 11L12 4l8.5 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><path d="M6 10v9.5h5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="15.5" cy="15" r="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M17.7 17.2l2.6 2.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  bird: '<path d="M21 6.6c-.7.3-1.4.5-2.1.6.8-.5 1.3-1.2 1.6-2-.7.4-1.5.7-2.3.9a3.6 3.6 0 00-6.2 3.3C9 9.2 6.3 7.8 4.5 5.6c-1 1.7-.5 3.8 1.1 4.9-.6 0-1.1-.2-1.6-.4 0 1.8 1.2 3.3 2.9 3.6-.5.1-1.1.2-1.6.1.5 1.5 1.9 2.5 3.4 2.5A7.3 7.3 0 013 17.8a10.3 10.3 0 005.6 1.6c6.7 0 10.4-5.6 10.4-10.4v-.5c.8-.5 1.4-1.2 2-1.9z" fill="currentColor"/>',
  xlogo: '<path d="M4.5 4h4.2l10.8 16h-4.2z" fill="currentColor"/><path d="M18.6 4L5.4 20" stroke="currentColor" stroke-width="2.2"/>',
  plane: '<path d="M21 15.5v-2L13.5 9V4.5a1.5 1.5 0 00-3 0V9L3 13.5v2l7.5-2.3V18l-2 1.5V21l3.5-1 3.5 1v-1.5l-2-1.5v-4.8z" fill="currentColor"/>',
  back: '<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 10.5V8a4 4 0 018 0v2.5" fill="none" stroke="currentColor" stroke-width="2"/>',
  play: '<path d="M7 4.5l13 7.5-13 7.5z" fill="currentColor"/>',
  list: '<path d="M8 7h12M8 12h12M8 17h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="4.5" cy="7" r="1.3" fill="currentColor"/><circle cx="4.5" cy="12" r="1.3" fill="currentColor"/><circle cx="4.5" cy="17" r="1.3" fill="currentColor"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5" fill="currentColor"/><rect x="13" y="4" width="7" height="7" rx="1.5" fill="currentColor"/><rect x="4" y="13" width="7" height="7" rx="1.5" fill="currentColor"/><rect x="13" y="13" width="7" height="7" rx="1.5" fill="currentColor"/>',
  auto: '<path d="M5 5l7 7-7 7zM12 5l7 7-7 7z" fill="currentColor"/>',
  pause: '<rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/>',
  end: '<path d="M3.5 13.5c4.8-4.4 12.2-4.4 17 0l-1.8 2.6-3.4-1.4v-2.5a11 11 0 00-6.6 0v2.5L5.3 16.1z" fill="currentColor"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M6 11a6 6 0 0012 0M12 17v3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  speaker: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  keypad: '<g fill="currentColor"><circle cx="6" cy="6" r="1.7"/><circle cx="12" cy="6" r="1.7"/><circle cx="18" cy="6" r="1.7"/><circle cx="6" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="18" cy="12" r="1.7"/><circle cx="6" cy="18" r="1.7"/><circle cx="12" cy="18" r="1.7"/><circle cx="18" cy="18" r="1.7"/></g>',
  send: '<path d="M4 12l16-7-6 15-2.5-6z" fill="currentColor"/>',
  plus: '<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
};
const ico = (k, s = 24) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${P[k] || P.grid}</svg>`;

/* ───────── 앱 (연도별로 생기고, 바뀌고, 사라진다) ───────── */
// from~to: 설치되어 있는 해. 종료된 앱은 끝난 뒤 2년 동안 '종료'로 회색 처리
const APPS = [
  // 아이폰 기본 앱: 모든 해에 있고, 해마다 디자인만 바뀐다 (core)
  { id: '전화',   ic: 'handset', core: 1, from: 2015, to: 2026, dock: 1 },
  { id: '메시지', ic: 'imsg',    core: 1, from: 2015, to: 2026, dock: 1 },
  { id: '사진',   ic: 'flower',  core: 1, from: 2015, to: 2026, dock: 1 },
  { id: '카카오톡', ic: 'talk',  c: ['#ffe14d', '#fbc800'], fg: '#3b1e1e', from: 2015, to: 2026, dock: 1 },
  { id: '캘린더', ic: 'cal',    c: ['#ffffff', '#ffffff'], from: 2015, to: 2026 },
  { id: '카메라', ic: 'camera', c: ['#9aa1ab', '#5c636d'], from: 2015, to: 2026 },
  { id: '날씨',   ic: 'weather',c: ['#6fb4ff', '#2f74e0'], from: 2015, to: 2026 },
  { id: '시계',   ic: 'clock',  c: ['#2b2b2f', '#111114'], from: 2015, to: 2026 },
  { id: '메모',   ic: 'memo',   c: ['#fff6cf', '#ffe48a'], fg: '#8a6a00', from: 2015, to: 2026 },
  { id: '지도',   ic: 'map',    c: ['#7ee0b0', '#25a874'], from: 2015, to: 2026 },
  { id: '인터넷', ic: 'web',    c: ['#ffffff', '#e9f0fb'], fg: '#1f7aea', from: 2015, to: 2026 },
  { id: '메일',   ic: 'mail',   c: ['#6cb6ff', '#2f7fe8'], from: 2015, to: 2026 },
  { id: '학교',   ic: 'school', c: ['#5b8def', '#2d5fc4'], from: 2015, to: 2016, quit: 1 },
  { id: '카카오스토리', ic: 'kstory', c: ['#ffd23f', '#ffa400'], fg: '#5b3a14', from: 2015, to: 2015, quit: 1 },
  { id: '페이스북', ic: 'fb',   c: ['#4a67ad', '#3b5998'], from: 2015, to: 2017, quit: 1 },
  { id: '멜론',   ic: 'music',  c: ['#2be05f', '#00b23c'], from: 2015, to: 2026 },
  { id: '게임',   ic: 'game',   c: ['#8a7cff', '#5a46e0'], from: 2015, to: 2017 },
  { id: '은행',   ic: 'bank',   c: ['#4a8cff', '#1f5fd6'], from: 2016, to: 2026 },
  { id: '알바몬', ic: 'job',    c: ['#ff8a3d', '#f2561d'], from: 2016, to: 2021, quit: 1 },
  { id: '스파크', ic: 'flame',  c: ['#ff7854', '#fd267d'], from: 2018, to: 2018, quit: 1 },
  { id: '인스타', ic: 'snap',   c: ['#fbb03b', '#c13584'], from: 2018, to: 2026 },
  { id: '배달',   ic: 'food',   c: ['#45d6c8', '#17a596'], from: 2019, to: 2026 },
  { id: '페이',   ic: 'pay',    c: ['#3a3a40', '#1a1a1e'], from: 2020, to: 2026 },
  { id: '부동산', ic: 'house',  c: ['#4bc0ff', '#1a73e8'], from: 2021, to: 2026 },
  { id: '트위터', ic: 'bird',   c: ['#5cc0ff', '#1d9bf0'], from: 2022, to: 2026, alt: y => (y >= 2023 ? { ic: 'xlogo', c: ['#2a2a2e', '#000000'], label: 'X' } : null) },
  { id: '티켓팡', ic: 'ticket', c: ['#b07cff', '#7a3ee6'], from: 2022, to: 2023 },
  { id: '팬플',   ic: 'fan',    c: ['#ff8fd0', '#e04aa6'], from: 2022, to: 2023 },
  { id: '항공',   ic: 'plane',  c: ['#33a6ff', '#0b5fd0'], from: 2022, to: 2026 },
  { id: '번역',   ic: 'trans',  c: ['#5aa0ff', '#2b62e0'], from: 2022, to: 2026 },
  { id: '명상',   ic: 'calm',   c: ['#c3b4ff', '#8c74ec'], from: 2023, to: 2024 },
  { id: '영상',   ic: 'video',  c: ['#ff4a4a', '#cc1d1d'], from: 2015, to: 2026 },
  { id: '도우미', ic: 'ai',     c: ['#2c2c30', '#000000'], fg: '#ffd27a', from: 2025, to: 2026 },
  { id: '설정',   ic: 'gear',   c: ['#a8adb6', '#767c86'], from: 2015, to: 2026 },
];
const APP = Object.fromEntries(APPS.map(a => [a.id, a]));
const appName = id => { const a = APP[id]; const v = a && a.alt && a.alt(S.year); return (v && v.label) || id; };
const genOf = y => (y <= 2017 ? 'ios9' : y <= 2021 ? 'ios13' : y <= 2024 ? 'ios17' : 'ios26');
const CORE = {
  ios9:  { green: ['#86fc6f', '#0cd419'], photo: ['#ffffff', '#ffffff'] },
  ios13: { green: ['#6af68a', '#19c54a'], photo: ['#ffffff', '#f4f4f6'] },
  ios17: { green: ['#5fef80', '#27c04c'], photo: ['#ffffff', '#f2f2f5'] },
  ios26: { green: ['#8ff7a4', '#2fcf58'], photo: ['#fbfbfd', '#e9eaf0'] },
};
const coreLook = a => { const g = CORE[genOf(S.year)]; return a.id === '사진' ? { ...a, c: g.photo, fg: '#222' } : { ...a, c: g.green, fg: '#fff' }; };

/* 실제 아이폰 기본 앱처럼 그린 아이콘 (해마다 조금씩 다름) */
const svgI = (body, defs = '') => `<svg viewBox="0 0 60 60" width="100%" height="100%"><defs>${defs}</defs>${body}</svg>`;
const lg = (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
let ICUID = 0;
const ICONART = {
  clock: g => svgI(`<rect width="60" height="60" fill="${g === 'ios9' ? '#000' : '#0b0b0d'}"/><circle cx="30" cy="30" r="23" fill="#fff"/>` +
    [...Array(12)].map((_, i) => `<rect x="29.4" y="9" width="1.2" height="${i % 3 ? 2.5 : 4}" fill="#222" transform="rotate(${i * 30} 30 30)"/>`).join('') +
    `<rect x="29" y="15" width="2" height="16" rx="1" fill="#111" transform="rotate(-50 30 30)"/><rect x="29" y="11" width="2" height="20" rx="1" fill="#111" transform="rotate(62 30 30)"/><rect x="29.5" y="10" width="1" height="26" fill="#ff3b30" transform="rotate(150 30 30)"/><circle cx="30" cy="30" r="2" fill="#ff3b30"/>`),
  memo: g => svgI(`<rect width="60" height="60" fill="#fff"/><rect width="60" height="${g === 'ios9' ? 15 : 17}" fill="url(#mt)"/>${g === 'ios9' ? '<rect y="15" width="60" height="1" fill="#d9b24a"/>' : ''}` +
    [24, 32, 40, 48].map(y => `<rect x="6" y="${y}" width="48" height="1" fill="#dcdcdc"/>`).join('') +
    (g === 'ios9' ? '' : '<g fill="#c8c8c8">' + [6, 12, 18, 24, 30, 36, 42, 48, 54].map(x => `<circle cx="${x}" cy="17" r=".9"/>`).join('') + '</g>'), lg('mt', '#ffe680', g === 'ios9' ? '#f6cf3e' : '#fdd236')),
  weather: g => svgI(`<rect width="60" height="60" fill="url(#wb)"/><circle cx="22" cy="23" r="9" fill="url(#ws)"/><path d="M19 44h24a7 7 0 0 0 0-14 10 10 0 0 0-19 3 6 6 0 0 0-5 11z" fill="#fff"/>`,
    lg('wb', g === 'ios9' ? '#1d8bf8' : '#3aa0ff', g === 'ios9' ? '#4fc3f7' : '#1569d8') + lg('ws', '#ffe766', '#ffbf1c')),
  map: g => svgI(`<rect width="60" height="60" fill="#f2efe6"/><path d="M0 40 L60 18 L60 30 L0 52Z" fill="#a8d8a0"/><path d="M-2 22 L62 46" stroke="#fff" stroke-width="7"/><path d="M-2 22 L62 46" stroke="#f9c849" stroke-width="3.5"/><path d="M36 -2 L24 62" stroke="#fff" stroke-width="5"/><path d="M36 -2 L24 62" stroke="#4fa3ff" stroke-width="2"/>${g === 'ios9' ? '' : '<path d="M44 0 h16 v14 Z" fill="#8ec5ff"/>'}<path d="M40 10 a6 6 0 0 1 12 0c0 5-6 11-6 11s-6-6-6-11z" fill="#ff3b30"/><circle cx="46" cy="10" r="2.2" fill="#fff"/>`),
  web: g => svgI(`<rect width="60" height="60" fill="${g === 'ios9' ? 'url(#sw)' : '#fff'}"/><circle cx="30" cy="30" r="23" fill="url(#sb)"/>` +
    [...Array(36)].map((_, i) => `<rect x="29.6" y="8" width=".8" height="${i % 3 ? 2 : 3.5}" fill="#fff" opacity=".85" transform="rotate(${i * 10} 30 30)"/>`).join('') +
    `<path d="M30 30 L44 16 L33 33Z" fill="#ff3b30"/><path d="M30 30 L16 44 L27 27Z" fill="#fff"/>`, lg('sb', '#19d4fb', '#1d6ff2') + lg('sw', '#ffffff', '#e8e8ea')),
  mail: g => svgI(`<rect width="60" height="60" fill="url(#mb)"/><rect x="10" y="17" width="40" height="27" rx="${g === 'ios9' ? 1.5 : 3}" fill="#fff"/><path d="M11 18.5 L30 33 L49 18.5" fill="none" stroke="#9ab8dc" stroke-width="1.6"/><path d="M11 43 L25 30 M49 43 L35 30" stroke="#d6e2f0" stroke-width="1.2"/>`,
    lg('mb', g === 'ios9' ? '#1e51ee' : '#33aaff', g === 'ios9' ? '#1ad6fd' : '#1866e5', 0, 1)),
  gear: g => { const t = [...Array(g === 'ios9' ? 18 : 12)].map((_, i, A) => `<rect x="27.5" y="7" width="5" height="9" rx="1" fill="#6e6e74" transform="rotate(${i * 360 / A.length} 30 30)"/>`).join('');
    return svgI(`<rect width="60" height="60" fill="url(#gb)"/>${t}<circle cx="30" cy="30" r="16" fill="#6e6e74"/><circle cx="30" cy="30" r="12" fill="url(#gi)"/><circle cx="30" cy="30" r="5" fill="#6e6e74"/>` +
      [...Array(6)].map((_, i) => `<rect x="29" y="18" width="2" height="8" fill="#6e6e74" transform="rotate(${i * 60} 30 30)"/>`).join(''), lg('gb', '#e3e3e8', '#a2a2aa') + lg('gi', '#d2d2d8', '#9a9aa2')); },
  camera: g => svgI(`<rect width="60" height="60" fill="url(#cb)"/><rect x="10" y="19" width="40" height="27" rx="5" fill="#2a2a2e"/><rect x="22" y="15" width="12" height="6" rx="2" fill="#2a2a2e"/><circle cx="30" cy="32" r="10" fill="#d9d9de"/><circle cx="30" cy="32" r="7" fill="#2a2a2e"/><circle cx="30" cy="32" r="4" fill="#3b4a7a"/><circle cx="28" cy="30" r="1.4" fill="#fff" opacity=".7"/><circle cx="44" cy="24" r="1.6" fill="#ffcc00"/>`,
    lg('cb', g === 'ios9' ? '#dfe0e4' : '#e9e9ec', g === 'ios9' ? '#8b8c92' : '#a3a4aa')),
  talk: g => svgI(`<rect width="60" height="60" fill="#fae100"/><path d="M30 13C18 13 9.5 20.4 9.5 29c0 5.6 3.6 10.4 9 13.2L16.6 49l7.8-5.2c1.8.3 3.7.5 5.6.5 12 0 20.5-7.4 20.5-16S42 13 30 13z" fill="#3c1e1e"/><text x="30" y="33" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="${g === 'ios9' ? 9.5 : 9}" fill="#fae100" letter-spacing=".2">TALK</text>`),
  flower: g => svgI(`<rect width="60" height="60" fill="#fff"/>` + ['#f5b13d', '#f6d33c', '#a6cf4b', '#5dbb73', '#57a7e3', '#8b74d4', '#cf5ba5', '#ec5e48']
    .map((c, i) => `<ellipse cx="30" cy="18" rx="5.5" ry="11" fill="${c}" opacity=".88" style="mix-blend-mode:multiply" transform="rotate(${i * 45} 30 30)"/>`).join('')),
  handset: g => svgI(`<rect width="60" height="60" fill="url(#pg)"/><path d="M22.5 14.5c1.2-.6 2.6-.2 3.3 1l3 5.2c.6 1 .4 2.4-.5 3.2l-2.6 2.3c1.6 3.6 4.3 6.6 7.7 8.6l2.6-2.2c.9-.8 2.2-.9 3.2-.3l5.1 3.1c1.2.7 1.6 2.2 1 3.4l-1.6 3.2c-.9 1.8-2.9 2.8-4.9 2.3C27 41.4 18.7 33 16 21.7c-.5-2 .5-4.1 2.3-5z" fill="#fff"/>`, lg('pg', ...(g === 'ios9' ? ['#86fc6f', '#0cd419'] : ['#65f27d', '#23bf45']))),
  imsg: g => svgI(`<rect width="60" height="60" fill="url(#ig)"/><ellipse cx="30" cy="28" rx="19" ry="15.5" fill="#fff"/><path d="M15 40c-1 3-3 5-5 6 4 .5 8-1 10-3z" fill="#fff"/>`, lg('ig', ...(g === 'ios9' ? ['#86fc6f', '#0cd419'] : ['#65f27d', '#23bf45']))),
};
const appIcon = (a, s = 60) => {
  if (a.core) a = coreLook(a);
  if (a.alt) a = { ...a, ...(a.alt(S.year) || {}) };
  if (a.ic === 'cal') { const d = (X.on && X.date) || S.date || { y: 2026, mo: 12, day: 18 }; const wd = WD[new Date(d.y, d.mo - 1, d.day).getDay()];
    return `<span class="ic cal" style="--s:${s}px"><small>${wd}요일</small><b>${d.day}</b></span>`; }
  const art = ICONART[a.ic]; if (art) { const u = 'i' + (++ICUID); return `<span class="ic full" style="--s:${s}px">${art(genOf(S.year)).replace(/id="(\w+)"/g, `id="$1${u}"`).replace(/url\(#(\w+)\)/g, `url(#$1${u})`)}</span>`; }
  const g = `linear-gradient(${genOf(S.year) === 'ios9' ? 180 : 160}deg,${a.c[0]},${a.c[1]})`;
  return `<span class="ic" style="--s:${s}px;background:${g};color:${a.fg || '#fff'}">${ico(a.ic, Math.round(s * .55))}</span>`;
};

/* ───────── 시대 ───────── */
const YEARS = { 1: 2015, 2: 2016, 3: 2018, 4: 2022, 5: 2023, 6: 2024, 7: 2025, 8: 2026 };
const MONTHS = { 1: [3, 8], 2: [3, 12], 3: [4, 12], 4: [3, 12], 5: [3, 11], 6: [2, 10], 7: [3, 11], 8: [12, 12] };
const eraOf = y => (y <= 2017 ? 'classic' : y <= 2021 ? 'notch' : 'island');
const WALL = {
  classic: 'linear-gradient(170deg,#3a6fb0 0%,#7fa7d6 45%,#e9c9a8 100%)',
  notch: 'linear-gradient(165deg,#1d2b4a 0%,#4b3f72 50%,#c76b6b 100%)',
  island: 'linear-gradient(170deg,#0f1c1a 0%,#28504a 45%,#d9b48a 100%)',
};

/* ───────── 장소 사진(그라디언트) ───────── */
const BG = {
  home: ['#cfc6b8', '#8f8577', '집'], apt: ['#f3e3c8', '#c9a87c', '아파트'], room: ['#d7cdbf', '#8a7d6c', '방'],
  street: ['#f6c58f', '#b56a4a', '거리'], night: ['#1c2340', '#3c3566', '밤'], class: ['#e9edd8', '#9fb08a', '교실'],
  school: ['#f6e6ef', '#c6a1b8', '학교'], motel: ['#6b3d55', '#e07a6a', '모텔'], park: ['#bfe3b0', '#5d9a6a', '공원'],
  bar: ['#3b1f1a', '#b0583a', '술집'], city: ['#2b2f4f', '#b85b8a', '거리'], alley: ['#1a2230', '#3a4c60', '골목'],
  cafe: ['#efdcc4', '#a77a55', '카페'], grill: ['#4a2418', '#d4743d', '고깃집'], bar2: ['#1d1630', '#7b4b9a', '바'],
  loft: ['#f2ece3', '#b8a58c', '오피스텔'], hospital: ['#e6f1f4', '#9cc1cc', '병원'], store: ['#eaf3ff', '#7fa8d8', '편의점'],
  stage: ['#160c2e', '#8a3fd6', '공연장'], fest: ['#ffd36b', '#ff6f61', '페스티벌'], studio: ['#262a33', '#5f6a7d', '작업실'],
  osaka: ['#ff9f7a', '#6a3f8c', '오사카'], office: ['#e8eaee', '#9aa3b0', '사무실'], izakaya: ['#3a2014', '#d29550', '이자카야'],
  tent: ['#2a0f12', '#d0473d', '포장마차'], room2: ['#dcd8d2', '#8e8a84', '원룸'], loft2: ['#e7e4ef', '#8d86a6', '집'],
  pc: ['#0e1420', '#2d5b8a', 'PC방'], funeral: ['#e9e9e9', '#7c7c7c', '장례식장'], restaurant: ['#efe2cf', '#a8865d', '식당'],
  cold: ['#dfe9f2', '#8aa3bb', '겨울'], door: ['#d9cfc2', '#7a6a58', '현관'],
  airport: ['#e4eef7', '#7f9fbf', '공항'], bus: ['#d8e2c9', '#6f8a63', '버스'],
};
const NIGHTY = new Set(['night', 'bar', 'city', 'alley', 'bar2', 'stage', 'tent', 'pc', 'motel', 'izakaya', 'grill', 'store']);

/* ───────── 대본 해석 ───────── */
function parseLine(L) {
  let m;
  if (L.startsWith('# ')) {
    const [head, date] = L.slice(2).split('|').map(s => s.trim());
    const bm = head.match(/@(\w+)/);
    return { t: 'scene', place: head.replace(/@\w+/, '').trim(), bg: bm ? bm[1] : 'room', date: date || '' };
  }
  if (L === '@rain') return { t: 'rain', on: true };
  if (L === '@dry') return { t: 'rain', on: false };
  if (L === '---') return { t: 'fade' };
  if (L.startsWith('~ ')) return { t: 'think', text: L.slice(2) };
  if ((m = L.match(/^\[폰(?::([^\]@]+))?(?:@([^\]]+))?\]\s*([^:]+):\s*(.+)$/))) { const [who, to] = m[3].split('>').map(x => x.trim()); return { t: 'msg', app: m[1] || '카카오톡', room: m[2] && m[2].trim(), who, to, text: m[4] }; }
  if ((m = L.match(/^\[전화\]\s*(.+)$/))) return { t: 'call', who: m[1].trim(), out: false };
  if ((m = L.match(/^\[걸기\]\s*(.+)$/))) return { t: 'call', who: m[1].trim(), out: true };
  if (L === '[끊기]') return { t: 'hang' };
  if ((m = L.match(/^\[알림\]\s*([^:]+):\s*(.+)$/))) return { t: 'noti', app: m[1].trim(), text: m[2] };
  if ((m = L.match(/^\[화면\]\s*(.+)$/))) { const [app, title, body] = m[1].split('|').map(s => s.trim()); return { t: 'card', app, title, body: body || '' }; }
  if ((m = L.match(/^\[삭제\]\s*(.+)$/))) return { t: 'remove', app: m[1].trim() };
  if ((m = L.match(/^([^:\s][^:]{0,7}):\s(.+)$/))) return { t: 'say', who: m[1].trim(), text: m[2] };
  return { t: 'narr', text: L };
}
function parse(src) {
  const lines = src.split('\n').map(s => s.trim()).filter(Boolean), out = [];
  for (let k = 0; k < lines.length; k++) {
    const L = lines[k];
    if (L.startsWith('? ')) {
      const opts = [];
      while (lines[k + 1] && lines[k + 1].startsWith('* ')) {
        k++;
        const s = lines[k].slice(2), i = s.indexOf(' > ');
        const label = (i < 0 ? s : s.slice(0, i)).trim();
        const rest = i < 0 ? '' : s.slice(i + 3);
        opts.push({ label, steps: rest ? rest.split(' / ').map(x => parseLine(x.trim())) : [] });
      }
      out.push({ t: 'choice', q: L.slice(2), opts });
    } else out.push(parseLine(L));
  }
  return out;
}

/* ───────── 저장 ───────── */
const X = { on: false };
const KEY = 'ansikcheo.save.v2';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const save = d => { try { localStorage.setItem(KEY, JSON.stringify({ ...load(), ...d })); } catch {} };

/* ───────── 화면 골격 ───────── */
const phone = $('#phone'), screen = $('#screen'), view = $('#view');
const sbTime = $('#sbTime'), sbNet = $('#sbNet'), sbCarrier = $('#sbCarrier'), banner = $('#banner'), rainEl = $('#rain'), shade = $('#shade');
const WD = ['일', '월', '화', '수', '목', '금', '토'];

const S = {
  ch: null, steps: [], i: 0, queue: [], year: 2026, era: 'island',
  date: null, mode: 'none', note: null, chats: {}, chatWho: null, chatApp: '카카오톡', call: null,
  busy: false, waiting: false, typing: null, auto: false, removed: new Set(), sceneNo: 0, sceneCount: 1,
};

function setEra(year) {
  S.year = year; S.era = eraOf(year);
  phone.dataset.era = S.era; phone.dataset.gen = genOf(year);
  sbNet.textContent = year >= 2020 ? '5G' : 'LTE';
  sbCarrier.textContent = S.era === 'classic' ? '●●●●○' : '';
}
function fmtTime(d) { return `${d.h}:${String(d.m).padStart(2, '0')}`; }
function setClock(d) { sbTime.textContent = S.era === 'classic' ? `오후 ${((d.h + 11) % 12) + 1}:${String(d.m).padStart(2, '0')}`.replace('오후', d.h < 12 ? '오전' : '오후') : fmtTime(d); }

function makeDate(step) { return dateFor(S.ch.id, step, S.sceneNo, S.sceneCount); }
function dateFor(ch, step, no, count) {
  const [m0, m1] = MONTHS[ch];
  let y = YEARS[ch], mo = Math.round(m0 + (m1 - m0) * (no / Math.max(1, count - 1)));
  if (step.date) { const p = step.date.split('.').map(Number); if (p[0]) y = p[0]; if (p[1]) mo = p[1]; }
  const seed = [...(step.place || '')].reduce((a, c) => a + c.charCodeAt(0), 0);
  const day = 1 + (seed % 27);
  const h = NIGHTY.has(step.bg) ? 21 + (seed % 3) : 8 + (seed % 11);
  const d = { y, mo, day, h, m: (seed * 7) % 60 };
  d.wd = WD[new Date(y, mo - 1, day).getDay()];
  return d;
}

/* ───────── 공통 연출 ───────── */
function swap(node, dir = 'up') {
  const olds = [...view.children].filter(c => c !== node && !c.classList.contains('out'));
  node.classList.add('scr', 'in-' + dir);
  view.appendChild(node);
  screen.dataset.sb = /\b(lock|home|title|call|endcard|camapp|music|game|clockapp|weather)\b/.test(node.className) ? 'light' : 'dark';
  olds.forEach(old => { old.classList.add('out'); setTimeout(() => { if (old.classList.contains('out')) old.remove(); }, 320); });
  S.cur = node;
  return node;
}
function typeInto(node, text, speed = 24) {
  return new Promise(res => {
    if (S.skipType || SKIP.on) { node.textContent = text; return res(); }
    let i = 0; node.textContent = '';
    const tick = () => {
      if (S.typing !== tick) { node.textContent = text; return res(); }
      i += 1; node.textContent = text.slice(0, i);
      if (i >= text.length) { S.typing = null; return res(); }
      setTimeout(tick, speed);
    };
    S.typing = tick; tick();
  });
}
function finishType() { if (S.typing) { S.typing = null; return true; } return false; }
const scrollEnd = n => { n.scrollTop = n.scrollHeight; requestAnimationFrame(() => (n.scrollTop = n.scrollHeight)); };

let resolveTap = null;
function waitTap() { S.waiting = true; return new Promise(r => (resolveTap = r)); }
screen.addEventListener('click', e => {
  if (X.on || e.target.closest('button, a, .opt, .ic-btn, input, textarea, [data-x]')) return;
  if (finishType()) return;
  if (S.waiting && resolveTap) { S.waiting = false; const r = resolveTap; resolveTap = null; r(); }
});
let autoTimer = null;
function autoKick(ms) {
  clearTimeout(autoTimer);
  if (SKIP.on) ms = Math.min(ms, 30); else if (!S.auto) return;
  autoTimer = setTimeout(() => {
    if (S.typing) { if (SKIP.on) finishType(); return autoKick(SKIP.on ? 30 : 400); }
    if (S.waiting && resolveTap && !X.on && !$('.sheet', screen)) { S.waiting = false; const r = resolveTap; resolveTap = null; r(); } else if (SKIP.on && S.waiting) autoKick(10);
  }, ms);
}
async function pause(text) {
  const ms = 900 + Math.min(2600, (text || '').length * 45);
  autoKick(ms);
  await waitTap();
}

function setRain(on) { rainEl.classList.toggle('on', on); }
function buildRain() {
  let h = '';
  for (let k = 0; k < 70; k++) h += `<i style="left:${Math.random() * 100}%;animation-delay:${(-Math.random() * 1.2).toFixed(2)}s;animation-duration:${(.55 + Math.random() * .5).toFixed(2)}s;opacity:${(.25 + Math.random() * .5).toFixed(2)}"></i>`;
  rainEl.innerHTML = h;
}

/* ───────── 잠금 화면 ───────── */
function lockScreen({ d, big, sub, card, hint }) {
  const n = el('div', 'lock');
  n.style.background = WALL[S.era];
  const dateStr = `${d.mo}월 ${d.day}일 ${d.wd}요일`;
  n.innerHTML = `
    <div class="lk-top">${S.era === 'classic' ? '' : `<div class="lk-icon">${ico('lock', 14)}</div>`}
      ${S.era === 'island' ? `<div class="lk-date">${dateStr}</div><div class="lk-time">${fmtTime(d)}</div>` : `<div class="lk-time">${fmtTime(d)}</div><div class="lk-date">${dateStr}</div>`}
    </div>
    ${big ? `<div class="lk-big"><div class="lk-k">${esc(sub || '')}</div><div class="lk-t">${esc(big)}</div></div>` : ''}
    ${card ? `<div class="noti lk-card"><div class="nh">${appIcon(APP[card.app] || APP['지도'], 20)}<b>${esc(card.app)}</b><span>지금</span></div><div class="nb"><b>${esc(card.title)}</b><p>${esc(card.body || '')}</p></div></div>` : ''}
    <div class="lk-hint">${S.era === 'classic' ? `<span class="slide">${esc(hint || '밀어서 잠금해제')}</span>` : esc(hint || '탭해서 열기')}</div>`;
  return n;
}

/* ───────── 홈 화면 ───────── */
// 그해에 볼 게 없는 앱은 홈에 아예 안 띄운다
const chOfYear = y => Math.max(1, ...Object.keys(YEARS).map(Number).filter(c => YEARS[c] <= y));
const CARD_APPS = {};
function cardApps(ch) {
  if (!CARD_APPS[ch]) { const s = new Set(); (window.CHAPTERS || []).filter(c => c.id <= ch).forEach(c => (c.steps || (c.steps = parse(c.script))).forEach(x => { if (x.app) s.add(x.app); })); CARD_APPS[ch] = s; }
  return CARD_APPS[ch];
}
function hasContent(id, year) {
  const AD = window.APPDATA || {}, ch = chOfYear(year), mine = id => (lsGetRaw('ansikcheo.myposts')[id] || []).length;
  const any = (list, f = () => true) => (list || []).some(x => (x.ch || 0) <= ch && f(x));
  switch (id) {
    case '메일': return any(AD.mails);
    case '은행': return any(AD.bank);
    case '알바몬': return any(AD.jobs, j => true) || year <= 2021;
    case '부동산': return ch >= 3;
    case '항공': return ch >= 4;
    case '카카오스토리': case '페이스북': case '인스타': case '트위터': case '팬플':
      return any(AD.posts, p => p.app === id) || cardApps(ch).has(id) || mine(id) > 0;
    case '페이': case '번역': case '영상': case '명상':
      return any(AD.posts, p => p.app === id) || cardApps(ch).has(id);
  }
  return true;
}
function lsGetRaw(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } }
function appsFor(year) {
  return APPS.filter(a => a.from <= year && (a.to >= year || (!a.quit && year - a.to <= 2)) && !S.removed.has(a.id) && hasContent(a.id, year))
    .map(a => ({ ...a, dead: a.to < year }));
}
function homeScreen(focus) {
  const n = el('div', 'home'); n.style.background = WALL[S.era];
  const list = appsFor(S.year);
  const dock = list.filter(a => a.dock), rest = list.filter(a => !a.dock);
  const cell = a => `<div class="app-cell${a.dead ? ' dead' : ''}${a.id === focus ? ' focus' : ''}" data-app="${esc(a.id)}">${appIcon(a, S.era === 'classic' ? 56 : 60)}${a.dead ? '<em>종료</em>' : ''}<span class="al">${esc(appName(a.id))}</span></div>`;
  n.innerHTML = `<div class="grid">${rest.map(cell).join('')}</div>
    <div class="dots"><i class="on"></i><i></i></div>
    <div class="dock">${dock.map(a => cell({ ...a, label: '' })).join('')}</div>`;
  return n;
}

/* ───────── 메모 (장면 기록) ───────── */
// 장면 사진에 들어가는 간단한 실루엣
const OUT = new Set(['street', 'night', 'park', 'city', 'alley', 'fest', 'osaka', 'school', 'tent']);
function art(bg) {
  const night = NIGHTY.has(bg) || bg === 'night';
  let g = '';
  if (night) {
    g += '<circle cx="300" cy="34" r="14" fill="#fff6d8" opacity=".9"/><circle cx="294" cy="30" r="14" fill="rgba(0,0,0,.18)"/>';
    for (let k = 0; k < 14; k++) g += `<circle cx="${(k * 53) % 340}" cy="${8 + (k * 29) % 60}" r="${k % 3 ? .9 : 1.4}" fill="#fff" opacity=".7"/>`;
  }
  if (OUT.has(bg)) {
    let x = 0, k = 0; const c = 'rgba(0,0,0,.28)';
    while (x < 360) { const w = 28 + (k * 17) % 34, h = 40 + (k * 37) % 70; g += `<rect x="${x}" y="${150 - h}" width="${w}" height="${h}" fill="${c}"/>`;
      for (let wy = 150 - h + 8; wy < 140; wy += 14) for (let wx = x + 6; wx < x + w - 6; wx += 10) if ((wx + wy + k) % 3 === 0) g += `<rect x="${wx}" y="${wy}" width="4" height="6" fill="#ffd98a" opacity=".55"/>`;
      x += w + 2; k++; }
    if (bg === 'park') g = '<circle cx="70" cy="95" r="38" fill="rgba(0,60,20,.3)"/><circle cx="250" cy="90" r="46" fill="rgba(0,60,20,.28)"/><rect x="0" y="128" width="360" height="22" fill="rgba(0,50,10,.2)"/><rect x="140" y="110" width="80" height="6" rx="2" fill="rgba(60,30,10,.45)"/><rect x="146" y="116" width="4" height="14" fill="rgba(60,30,10,.45)"/><rect x="210" y="116" width="4" height="14" fill="rgba(60,30,10,.45)"/>';
    if (bg === 'fest') g = '<path d="M0 150 L60 90 L120 150 Z M90 150 L180 70 L270 150Z M220 150 L300 95 L360 150Z" fill="rgba(80,20,40,.25)"/>' + [40, 120, 200, 280].map(x => `<path d="M${x} 0 L${x - 40} 150 L${x + 40} 150Z" fill="#fff" opacity=".08"/>`).join('');
  } else {
    // 실내: 창문 하나
    g += `<rect x="226" y="22" width="92" height="70" rx="3" fill="${night ? 'rgba(20,24,60,.55)' : 'rgba(255,255,255,.35)'}" stroke="rgba(0,0,0,.18)" stroke-width="4"/><path d="M272 22v70M226 57h92" stroke="rgba(0,0,0,.18)" stroke-width="3"/>`;
    g += '<rect x="0" y="128" width="360" height="22" fill="rgba(0,0,0,.12)"/>';
    if (bg === 'stage' || bg === 'bar2') g = [60, 180, 300].map(x => `<path d="M${x} 0 L${x - 50} 150 L${x + 50} 150Z" fill="#fff" opacity=".1"/>`).join('') + '<rect x="0" y="124" width="360" height="26" fill="rgba(0,0,0,.35)"/>';
    if (bg === 'hospital') g += '<rect x="40" y="40" width="34" height="34" rx="4" fill="rgba(255,255,255,.6)"/><path d="M57 46v22M46 57h22" stroke="#e05a5a" stroke-width="6"/>';
  }
  return `<svg class="art" viewBox="0 0 360 150" preserveAspectRatio="xMidYMid slice">${g}</svg>`;
}
function openNote(step) {
  const b = BG[step.bg] || BG.room, d = S.date;
  const n = el('div', 'app memo');
  n.innerHTML = `
    <header class="ah"><span class="ab">${ico('back', 20)}<span>메모</span></span><span class="at"></span><span class="ar">${ico('list', 20)}</span></header>
    <div class="ab-body">
      <div class="photo" style="--a:${b[0]};--b:${b[1]}">${art(step.bg)}<span class="ph-k">${esc(b[2])}</span><span class="ph-sky"></span></div>
      <h2 class="nt">${esc(step.place)}</h2>
      <div class="nd">${d.y}년 ${d.mo}월 ${d.day}일 ${d.wd}요일 ${fmtTime(d)}</div>
      <div class="feed"></div>
    </div>`;
  S.note = n; return n;
}
function ensureMemo() {
  if (S.mode === 'memo' && view.contains(S.note)) return;
  if (S.mode === 'call') return;
  S.note.classList.remove('out', 'in-up', 'in-left', 'in-right');
  swap(S.note, 'fade'); S.mode = 'memo';
}
async function memoLine(step) {
  ensureMemo();
  const feed = $('.feed', S.note), body = $('.ab-body', S.note);
  let n, t;
  if (step.t === 'narr') { n = el('p', 'ln narr'); t = n; }
  else if (step.t === 'think') { n = el('p', 'ln think'); t = n; }
  else {
    const me = step.who === '윤호';
    n = el('div', 'ln say' + (me ? ' me' : ''), `<span class="who" style="--c:${colorOf(step.who)}">${esc(step.who)}</span><span class="q"></span>`);
    t = $('.q', n);
  }
  feed.appendChild(n); scrollEnd(body);
  await typeInto(t, step.text);
  scrollEnd(body);
  await pause(step.text);
}

const COLORS = { 윤호: '#2f6fdf', 종호: '#7a5cff', 민기: '#e0762f', 성화: '#1f9d6b', 홍중: '#d6417a', 럭키: '#d6417a', 산: '#0f8fa8', 여상: '#8a6a3c', 우영: '#c0392b', 이모: '#a04f90', 엄마: '#a04f90', 아빠: '#555' };
function colorOf(w) { if (COLORS[w]) return COLORS[w]; let h = 0; for (const c of w) h = (h * 31 + c.charCodeAt(0)) % 360; return `hsl(${h} 45% 42%)`; }
const initial = w => {
  if (w === '???' || /번호/.test(w)) return '?';
  const n = w.replace(/\s*(이\s*)?형$/, '').replace(/\s/g, '');
  return /^[a-z]/i.test(n) ? n[0].toUpperCase() : [...n].slice(-2).join('');
};

/* ───────── 메신저 ───────── */
function chatScreen(app, who) {
  const a = APP[app] || APP['카카오톡'];
  const n = el('div', `app chat chat-${a.ic}`);
  n.innerHTML = `
    <header class="ah"><span class="ab">${ico('back', 20)}</span><span class="at"><b>${esc(who)}</b><small>${esc(app)}</small></span><span class="ar">${ico('list', 20)}</span></header>
    <div class="ab-body"><div class="day">${S.date.y}년 ${S.date.mo}월 ${S.date.day}일 ${S.date.wd}요일</div><div class="bubbles"></div></div>
    <div class="ib"><span class="ib-plus">${ico('plus', 18)}</span><div class="ib-in"></div><span class="ib-send">${ico('send', 16)}</span></div>`;
  const key = app + ':' + who;
  // 이 방의 예전 대화(기본 내역)를 위에 깔아 둔다
  const cutN = tnum(S.date), old = [];
  (window.APPDATA && APPDATA.chats || []).filter(c => c.app === app && c.who === who && c.ch <= S.ch.id)
    .forEach(c => c.list.forEach(([t, f, x]) => { const d = pdt(t); if (tnum(d) < cutN) old.push({ d, who: f === '나' ? '윤호' : f, text: x }); }));
  old.sort((a, b) => tnum(a.d) - tnum(b.d)).slice(-12).forEach(m => addB($('.bubbles', n), bubble(m.who, m.text, fmtTime(m.d), true)));
  (S.chats[key] || []).forEach(m => addB($('.bubbles', n), bubble(m.who, m.text, m.time, true)));
  n.dataset.key = key;
  return n;
}
// 같은 사람이 이어서 보낸 말은 카톡처럼 묶는다: 프사·이름은 첫 말에만, 시간은 마지막 말에만
function addB(list, b) {
  const pv = list.lastElementChild;
  if (pv && pv.classList.contains('bb') && pv.dataset.who === b.dataset.who) {
    b.classList.add('cont');
    if (pv.dataset.tm === b.dataset.tm) pv.classList.add('nt');
  }
  list.appendChild(b); return b;
}
function bubble(who, text, time, old) {
  const me = who === '윤호';
  const b = el('div', 'bb' + (me ? ' me' : '') + (old ? ' old' : ''));
  b.dataset.who = who; b.dataset.tm = time || '';
  b.innerHTML = `${me ? '' : `<span class="av" style="--c:${colorOf(who)}">${esc(initial(who))}</span>`}<div class="bw">${me ? '' : `<span class="bn">${esc(who)}</span>`}<div class="row"><div class="bt"></div><span class="tm">${time}</span></div></div>`;
  if (old) $('.bt', b).textContent = text;
  return b;
}
async function chatLine(step) {
  const me = step.who === '윤호';
  const who = step.room || (me ? (step.to || S.chatWho || '저장 안 된 번호') : step.who);
  const key = step.app + ':' + who;
  const cur = S.cur;
  if (S.mode !== 'chat' || !cur || cur.dataset.key !== key) {
    swap(chatScreen(step.app, who), 'fade');
    S.mode = 'chat'; S.chatWho = who; S.chatApp = step.app;
    await wait(250);
  }
  const scr = S.cur, list = $('.bubbles', scr), body = $('.ab-body', scr);
  const time = fmtTime(S.date);
  if (me) {
    const inp = $('.ib-in', scr);
    await typeInto(inp, step.text, 34);
    await wait(180); inp.textContent = '';
  } else {
    const dots = el('div', 'bb typing', `<span class="av" style="--c:${colorOf(step.who)}">${esc(initial(step.who))}</span><div class="bw"><div class="row"><div class="bt"><i></i><i></i><i></i></div></div></div>`);
    list.appendChild(dots); scrollEnd(body);
    await wait(S.skipType ? 0 : 650); dots.remove();
  }
  const b = bubble(me ? '윤호' : step.who, step.text, time);
  $('.bt', b).textContent = step.text;
  addB(list, b); scrollEnd(body);
  (S.chats[key] = S.chats[key] || []).push({ who: me ? '윤호' : step.who, text: step.text, time });
  await pause(step.text);
}
async function slideHome(app) {
  // 홈으로 나갔다가 앱 아이콘을 누르는 짧은 연출
  if (S.skipType) return;
  const h = swap(homeScreen(app), 'down'); S.mode = 'home';
  await wait(420);
  const c = $(`.app-cell[data-app="${CSS.escape(app)}"]`, h); if (c) c.classList.add('tap');
  await wait(260);
}

/* ───────── 통화 ───────── */
function callScreen(who, out) {
  const n = el('div', 'app call');
  n.innerHTML = `
    <div class="cl-top"><span class="av big" style="--c:${colorOf(who)}">${esc(initial(who))}</span><h3>${esc(who)}</h3><p class="cl-st">${out ? '거는 중…' : '휴대전화'}</p></div>
    <div class="caps"></div>
    <div class="cl-pad"><span>${ico('mic', 22)}<small>소리 끔</small></span><span>${ico('keypad', 22)}<small>키패드</small></span><span>${ico('speaker', 22)}<small>스피커</small></span></div>
    <div class="cl-btns">${out ? '' : `<button class="cb no">${ico('end', 26)}</button>`}<button class="cb ${out ? 'no' : 'yes'}">${ico(out ? 'end' : 'phone', 26)}</button></div>`;
  return n;
}
async function startCall(step) {
  const n = swap(callScreen(step.who, step.out), 'up');
  S.mode = 'call'; S.call = { n, t0: 0, timer: null };
  phone.classList.add('ringing');
  if (!step.out) {
    // 받기 버튼 또는 화면 탭
    await new Promise(r => {
      const go = () => { r(); };
      $('.cb.yes', n).addEventListener('click', go, { once: true });
      $('.cb.no', n).addEventListener('click', go, { once: true });
      resolveTap = go; S.waiting = true; autoKick(1400);
    });
    S.waiting = false; resolveTap = null;
  } else await wait(S.skipType ? 0 : 1400);
  phone.classList.remove('ringing');
  n.classList.add('live');
  $('.cl-btns', n).innerHTML = `<button class="cb no">${ico('end', 26)}</button>`;
  let s = 0; const st = $('.cl-st', n); st.textContent = '00:00';
  S.call.timer = setInterval(() => { s++; st.textContent = `${String(s / 60 | 0).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }, 1000);
}
async function callLine(step) {
  const n = S.call.n, caps = $('.caps', n);
  const me = step.who === '윤호';
  const c = el('div', 'cap ' + step.t + (me ? ' me' : ''));
  c.innerHTML = step.t === 'say' ? `<b style="--c:${colorOf(step.who)}">${esc(step.who)}</b><span></span>` : '<span></span>';
  caps.appendChild(c);
  while (caps.children.length > 4) caps.firstElementChild.remove();
  await typeInto($('span', c), step.text);
  await pause(step.text);
}
async function endCall() {
  if (!S.call) return;
  clearInterval(S.call.timer);
  const n = S.call.n; $('.cl-st', n).textContent = '통화 종료'; n.classList.add('ended');
  S.call = null;
  await wait(S.skipType ? 0 : 900);
  S.mode = 'none';
}

/* ───────── 앱 화면 카드 ───────── */
async function showCard(step) {
  const a0 = APP[step.app] || APP['메모'], a = a0.core ? coreLook(a0) : a0;
  const n = el('div', `app card card-${a.ic}`);
  const lines = (step.body || '').split(' ; ');
  n.innerHTML = `
    <header class="ah tinted" style="--a:${a.c[0]};--b:${a.c[1]};color:${a.fg || '#fff'}"><span class="ab">${ico('back', 20)}</span><span class="at"><b>${esc(step.app)}</b></span><span class="ar">${appIcon(a, 26)}</span></header>
    <div class="ab-body"><div class="cd"><h3>${esc(step.title || '')}</h3>${lines.map(l => `<p>${esc(l)}</p>`).join('')}</div></div>`;
  swap(n, 'fade'); S.mode = 'card';
  await wait(250);
  const CC = (window.APPDATA && APPDATA.cardComments) || {}, fc = CC[step.title + '|' + (step.body || '').split(' ; ')[0]] || CC[step.title];
  if (fc && fc.length) $('.ab-body', n).appendChild(el('div', 'cmts', `<div class="cm-h">댓글 ${fc.length}</div>` + fc.map(([a, t]) => `<div class="cm"><span class="av sm" style="--c:${colorOf(a)}">${esc([...a][0])}</span><p><b>${esc(a)}</b>${esc(t)}</p></div>`).join('')));
  await pause(step.body);
}
async function removeApp(step) {
  const h = swap(homeScreen(step.app), 'down'); S.mode = 'home';
  await wait(500);
  h.classList.add('jiggle');
  await wait(900);
  const c = $(`.app-cell[data-app="${CSS.escape(step.app)}"]`, h);
  if (c) c.classList.add('gone');
  S.removed.add(step.app);
  await wait(700);
  h.classList.remove('jiggle');
  await pause('');
}

/* ───────── 알림 ───────── */
async function notify(step) {
  const a = APP[step.app] || APP['메모'];
  banner.innerHTML = `<div class="nh">${appIcon(a, 20)}<b>${esc(step.app)}</b><span>지금</span></div><div class="nb"><p>${esc(step.text)}</p></div>`;
  banner.className = 'noti show';
  await pause(step.text);
  banner.className = 'noti';
}

/* ───────── 선택지 ───────── */
function choose(step) {
  if (SKIP.on) { const i = SKIP.pick(step.key, step.opts.map(() => true)); if (i >= 0) return Promise.resolve(step.opts[i]); setSkip(false); }
  return new Promise(res => {
    const inChat = S.mode === 'chat';
    const sh = el('div', 'sheet' + (inChat ? ' chips' : ''));
    sh.innerHTML = `<div class="sq">${esc(step.q)}</div>${step.opts.map((o, i) => `<button class="opt" data-i="${i}">${esc(o.label)}</button>`).join('')}`;
    screen.appendChild(sh);
    sh.addEventListener('mousedown', e => e.preventDefault());
    requestAnimationFrame(() => sh.classList.add('show'));
    sh.addEventListener('click', e => {
      const b = e.target.closest('.opt'); if (!b) return;
      sh.classList.remove('show'); setTimeout(() => sh.remove(), 260);
      SKIP.note(step.key, +b.dataset.i); res(step.opts[+b.dataset.i]);
    });
    if (S.auto) setTimeout(() => sh.isConnected && sh.querySelector('.opt').click(), 2200);
  });
}

/* ───────── 장면 / 암전 ───────── */
async function scene(step) {
  if (S.call) await endCall();
  S.date = makeDate(step); setClock(S.date); S.bg = step.bg; S.place = step.place;
  S.sceneNo++;
  save({ cur: { ch: S.ch.id, i: S.i - 1 } });
  if (S.sceneNo === 1) {
    // 챕터 첫 장면만 잠금화면
    const n = swap(lockScreen({ d: S.date, card: { app: '지도', title: step.place, body: `${S.date.y}년 · ${BG[step.bg] ? BG[step.bg][2] : ''}` } }), 'fade');
    S.mode = 'lock';
    autoKick(1600);
    await waitTap();
    n.classList.add('unlock');
    await wait(260);
  }
  swap(openNote(step), 'fade'); S.mode = 'memo';
  await wait(S.skipType ? 0 : 420);
}
async function fade() {
  shade.classList.add('on');
  await wait(S.skipType ? 0 : 750);
  if (S.note) { const f = $('.feed', S.note); f && f.appendChild(el('div', 'gap', '<i></i><i></i><i></i>')); }
  if (S.call) await endCall();
  if (S.mode !== 'memo' && S.note) { S.mode = 'none'; ensureMemo(); }
  shade.classList.remove('on');
  await wait(350);
}

/* ───────── 실행기 ───────── */
async function step(s) {
  if (!['scene', 'rain', 'fade', 'gamein', 'gameout', 'hang', 'enter', 'leave', 'fx', 'choice'].includes(s.t)) { if (SKIP.on && !SKIP.saw(s.key)) setSkip(false); SKIP.mark(s.key); }
  switch (s.t) {
    case 'scene': return scene(s);
    case 'rain': return setRain(s.on);
    case 'fade': return fade();
    case 'msg': return chatLine(s);
    case 'call': return startCall(s);
    case 'hang': return endCall();
    case 'noti': return notify(s);
    case 'card': return showCard(s);
    case 'remove': return removeApp(s);
    case 'choice': { const o = await choose(s); S.queue.unshift(...o.steps); return; }
    default:
      if (S.mode === 'call') return callLine(s);
      if (S.mode !== 'memo' && S.note) { S.mode = 'none'; ensureMemo(); await wait(260); }
      return memoLine(s);
  }
}
let runId = 0;
async function run(ch, from = 0) {
  const my = ++runId; X.on = false; stopMusic();
  S.ch = ch; S.steps = ch.steps || (ch.steps = parse(ch.script)); S.i = from; S.queue = [];
  // 본 내용 이름표. 이미 끝낸 장은 본 것으로 친다
  const done = ch.id < (load().unlocked || 1) || load().done, tag = (L, p) => L.forEach((x, i) => { x.key = p + i; if (done) SKIP.mark(x.key); (x.opts || []).forEach((o, j) => tag(o.steps, x.key + '.' + j + '.')); }); tag(S.steps, ch.id + ':');
  S.chats = {}; S.note = null; S.mode = 'none'; S.call = null; S.removed = new Set(); S.chatWho = null;
  S.sceneCount = S.steps.filter(x => x.t === 'scene').length;
  S.sceneNo = S.steps.slice(0, from).filter(x => x.t === 'scene').length;
  // 이어하기면 비/앱 삭제 상태를 앞에서부터 맞춘다
  let rain = false; S.steps.slice(0, from).forEach(x => { if (x.t === 'rain') rain = x.on; if (x.t === 'remove') S.removed.add(x.app); });
  setRain(rain);
  setEra(YEARS[ch.id]);
  $('#ctrl').hidden = false;
  if (from === 0) await chapterOpen(ch);
  if (my !== runId) return;
  while (my === runId) {
    let s;
    if (S.queue.length) s = S.queue.shift();
    else if (S.i < S.steps.length) s = S.steps[S.i++];
    else break;
    if (s.t === 'scene' && s.date) { const y = +s.date.split('.')[0]; if (y && y !== S.year) setEra(y); }
    await step(s);
  }
  if (my === runId) await chapterEnd(ch);
}

async function chapterOpen(ch) {
  const y = YEARS[ch.id], [m0] = MONTHS[ch.id];
  const d = { y, mo: m0, day: 1, h: 7, m: 0 }; d.wd = WD[new Date(y, m0 - 1, 1).getDay()];
  S.date = d; setClock(d); setRain(false);
  const lk = swap(lockScreen({ d, big: ch.title, sub: `${ch.id}장 · ${y}`, hint: S.era === 'classic' ? '밀어서 잠금해제' : '탭해서 시작' }), 'fade');
  S.mode = 'lock';
  autoKick(2000);
  await waitTap();
  lk.classList.add('unlock'); await wait(250);
  const h = swap(homeScreen('메모'), 'up'); S.mode = 'home';
  const tip = el('div', 'tip', `${y}년의 휴대폰`); h.appendChild(tip);
  autoKick(1800);
  await waitTap();
  const c = $('.app-cell[data-app="메모"]', h); if (c) c.classList.add('tap');
  await wait(300);
}
async function chapterEnd(ch) {
  setSkip(false);
  if (S.call) await endCall();
  setRain(false);
  const s = load(); const next = ch.id + 1;
  save({ unlocked: Math.max(s.unlocked || 1, Math.min(next, CHAPTERS.length)), cur: next <= CHAPTERS.length ? { ch: next, i: 0 } : null, done: next > CHAPTERS.length ? true : s.done });
  const last = next > CHAPTERS.length;
  const n = el('div', 'endcard');
  n.style.background = WALL[S.era];
  n.innerHTML = `<div class="ec-in"><small>${ch.id}장</small><h2>${esc(ch.title)}</h2><p>${last ? '집으로 돌아왔다.' : '끝'}</p>
    ${last ? '<div class="credit"><span>정윤호의 휴대폰 · 2015 — 2026</span></div>' : ''}
    <div class="ec-btns">${last ? '<button class="pill" data-go="title">처음 화면으로</button>' : `<button class="pill" data-go="next">${next}장 · ${esc(CHAPTERS[next - 1].title)}</button><button class="pill ghost" data-go="list">챕터 목록</button>`}</div></div>`;
  swap(n, 'fade'); S.mode = 'end'; S.auto = false; syncAuto();
  n.addEventListener('click', e => {
    const b = e.target.closest('[data-go]'); if (!b) return;
    const g = b.dataset.go;
    if (g === 'next') run(CHAPTERS[next - 1]);
    else if (g === 'list') chapterList();
    else title();
  });
}

/* ───────── 타이틀 / 챕터 목록 ───────── */
function title() { setSkip(false);
  X.on = false; stopMusic();
  runId++; S.auto = false; syncAuto(); setRain(false);
  $('#ctrl').hidden = true;
  setEra(2026);
  const now = new Date(); const d = { y: 2026, mo: 12, day: 18, h: now.getHours(), m: now.getMinutes(), wd: WD[new Date(2026, 11, 18).getDay()] };
  setClock(d);
  const s = load();
  const n = el('div', 'title');
  n.style.background = WALL.island;
  n.innerHTML = `
    <div class="lk-top"><div class="lk-icon">${ico('lock', 14)}</div><div class="lk-date">${d.mo}월 ${d.day}일 ${d.wd}요일</div><div class="lk-time">${fmtTime(d)}</div></div>
    <div class="tt"><small>정윤호의 휴대폰</small><h1>안식처</h1><p>2015 — 2026</p></div>
    <div class="tb">
      ${s.cur ? `<button class="pill" data-go="cont">이어하기 · ${s.cur.ch}장 ${esc(CHAPTERS[s.cur.ch - 1].title)}</button>` : ''}
      <button class="pill ${s.cur ? 'ghost' : ''}" data-go="new">처음부터</button>
      <button class="pill ghost" data-go="list">챕터</button>
      <button class="pill ghost" data-go="phone">폰 둘러보기</button>
      <div class="tb-row"><button class="pill ghost" data-go="talk">${ico('talk', 18)}톡</button><button class="pill ghost" data-go="ai">${ico('ai', 18)}AI 설정</button></div>
    </div>
    <div class="t-note">화면을 탭하면 이야기가 넘어갑니다</div>`;
  swap(n, 'fade'); S.mode = 'title';
  n.addEventListener('click', e => {
    const b = e.target.closest('[data-go]'); if (!b) return;
    const g = b.dataset.go;
    if (g === 'cont') { const c = load().cur; run(CHAPTERS[c.ch - 1], c.i); }
    else if (g === 'new') run(CHAPTERS[0]);
    else if (g === 'talk') talkList();
    else if (g === 'phone') enterPhone('title');
    else if (g === 'ai') aiSettings();
    else chapterList();
  });
}
function chapterList() { setSkip(false);
  X.on = false; stopMusic();
  runId++; S.auto = false; syncAuto(); setRain(false); if (S.call) { clearInterval(S.call.timer); S.call = null; }
  $('#ctrl').hidden = true;
  setEra(2026);
  const s = load(), un = s.unlocked || 1;
  const n = el('div', 'app album');
  n.innerHTML = `
    <header class="ah"><span class="ab" data-go="back">${ico('back', 20)}<span>뒤로</span></span><span class="at"><b>앨범</b></span><span class="ar"></span></header>
    <div class="ab-body"><h2 class="al-h">윤호의 시간</h2><p class="al-s">${un} / ${CHAPTERS.length} 열림</p>
      <div class="al-grid">${CHAPTERS.map(c => {
        const y = YEARS[c.id], b = BG[c.mood] || BG[{ apt: 'apt', motel: 'motel', warm: 'loft', stage: 'stage', cool: 'izakaya', grey: 'funeral', cold: 'store', home: 'cold' }[c.mood]] || BG.room;
        const lock = c.id > un;
        return `<button class="al-it${lock ? ' locked' : ''}" data-ch="${c.id}" ${lock ? 'disabled' : ''} style="--a:${b[0]};--b:${b[1]}">
          <span class="al-y">${y}</span><span class="al-n">${c.id}장</span><b>${esc(c.title)}</b>${lock ? `<span class="al-l">${ico('lock', 16)}</span>` : ''}</button>`;
      }).join('')}</div></div>`;
  swap(n, 'up'); S.mode = 'list';
  n.addEventListener('click', e => {
    if (e.target.closest('[data-go="back"]')) return title();
    const b = e.target.closest('[data-ch]'); if (!b || b.disabled) return;
    run(CHAPTERS[+b.dataset.ch - 1]);
  });
}

/* ───────── AI (선택: 구글 Gemini 무료 키) ───────── */
const AIKEY = 'ansikcheo.ai.v1';
const aiCfg = () => { try { return JSON.parse(localStorage.getItem(AIKEY)) || {}; } catch { return {}; } };
const aiSet = c => localStorage.setItem(AIKEY, JSON.stringify(c));
const DEF_MODEL = 'gemini-3.5-flash-lite';
// 키로 쓸 수 있는 모델 목록에서 가장 새 flash-lite(없으면 flash)를 고른다
async function pickModel(key) {
  const r = await fetchT('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': key } }, 12000);
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error((j.error && j.error.message) || 'HTTP ' + r.status); e.status = r.status; throw e; }
  const ids = (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent'))
    .map(m => m.name.replace(/^models\//, '')).filter(n => /^gemini-[\d.]+-flash/.test(n) && !/image|tts|audio|live|embed/.test(n));
  const ver = n => parseFloat(n.match(/^gemini-([\d.]+)/)[1]);
  const score = n => ver(n) * 100 + (/flash-lite/.test(n) ? 20 : 0) - (/preview|exp/.test(n) ? 10 : 0) - (/\d{2,}$/.test(n) ? 1 : 0);
  ids.sort((a, b) => score(b) - score(a));
  return ids[0] || DEF_MODEL;
}
function fetchT(url, opt = {}, ms = 20000) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms);
  return fetch(url, { ...opt, signal: ac.signal })
    .catch(e => { throw e.name === 'AbortError' ? Object.assign(new Error('응답이 너무 늦어요. 잠시 뒤 다시 보내 보세요'), { status: 408 }) : e; })
    .finally(() => clearTimeout(t));
}
async function gemini(system, contents, maxTok = 160) {
  const c = aiCfg(); if (!c.key) throw new Error('API 키가 없어요');
  const model = (c.model || c.auto || DEF_MODEL).trim();
  const v3 = /^gemini-([3-9]|\d{2})/.test(model);
  // 3.x는 생각 단계를 끌 수 없어서 최소로 두고, 생각이 답을 먹지 않게 토큰 여유를 넉넉히 준다
  const modes = v3 ? [{ thinkingLevel: 'minimal' }, { thinkingLevel: 'low' }, null] : [{ thinkingBudget: 0 }, null];
  const call = async tc => {
    const gc = { maxOutputTokens: Math.max(1024, maxTok), temperature: 0.9 };
    if (tc) gc.thinkingConfig = tc;
    const r = await fetchT(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': c.key },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents, generationConfig: gc }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error((j.error && j.error.message) || 'HTTP ' + r.status); e.status = r.status; throw e; }
    const cand = (j.candidates || [])[0] || {};
    const txt = ((cand.content || {}).parts || []).filter(p => !p.thought).map(p => p.text || '').join('').trim();
    if (!txt) throw new Error(j.promptFeedback && j.promptFeedback.blockReason ? '답이 차단됐어요' : '답이 비어 있어요 (' + (cand.finishReason || '알 수 없음') + ')');
    return txt;
  };
  let last;
  for (const tc of modes) {
    try { return await call(tc); }
    catch (e) {
      last = e;
      if (e.status === 400 && /think|level|budget/i.test(e.message)) continue;
      if (e.status === 404 && !c.model) { const m = await pickModel(c.key); if (m !== model) { aiSet({ ...c, auto: m }); return gemini(system, contents, maxTok); } }
      throw e;
    }
  }
  throw last;
}
const aiErr = e => /API key|API_KEY|permission|403|401/i.test(e.message) ? '키가 올바르지 않아요' : /quota|429|exhaust/i.test(e.message) ? '무료 사용량을 다 썼어요. 잠시 뒤에 다시' : e.message;

/* AI 설정 화면 */
function aiSettings(back) {
  if (!back) { runId++; $('#ctrl').hidden = true; setEra(2026); setRain(false); }
  const c = aiCfg();
  const n = el('div', 'app settings');
  n.innerHTML = `
    <header class="ah"><span class="ab" data-go="back">${ico('back', 20)}<span>뒤로</span></span><span class="at"><b>AI 설정</b></span><span class="ar"></span></header>
    <div class="ab-body">
      <div class="set-hero">${appIcon(APP['도우미'], 64)}<h2>등장인물과 톡하기</h2><p>Google AI Studio의 무료 API 키를 넣으면 인물들과 톡을 하고, 내가 쓴 SNS 글에 댓글이 달려요. 키는 이 기기 브라우저에만 저장돼요.</p></div>
      <div class="set-group">
        <label>API 키<input id="aiKey" type="password" autocomplete="off" spellcheck="false" placeholder="AIza…" value="${esc(c.key || '')}"></label>
        <label>모델<input id="aiModel" type="text" autocomplete="off" spellcheck="false" placeholder="${c.auto ? '자동: ' + esc(c.auto) : '비워두면 자동 선택'}" value="${esc(c.model || '')}"></label>
      </div>
      <div class="set-btns"><button class="pill" data-go="save">저장하고 확인</button><button class="pill light" data-go="del">키 지우기</button></div>
      <p class="set-msg" id="aiMsg">${c.key ? '저장된 키가 있어요.' : '키가 없으면 AI 기능 없이 이야기만 진행돼요.'}</p>
      <div class="set-help"><b>무료 키 받는 법</b><ol><li><a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a> 접속</li><li>구글 로그인 → Create API key</li><li>복사해서 위 칸에 붙여넣기</li></ol><p>모델 칸을 비워두면 키로 쓸 수 있는 가장 새 Flash-Lite를 알아서 골라요. 답장은 짧게, 대화는 최근 10개만 보내서 무료 한도를 아껴 써요.</p></div>
    </div>`;
  swap(n, 'up'); S.mode = 'settings';
  const msg = $('#aiMsg', n);
  n.addEventListener('click', async e => {
    const b = e.target.closest('[data-go]'); if (!b) return;
    const g = b.dataset.go;
    if (g === 'back') return (back || title)();
    if (g === 'del') { aiSet({}); $('#aiKey', n).value = ''; msg.textContent = '키를 지웠어요.'; return; }
    const key = $('#aiKey', n).value.trim(), model = $('#aiModel', n).value.trim();
    if (!key) { msg.textContent = '키를 넣어 주세요.'; return; }
    aiSet({ key, model }); msg.textContent = '확인 중…'; b.disabled = true;
    try {
      if (!model) { const auto = await pickModel(key); aiSet({ key, model, auto }); $('#aiModel', n).placeholder = '자동: ' + auto; } await gemini('짧게 대답한다.', [{ role: 'user', parts: [{ text: '"연결됨" 이라고만 말해.' }] }], 20); msg.textContent = '연결됐어요. 이제 톡과 댓글을 쓸 수 있어요.'; }
    catch (err) { msg.textContent = '실패: ' + aiErr(err); }
    b.disabled = false;
  });
}

/* 톡: 인물 목록 */
const TALKKEY = 'ansikcheo.talk.v1';
const talkLoad = () => { try { return JSON.parse(localStorage.getItem(TALKKEY)) || {}; } catch { return {}; } };
const talkSave = d => { try { localStorage.setItem(TALKKEY, JSON.stringify(d)); } catch {} };
const opened = p => { const s = load(); return s.done || (s.unlocked || 1) > p.ch; };
function talkList() {
  runId++; $('#ctrl').hidden = true; setEra(2026); setRain(false);
  const hist = talkLoad(), hasKey = !!aiCfg().key;
  const n = el('div', 'app talklist');
  n.innerHTML = `
    <header class="ah"><span class="ab" data-go="back">${ico('back', 20)}<span>뒤로</span></span><span class="at"><b>톡</b></span><span class="ar"></span></header>
    <div class="ab-body">
      ${hasKey ? '' : `<button class="tl-warn" data-go="ai">${ico('ai', 18)}<span>AI 키를 넣어야 대화할 수 있어요</span></button>`}
      ${PERSONAS.map(p => {
        const ok = opened(p), h = hist[p.id] || [], last = h[h.length - 1];
        return `<button class="tl-it${ok ? '' : ' locked'}" data-p="${esc(p.id)}" ${ok ? '' : 'disabled'}>
          <span class="av" style="--c:${ok ? p.color : '#bbb'}">${ok ? esc(initial(p.id)) : ico('lock', 16)}</span>
          <span class="tl-tx"><b>${esc(p.id)}</b><small>${ok ? esc(last ? last.text : p.status) : `${p.ch}장을 끝내면 열려요`}</small></span>
          <span class="tl-y">${p.year}</span></button>`;
      }).join('')}
    </div>`;
  swap(n, 'up'); S.mode = 'talklist';
  n.addEventListener('click', e => {
    const b = e.target.closest('[data-go],[data-p]'); if (!b || b.disabled) return;
    if (b.dataset.go === 'back') return title();
    if (b.dataset.go === 'ai') return aiSettings();
    const p = PERSONAS.find(x => x.id === b.dataset.p); if (p) talkRoom(p);
  });
}

/* 톡: 대화방 */
function talkRoom(p, back, pre) {
  if (!back) { setEra(p.year); setClock({ y: p.year, mo: 6, day: 12, h: 22, m: 10 }); }
  const n = el('div', 'app chat freechat');
  n.innerHTML = `
    <header class="ah"><span class="ab" data-go="back">${ico('back', 20)}</span><span class="at"><b>${esc(p.id)}</b><small>${p.year}년</small></span><span class="ar" data-go="clear" title="대화 지우기">${ico('list', 20)}</span></header>
    <div class="ab-body"><div class="day">${p.year}년의 ${esc(p.id)}</div><div class="bubbles"></div></div>
    <form class="ib"><span class="ib-plus">${ico('plus', 18)}</span><input class="ib-field" maxlength="200" placeholder="메시지 보내기" enterkeyhint="send" autocomplete="off"><button class="ib-send" type="submit">${ico('send', 16)}</button></form>`;
  swap(n, 'up'); S.mode = 'talk';
  const list = $('.bubbles', n), body = $('.ab-body', n), inp = $('.ib-field', n), form = $('.ib', n);
  const all = talkLoad(); let h = all[p.id] || [];
  const put = (who, text) => { const b = bubble(who, text, '', true); addB(list, b); scrollEnd(body); };
  if (pre && pre.length) { pre.forEach(m => put(m.me ? '윤호' : p.id, m.text)); list.appendChild(el('div', 'sys', '여기부터는 직접 보내는 메시지')); }
  h.forEach(m => put(m.me ? '윤호' : p.id, m.text));
  if (!h.length && !(pre && pre.length)) list.appendChild(el('div', 'sys', aiCfg().key ? `${esc(p.id)}에게 먼저 말을 걸어 보세요.` : 'AI 설정에서 키를 넣어야 답장이 와요.'));
  let busy = false;
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const text = inp.value.trim(); if (!text || busy) return;
    inp.value = ''; busy = true;
    const sys = $('.sys', list); sys && sys.remove();
    put('윤호', text); h.push({ me: 1, text });
    const dots = el('div', 'bb typing', `<span class="av" style="--c:${p.color}">${esc(initial(p.id))}</span><div class="bw"><div class="row"><div class="bt"><i></i><i></i><i></i></div></div></div>`);
    list.appendChild(dots); scrollEnd(body);
    try {
      const ctx = h.slice(-10).map(m => ({ role: m.me ? 'user' : 'model', parts: [{ text: m.text }] }));
      const out = await gemini(personaPrompt(p), ctx, 160);
      dots.remove();
      const parts = out.split(/\n+/).map(x => x.trim()).filter(Boolean).slice(0, 3);
      for (const t of parts) { put(p.id, t); h.push({ text: t }); await wait(380); }
    } catch (err) {
      dots.remove(); h.pop();
      list.appendChild(el('div', 'sys', esc('답장이 안 와요: ' + aiErr(err))));
      scrollEnd(body);
    }
    all[p.id] = h.slice(-40); talkSave(all); busy = false;
  });
  n.addEventListener('click', e => {
    const b = e.target.closest('[data-go]'); if (!b) return;
    if (b.dataset.go === 'back') return (back || talkList)();
    if (b.dataset.go === 'clear' && confirm(`${p.id}와의 대화를 지울까요?`)) { h = []; all[p.id] = []; talkSave(all); list.innerHTML = ''; }
  });
}

/* SNS 댓글 (게시물마다 한 번만 만들고 저장) */
const SNS = { '인스타': '인스타그램', '트위터': '트위터(팬들 말투, 짧게)', '팬플': '팬 커뮤니티', '카카오스토리': '카카오스토리(엄마·이모 또래 어른들 말투, 친척·지인)', '페이스북': '페이스북(고등학생들 말투, 친구 태그)' };
async function snsComments(card, step) {
  const box = el('div', 'cmts', `<div class="cm-h">댓글</div><div class="cm-l"><div class="cm load"><i></i><i></i><i></i></div></div>`);
  card.appendChild(box);
  const key = 'ansikcheo.cm.' + step.app + '|' + step.title + '|' + step.body;
  let lines = null;
  try { lines = JSON.parse(localStorage.getItem(key)); } catch {}
  if (!lines) {
    try {
      const out = await gemini(
        `너는 ${S.year}년 한국 ${SNS[step.app]}에 달리는 댓글을 쓴다. 그 시절 말투로, 한 줄에 하나씩 "닉네임: 댓글" 형식으로 3개만. 짧게. 이모지 없이. 성적이거나 혐오스러운 말은 쓰지 않는다.`,
        [{ role: 'user', parts: [{ text: `게시물 작성자: ${step.title}\n내용: ${(step.body || '').replace(/ ; /g, ' / ')}` }] }], 140);
      lines = out.split('\n').map(l => l.replace(/^[-*\d.\s]+/, '').trim()).filter(l => l.includes(':')).slice(0, 3)
        .map(l => { const i = l.indexOf(':'); return [l.slice(0, i).trim().slice(0, 14), l.slice(i + 1).trim()]; });
      if (lines.length) localStorage.setItem(key, JSON.stringify(lines));
    } catch (e) { lines = []; $('.cm-l', box).innerHTML = `<div class="cm err">${esc('댓글을 못 불러왔어요: ' + aiErr(e))}</div>`; return; }
  }
  if (!box.isConnected) return;
  $('.cm-l', box).innerHTML = lines.map(([a, b]) => `<div class="cm"><span class="av sm" style="--c:${colorOf(a)}">${esc([...a][0] || '?')}</span><p><b>${esc(a)}</b>${esc(b)}</p></div>`).join('');
}

/* ───────── 폰 둘러보기 (직접 만져보는 앱들) ───────── */
const STORY_MODES = new Set(['memo', 'chat', 'card', 'lock']);
const fmtD = d => `${d.y}년 ${d.mo}월 ${d.day}일`;
const lsGet = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) ?? v; } catch { return v; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
function toast(t) {
  const n = el('div', 'toast', esc(t)); screen.appendChild(n);
  setTimeout(() => n.classList.add('show'), 10);
  setTimeout(() => { n.classList.remove('show'); setTimeout(() => n.remove(), 300); }, 1900);
}

function homePress() {
  if (X.on) return xHome();
  if (['title', 'list', 'end'].includes(S.mode)) return enterPhone('title');
  if (STORY_MODES.has(S.mode) && S.waiting && !$('.sheet', screen)) return enterPhone('story');
  toast('이 장면이 끝나면 홈으로 갈 수 있어요');
}
function enterPhone(from) {
  X.from = from; X.on = true;
  if (from === 'story') { X.back = S.cur; X.mode = S.mode; X.year = S.year; X.date = S.date; clearTimeout(autoTimer); }
  else {
    runId++; S.ch = null; setRain(false);
    const D = phoneData();
    X.year = D.year; X.date = D.last || { y: D.year, mo: 3, day: 2, h: 9, m: 41 };
    $('#ctrl').hidden = false;
  }
  xHome();
}
function leavePhone() {
  X.on = false; stopMusic();
  if (X.from === 'story') {
    setEra(X.year); setClock(X.date);
    const n = X.back; n.classList.remove('out', 'in-up', 'in-down', 'in-right', 'in-fade');
    swap(n, 'up'); S.mode = X.mode;
    if (S.auto) autoKick(900);
  } else title();
}

// 지금까지 이야기에서 휴대폰에 쌓인 것들
function phoneData() {
  const sv = load(), inStory = X.from === 'story' && S.ch;
  let last = inStory ? S.ch.id : (sv.done ? CHAPTERS.length : (sv.unlocked || 1) - 1);
  const pre = !inStory && last < 1; if (pre) last = 1; // 아직 1장 전: 이야기 장면 없이 기본 내용만
  const D = { scenes: [], chats: {}, calls: [], posts: {}, year: YEARS[Math.max(1, last)], last: null };
  for (const c of CHAPTERS) {
    if (c.id > last) break;
    const st = c.steps || (c.steps = parse(c.script));
    const end = pre ? 0 : inStory && c.id === S.ch.id ? S.i : st.length;
    const count = st.filter(x => x.t === 'scene').length;
    let no = 0, cur = null, d = { y: YEARS[c.id], mo: MONTHS[c.id][0], day: 1, h: 12, m: 0 };
    const lastWho = {};
    for (let k = 0; k < end; k++) {
      const x = st[k];
      if (x.t === 'scene') { d = dateFor(c.id, x, no++, count); cur = { ch: c.id, place: x.place, bg: x.bg, d, lines: [] }; D.scenes.push(cur); D.last = d; }
      else if (x.t === 'say' || x.t === 'narr' || x.t === 'think') { if (cur) cur.lines.push(x); }
      else if (x.t === 'msg') {
        const me = x.who === '윤호', who = x.room || (me ? (x.to || lastWho[x.app] || '저장 안 된 번호') : x.who);
        lastWho[x.app] = who;
        const key = x.app + '|' + who;
        const r = D.chats[key] = D.chats[key] || { key, app: x.app, who, list: [] };
        if (x.room) r.group = r.group || ' ';
        r.list.push({ me, from: me ? '윤호' : x.who, text: x.text, d });
      }
      else if (x.t === 'call') D.calls.push({ who: x.who, out: x.out, d });
      else if (x.t === 'card') (D.posts[x.app] = D.posts[x.app] || []).push({ ...x, d });
    }
  }
  if (inStory) D.year = S.year;
  D.lastCh = last; D.cut = inStory ? S.date : null;
  return mergeExtras(D);
}

function xHome() {
  X.on = true;
  setEra(X.year); setClock(X.date);
  const h = homeScreen(X.from === 'story' ? '메모' : null);
  h.classList.add('live');
  h.appendChild(el('button', 'x-back', X.from === 'story' ? `${ico('memo', 16)}<span>이야기 계속</span>` : `${ico('back', 16)}<span>처음 화면</span>`));
  swap(h, 'down'); S.mode = 'xhome';
  h.addEventListener('click', e => {
    if (e.target.closest('.x-back')) return leavePhone();
    const c = e.target.closest('.app-cell'); if (!c) return;
    if (c.classList.contains('dead')) return toast('서비스가 끝난 앱이에요');
    c.classList.add('tap'); setTimeout(() => openApp(c.dataset.app), 150);
  });
}
function openApp(id) {
  const D = phoneData();
  const f = APPX[id];
  if (f) return f(D);
  if (D.posts[id]) return xPosts(D, id);
  xEmpty(id);
}
function xApp(name, inner, cls, opt = {}) {
  const a = APP[name] || {};
  const n = el('div', 'app xapp ' + (cls || ''));
  n.style.setProperty('--tint', a.core ? (a.id === '사진' ? '#2f7fe8' : '#27c04c') : (a.c && a.c[1]) || '#2f7fe8');
  n.innerHTML = `<header class="ah"><span class="ab" data-x="home">${ico('back', 20)}<span>${esc(opt.backLabel || '홈')}</span></span><span class="at"><b>${esc(opt.title || name)}</b></span><span class="ar">${opt.right || ''}</span></header><div class="ab-body">${inner}</div>`;
  swap(n, 'up'); S.mode = 'xapp';
  n.addEventListener('click', e => {
    const b = e.target.closest('[data-x]'); if (!b) return;
    if (b.dataset.x === 'home') return (opt.back || xHome)();
    opt.on && opt.on(b.dataset.x, b, e);
  });
  n.addEventListener('submit', e => { e.preventDefault(); opt.submit && opt.submit(e.target); });
  return n;
}
const empty = t => `<div class="x-empty">${ico('grid', 28)}<p>${esc(t)}</p></div>`;
function xEmpty(id) {
  const a = APP[id] || APP['설정'];
  xApp(id, `<div class="x-empty">${appIcon(a, 72)}<p>${esc(id)}</p><small>${X.year}년의 ${esc(id)}에는 아직 아무것도 없어요.</small></div>`);
}

/* 사진 */
const thumb = (bg, cls = 'th') => { const b = BG[bg] || BG.room; return `<div class="${cls}" style="--a:${b[0]};--b:${b[1]}">${art(bg)}</div>`; };
// 사진 위에 얹는 작은 벡터 소품
const MOTIF = {
  cake: '<rect x="140" y="88" width="80" height="40" rx="4" fill="#fff" opacity=".85"/><rect x="140" y="100" width="80" height="6" fill="#f29bb0"/><rect x="178" y="70" width="4" height="18" fill="#ffd36b"/><circle cx="180" cy="66" r="4" fill="#ff8a3d"/>',
  bunk: '<rect x="70" y="40" width="150" height="10" fill="rgba(60,40,20,.5)"/><rect x="70" y="96" width="150" height="10" fill="rgba(60,40,20,.5)"/><rect x="66" y="30" width="8" height="98" fill="rgba(60,40,20,.55)"/><rect x="216" y="30" width="8" height="98" fill="rgba(60,40,20,.55)"/><rect x="80" y="34" width="40" height="8" rx="4" fill="#fff" opacity=".8"/>',
  ramen: '<ellipse cx="180" cy="104" rx="56" ry="16" fill="#fff" opacity=".85"/><path d="M124 104 Q180 150 236 104Z" fill="#e8553a"/><path d="M150 96 q8-30 16 0 q8-30 16 0 q8-30 16 0" stroke="#ffd36b" stroke-width="3" fill="none"/>',
  sky: '<circle cx="90" cy="50" r="22" fill="#fff" opacity=".5"/><circle cx="116" cy="46" r="28" fill="#fff" opacity=".55"/><circle cx="146" cy="52" r="20" fill="#fff" opacity=".5"/>',
  cat: '<ellipse cx="180" cy="112" rx="34" ry="20" fill="#3a3a3a"/><circle cx="208" cy="94" r="15" fill="#3a3a3a"/><path d="M198 84 l4-12 l6 10Z M212 82 l6-10 l2 13Z" fill="#3a3a3a"/><circle cx="212" cy="92" r="2" fill="#ffd36b"/>',
  window: '<rect x="110" y="20" width="140" height="100" rx="4" fill="rgba(255,255,255,.3)" stroke="rgba(0,0,0,.25)" stroke-width="5"/><path d="M180 20v100M110 70h140" stroke="rgba(0,0,0,.25)" stroke-width="4"/>',
  umbrella: '<path d="M120 80 Q180 20 240 80Z" fill="#2f74e0" opacity=".85"/><path d="M180 80v40 q0 8 -8 8" stroke="#333" stroke-width="3" fill="none"/>',
  stage: '<rect x="40" y="110" width="280" height="40" fill="rgba(0,0,0,.4)"/>' + [100, 180, 260].map(x => `<circle cx="${x}" cy="100" r="9" fill="#111"/><rect x="${x - 8}" y="108" width="16" height="22" fill="#111"/>`).join(''),
  mic: '<rect x="176" y="70" width="8" height="60" fill="#222"/><rect x="170" y="48" width="20" height="28" rx="10" fill="#555"/>',
  ticket: '<rect x="110" y="56" width="140" height="56" rx="6" fill="#fff" opacity=".9"/><path d="M210 56v56" stroke="#bbb" stroke-dasharray="4 4" stroke-width="2"/><rect x="122" y="70" width="70" height="8" rx="3" fill="#7a3ee6"/><rect x="122" y="86" width="50" height="6" rx="3" fill="#ccc"/>',
  plane: '<path d="M90 90 L270 60 L280 68 L200 92 L230 120 L218 122 L180 98 L110 104Z" fill="#fff" opacity=".9"/>',
  food: '<circle cx="150" cy="104" r="30" fill="#fff" opacity=".85"/><circle cx="150" cy="104" r="20" fill="#d4743d"/><circle cx="222" cy="104" r="26" fill="#fff" opacity=".85"/><circle cx="222" cy="104" r="16" fill="#7bb661"/>',
  glass: '<path d="M150 60h30l-4 64h-22Z" fill="rgba(255,255,255,.5)"/><path d="M196 70h26l-3 54h-20Z" fill="rgba(255,220,120,.6)"/>',
  paper: '<rect x="120" y="30" width="120" height="110" rx="3" fill="#fff" opacity=".92"/>' + [50, 66, 82, 98, 114].map(y => `<rect x="134" y="${y}" width="${92 - (y % 3) * 10}" height="5" rx="2" fill="#c9c9c9"/>`).join(''),
  sea: '<rect x="0" y="96" width="360" height="54" fill="rgba(30,90,170,.5)"/><path d="M0 104 q30-8 60 0 t60 0 t60 0 t60 0 t60 0 t60 0" stroke="#fff" opacity=".6" fill="none" stroke-width="2"/>',
  flower: '<circle cx="180" cy="80" r="10" fill="#ffd36b"/>' + [0, 72, 144, 216, 288].map(r => `<ellipse cx="180" cy="62" rx="9" ry="16" fill="#f29bb0" transform="rotate(${r} 180 80)"/>`).join('') + '<rect x="178" y="90" width="4" height="40" fill="#4a8c4a"/>',
  phone: '<rect x="150" y="30" width="60" height="110" rx="10" fill="#111"/><rect x="155" y="40" width="50" height="88" rx="4" fill="#9fc4ff"/>',
  cig: '<rect x="120" y="100" width="120" height="8" rx="2" fill="#fff"/><rect x="120" y="100" width="26" height="8" fill="#d29550"/><path d="M244 100 q10-20 0-40 q-10-20 4-40" stroke="#ccc" fill="none" stroke-width="3" opacity=".7"/>',
};
function photoArt(it, cls = 'th') {
  const b = BG[it.bg] || BG.room;
  const m = it.m && MOTIF[it.m] ? `<svg class="art motif" viewBox="0 0 360 150" preserveAspectRatio="xMidYMid slice">${MOTIF[it.m]}</svg>` : '';
  return `<span class="${cls}" style="--a:${b[0]};--b:${b[1]}">${art(it.bg)}${m}</span>`;
}
function photoList(D) {
  const extra = upTo(D, AD.photos).map(p => ({ ...p, cap: p.cap }));
  const scenes = D.scenes.map(s => ({ bg: s.bg, place: s.place, d: s.d, cap: s.place + (s.lines.find(l => l.t === 'narr') ? ' · ' + s.lines.find(l => l.t === 'narr').text.slice(0, 40) : '') }));
  return [...scenes, ...extra, ...lsGet('ansikcheo.shots', []).map(s => ({ ...s, shot: 1, cap: s.place ? s.place + ' · 직접 찍음' : '직접 찍은 사진' }))]
    .filter(x => x.d).sort((a, b) => dnum(a.d) - dnum(b.d));
}
function xPhotos(D) {
  const items = photoList(D);
  const years = [...new Set(items.map(i => i.d.y))];
  const html = items.length ? years.map(y => `<h3 class="ph-y">${y}년</h3><div class="ph-grid">${items.map((it, i) => it.d.y !== y ? '' :
    `<button class="ph-it" data-x="v" data-i="${i}">${photoArt(it)}${it.shot ? `<span class="ph-cam">${ico('camera', 12)}</span>` : ''}</button>`).join('')}</div>`).join('')
    + `<p class="ph-n">사진 ${items.length}장</p>` : empty('아직 사진이 없어요');
  xApp('사진', html, 'photos', { title: '보관함', on: (x, b) => photoViewer(items, +b.dataset.i) });
}
function photoViewer(items, start) {
  const n = xApp('사진', `<div class="pv-strip">${items.map(it => `<figure class="pv-one">${photoArt(it, 'th big')}<figcaption><b>${fmtD(it.d)}</b><span>${esc(it.cap || it.place || '')}</span></figcaption></figure>`).join('')}</div><p class="pv-n"><span>${start + 1}</span> / ${items.length}</p>`,
    'photos pvx', { backLabel: '보관함', title: '', back: () => xPhotos(phoneData()) });
  const st = $('.pv-strip', n), num = $('.pv-n span', n);
  requestAnimationFrame(() => { st.scrollLeft = st.clientWidth * start; });
  st.addEventListener('scroll', () => { num.textContent = Math.round(st.scrollLeft / st.clientWidth) + 1; }, { passive: true });
}

/* 메시지 · 톡 */
const PERSONA_OF = { '성화 형': '성화', '박성화': '성화', '홍중이 형': '홍중', '최산': '산' };
function personaFor(name) {
  const p = (window.PERSONAS || []).find(x => x.id === (PERSONA_OF[name] || name));
  if (!p) return null;
  return (opened(p) || (X.from === 'story' && S.ch && S.ch.id >= p.ch)) ? p : null;
}
function xChats(D, app) {
  const rows = Object.values(D.chats).filter(c => c.app === app && c.list.length)
    .sort((a, b) => tnum(b.list[b.list.length - 1].d) - tnum(a.list[a.list.length - 1].d));
  if (app === '카카오톡') (window.PERSONAS || []).forEach(p => {
    const ok = personaFor(p.id); if (!ok || rows.some(r => (PERSONA_OF[r.who] || r.who) === p.id)) return;
    rows.push({ key: 'p|' + p.id, app, who: p.id, list: [], persona: p });
  });
  const html = rows.length ? rows.map((r, i) => {
    const last = r.list[r.list.length - 1], p = r.persona || (app === '카카오톡' && personaFor(r.who));
    return `<button class="row-it" data-x="o" data-i="${i}"><span class="av" style="--c:${colorOf(r.who)}">${esc(initial(r.who))}</span>
      <span class="rt"><b>${esc(r.who)}${r.group ? ` <i class="gn">${r.group}</i>` : ''}</b><small>${esc(last ? (r.group && last.from && !last.me ? last.from + ': ' : '') + last.text : (p ? p.status : ''))}</small></span>
      <span class="rr">${last ? chatWhen(last.d) : ''}${app === '메시지' ? ico('chev', 13) : ''}${p ? `<em>대화 가능</em>` : last && !last.me && app !== '메시지' && hsh(r.who + last.text) % 3 === 0 ? `<i class="badge">${hsh(last.text) % (r.group ? 60 : 4) + 1}</i>` : ''}</span></button>`;
  }).join('') : empty('아직 대화가 없어요');
  const ac = (APP[app] || {}).ic, big = X.year >= 2018;
  const pre = ac === 'talk' && X.year >= 2022 ? `<div class="kk-ad"><b>톡캘린더</b><span>이번 주 일정을 카톡에서 바로 확인하세요</span><small>AD</small></div>` : ac === 'imsg' && big ? `<div class="ios-search">${ico('search', 15)} 검색</div>` : '';
  const cn = xApp(app, (big && (ac === 'talk' || ac === 'imsg') ? `<h1 class="bigt">${app === '카카오톡' ? '채팅' : '메시지'}${ac === 'talk' ? `<span>${ico('search', 22)}${ico('talk', 22)}${ico('gear', 22)}</span>` : ''}</h1>` : '') + pre + html, 'chats chats-' + ac, { title: app === '카카오톡' ? '채팅' : app === '메시지' ? '메시지' : app, on: (x, b) => {
    const r = rows[+b.dataset.i]; if (!r) return;
    const back = () => xChats(phoneData(), app);
    const p = !r.group && (r.persona || (app === '카카오톡' && personaFor(r.who)));
    if (p) return talkRoom(p, back, r.list.map(m => ({ me: m.me, text: m.text })));
    xThread(r, back);
  } });
  if (ac === 'talk' || ac === 'imsg') {
    const h = $('.ah', cn); h.classList.add('skin');
    h.innerHTML = `<span class="ab" data-x="home">${ico('back', 20)}<span>${X.year < 2018 ? '편집' : ''}</span></span><span class="at"><b>${big ? '' : app === '카카오톡' ? '채팅' : '메시지'}</b></span><span class="ar">${ac === 'imsg' ? ico('compose', 22) : X.year < 2018 ? ico('plus', 22) : ''}</span>`;
    if (ac === 'talk') cn.appendChild(tabBar(TABBAR.talk(X.year)));
  }
}
function chatWhen(d) {
  const n = X.date ? dayDiff(X.date, d) : 9;
  if (n <= 0) return `${d.h < 12 ? '오전' : '오후'} ${((d.h + 11) % 12) + 1}:${String(d.m || 0).padStart(2, '0')}`;
  if (n === 1) return '어제';
  if (X.year >= 2018 && n < 7) return ['일', '월', '화', '수', '목', '금', '토'][new Date(d.y, d.mo - 1, d.day).getDay()] + '요일';
  return d.y !== (X.date || d).y ? `${d.y}. ${d.mo}. ${d.day}.` : `${d.mo}월 ${d.day}일`;
}
function xThread(r, back) {
  const a = APP[r.app] || APP['카카오톡'];
  const n = el('div', `app chat chat-${a.ic}`);
  n.innerHTML = `<header class="ah"><span class="ab" data-x="b">${ico('back', 20)}</span><span class="at"><b>${esc(r.who)}</b><small>${esc(r.app)}</small></span><span class="ar"></span></header>
    <div class="ab-body"><div class="bubbles"></div></div><div class="ib"><div class="ib-in ro">이 대화에는 답장할 수 없어요</div></div>`;
  const list = $('.bubbles', n); let day = '';
  r.list.forEach(m => { const t = fmtD(m.d); if (t !== day) { day = t; list.appendChild(el('div', 'day', t)); } addB(list, bubble(m.me ? '윤호' : (m.from || r.who), m.text, fmtTime(m.d), true)); });
  swap(n, 'up'); S.mode = 'xapp'; scrollEnd($('.ab-body', n));
  n.addEventListener('click', e => { if (e.target.closest('[data-x=b]')) back(); });
}

/* 전화 */
function xPhone(D, tab = 'recent') {
  const names = [...new Set([...D.calls.map(c => c.who), ...Object.values(D.chats).map(c => c.who)])].filter(n => !/번호/.test(n)).sort((a, b) => a.localeCompare(b, 'ko'));
  const recent = D.calls.slice().reverse().map(c => `<div class="row-it"><span class="ci ${c.out ? 'out' : 'in'}">${ico('phone', 16)}</span><span class="rt"><b>${esc(c.who)}</b><small>${c.out ? '발신' : '수신'} · 휴대전화</small></span><span class="rr">${c.d.y}. ${c.d.mo}. ${c.d.day}.</span></div>`).join('') || empty('통화 기록이 없어요');
  const contacts = names.map(n => `<button class="row-it" data-x="c" data-n="${esc(n)}"><span class="av" style="--c:${colorOf(n)}">${esc(initial(n))}</span><span class="rt"><b>${esc(n)}</b></span></button>`).join('') || empty('연락처가 없어요');
  xApp('전화', `<div class="seg2"><button data-x="t" data-t="recent" class="${tab === 'recent' ? 'on' : ''}">최근 기록</button><button data-x="t" data-t="contacts" class="${tab === 'contacts' ? 'on' : ''}">연락처</button></div>${tab === 'recent' ? recent : contacts}`, 'phoneapp', { title: tab === 'recent' ? '최근 기록' : '연락처', on: (x, b) => {
    if (x === 't') return xPhone(phoneData(), b.dataset.t);
    const n = b.dataset.n, c = Object.values(D.chats).find(r => r.who === n);
    if (c) { const back = () => xPhone(phoneData(), 'contacts'); const p = c.app === '카카오톡' && personaFor(n); return p ? talkRoom(p, back, c.list) : xThread(c, back); }
    toast(`${n} — 주고받은 메시지가 없어요`);
  } });
}

/* 메모: 지난 장면 다시 읽기 */
function xNotes(D) {
  const list = D.scenes.map((s, i) => ({ s, i })).reverse();
  let y = 0;
  const html = (X.from === 'story' ? `<button class="note-cont" data-x="go">${ico('memo', 20)}<span><b>지금 쓰고 있는 메모</b><small>이야기 계속하기</small></span></button>` : '') +
    (list.length ? list.map(({ s, i }) => { const head = s.d.y !== y ? `<h3 class="ph-y">${(y = s.d.y)}년</h3>` : '';
      const pv = (s.lines.find(l => l.t === 'narr') || s.lines[0] || { text: '' }).text;
      return `${head}<button class="row-it note-it" data-x="n" data-i="${i}"><span class="rt"><b>${esc(s.place)}</b><small>${s.d.mo}. ${s.d.day}. ${esc(pv)}</small></span></button>`; }).join('') : empty('메모가 없어요'));
  xApp('메모', html, 'notes', { title: '메모', on: (x, b) => {
    if (x === 'go') return leavePhone();
    const s = D.scenes[+b.dataset.i]; if (!s) return;
    const lines = s.lines.map(l => l.t === 'say' ? `<div class="ln say${l.who === '윤호' ? ' me' : ''}"><span class="who" style="--c:${colorOf(l.who)}">${esc(l.who)}</span><span class="q">${esc(l.text)}</span></div>` : `<p class="ln ${l.t}">${esc(l.text)}</p>`).join('');
    xApp('메모', `<div class="photo" style="--a:${(BG[s.bg] || BG.room)[0]};--b:${(BG[s.bg] || BG.room)[1]}">${art(s.bg)}<span class="ph-k">${esc((BG[s.bg] || BG.room)[2])}</span><span class="ph-sky"></span></div><h2 class="nt">${esc(s.place)}</h2><div class="nd">${fmtD(s.d)}</div><div class="feed static">${lines}</div>`, 'memo', { backLabel: '메모', title: '', back: () => xNotes(phoneData()) });
  } });
}


/* ───────── 그 시절 앱 모양 (피드) ───────── */
const dayDiff = (a, b) => Math.round((new Date(a.y, a.mo - 1, a.day || 1) - new Date(b.y, b.mo - 1, b.day || 1)) / 864e5);
const hsh = t => [...String(t)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const HANDLE = { '럭키': 'lucky_official', '정윤호': 'yoonho_j', '윤호': 'yoonho_j', '성화': 'sunghwa.p', '박성화': 'sunghwa.p', '홍중': 'hj_stage', '우영': 'wooyoung_0' };
const handleOf = t => HANDLE[t] || ['moon', 'blue', 'day', 'sky', 'night', 'cat', 'film', 'lucky'][hsh(t) % 8] + '_' + (hsh(t) % 900 + 100);
const IGBG = ['room', 'street', 'cafe', 'night', 'park', 'stage', 'city', 'osaka', 'store', 'loft', 'fest', 'izakaya'];
function ago(d) {
  const n = X.date ? dayDiff(X.date, d) : 99;
  return n <= 0 ? '방금' : n < 7 ? `${n}일 전` : `${d.mo}월 ${d.day}일`;
}
const num = n => n >= 10000 ? (n / 10000).toFixed(1).replace('.0', '') + '만' : n >= 1000 ? (n / 1000).toFixed(1).replace('.0', '') + '천' : String(n);
function feedPost(app, p, i, liked) {
  const ic = (APP[app] || {}).ic, lines = (p.body || '').split(' ; ');
  const stat = /좋아요|마음|공감/.test(lines[lines.length - 1]) ? lines.pop() : '';
  const likeN = +((stat.match(/(?:좋아요|마음|공감)\s*([\d,.]+)/) || [])[1] || '0').replace(/,/g, '') || (hsh(p.title + p.body) % 80 + 3);
  const cm = p.c || [], who = p.title.split(/\s*—\s*/)[0], av = `<span class="av" style="--c:${colorOf(who)}">${esc(initial(who.split(/\s/)[0]))}</span>`;
  const cms = cm.length ? `<div class="cmts pre">${cm.map(([a, t]) => `<div class="cm"><span class="av sm" style="--c:${colorOf(a)}">${esc([...a][0])}</span><p><b>${esc(a)}</b>${esc(t)}</p></div>`).join('')}</div>` : '';
  const mine = p.mine ? ' mine' : '';
  if (ic === 'fb') return `<article class="post fbp${mine}"><header>${av}<span class="rt"><b>${esc(p.title)}</b><small>${p.d.mo}월 ${p.d.day}일 · ${ico('globe', 11)}</small></span><span class="pm">${ico('dots', 18)}</span></header>
    <div class="pb">${lines.map(l => `<p>${esc(l)}</p>`).join('')}</div>
    <div class="ps"><span class="fb-r">${ico('thumb', 10)}</span> ${likeN.toLocaleString()}<span class="ps-r">댓글 ${cm.length || hsh(p.body) % 9}개</span></div>
    <footer><button data-x="like" data-i="${i}" class="${liked ? 'on' : ''}">${ico('thumb', 18)}<span>좋아요</span></button><button data-x="cm" data-i="${i}">${ico('bubble', 18)}<span>댓글 달기</span></button><button data-x="sh">${ico('share', 18)}<span>공유하기</span></button></footer><div class="cm-slot">${cms}</div></article>`;
  if (ic === 'snap') {
    const bg = p.bg || IGBG[hsh(p.title + p.body) % IGBG.length], name = handleOf(who);
    return `<article class="post igp${mine}"><header><span class="ring">${av}</span><span class="rt"><b>${esc(name)}</b>${p.place ? `<small>${esc(p.place)}</small>` : ''}</span><span class="pm">${ico('dots', 18)}</span></header>
    <div class="ig-img">${photoArt({ bg, m: p.m }, 'th')}</div>
    <footer><button data-x="like" data-i="${i}" class="${liked ? 'on' : ''}">${ico(liked ? 'blue' : 'heart', 25)}</button><button data-x="cm" data-i="${i}">${ico('bubble', 24)}</button><button data-x="sh">${ico('dm', 24)}</button><span class="sp"></span><button data-x="sv">${ico('bookmark', 24)}</button></footer>
    <div class="ig-txt"><b class="ig-like${liked ? ' on' : ''}">좋아요 ${(likeN + (liked ? 1 : 0)).toLocaleString()}개</b><p><b>${esc(name)}</b> ${lines.map(esc).join(' ')}</p>${cm.length ? `<small class="ig-all" data-x="cm" data-i="${i}">댓글 ${cm.length}개 모두 보기</small>` : ''}<small class="ig-ago">${ago(p.d)}</small></div><div class="cm-slot">${cms}</div></article>`;
  }
  if (ic === 'bird') {
    const name = who.startsWith('@') ? who.slice(1) : handleOf(who), x = X.year >= 2023, disp = who.replace(/^@/, '').replace(/_/g, ' ');
    return `<article class="post twp${mine}">${av}<div class="tw-b"><div class="tw-h"><b>${esc(disp)}</b><span>@${esc(name)} · ${ago(p.d)}</span><span class="pm">${ico('dots', 16)}</span></div>
    <div class="pb">${lines.map(l => `<p>${esc(l)}</p>`).join('')}</div>
    <footer><button data-x="cm" data-i="${i}">${ico('bubble', 17)}<span>${cm.length || ''}</span></button><button data-x="sh">${ico('rt', 17)}<span>${num(hsh(p.body) % 300)}</span></button><button data-x="like" data-i="${i}" class="${liked ? 'on' : ''}">${ico(liked ? 'blue' : 'heart', 17)}<span>${num(likeN)}</span></button>${x ? `<button data-x="sh">${ico('views', 17)}<span>${num(likeN * 23 + 400)}</span></button>` : ''}<button data-x="sv">${ico('share', 17)}</button></footer><div class="cm-slot">${cms}</div></div></article>`;
  }
  return `<article class="post${mine}"><header>${av}<span class="rt"><b>${esc(p.title)}</b><small>${fmtD(p.d)}</small></span></header>
    <div class="pb">${lines.map(l => `<p>${esc(l)}</p>`).join('')}</div>${stat ? `<div class="ps">${esc(stat)}</div>` : ''}
    <footer><button data-x="like" data-i="${i}" class="${liked ? 'on' : ''}">${ico('blue', 18)}<span>좋아요</span></button><button data-x="cm" data-i="${i}">${ico('talk', 18)}<span>댓글</span></button></footer><div class="cm-slot">${cms}</div></article>`;
}
const FEED_TOP = {
  fb: () => [`<span class="fb-s">${ico('search', 15)} 검색</span><span class="fb-m">${ico('talk', 22)}</span>`, `<div class="fb-sub"><span>${ico('video2', 16)} 라이브</span><span>${ico('photo', 16)} 사진</span><span>${ico('map', 16)} 체크인</span></div>`],
  snap: y => [`${y < 2020 ? `<span>${ico('camera', 25)}</span>` : ''}<b class="ig-logo">Instagram</b><span class="sp"></span>${y >= 2020 ? `<span>${ico('heart', 24)}</span>` : ''}<span>${ico('dm', 24)}</span>`, `<div class="ig-st">${['내 스토리', 'sunghwa.p', 'hj_stage', 'lucky_official', 'wooyoung_0', 'daily.log', 'cafe_on'].map((n, k) => `<span class="ig-s"><span class="ring${k ? '' : ' me'}"><span class="av" style="--c:${colorOf(n)}">${esc([...n][0])}</span></span><small>${esc(n)}</small></span>`).join('')}</div>`],
  bird: y => [`<span class="av sm" style="--c:${COLORS['윤호']}">윤</span><span class="tw-logo">${ico(y >= 2023 ? 'xlogo' : 'bird', 24)}</span><span>${ico('sparkle', 20)}</span>`, y >= 2023 ? '<div class="tw-tabs"><b>추천</b><span>팔로우 중</span></div>' : '<div class="tw-tabs one"><b>홈</b></div>'],
};
const TABBAR = {
  fb: () => ['homef', 'users', 'video2', 'bell', 'menu3'],
  snap: y => ['homef', 'search', y >= 2021 ? 'reel' : 'sqplus', y >= 2021 ? 'shop' : 'heart', 'user'],
  bird: y => ['homef', 'search', y >= 2023 ? 'users' : 'bell', y >= 2023 ? 'bell' : 'mail', 'mail'],
  talk: y => y < 2018 ? ['user', 'talk', 'hash', 'dots'] : y < 2023 ? ['user', 'talk', 'hash', 'shop', 'dots'] : ['user', 'talk', 'video2', 'shop', 'dots'],
};
function tabBar(list) {
  const t = el('nav', 'tabbar');
  t.innerHTML = list.map((k, j) => `<span class="${j === (list.includes('talk') ? 1 : 0) ? 'on' : ''}">${ico(k, 24)}</span>`).join('');
  return t;
}

/* SNS 피드: 좋아요, 댓글, 직접 글쓰기 */
function xFeed(D, app) {
  const mine = lsGet('ansikcheo.myposts', {})[app] || [];
  const posts = [...(D.posts[app] || []), ...mine.map(p => ({ ...p, mine: 1 }))].sort((a, b) => dnum(b.d) - dnum(a.d));
  const likes = lsGet('ansikcheo.likes', {});
  const pk = p => app + '|' + p.title + '|' + p.body;
  const html = `<form class="compose"><span class="av" style="--c:${COLORS['윤호']}">윤호</span><input name="t" maxlength="120" placeholder="${app === '페이스북' ? '무슨 생각을 하고 계신가요?' : app === '카카오스토리' ? '오늘의 이야기를 남겨보세요' : app === '트위터' ? '무슨 일이 일어나고 있나요?' : '문구를 입력하세요…'}" autocomplete="off"><button>${ico('send', 16)}</button></form>` +
    (posts.length ? posts.map((p, i) => feedPost(app, p, i, likes[pk(p)])).join('') : empty('아직 게시물이 없어요'));
  const ic = (APP[app] || {}).ic, alt = APP[app] && APP[app].alt ? APP[app].alt(X.year) : null;
  const top = FEED_TOP[ic] ? FEED_TOP[ic](X.year) : null;
  const n = xApp(app, (top ? top[1] : '') + html, 'feed feed-' + ic + (alt && alt.ic ? ' feed-' + alt.ic : ''), { on: (x, b) => {
    const p = posts[+b.dataset.i]; if (!p) return;
    if (x === 'like') { const L = lsGet('ansikcheo.likes', {}); L[pk(p)] = !L[pk(p)]; lsSet('ansikcheo.likes', L); b.classList.toggle('on', !!L[pk(p)]); const h = $('.ig-like', b.closest('.post')); h && h.classList.toggle('on', !!L[pk(p)]); return; }
    if (x === 'cm') {
      const slot = $('.cm-slot', b.closest('.post'));
      if (slot.dataset.ai) return;
      const pre = $('.cmts.pre', slot); if (pre && getComputedStyle(pre).display === 'none' || pre && pre.classList.contains('open')) { pre.classList.toggle('open'); return; }
      if (!p.mine) return toast(p.c ? `댓글 ${p.c.length}개` : '댓글이 없어요');
      if (!aiCfg().key) return toast('AI 설정에서 키를 넣으면 내 글에 댓글이 달려요');
      slot.dataset.ai = 1;
      snsComments(slot, { app, title: p.title, body: p.body });
    }
  }, submit: f => {
    const t = f.t.value.trim(); if (!t) return;
    const all = lsGet('ansikcheo.myposts', {}); (all[app] = all[app] || []).push({ app, title: '정윤호', body: t, d: X.date || { y: X.year, mo: 6, day: 1 } });
    lsSet('ansikcheo.myposts', all); xFeed(phoneData(), app);
    if (aiCfg().key) setTimeout(() => { const first = $('.post.mine [data-x=cm]', S.cur); first && first.click(); }, 400);
    else toast('게시했어요');
  } });
  if (top) { const h = $('.ah', n); h.className = 'ah skin'; h.innerHTML = `<span class="ab" data-x="home">${ico('back', 20)}</span>${top[0]}`; }
  if (TABBAR[ic]) n.appendChild(tabBar(TABBAR[ic](X.year)));
  return n;
}
function xPosts(D, id) {
  const list = (D.posts[id] || []).slice().reverse();
  xApp(id, list.map(p => `<div class="cd"><small class="cd-d">${fmtD(p.d)}</small><h3>${esc(p.title || '')}</h3>${(p.body || '').split(' ; ').map(l => `<p>${esc(l)}</p>`).join('')}</div>`).join('') || empty('아직 아무것도 없어요'), 'card');
}

/* 지도 */
function xMap(D) {
  const pins = D.scenes.map((s, i) => { const h = [...s.place].reduce((a, c) => a + c.charCodeAt(0), 0); return { s, x: 8 + (h * 37) % 84, y: 10 + (h * 53) % 70, i }; });
  const seen = new Set();
  const list = D.scenes.slice().reverse().filter(s => !seen.has(s.place) && seen.add(s.place));
  xApp('지도', `<div class="map">${pins.map(p => `<i style="left:${p.x}%;top:${p.y}%"></i>`).join('')}<span class="me" style="left:50%;top:50%"></span></div>
    <h3 class="ph-y">다녀간 곳 ${list.length}</h3>${list.map(s => `<div class="row-it"><span class="ci pin">${ico('map', 16)}</span><span class="rt"><b>${esc(s.place)}</b><small>${fmtD(s.d)}</small></span></div>`).join('') || empty('아직 다녀간 곳이 없어요')}`, 'mapapp');
}

/* 음악 */
const TRACKS = {
  '뮤직박스': [['빈방', '이름 없는 밴드'], ['버스 창가', '새벽 세 시'], ['열일곱', '이름 없는 밴드'], ['비 오는 날', '소란한 밤'], ['2층 침대', '새벽 세 시']],
  '스트림': [['첫 번째 밤', '럭키'], ['말랑', '럭키'], ['야시장', '럭키'], ['형이라고 불러', '럭키'], ['올해의 밤', '럭키'], ['데모 3', '럭키']],
};
let AC = null, musicTimer = null, nowPlaying = null;
function stopMusic() { clearInterval(musicTimer); musicTimer = null; nowPlaying = null; }
function playTune(seed) {
  stopMusic();
  AC = AC || new (window.AudioContext || window.webkitAudioContext)();
  AC.resume && AC.resume();
  const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19], base = 196 * Math.pow(2, (seed % 6) / 12);
  const pat = [...Array(16)].map((_, k) => scale[(seed * 5 + k * 3 + (k * k) % 7) % scale.length]);
  let i = 0;
  const note = (f, t, len, vol, type) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .05); };
  const step = () => { const t = AC.currentTime + .02; note(base * Math.pow(2, pat[i % 16] / 12), t, .55, .09, 'triangle'); if (i % 4 === 0) note(base / 2 * Math.pow(2, [0, 5, 7, 3][(i / 4 | 0) % 4] / 12), t, 1.3, .07, 'sine'); i++; };
  step(); musicTimer = setInterval(step, 330);
}
function xMusic(D, app, sel) {
  const tr = TRACKS[app] || TRACKS['스트림'];
  const cur = sel ?? (nowPlaying && nowPlaying.app === app ? nowPlaying.i : 0), playing = nowPlaying && nowPlaying.app === app && nowPlaying.i === cur;
  const bgs = ['night', 'room', 'alley', 'stage', 'park', 'osaka'];
  xApp(app, `<div class="player${playing ? ' on' : ''}">${thumb(bgs[cur % bgs.length], 'th cover')}<h3>${esc(tr[cur][0])}</h3><p>${esc(tr[cur][1])}</p>
      <div class="pbar"><i></i></div><div class="pctl"><button data-x="prev">${ico('back', 26)}</button><button data-x="play" class="pp">${ico(playing ? 'pause' : 'play', 30)}</button><button data-x="next" class="nx">${ico('back', 26)}</button></div></div>
    <div class="plist">${tr.map((t, i) => `<button class="row-it${i === cur ? ' cur' : ''}" data-x="pick" data-i="${i}"><span class="rt"><b>${esc(t[0])}</b><small>${esc(t[1])}</small></span>${i === cur && playing ? `<span class="eq"><i></i><i></i><i></i></span>` : ''}</button>`).join('')}</div>`, 'music', { title: app, on: (x, b) => {
    let i = cur;
    if (x === 'pick') i = +b.dataset.i; if (x === 'prev') i = (cur + tr.length - 1) % tr.length; if (x === 'next') i = (cur + 1) % tr.length;
    if (x === 'play' && playing) { stopMusic(); return xMusic(D, app, cur); }
    playTune(i * 7 + (app === '스트림' ? 3 : 0)); nowPlaying = { app, i }; xMusic(D, app, i);
  } });
}

/* 게임: 자유투 */
function xGame() {
  const best = lsGet('ansikcheo.best', 0);
  const n = xApp('게임', `<div class="gm"><div class="gm-top"><b class="gm-sc">0</b><span>/ 10 슛</span><small>최고 ${best}</small></div>
    <div class="gm-court"><div class="hoop"><i></i></div><div class="ball"></div></div>
    <div class="gm-bar"><i class="zone"></i><i class="mk"></i></div><button class="pill gm-btn" data-x="shoot">슛!</button><p class="gm-tip">초록 칸에 들어왔을 때 누르세요</p></div>`, 'game', { on: x => x === 'shoot' && shoot() });
  let shots = 0, score = 0, zw = .3, zc = .5, t0 = performance.now(), pos = 0, lock = false;
  const mk = $('.mk', n), zone = $('.zone', n), ball = $('.ball', n), sc = $('.gm-sc', n), btn = $('.gm-btn', n);
  const place = () => { zone.style.left = (zc - zw / 2) * 100 + '%'; zone.style.width = zw * 100 + '%'; };
  place();
  const loop = now => { if (!n.isConnected) return; pos = (Math.sin((now - t0) / (520 - score * 22)) + 1) / 2; mk.style.left = pos * 100 + '%'; requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  function shoot() {
    if (lock) return;
    if (shots >= 10) { shots = 0; score = 0; zw = .3; sc.textContent = 0; btn.textContent = '슛!'; return; }
    lock = true; shots++;
    const hit = Math.abs(pos - zc) <= zw / 2;
    ball.className = 'ball ' + (hit ? 'in' : 'miss');
    setTimeout(() => {
      ball.className = 'ball'; lock = false;
      if (hit) { score++; sc.textContent = score; zw = Math.max(.08, zw - .025); zc = .2 + Math.random() * .6; place(); }
      if (shots >= 10) {
        const b = lsGet('ansikcheo.best', 0); if (score > b) lsSet('ansikcheo.best', score);
        btn.textContent = '다시 하기';
        toast(score >= 7 ? `${score}골! 민기가 보면 놀라겠다` : score >= 4 ? `${score}골. 병풍치고 잘했다` : `${score}골… 역시 병풍`);
      }
    }, 650);
  }
}

/* 카메라 */
function xCamera() {
  const bg = (X.from === 'story' && S.bg) || 'room', place = (X.from === 'story' && S.place) || '방';
  const b = BG[bg] || BG.room;
  const n = el('div', 'app camapp');
  const last = lsGet('ansikcheo.shots', []).slice(-1)[0];
  n.innerHTML = `<div class="vf" style="--a:${b[0]};--b:${b[1]}">${art(bg)}<i class="g1"></i><i class="g2"></i><span class="vf-p">${esc(place)}</span></div>
    <div class="cam-bar"><button class="cam-th" data-x="lib">${last ? thumb(last.bg) : ''}</button><button class="shutter" data-x="snap"></button><button class="cam-x" data-x="home">${ico('back', 22)}</button></div><div class="flash"></div>`;
  swap(n, 'up'); S.mode = 'xapp';
  n.addEventListener('click', e => {
    const x = (e.target.closest('[data-x]') || {}).dataset?.x;
    if (x === 'home') return xHome();
    if (x === 'lib') return xPhotos(phoneData());
    if (x === 'snap') {
      const f = $('.flash', n); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
      const all = lsGet('ansikcheo.shots', []); all.push({ bg, place, d: X.date || { y: X.year, mo: 6, day: 1 } }); lsSet('ansikcheo.shots', all.slice(-60));
      $('.cam-th', n).innerHTML = thumb(bg); toast('사진에 저장했어요');
    }
  });
}

/* 날씨 · 시계 */
const TEMP = [-2, 1, 7, 13, 18, 23, 26, 27, 22, 15, 8, 1];
function xWeather() {
  const d = X.date || { mo: 6, h: 12 }, mo = d.mo || 6, city = /오사카/.test(S.place || '') && X.from === 'story' ? '오사카' : '서울';
  const rain = X.from === 'story' && rainEl.classList.contains('on'), t = TEMP[mo - 1] + ((d.day || 1) % 5) - 2;
  const hrs = [...Array(6)].map((_, k) => `<div><small>${((d.h || 12) + k) % 24}시</small>${ico(rain ? 'weather' : (((d.h || 12) + k) % 24 > 18 || ((d.h || 12) + k) % 24 < 6) ? 'clock' : 'weather', 20)}<b>${t - (k > 3 ? 1 : 0)}°</b></div>`).join('');
  xApp('날씨', `<div class="wx${rain ? ' rain' : ''}"><p>${city}</p><h1>${t}°</h1><b>${rain ? '비' : t < 3 ? '맑고 추움' : '대체로 맑음'}</b><small>최고 ${t + 4}° 최저 ${t - 5}°</small><div class="wx-h">${hrs}</div></div>`, 'weather');
}
function xClock() {
  const d = X.date || { h: 12, m: 0 }, la = (d.h + 24 - 17) % 24;
  const row = (c, h, sub) => `<div class="clk"><span><small>${sub}</small><b>${c}</b></span><em>${h}:${String(d.m || 0).padStart(2, '0')}</em></div>`;
  xApp('시계', row('서울', d.h, '오늘') + row('로스앤젤레스', la, la > d.h ? '어제, -17시간' : '오늘, -17시간') + `<p class="clk-n">${X.year <= 2024 ? '엄마와 형이 있는 곳' : ''}</p>`, 'clockapp', { title: '세계 시계' });
}

/* 배달 */
function xDelivery() {
  const k = Math.max(0, X.year - 2019), menu = [['치킨 순살 한 마리', 18000 + k * 1000, '민기가 사 주던 치킨 생각이 났다.'], ['떡볶이 세트', 14000 + k * 700, '혼자 먹기엔 양이 많다.'], ['순대국밥', 9000 + k * 500, '국물이 따뜻했다.'], ['조각 케이크', 6500 + k * 300, '초코 케이크는… 그냥 넘겼다.']];
  xApp('배달', menu.map((m, i) => `<button class="row-it" data-x="o" data-i="${i}"><span class="ci food">${ico('food', 18)}</span><span class="rt"><b>${m[0]}</b><small>${m[1].toLocaleString()}원 · 배달비 3,000원</small></span></button>`).join(''), 'delivery', { on: (x, b) => toast(menu[+b.dataset.i][2]) });
}

const ASSIST = () => ({ id: '도우미', ch: 1, year: X.year, color: '#2c2c30', status: '무엇을 도와드릴까요?', who: '윤호의 휴대폰에 들어 있는 AI 비서.', talk: '존댓말. 짧고 친절하게 답한다.', inside: '윤호의 날씨, 일정, 생활을 돕는다. 윤호의 과거 일은 모른다.' });
const APPX = {
  '사진': xPhotos, '메시지': D => xChats(D, '메시지'), '카카오톡': D => xChats(D, '카카오톡'), '전화': xPhone, '메모': xNotes,
  '카카오스토리': D => xFeed(D, '카카오스토리'), '페이스북': D => xFeed(D, '페이스북'), '스냅': D => xFeed(D, '스냅'), '팬플': D => xFeed(D, '팬플'),
  '지도': xMap, '뮤직박스': D => xMusic(D, '뮤직박스'), '스트림': D => xMusic(D, '스트림'), '게임': xGame, '카메라': xCamera,
  '날씨': xWeather, '시계': xClock, '배달': xDelivery, '설정': () => aiSettings(xHome), '도우미': () => talkRoom(ASSIST(), xHome),
};

/* ───────── 장마다 열리는 앱 내용 ───────── */
const AD = window.APPDATA || {};
const pd = t => { const [y, mo, day] = t.split('.').map(Number); return { y, mo, day, h: 12, m: 0 }; };
const dnum = d => d.y * 10000 + d.mo * 100 + (d.day || 1);
// 지금 시점까지 열린 것만 (이야기 중이면 현재 날짜까지)
function upTo(D, list) {
  return (list || []).filter(x => x.ch <= D.lastCh).map(x => ({ ...x, d: x.d ? pd(x.d) : null }))
    .filter(x => !x.d || !D.cut || x.ch < D.lastCh || dnum(x.d) <= dnum(D.cut));
}
const pdt = t => { const [a, b = '12:00'] = t.split(' '); const d = pd(a); const [h, m] = b.split(':').map(Number); return { ...d, h, m, wd: '일월화수목금토'[new Date(d.y, d.mo - 1, d.day).getDay()] }; };
const tnum = d => dnum(d) * 10000 + (d.h || 0) * 100 + (d.m || 0);
function mergeExtras(D) {
  upTo(D, AD.posts).forEach(p => (D.posts[p.app] = D.posts[p.app] || []).push(p));
  (AD.chats || []).forEach(c => {
    if (c.ch > D.lastCh) return;
    const key = c.app + '|' + c.who;
    const r = D.chats[key] = D.chats[key] || { key, app: c.app, who: c.who, list: [] };
    if (c.group) r.group = c.group;
    c.list.forEach(([t, from, text]) => {
      const d = pdt(t);
      if (D.cut && c.ch === D.lastCh && dnum(d) > dnum(D.cut)) return;
      r.list.push({ me: from === '나', from: from === '나' ? '윤호' : from, text, d });
    });
    r.list.sort((a, b) => tnum(a.d) - tnum(b.d));
  });
  return D;
}

/* 학교: 시간표 · 모바일 학생증 · 급식 */
function xSchool(D, tab = 'time') {
  const sc = AD.school[X.year] || AD.school[2016], wd = X.date ? new Date(X.date.y, X.date.mo - 1, X.date.day).getDay() : 1;
  const days = ['월', '화', '수', '목', '금'], today = wd >= 1 && wd <= 5 ? wd - 1 : -1;
  let body = '';
  if (tab === 'time') body = `<table class="tt-t"><tr><th></th>${days.map((d, i) => `<th class="${i === today ? 'on' : ''}">${d}</th>`).join('')}</tr>${[...Array(7)].map((_, p) => `<tr><td class="pn">${p + 1}</td>${days.map((_, d) => `<td class="${d === today ? 'on' : ''}">${AD.timetable[d][p]}</td>`).join('')}</tr>`).join('')}</table>`;
  else if (tab === 'id') {
    const bars = [...Array(46)].map((_, i) => `<i style="width:${1 + ((i * 7) % 3)}px"></i>`).join('');
    body = `<div class="sid"><div class="sid-h">${ico('school', 18)}<b>${sc.name}</b><small>모바일 학생증</small></div>
      <div class="sid-b"><span class="sid-ph">${ico('feed', 40)}</span><div><small>이름</small><b>정윤호</b><small>학년 반 번호</small><b>${sc.grade}</b><small>생년월일</small><b>1999. 04. 07.</b></div></div>
      <div class="bar">${bars}</div><p class="sid-n">${X.year}학년도 · 위 학생은 본교 재학생임을 증명함</p></div>`;
  } else {
    const k = today < 0 ? 0 : today;
    body = `<div class="cd"><small class="cd-d">${X.date ? `${X.date.mo}월 ${X.date.day}일` : ''} 중식</small>${AD.lunch[k].map(m => `<p>${m}</p>`).join('')}</div><div class="cd"><small class="cd-d">내일 중식</small>${AD.lunch[(k + 1) % 5].map(m => `<p>${m}</p>`).join('')}</div>`;
  }
  xApp('학교', `<div class="seg2">${[['time', '시간표'], ['id', '학생증'], ['meal', '급식']].map(([k, l]) => `<button data-x="t" data-t="${k}" class="${k === tab ? 'on' : ''}">${l}</button>`).join('')}</div>${body}`, 'school', { title: sc.name, on: (x, b) => x === 't' && xSchool(D, b.dataset.t) });
}

/* 인터넷: 검색 기록, 1장엔 종호 폰 탭이 동기화 */
function xBrowser(D) {
  const hist = AD.history.filter(h => h.ch <= D.lastCh).slice().reverse();
  const sync = AD.synced && D.lastCh >= AD.synced.ch && X.year === 2015;
  const html = `<form class="url"><input name="q" placeholder="검색 또는 웹사이트 주소" autocomplete="off" enterkeyhint="search"></form>
    ${sync ? `<h3 class="ph-y">다른 기기의 탭</h3><p class="br-dev">${ico('phone', 14)} ${AD.synced.device} · 같은 계정으로 동기화됨</p>${AD.synced.tabs.map(t => `<button class="row-it" data-x="q" data-q="${esc(t)}"><span class="ci web">${ico('web', 16)}</span><span class="rt"><b>${esc(t)}</b><small>열려 있는 탭</small></span></button>`).join('')}${(AD.synced.visits || []).length ? `<h3 class="ph-y">${AD.synced.device} 방문 기록</h3>${AD.synced.visits.map((v, i) => `<button class="row-it" data-x="av" data-i="${i}"><span class="ci fav" style="background:${v.c}">${esc(v.t[0])}</span><span class="rt"><b>${esc(v.t)}</b><small>${esc(v.u)} · ${esc(v.when)}</small></span></button>`).join('')}` : ''}` : ''}
    <h3 class="ph-y">방문 기록</h3>${hist.map(h => h.q.slice().reverse().map(q => `<button class="row-it" data-x="q" data-q="${esc(q)}"><span class="ci">${ico('clock', 16)}</span><span class="rt"><b>${esc(q)}</b><small>${h.who === '윤호' ? '이 iPhone' : `${esc(h.who)}의 iPhone에서 동기화`}</small></span></button>`).join('')).join('') || empty('기록이 없어요')}`;
  sfBar(xApp('인터넷', html, 'browser', { title: '', on: (x, b) => x === 'q' ? xResults(D, b.dataset.q) : x === 'av' && xSite(D, AD.synced.visits[+b.dataset.i]), submit: f => { const q = f.q.value.trim(); q && xResults(D, q); } }));
}
function sfBar(n) {
  const t = el('nav', 'tabbar sf-bar');
  t.innerHTML = ['back', 'fwd', 'share', 'book', 'tabs'].map((k, j) => `<span class="${j > 1 ? 'on' : ''}">${ico(k, 23)}</span>`).join('');
  n.appendChild(t); return n;
}
function xResults(D, q) {
  const n = (q.length * 97131) % 900000 + 12000;
  const res = [['지식iN', `${q} 알려주세요`, '답변 3개 · 질문자 채택'], ['블로그', `${q} 총정리 (직접 겪어 봄)`, '저도 처음엔 막막했는데요…'], ['카페', `${q} 후기 모음`, '댓글 128 · 조회 2.1만'], ['뉴스', `"${q}" 관련 기사`, '최근 1주']];
  xApp('인터넷', `<form class="url"><input name="q" value="${esc(q)}" autocomplete="off" enterkeyhint="search"></form><p class="br-n">검색결과 약 ${n.toLocaleString()}개</p>${res.map(r => `<div class="res"><small>${r[0]}</small><b>${esc(r[1])}</b><p>${r[2]}</p></div>`).join('')}`, 'browser', { backLabel: '기록', title: '', back: () => xBrowser(phoneData()), submit: f => { const v = f.q.value.trim(); v && xResults(D, v); } });
}

/* 종호 기기에서 동기화된 성인 사이트: 연령 확인 → 모자이크 색면만 보임 */
function mosaic(seed, w = 8, h = 6) {
  let r = seed * 9301 + 49297, o = '';
  const pal = [['#e8a0a8', '#c76b7a', '#f2c6b4', '#9a4f63'], ['#b7a3e0', '#7d64b8', '#e4c7e8', '#4f3d7a'], ['#f0b48a', '#d07a5a', '#f7d9c2', '#8a4a3a'], ['#9fc7d8', '#5c8fa8', '#d8e8ee', '#3a5a70']][seed % 4];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { r = (r * 9301 + 49297) % 233280; o += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${pal[r % 4]}"/>`; }
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${o}</svg>`;
}
function xSite(D, v, ok) {
  if (!v) return;
  const back = () => xBrowser(D);
  if (!ok) return xApp('인터넷', `<div class="url ro">${ico('lock', 12)} ${esc(v.u)}</div><div class="agegate"><div class="ag19">19</div><b>청소년 유해매체물</b><p>이 정보내용은 청소년 유해매체물로서 「정보통신망 이용촉진 및 정보보호 등에 관한 법률」 및 「청소년 보호법」에 따라 19세 미만의 청소년이 이용할 수 없습니다.</p><button class="ag-ok" data-x="ok">19세 이상 · 성인인증</button><button class="ag-no" data-x="no">19세 미만 나가기</button><small>자동 로그인됨 · ${esc(AD.synced.device)}</small></div>`, 'browser site', { title: '', backLabel: '방문 기록', back, on: x => x === 'ok' ? xSite(D, v, 1) : x === 'no' && back() });
  const items = v.list.map((t, i) => `<div class="mz"><div class="mz-i">${mosaic(i + v.seed)}<span>${String(10 + (i * 7) % 50)}:${String((i * 13) % 60).padStart(2, '0')}</span></div><b>${esc(t)}</b><small>조회 ${((i + 3) * 1733 % 90000 + 1200).toLocaleString()}</small></div>`).join('');
  xApp('인터넷', `<div class="url ro">${ico('lock', 12)} ${esc(v.u)}</div><div class="site-h" style="background:${v.c}"><b>${esc(v.t)}</b><span>최신 · 인기 · 장르</span></div><div class="mz-g">${items}</div><p class="site-f">마지막 방문 ${esc(v.when)} · ${esc(AD.synced.device)}</p>`, 'browser site', { title: '', backLabel: '방문 기록', back });
  if (!S.seenAv) { S.seenAv = 1; setTimeout(() => toast('…종호 기록이다. 윤호는 화면을 빨리 넘겼다.'), 600); }
}

/* 은행 */
function xBank(D) {
  const tx = upTo(D, AD.bank);
  const bal = tx.reduce((a, t) => a + t.a, 0);
  xApp('은행', `<div class="acct"><small>입출금 통장 · 정윤호</small><b>${bal.toLocaleString()}원</b><div class="acct-b"><span>이체</span><span>내역</span></div></div>
    <h3 class="ph-y">거래내역</h3>${tx.slice().reverse().map(t => `<div class="row-it"><span class="rt"><b>${esc(t.t)}</b><small>${t.d.y}.${String(t.d.mo).padStart(2, '0')}.${String(t.d.day).padStart(2, '0')}</small></span><span class="amt ${t.a >= 0 ? 'p' : 'm'}">${t.a >= 0 ? '+' : ''}${t.a.toLocaleString()}</span></div>`).join('') || empty('거래내역이 없어요')}`, 'bankapp', { title: '은행' });
}

/* 알바몬 */
function xJobs(D) {
  const list = AD.jobs.filter(j => j.ch <= D.lastCh);
  xApp('알바몬', list.slice().reverse().map((j, i) => `<button class="job" data-x="j" data-i="${list.length - 1 - i}"><b>${esc(j.t)}</b><span>${esc(j.p)}</span><small>${esc(j.note)}</small>${j.story ? '<em>지원 완료</em>' : ''}</button>`).join('') || empty('공고가 없어요'), 'jobs', { title: '알바몬', on: (x, b) => {
    const j = list[+b.dataset.i]; if (!j) return;
    toast(j.story ? '이미 지원한 공고예요' : /성인|19세/.test(j.note) && X.year <= 2016 ? '아직 미성년자라 지원할 수 없어요' : '지원했어요. 연락이 오지 않았다.');
  } });
}

/* 캘린더 */
function xCalendar(D, ym) {
  const ev = upTo(D, AD.events);
  const base = ym || { y: (X.date || { y: X.year }).y, mo: (X.date || { mo: 3 }).mo };
  const first = new Date(base.y, base.mo - 1, 1).getDay(), days = new Date(base.y, base.mo, 0).getDate();
  const mine = ev.filter(e => e.d.y === base.y && e.d.mo === base.mo);
  const cells = [...Array(first)].map(() => '<i></i>').join('') + [...Array(days)].map((_, k) => {
    const d = k + 1, has = mine.some(e => e.d.day === d), tod = X.date && X.date.y === base.y && X.date.mo === base.mo && X.date.day === d;
    return `<i class="${tod ? 'tod' : ''}${has ? ' ev' : ''}">${d}</i>`; }).join('');
  const up = ev.filter(e => e.d.y === base.y).sort((a, b) => dnum(a.d) - dnum(b.d));
  xApp('캘린더', `<div class="calh"><button data-x="p">${ico('back', 20)}</button><b>${base.y}년 ${base.mo}월</b><button data-x="n" class="nx">${ico('back', 20)}</button></div>
    <div class="calg">${['일', '월', '화', '수', '목', '금', '토'].map(w => `<b>${w}</b>`).join('')}${cells}</div>
    <h3 class="ph-y">${base.y}년 일정</h3>${up.map(e => `<div class="row-it"><span class="cal-d"><small>${e.d.mo}월</small><b>${e.d.day}</b></span><span class="rt"><b>${esc(e.t)}</b></span></div>`).join('') || empty('일정이 없어요')}`, 'calapp', { title: '캘린더', on: x => {
    let { y, mo } = base; mo += x === 'n' ? 1 : -1; if (mo < 1) { mo = 12; y--; } if (mo > 12) { mo = 1; y++; }
    if (y < 2015 || y > 2026) return; xCalendar(D, { y, mo });
  } });
}

/* 스파크 (데이팅) : 넘기기 */
function xDating(D, idx = 0) {
  const P = AD.dating;
  if (idx >= P.length) return xApp('스파크', `<div class="x-empty">${appIcon(APP['스파크'], 72)}<p>근처에 새로운 사람이 없어요</p><button class="pill light" data-x="re">처음부터 다시 보기</button></div>`, 'dating', { on: x => x === 're' && xDating(D, 0) });
  const p = P[idx], b = BG[p.bg] || BG.room;
  const n = xApp('스파크', `<div class="sw-wrap"><div class="sw" style="--a:${b[0]};--b:${b[1]}">${art(p.bg)}<span class="sw-l like">LIKE</span><span class="sw-l nope">NOPE</span><div class="sw-i"><b>${esc(p.n)}${p.a ? ` <span>${p.a}</span>` : ''}</b><small>${ico('map', 12)} ${p.km}km</small><p>${esc(p.bio)}</p></div></div></div>
    <div class="sw-btn"><button data-x="no" class="no">${ico('plus', 30)}</button><button data-x="yes" class="yes">${ico('blue', 30)}</button></div>`, 'dating', { title: '', on: x => (x === 'no' || x === 'yes') && decide(x === 'yes') });
  const card = $('.sw', n);
  let sx = 0, dx = 0, drag = false;
  card.addEventListener('pointerdown', e => { drag = true; sx = e.clientX; card.setPointerCapture(e.pointerId); card.style.transition = 'none'; });
  card.addEventListener('pointermove', e => { if (!drag) return; dx = (e.clientX - sx) / (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--k')) || 1); card.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`; card.classList.toggle('l', dx > 40); card.classList.toggle('r', dx < -40); });
  card.addEventListener('pointerup', () => { drag = false; card.style.transition = ''; if (Math.abs(dx) > 90) decide(dx > 0); else { card.style.transform = ''; card.classList.remove('l', 'r'); } dx = 0; });
  function decide(yes) {
    card.style.transform = `translateX(${yes ? 500 : -500}px) rotate(${yes ? 25 : -25}deg)`; card.classList.add(yes ? 'l' : 'r');
    setTimeout(() => {
      if (yes && p.match) {
        const m = el('div', 'match', `<b>매치!</b><p>${esc(p.n)} 님도 좋아요를 눌렀어요</p><button class="pill" data-x="msg">메시지 보내기</button><button class="pill ghost" data-x="go">계속 보기</button>`);
        n.appendChild(m);
        m.addEventListener('click', e => { const x = (e.target.closest('[data-x]') || {}).dataset?.x; if (x === 'msg') { e.stopPropagation(); xChats(phoneData(), '스파크'); } if (x === 'go') { e.stopPropagation(); xDating(D, idx + 1); } });
      } else { if (yes) toast(`${p.n} 님이 아직 좋아요를 누르지 않았어요`); xDating(D, idx + 1); }
    }, 280);
  }
}

/* 부동산 */
function xRooms(D, kind = '전체') {
  const R = AD.rooms.filter(r => kind === '전체' || r.k === kind), saved = lsGet('ansikcheo.rooms', {});
  const bgs = ['room2', 'loft', 'door', 'loft2'];
  xApp('부동산', `<div class="chips">${['전체', '원룸', '투룸', '오피스텔'].map(k => `<button data-x="k" data-k="${k}" class="${k === kind ? 'on' : ''}">${k}</button>`).join('')}</div>
    ${R.map(r => { const i = AD.rooms.indexOf(r); return `<button class="room" data-x="r" data-i="${i}">${thumb(bgs[i % 4])}<span class="rt"><b>보증금 ${r.dep.toLocaleString()} / 월세 ${r.rent}</b><small>${r.k} · ${r.size} · ${r.fl}</small><small>${esc(r.t)}</small></span>${saved[i] ? `<span class="heart">${ico('blue', 16)}</span>` : ''}</button>`; }).join('')}`, 'rooms', { title: '방 찾기', on: (x, b) => {
    if (x === 'k') return xRooms(D, b.dataset.k);
    const i = +b.dataset.i, r = AD.rooms[i];
    xApp('부동산', `<div class="th big">${thumb(bgs[i % 4])}</div><div class="cd"><small class="cd-d">${r.k} · ${r.size} · ${r.fl}</small><h3>보증금 ${r.dep.toLocaleString()}만 / 월세 ${r.rent}만</h3><p>${esc(r.t)}</p><p class="memo-n">${esc(r.note)}</p></div>
      <div class="set-btns"><button class="pill" data-x="ask">문의하기</button><button class="pill light" data-x="save">${lsGet('ansikcheo.rooms', {})[i] ? '찜 해제' : '찜하기'}</button></div>`, 'rooms', { backLabel: '목록', title: '', back: () => xRooms(D, kind), on: x => {
      if (x === 'ask') return toast(r.story ? '이미 계약한 방이에요' : '중개사에게 문의를 남겼어요');
      const sv = lsGet('ansikcheo.rooms', {}); sv[i] = !sv[i]; lsSet('ansikcheo.rooms', sv); toast(sv[i] ? '찜했어요' : '찜을 해제했어요'); xRooms(D, kind);
    } });
  } });
}

/* 티켓팡: 티켓팅 미니게임 */
function xTicket(D) {
  const best = lsGet('ansikcheo.ticket', null);
  const n = xApp('티켓팡', `<div class="tk"><div class="tk-p" style="--a:#160c2e;--b:#8a3fd6">${art('stage')}<b>럭키 단독 공연</b><small>2차 추가 오픈 · 20:00</small></div>
    <div class="tk-s"><p>${best ? `지난 기록: ${best}` : '광클 준비 됐나요?'}</p><button class="pill" data-x="go">예매하기</button></div></div>`, 'ticket', { on: x => x === 'go' && start() });
  function start() {
    const s = $('.tk-s', n); let q = 2000 + Math.floor(Math.random() * 3000);
    s.innerHTML = `<p class="tk-q">대기 순번 <b>${q.toLocaleString()}</b>번</p><div class="pbar"><i></i></div><small>새로고침하면 순번이 뒤로 밀려요</small>`;
    const bar = $('.pbar i', s), q0 = q;
    const t = setInterval(() => { if (!n.isConnected) return clearInterval(t); q = Math.max(0, q - 150 - Math.floor(Math.random() * 250)); $('.tk-q b', s).textContent = q.toLocaleString(); bar.style.width = (100 - q / q0 * 100) + '%'; if (!q) { clearInterval(t); seats(); } }, 160);
  }
  function seats() {
    const s = $('.tk-s', n), N = 80;
    const taken = new Set([...Array(N)].map((_, i) => i).filter(() => Math.random() < .55));
    s.innerHTML = `<p>남은 좌석을 빨리 고르세요</p><div class="seats">${[...Array(N)].map((_, i) => `<button data-x="seat" data-i="${i}" class="${taken.has(i) ? 'x' : ''}"></button>`).join('')}</div><small class="tk-t">10</small>`;
    let left = 10;
    const timer = setInterval(() => {
      if (!n.isConnected) return clearInterval(timer);
      for (let k = 0; k < 3; k++) { const i = Math.floor(Math.random() * N); taken.add(i); const b = $(`.seats [data-i="${i}"]`, s); b && b.classList.add('x'); }
      left -= .25; $('.tk-t', s).textContent = Math.ceil(left);
      if (left <= 0 || taken.size >= N) { clearInterval(timer); fail('시간이 다 됐어요'); }
    }, 250);
    s.onclick = e => {
      const b = e.target.closest('[data-x=seat]'); if (!b) return;
      e.stopPropagation();
      if (b.classList.contains('x')) return toast('이미 선택된 좌석입니다');
      clearInterval(timer); const i = +b.dataset.i;
      const seat = `1층 ${'ABCD'[i % 10 < 5 ? 0 : 1]}구역 ${Math.floor(i / 10) + 1}열 ${i % 10 + 1}번`;
      lsSet('ansikcheo.ticket', seat);
      s.innerHTML = `<div class="tk-ok">${ico('ticket', 30)}<b>예매 성공!</b><p>${seat}</p></div><button class="pill" data-x="go">다시 하기</button>`;
      s.onclick = null;
    };
    function fail(t) { s.onclick = null; s.innerHTML = `<div class="tk-ok no"><b>예매 실패</b><p>${t}</p></div><button class="pill" data-x="go">다시 하기</button>`; }
  }
}

/* 항공 */
function xFlight(D) {
  const f = AD.flight, ok = D.lastCh > f.ch || (D.lastCh === f.ch && (!D.cut || dnum(D.cut) >= dnum(pd(f.date)) - 40));
  if (!ok) return xApp('항공', `<div class="x-empty">${appIcon(APP['항공'], 72)}<p>예정된 여정이 없어요</p><small>여권부터 만들어야 할지도</small></div>`, 'flight');
  const d = pd(f.date);
  xApp('항공', f.pax.map(([nm, seat]) => `<div class="bp"><div class="bp-h"><b>하늘항공</b><small>모바일 탑승권</small></div>
    <div class="bp-r"><span><small>${f.fromN}</small><b>${f.from}</b></span>${ico('plane', 26)}<span><small>${f.toN}</small><b>${f.to}</b></span></div>
    <div class="bp-g"><span><small>승객</small><b>${nm}</b></span><span><small>편명</small><b>${f.flight}</b></span><span><small>날짜</small><b>${d.mo}월 ${d.day}일</b></span><span><small>탑승</small><b>${f.time}</b></span><span><small>좌석</small><b>${seat}</b></span><span><small>게이트</small><b>23</b></span></div>
    <div class="bar">${[...Array(40)].map((_, i) => `<i style="width:${1 + ((i * 5 + nm.length) % 3)}px"></i>`).join('')}</div></div>`).join('') + `<p class="clk-n">홍중이 형이 우겨서 트윈룸</p>`, 'flight', { title: '내 여정' });
}

/* 메일 */
function xMail(D) {
  const ms = upTo(D, AD.mails).slice().reverse(), read = lsGet('ansikcheo.read', {});
  xApp('메일', ms.map((m, i) => `<button class="mail${read[m.s] ? '' : ' new'}" data-x="m" data-i="${i}"><span class="rt"><b>${esc(m.f)}</b><span>${esc(m.s)}</span><small>${esc(m.b)}</small></span><span class="rr">${m.d.y}.${m.d.mo}.${m.d.day}</span></button>`).join('') || empty('받은 메일이 없어요'), 'mailapp', { title: '받은편지함', on: (x, b) => {
    const m = ms[+b.dataset.i]; if (!m) return;
    const r = lsGet('ansikcheo.read', {}); r[m.s] = 1; lsSet('ansikcheo.read', r);
    xApp('메일', `<div class="mread"><h2>${esc(m.s)}</h2><div class="mfrom"><span class="av" style="--c:${colorOf(m.f)}">${esc([...m.f][0])}</span><span class="rt"><b>${esc(m.f)}</b><small>받는 사람: 정윤호 · ${fmtD(m.d)}</small></span></div>${m.b.split(' ; ').map(l => `<p>${esc(l)}</p>`).join('')}</div>`, 'mailapp', { backLabel: '받은편지함', title: '', back: () => xMail(phoneData()) });
  } });
}

/* 멜론: 그해 차트 + 재생 */
function chartFor(D) {
  const base = AD.chart.base.map(([t, a]) => ({ t, a }));
  let lk = []; for (let c = D.lastCh; c >= 1; c--) if (AD.chart.lucky[c]) { lk = AD.chart.lucky[c]; break; }
  const out = base.slice(); lk.forEach(([t, r]) => { if (r <= out.length) out.splice(r - 1, 0, { t, a: '럭키', lucky: 1 }); else out.push({ t, a: '럭키', lucky: 1, r }); });
  return out.map((x, i) => ({ ...x, r: x.r || i + 1 }));
}
function xMelon(D, sel) {
  const ch = chartFor(D), cur = sel ?? (nowPlaying && nowPlaying.app === '멜론' ? nowPlaying.i : -1);
  const playing = cur >= 0 && nowPlaying && nowPlaying.app === '멜론' && nowPlaying.i === cur, song = ch[cur];
  const top = song ? `<div class="player${playing ? ' on' : ''}">${thumb(['night', 'stage', 'osaka', 'park', 'room'][cur % 5], 'th cover')}<h3>${esc(song.t)}</h3><p>${esc(song.a)}</p><div class="pbar"><i></i></div>
      <div class="pctl"><button data-x="prev">${ico('back', 26)}</button><button data-x="play" class="pp">${ico(playing ? 'pause' : 'play', 30)}</button><button data-x="next" class="nx">${ico('back', 26)}</button></div></div>` : '';
  xApp('멜론', top + `<h3 class="ph-y">${X.year} TOP 100</h3>${ch.map((s, i) => `<button class="row-it song${i === cur ? ' cur' : ''}" data-x="pick" data-i="${i}"><span class="rk">${s.r}</span><span class="rt"><b>${esc(s.t)}${s.lucky ? ' <em>럭키</em>' : ''}</b><small>${esc(s.a)}</small></span>${i === cur && playing ? '<span class="eq"><i></i><i></i><i></i></span>' : ico('play', 16)}</button>`).join('')}`, 'melon', { title: '멜론', on: (x, b) => {
    let i = cur;
    if (x === 'pick') i = +b.dataset.i; if (x === 'prev') i = (cur + ch.length - 1) % ch.length; if (x === 'next') i = (cur + 1) % ch.length;
    if (x === 'play' && playing) { stopMusic(); return xMelon(D, cur); }
    playTune(i * 7 + (ch[i].lucky ? 3 : 0)); nowPlaying = { app: '멜론', i }; xMelon(D, i);
  } });
}

Object.assign(APPX, {
  '학교': xSchool, '인터넷': xBrowser, '은행': xBank, '알바몬': xJobs, '캘린더': xCalendar, '스파크': xDating,
  '부동산': xRooms, '티켓팡': xTicket, '항공': xFlight, '메일': xMail, '멜론': xMelon,
  '인스타': D => xFeed(D, '인스타'), '트위터': D => xFeed(D, '트위터'), '스파크채팅': D => xChats(D, '스파크'),
});

/* ───────── 바깥 버튼 ───────── */
function syncAuto() { const b = $('#bAuto'); b.classList.toggle('on', S.auto); b.innerHTML = ico(S.auto ? 'pause' : 'auto', 18) + `<span>${S.auto ? '멈춤' : '자동'}</span>`; }
SKIP.open('ansikcheo');
// 스킵: 본 내용만 넘긴다. 이 이야기의 선택지는 엔딩을 바꾸지 않아서 전에 고른 답으로 지나간다
function setSkip(v) { SKIP.on = v; $('#bSkip').classList.toggle('on', v); if (!v) return; finishType(); autoKick(10); }
$('#bSkip').addEventListener('click', () => setSkip(!SKIP.on));
$('#bAuto').addEventListener('click', () => { S.auto = !S.auto; syncAuto(); if (S.auto) autoKick(300); });
$('#bList').addEventListener('click', () => chapterList());
$('#bHome').addEventListener('click', () => title());
$('#homeBtn').addEventListener('click', e => { e.stopPropagation(); homePress(); });
$('#bPhone').addEventListener('click', () => homePress());
$('.homebar').addEventListener('click', e => { e.stopPropagation(); homePress(); });

/* ───────── 크기 맞추기 ───────── */
function fit() {
  const W = 430, H = 900, ctrl = 64;
  const s = Math.min(1, (innerWidth - 16) / W, (innerHeight - ctrl - 16) / H);
  document.documentElement.style.setProperty('--k', s.toFixed(4));
}
addEventListener('resize', fit); fit();
// 두 번 탭 / 핀치 확대 막기
['gesturestart', 'gesturechange', 'gestureend'].forEach(t => document.addEventListener(t, e => e.preventDefault(), { passive: false }));
document.addEventListener('dblclick', e => e.preventDefault(), { passive: false });
let lastTouch = 0;
document.addEventListener('touchend', e => { const now = Date.now(); if (now - lastTouch < 300 && !e.target.closest('input, textarea')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window })); } lastTouch = now; }, { passive: false });
buildRain();
syncAuto();

// 테스트용
window.__game = { S, run, title, chapterList, parse };
title();
})();
