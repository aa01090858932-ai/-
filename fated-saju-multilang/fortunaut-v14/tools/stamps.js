// Fortunaut passport stamps: one shared rubber-stamp frame (from the original Korea/Japan/Myanmar/Thailand/India stamps)
// + a landmark per country. Each landmark is drawn in a 120x100 box (ground at y=100) and placed at (60,62) in a 240 frame.
// ink = shapes in the stamp ink; cut = shapes knocked out of the ink (windows, arches, gaps).
const C = 'currentColor';
const R = (x, y, w, h, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${extra}/>`;
const P = (d, extra = '') => `<path d="${d}" ${extra}/>`;
const Ci = (x, y, r, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" ${extra}/>`;
const S = (d, w = 2) => `<path d="${d}" fill="none" stroke="${C}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const mirror = s => `<g transform="translate(120,0) scale(-1,1)">${s}</g>`;
const slits = (x0, x1, y0, y1, step, w = 1.6) => { let o = ''; for (let x = x0; x <= x1 + 0.01; x += step) o += R(x - w / 2, y0, w, y1 - y0); return o; };

const L = {
  KOR: { // Sungnyemun (Namdaemun), Seoul: stone gate base with an arched tunnel, two-tier hipped roof
    ink: [
      P('M12,100 L18,72 H102 L108,100 Z'),
      R(30, 60, 60, 12),
      P('M3,58 Q32,64 60,64 Q88,64 117,58 L109,55 L86,46 H34 L11,55 Z'),
      R(39, 36, 42, 10),
      P('M17,36 Q38,41 60,41 Q82,41 103,36 L95,33 L79,25 H41 L25,33 Z'),
      R(39, 21, 42, 4), P('M37,25 Q36,19 40,18 L41,25 Z'), P('M83,25 Q84,19 80,18 L79,25 Z')
    ].join(''),
    cut: [P('M49,100 V84 A11,11 0 0 1 71,84 V100 Z'), R(14, 85.5, 92, 1.4), R(16, 78, 88, 1.4), R(0, 92.5, 120, 1.4),
      slits(36, 84, 62.5, 70, 8, 2.2), slits(45, 75, 38, 44.5, 6, 2)].join('')
  },
  JPN: { // Itsukushima Shrine's great torii standing in the sea, Mt Fuji behind
    ink: [
      S('M14,62 L44,30 Q48,26 52,29 L56,32 L60,27 L64,32 L68,29 Q72,26 76,30 L106,62', 2.2),
      S('M44,30 L49,37 L53,33 L57,38 L60,34 L63,38 L67,33 L71,37 L76,30', 1.6),
      P('M4,17 Q60,27 116,17 L118,10 Q60,20 2,10 Z'),
      R(13, 20, 94, 6), R(57, 26, 6, 11), R(9, 37, 102, 6),
      P('M28,26 H36 L38,88 H26 Z'), P('M84,26 H92 L94,88 H82 Z'),
      R(15, 60, 5, 28), R(100, 60, 5, 28), R(15, 63, 13, 4), R(92, 63, 13, 4)
    ].join(''),
    cut: '',
    after: (() => { let o = ''; for (let row = 0; row < 2; row++) for (let x = row ? 7 : 0; x <= 120; x += 14) { const y = 100 - row * 6; o += S(`M${x - 7},${y} A7,7 0 0 1 ${x + 7},${y}`, 1.8) + S(`M${x - 3.5},${y} A3.5,3.5 0 0 1 ${x + 3.5},${y}`, 1.4); } return `<clipPath id="wv"><rect x="0" y="86" width="120" height="16"/></clipPath><g clip-path="url(#wv)">${o}</g>`; })()
  },
  CHN: { // Temple of Heaven: Hall of Prayer for Good Harvests on its three-tier marble terrace
    ink: [
      R(4, 92, 112, 8), R(13, 85, 94, 7), R(22, 78, 76, 7),
      R(35, 64, 50, 14), P('M20,64 Q60,69 100,64 L87,53 H33 Z'),
      R(41, 47, 38, 6), P('M28,47 Q60,51 92,47 L81,37 H39 Z'),
      R(46, 32, 28, 5), P('M34,32 Q60,35 86,32 L67,19 Q60,15 53,19 Z'),
      R(59, 10, 2, 7), Ci(60, 9, 3.2)
    ].join(''),
    cut: [R(4, 94.5, 112, 1.3, 'stroke-dasharray="3 2"'), R(13, 87.3, 94, 1.2), R(22, 80.3, 76, 1.2), slits(38, 82, 66, 77, 5, 1.8), slits(44, 76, 48.2, 52, 4, 1.4), slits(49, 71, 33, 36.6, 4, 1.2)].join('')
  },
  MMR: { // Shwedagon Pagoda: stepped terraces, bell, lotus bands, banana-bud spire and hti umbrella, flanked by small stupas
    ink: [
      R(8, 93, 104, 7), R(18, 87, 84, 6), R(28, 81, 64, 6), R(34, 76, 52, 5),
      P('M37,76 C39,60 49,51 60,49 C71,51 81,60 83,76 Z'),
      R(49, 45, 22, 4), R(52, 41, 16, 4), P('M53,41 L55,37 H65 L67,41 Z'),
      P('M54.5,37 C56,26 58.4,15 60,6 C61.6,15 64,26 65.5,37 Z'),
      R(56.5, 4.5, 7, 2.2), R(59.3, 0, 1.4, 5),
      P('M6,93 C6,86 9,81 13,79 C17,81 20,86 20,93 Z'), P('M12,79 L13,68 L14,79 Z'),
      P('M114,93 C114,86 111,81 107,79 C103,81 100,86 100,93 Z'), P('M108,79 L107,68 L106,79 Z')
    ].join(''),
    cut: [R(8, 95.6, 104, 1.2), R(18, 89.4, 84, 1.2), R(28, 83.4, 64, 1.2), R(40, 67, 40, 1.4), R(43, 61, 34, 1.2), R(53, 30, 14, 1.1), R(55, 23, 10, 1), R(56.6, 16, 7, 1)].join('')
  },
  THA: { // Wat Arun: the central prang with stacked tiers and two flanking prangs
    ink: [
      R(14, 93, 92, 7), R(24, 87, 72, 6),
      P('M41,87 L43,72 C45,52 51,32 57,16 L60,7 L63,16 C69,32 75,52 77,72 L79,87 Z'),
      R(59.2, 0, 1.6, 8), R(57, 2.4, 6, 1.4),
      P('M8,93 L9.5,82 C11,70 15,60 18.5,50 L20,45 L21.5,50 C25,60 29,70 30.5,82 L32,93 Z'), R(19.3, 39, 1.4, 7),
      P('M112,93 L110.5,82 C109,70 105,60 101.5,50 L100,45 L98.5,50 C95,60 91,70 89.5,82 L88,93 Z'), R(99.3, 39, 1.4, 7)
    ].join(''),
    cut: [R(14, 95.8, 92, 1.2), R(24, 89.6, 72, 1.2), P('M55,87 V80 Q55,76 60,74 Q65,76 65,80 V87 Z'),
      R(42, 70, 36, 1.5), R(44, 60, 32, 1.4), R(47, 50, 26, 1.3), R(50, 41, 20, 1.2), R(53, 32, 14, 1.1), R(55.5, 24, 9, 1),
      R(10, 80, 21, 1.2), R(12.5, 70, 16, 1.1), R(15, 60, 11, 1), R(89, 80, 21, 1.2), R(91.5, 70, 16, 1.1), R(94, 60, 11, 1)].join('')
  },
  VNM: { // One Pillar Pagoda, Hanoi: a small shrine on a single pillar rising from a square lotus pond
    ink: [
      P('M53,92 V64 H67 V92 Z'),
      S('M55,74 L40,60 M57,69 L48,60 M65,74 L80,60 M63,69 L72,60', 2.8),
      R(33, 56, 54, 5), R(39, 43, 42, 13),
      P('M22,44 Q41,49 60,49 Q79,49 98,44 Q93,42 91,37 L79,29 H41 L29,37 Q27,42 22,44 Z'),
      S('M24,43 Q19,37 25,33', 2.2), S('M96,43 Q101,37 95,33', 2.2),
      R(41, 26, 38, 3.4), Ci(60, 21, 3.2), S('M47,25 Q50,20 55,22', 1.6), S('M73,25 Q70,20 65,22', 1.6),
      P('M12,86 H108 V91 H12 Z'), R(12, 86, 4, 14), R(104, 86, 4, 14),
      P('M17,86 L35,56 H40 L23,86 Z')
    ].join('') + S('M20,96 Q26,93.5 32,96 T44,96 T56,96 T68,96 T80,96 T92,96 T104,96', 1.5),
    cut: [slits(44, 76, 45, 55, 4, 1.6), P('M56,56 V50 Q60,47 64,50 V56 Z'), R(33, 58.3, 54, 1.1), R(53, 80, 14, 1.3),
      R(22, 79, 6, 1.3, 'transform="rotate(-59 25 79.6)"'), R(26.5, 72, 6, 1.3, 'transform="rotate(-59 29.5 72.6)"'), R(31, 64.5, 6, 1.3, 'transform="rotate(-59 34 65.1)"'),
      slits(20, 100, 87.6, 89.2, 8, 1.2)].join('')
  },
  TWN: { // Taipei 101: eight flared segments, podium and spire; plum blossoms (national flower) either side
    ink: (() => {
      let o = R(43, 86, 34, 14) + P('M48,86 L72,86 L70.5,74 H49.5 Z');
      for (let i = 0; i < 8; i++) { const yb = 74 - i * 6.2, yt = yb - 5.6; o += P(`M51.5,${yb} H68.5 L73,${yt} H47 Z`); }
      o += R(53, 20, 14, 5) + R(55.5, 15.5, 9, 4.5) + R(58.6, 0, 2.8, 16);
      const bloom = (cx, cy) => { let s = ''; for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * 2 * Math.PI / 5; s += Ci((cx + 5.2 * Math.cos(a)).toFixed(2), (cy + 5.2 * Math.sin(a)).toFixed(2), 3.6); } return s; };
      return o + bloom(17, 64) + bloom(103, 64) + bloom(25, 82) + bloom(95, 82);
    })(),
    cut: (() => { let o = slits(47, 73, 89, 97, 4.3, 1.5); for (const [x, y] of [[17, 64], [103, 64], [25, 82], [95, 82]]) o += Ci(x, y, 1.6); o += Ci(60, 80, 2.4); return o; })()
  },
  BGD: { // Shaheed Minar, Dhaka: central frame with its bent head before the sun disc, two pairs of side frames, stepped plinth
    ink: [
      R(4, 94, 112, 6), R(12, 88, 96, 6), R(20, 83, 80, 5),
      `<g mask="url(#bgdsun)">${Ci(60, 42, 25)}</g>`,
      S('M47,83 V24 H73 V83', 3.4), S('M53.5,83 V29 M60,83 V29 M66.5,83 V29', 1.5), S('M47,34 H73', 2),
      S('M29,83 V50 H41 V83', 3), S('M35,83 V54', 1.8), S('M79,83 V50 H91 V83', 3), S('M85,83 V54', 1.8),
      S('M14,83 V62 H24 V83', 2.6), S('M96,83 V62 H106 V83', 2.6)
    ].join(''),
    defs: `<mask id="bgdsun"><rect x="0" y="0" width="120" height="100" fill="#fff"/><g stroke="#000" fill="none" stroke-width="6"><path d="M47,83 V24 H73 V83"/></g><g stroke="#000" fill="none" stroke-width="3.2"><path d="M53.5,83 V29 M60,83 V29 M66.5,83 V29 M47,34 H73"/></g><path d="M29,83 V50 H41 V83 M79,83 V50 H91 V83" stroke="#000" fill="none" stroke-width="5.4"/><rect x="0" y="66" width="120" height="40" fill="#000"/></mask>`,
    cut: [R(4, 96.6, 112, 1.2), R(12, 90.6, 96, 1.2)].join('')
  },
  IND: { // Taj Mahal: onion dome on its drum, iwan facade with arches, corner chhatris and two minarets
    ink: [
      R(2, 93, 116, 7), R(28, 57, 64, 36),
      R(43, 50, 34, 7), P('M43,50 C38,40 45,30 53,26 C56.5,24.5 58.8,22 60,17 C61.2,22 63.5,24.5 67,26 C75,30 82,40 77,50 Z'), R(59.3, 7, 1.4, 11), Ci(60, 10.5, 1.8),
      R(30, 51, 10, 6), P('M29,51 C29,46 32,43 35,42 C38,43 41,46 41,51 Z'), R(34.4, 38, 1.2, 5),
      R(80, 51, 10, 6), P('M79,51 C79,46 82,43 85,42 C88,43 91,46 91,51 Z'), R(84.4, 38, 1.2, 5),
      R(8.5, 36, 7, 57), R(6.5, 54, 11, 2.4), R(6.5, 72, 11, 2.4), P('M7,36 C7,31 10,29 12,28 C14,29 17,31 17,36 Z'), R(11.4, 23, 1.2, 6),
      R(104.5, 36, 7, 57), R(102.5, 54, 11, 2.4), R(102.5, 72, 11, 2.4), P('M103,36 C103,31 106,29 108,28 C110,29 113,31 113,36 Z'), R(107.4, 23, 1.2, 6)
    ].join(''),
    cut: [R(46, 59, 28, 34, 'fill="none"'), P('M51,93 V73 C51,66 56,62 60,60 C64,62 69,66 69,73 V93 Z'),
      P('M33,74 V68 Q33,64 37,62 Q41,64 41,68 V74 Z'), P('M33,90 V84 Q33,80 37,78 Q41,80 41,84 V90 Z'),
      P('M79,74 V68 Q79,64 83,62 Q87,64 87,68 V74 Z'), P('M79,90 V84 Q79,80 83,78 Q87,80 87,84 V90 Z'),
      R(46, 59, 1.4, 34), R(72.6, 59, 1.4, 34), R(2, 95.6, 116, 1.2), R(43, 52.4, 34, 1.2)].join('')
  },
  PHL: { // San Agustin Church, Intramuros (Manila): baroque facade with pediment and the surviving bell tower; the flag's sun
    ink: [
      R(4, 94, 112, 6), R(34, 42, 64, 52), P('M32,43 L66,23 L100,43 Z'), R(64.9, 12, 2.2, 11), R(61.5, 15.2, 9, 2.2),
      R(10, 34, 22, 60), P('M8,35 L21,22 L34,35 Z'), R(20, 12, 2, 10), R(17.5, 15, 7, 1.8),
      Ci(103, 14, 4.6), ...Array.from({ length: 8 }, (_, k) => { const a = k * Math.PI / 4; const x1 = 103 + 7 * Math.cos(a), y1 = 14 + 7 * Math.sin(a), x2 = 103 + 11 * Math.cos(a), y2 = 14 + 11 * Math.sin(a); return S(`M${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)}`, 1.8); })
    ].join(''),
    cut: [P('M57,94 V76 A9,9 0 0 1 75,76 V94 Z'), Ci(66, 55, 5), R(38, 46, 1.4, 46), R(42.5, 46, 1.4, 46), R(89.1, 46, 1.4, 46), R(93.6, 46, 1.4, 46),
      R(34, 63, 64, 1.4), P('M14,56 V46 A7,7 0 0 1 28,46 V56 Z'), P('M15.5,80 V72 A5.5,5.5 0 0 1 26.5,72 V80 Z'), R(10, 60, 22, 1.4), R(4, 96.6, 112, 1.2), Ci(66, 34.5, 2.6)].join('')
  }
};

const META = {
  KOR: { name: 'KOREA', ink: '#22365f', label: '숭례문', font: "'Malgun Gothic'" },
  JPN: { name: 'JAPAN', ink: '#d9952a', label: '厳島神社', font: "'Yu Gothic','Meiryo'" },
  CHN: { name: 'CHINA', ink: '#b83a33', label: '天坛 · 祈年殿', font: "'Microsoft YaHei'" },
  MMR: { name: 'MYANMAR', ink: '#e0644c', label: 'ရွှေတိဂုံ', font: "'Myanmar Text'" },
  THA: { name: 'THAILAND', ink: '#7553c0', label: 'วัดอรุณ', font: "'Leelawadee UI'" },
  VNM: { name: 'VIETNAM', ink: '#3f8740', label: 'Chùa Một Cột', font: "'Segoe UI'" },
  TWN: { name: 'TAIWAN', ink: '#2f7fc4', label: '台北 101', font: "'Microsoft JhengHei'" },
  BGD: { name: 'BANGLADESH', ink: '#9d3f6a', label: 'শহীদ মিনার', font: "'Nirmala UI'" },
  IND: { name: 'INDIA', ink: '#1f8676', label: 'ताज महल', font: "'Nirmala UI'" },
  PHL: { name: 'PHILIPPINES', ink: '#2f50a6', label: 'San Agustin', font: "'Segoe UI'" }
};

function stamp(id, seed = 7) {
  const m = META[id], l = L[id];
  const n = m.name.length, fs = n <= 6 ? 20 : n <= 8 ? 18 : 15.5, ls = n <= 6 ? 5.5 : n <= 8 ? 3.6 : 2.1;
  const sparkle = (x, y, r) => P(`M${x},${y - r} Q${x + r * 0.18},${y - r * 0.18} ${x + r},${y} Q${x + r * 0.18},${y + r * 0.18} ${x},${y + r} Q${x - r * 0.18},${y + r * 0.18} ${x - r},${y} Q${x - r * 0.18},${y - r * 0.18} ${x},${y - r} Z`);
  const mask = l.cut ? `<mask id="cut-${id}"><rect x="-10" y="-10" width="140" height="120" fill="#fff"/><g fill="#000">${l.cut}</g></mask>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="480" height="480">
<defs>
  <filter id="ink" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="${seed}" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -7.5 0 0 0 5.4" result="holes"/>
    <feComposite in="SourceGraphic" in2="holes" operator="in" result="speck"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="${seed + 3}" result="w"/>
    <feDisplacementMap in="speck" in2="w" scale="2.4" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
  <path id="top-${id}" d="M36,120 A84,84 0 0 1 204,120"/>
  <path id="bot-${id}" d="M35,120 A85,85 0 0 0 205,120"/>
  ${mask}${l.defs || ''}
</defs>
<g filter="url(#ink)" style="color:${m.ink}" fill="${m.ink}">
  <circle cx="120" cy="120" r="112.5" fill="none" stroke="${m.ink}" stroke-width="7"/>
  <circle cx="120" cy="120" r="102" fill="none" stroke="${m.ink}" stroke-width="1.8"/>
  <text font-family="Bahnschrift, 'Segoe UI', sans-serif" font-weight="700" font-size="${fs}" letter-spacing="${ls}" text-anchor="middle"><textPath href="#top-${id}" startOffset="50%">${m.name}</textPath></text>
  <text font-family="Bahnschrift, 'Segoe UI', sans-serif" font-weight="600" font-size="13" letter-spacing="3.2" text-anchor="middle" dominant-baseline="hanging"><textPath href="#bot-${id}" startOffset="50%">STAMPED</textPath></text>
  ${sparkle(30, 120, 6)}${sparkle(210, 120, 6)}
  <g transform="translate(60,60)">
    <g ${mask ? `mask="url(#cut-${id})"` : ''}>${l.ink}</g>${l.after || ''}
  </g>
  <text x="120" y="179" font-family="${m.font}, 'Segoe UI', sans-serif" font-weight="700" font-size="11.5" letter-spacing="1" text-anchor="middle">${m.label}</text>
</g>
</svg>`;
}
module.exports = { stamp, META, ids: Object.keys(META) };
