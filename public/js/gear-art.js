// 寵物飾物嘅畫：柔和漸變＋白色光澤＋同色系深色描邊，配合寵物原圖嗰種柔光、圓潤、夢幻嘅畫風。
// 每件嘅 viewBox 比例固定（影響擺位計算），改畫時保持同一個比例。
// 「@@」會喺每次用嘅時候換成獨一無二嘅前綴，令同一頁有好多件都唔會撞 id。

const lin = (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="@@${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const rad = (id, a, b, cx = 0.35, cy = 0.3) => `<radialGradient id="@@${id}" cx="${cx}" cy="${cy}" r="0.85"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
const u = (id) => `url(#@@${id})`;
const shine = (cx, cy, rx, ry, rot = 0, o = 0.75) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${o}" transform="rotate(${rot} ${cx} ${cy})"/>`;
const ln = (s, w = 4) => `stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const heart = (cx, cy, s) => `M${cx} ${cy + s * 0.9} C${cx - s * 1.45} ${cy + s * 0.05} ${cx - s * 0.95} ${cy - s * 1.05} ${cx} ${cy - s * 0.38} C${cx + s * 0.95} ${cy - s * 1.05} ${cx + s * 1.45} ${cy + s * 0.05} ${cx} ${cy + s * 0.9} Z`;
const starPts = (cx, cy, R, r, n = 5, rot = -90) => Array.from({ length: n * 2 }, (_, i) => {
  const a = (rot + i * 180 / n) * Math.PI / 180; const d = i % 2 ? r : R;
  return `${(cx + d * Math.cos(a)).toFixed(1)},${(cy + d * Math.sin(a)).toFixed(1)}`;
}).join(' ');
const face = (cx, cy, k = 1) => `<circle cx="${cx - 9 * k}" cy="${cy}" r="${3.6 * k}" fill="#5a3a2e"/><circle cx="${cx + 9 * k}" cy="${cy}" r="${3.6 * k}" fill="#5a3a2e"/>`
  + `<circle cx="${cx - 8 * k}" cy="${cy - 1.3 * k}" r="${1.2 * k}" fill="#fff"/><circle cx="${cx + 10 * k}" cy="${cy - 1.3 * k}" r="${1.2 * k}" fill="#fff"/>`
  + `<path d="M${cx - 4 * k} ${cy + 6 * k} Q${cx} ${cy + 10 * k} ${cx + 4 * k} ${cy + 6 * k}" fill="none" ${ln('#5a3a2e', 2.4 * k)}/>`
  + `<ellipse cx="${cx - 16 * k}" cy="${cy + 6 * k}" rx="${4.5 * k}" ry="${3 * k}" fill="#ff8fa8" opacity=".55"/><ellipse cx="${cx + 16 * k}" cy="${cy + 6 * k}" rx="${4.5 * k}" ry="${3 * k}" fill="#ff8fa8" opacity=".55"/>`;
const mirrorX = (w, inner) => `<g transform="translate(${w} 0) scale(-1 1)">${inner}</g>`;

const GOLD = ['#fff4b8', '#f3b437', '#c7861a'];

// 天使翼（左邊一隻；右邊用鏡像）
const WING = `<path d="M108 46 C100 20 70 6 30 6 C14 6 4 10 2 16 C14 18 22 22 26 26 C12 28 6 34 6 40 C20 40 30 44 36 48 C24 52 20 58 20 64 C36 62 48 64 56 68 C50 74 50 80 52 86 C70 80 92 76 108 70 Z" fill="${u('wg')}" ${ln('#8db4da')}/>`
  + `<path d="M104 50 Q64 30 26 26 M104 58 Q72 48 36 48 M104 64 Q80 62 56 68" fill="none" ${ln('#b5d2ee', 3)}/>`
  + shine(56, 16, 24, 4.5, -4, 0.9);
// 蝴蝶翼（左邊一隻）
const BFLY = `<path d="M100 60 C86 64 46 70 38 92 C32 112 58 117 76 101 C90 89 97 74 100 64 Z" fill="${u('bl')}" ${ln('#b05aa8')}/>`
  + `<path d="M100 54 C82 12 34 -2 12 16 C-1 30 12 56 40 58 C62 60 86 58 100 56 Z" fill="${u('bu')}" ${ln('#8457cf')}/>`
  + `<circle cx="40" cy="32" r="8" fill="#fff" opacity=".85"/><circle cx="24" cy="42" r="4.5" fill="#fff" opacity=".8"/><circle cx="58" cy="95" r="5.5" fill="#fff" opacity=".8"/>`
  + shine(52, 18, 16, 4, 14, 0.7);

const VEC = {
  crown: [140, 90, lin('g', GOLD[0], GOLD[1])
    + `<path d="M14 66 L10 24 L42 44 L70 10 L98 44 L130 24 L126 66 Z" fill="${u('g')}" ${ln(GOLD[2])}/>`
    + `<rect x="10" y="58" width="120" height="24" rx="10" fill="${u('g')}" ${ln(GOLD[2])}/>`
    + `<circle cx="10" cy="20" r="7" fill="#fff8f0" ${ln(GOLD[2], 3)}/><circle cx="70" cy="9" r="8" fill="#fff8f0" ${ln(GOLD[2], 3)}/><circle cx="130" cy="20" r="7" fill="#fff8f0" ${ln(GOLD[2], 3)}/>`
    + `<path d="${heart(70, 70, 10)}" fill="#ff6f91" ${ln('#c23d62', 2.5)}/><circle cx="38" cy="70" r="5.5" fill="#79c8ff" ${ln('#2f7fd6', 2.2)}/><circle cx="102" cy="70" r="5.5" fill="#79c8ff" ${ln('#2f7fd6', 2.2)}/>`
    + shine(40, 46, 10, 3.5, 32) + shine(30, 64, 9, 2.5)],
  tophat: [140, 90, lin('h', '#7a68b8', '#3d3170')
    + `<ellipse cx="70" cy="75" rx="64" ry="12" fill="${u('h')}" ${ln('#2a2150')}/>`
    + `<path d="M36 73 L39 15 Q39 6 48 6 L92 6 Q101 6 101 15 L104 73 Q70 83 36 73 Z" fill="${u('h')}" ${ln('#2a2150')}/>`
    + `<path d="M37 52 Q70 60 103 52 L104 66 Q70 75 36 66 Z" fill="#ff9cbd" ${ln('#2a2150', 3)}/>`
    + `<circle cx="88" cy="61" r="6.5" fill="#fff" ${ln('#e0648f', 2)}/><circle cx="88" cy="61" r="2.6" fill="#ffd23f"/>`
    + `<rect x="47" y="12" width="7" height="34" rx="3.5" fill="#fff" opacity=".3"/>`],
  bow: [150, 90, lin('b', '#ffc6da', '#ff6f9f')
    + `<path d="M66 50 L48 84 L60 80 L66 88 L74 54 Z M84 50 L102 84 L90 80 L84 88 L76 54 Z" fill="${u('b')}" ${ln('#d94c80')}/>`
    + `<path d="M70 42 C55 20 18 4 10 22 C3 38 12 62 30 66 C46 70 62 56 70 46 Z" fill="${u('b')}" ${ln('#d94c80')}/>`
    + `<path d="M80 42 C95 20 132 4 140 22 C147 38 138 62 120 66 C104 70 88 56 80 46 Z" fill="${u('b')}" ${ln('#d94c80')}/>`
    + `<path d="M24 34 Q44 40 60 44 M126 34 Q106 40 90 44" fill="none" ${ln('#e66a98', 3)} opacity=".7"/>`
    + `<rect x="62" y="32" width="26" height="26" rx="11" fill="${u('b')}" ${ln('#d94c80')}/>`
    + shine(28, 22, 10, 4, -22) + shine(122, 22, 10, 4, 22) + shine(70, 39, 4, 2)],
  flower: [130, 110, rad('p', '#fff4f8', '#ff9dc4', 0.5, 0.5) + rad('c', '#fff6c2', '#ffbf2e', 0.4, 0.35)
    + `<path d="M88 80 Q112 72 124 96 Q98 104 88 80 Z" fill="#8edba4" ${ln('#4fa86b', 3)}/>`
    + [[65, 28], [87.8, 44.6], [79.1, 71.4], [50.9, 71.4], [42.2, 44.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="21" fill="${u('p')}" ${ln('#e46f9d', 3.5)}/>`).join('')
    + `<circle cx="65" cy="52" r="13" fill="${u('c')}" ${ln('#d79a1c', 3)}/>` + shine(60, 47, 4, 2.5, -20, 0.9) + shine(58, 22, 7, 3, -20)],
  glasses: [180, 60, `<rect x="8" y="8" width="70" height="44" rx="18" fill="#3b3352" fill-opacity=".82" ${ln("#2c2540", 6)}/><rect x="102" y="8" width="70" height="44" rx="18" fill="#3b3352" fill-opacity=".82" ${ln("#2c2540", 6)}/>`
    + `<path d="M78 26 Q90 16 102 26" fill="none" ${ln('#4a3b5c', 6)}/>`
    + `<path d="M24 40 L42 18 M118 40 L136 18" fill="none" ${ln('#fff', 5)} opacity=".85"/>`],
  scarf: [160, 70, lin('s', '#ffa69a', '#e8576b')
    + `<path d="M6 14 Q80 44 154 14 L156 31 Q80 63 4 31 Z" fill="${u('s')}" ${ln('#b83a4f')}/>`
    + `<path d="M6 23 Q80 54 155 23" fill="none" ${ln('#fff3e6', 3.5)} opacity=".85"/>`
    + `<path d="M102 40 L118 40 L126 66 L108 68 Z" fill="${u('s')}" ${ln('#b83a4f')}/>`
    + `<path d="M110 66 L109 70 M116 66 L116 70 M122 65 L123 69" fill="none" ${ln('#b83a4f', 2.5)}/>`
    + `<ellipse cx="110" cy="39" rx="12" ry="9" fill="${u('s')}" ${ln('#b83a4f')}/>` + shine(40, 26, 14, 3, 14)],
  medal: [100, 130, lin('m', GOLD[0], GOLD[1])
    + `<path d="M20 2 L46 2 L60 64 L40 68 Z" fill="#6fb8ff" ${ln('#2f7fd6', 3.5)}/><path d="M80 2 L54 2 L40 64 L60 68 Z" fill="#ff7f96" ${ln('#c23d62', 3.5)}/>`
    + `<circle cx="50" cy="92" r="30" fill="${u('m')}" ${ln(GOLD[2])}/><circle cx="50" cy="92" r="21" fill="none" ${ln('#e3a21a', 2.5)}/>`
    + `<polygon points="${starPts(50, 93, 14, 6)}" fill="#fff6c8" ${ln(GOLD[2], 2.5)}/>` + shine(38, 78, 8, 3.5, -35)],
  balloon: [90, 150, rad('l', '#ffe0ec', '#ff6f9f')
    + `<path d="M45 92 Q35 110 48 122 Q58 134 44 148" fill="none" ${ln('#a08cb4', 2.5)}/>`
    + `<ellipse cx="45" cy="46" rx="38" ry="42" fill="${u('l')}" ${ln('#d94c80')}/>`
    + `<path d="M39 94 L51 94 L45 86 Z" fill="#ff6f9f" ${ln('#d94c80', 3)}/>` + shine(30, 28, 9, 14, 30, 0.85)],
  star: [110, 110, lin('t', '#fff6b0', '#ffc23a')
    + `<polygon points="${starPts(55, 60, 50, 23)}" fill="${u('t')}" ${ln('#e39a1a', 6)}/>` + face(55, 60, 1) + shine(55, 26, 4, 7, 0, 0.8)],
  partyhat: [110, 120, lin('p', '#b2f4da', '#46c39a')
    + `<path d="M55 20 L96 104 Q55 116 14 104 Z" fill="${u('p')}" ${ln('#2f9c78')}/>`
    + `<circle cx="45" cy="60" r="5" fill="#ff8fb8"/><circle cx="65" cy="78" r="5" fill="#ffd23f"/><circle cx="40" cy="90" r="4.5" fill="#fff"/><circle cx="60" cy="45" r="4" fill="#fff"/><circle cx="75" cy="95" r="4.5" fill="#ff8fb8"/>`
    + `<path d="M16 104 Q55 115 94 104" fill="none" ${ln('#fff', 7)}/>`
    + `<circle cx="55" cy="15" r="11" fill="#ff9cbf" ${ln('#d94c80', 3)}/>` + shine(51, 11, 4, 2.5, -20, 0.9) + shine(46, 50, 3, 12, 24, 0.45)],
  wizardhat: [150, 130, lin('w', '#b39bff', '#5b40c7')
    + `<ellipse cx="75" cy="112" rx="70" ry="14" fill="${u('w')}" ${ln('#38278a')}/>`
    + `<path d="M40 108 C52 72 58 32 104 8 C94 32 93 72 110 108 Q75 118 40 108 Z" fill="${u('w')}" ${ln('#38278a')}/>`
    + `<path d="M44 95 Q75 103 106 95 L108 104 Q75 113 42 104 Z" fill="${GOLD[1]}" ${ln(GOLD[2], 2.5)}/>`
    + `<polygon points="${starPts(68, 64, 10, 4.4)}" fill="#ffe36b" ${ln(GOLD[2], 2)}/><polygon points="${starPts(84, 40, 6.5, 2.8)}" fill="#ffe36b" ${ln(GOLD[2], 1.6)}/><circle cx="58" cy="84" r="3" fill="#fff"/><circle cx="92" cy="78" r="2.4" fill="#fff"/>`
    + shine(60, 52, 3.5, 16, 18, 0.35)],
  roundglasses: [160, 50, `<circle cx="38" cy="25" r="19" fill="#e6f6ff" fill-opacity=".4" ${ln('#c4892a', 5)}/><circle cx="122" cy="25" r="19" fill="#e6f6ff" fill-opacity=".4" ${ln('#c4892a', 5)}/>`
    + `<path d="M57 22 Q80 12 103 22" fill="none" ${ln('#c4892a', 5)}/><path d="M28 32 L42 16 M112 32 L126 16" fill="none" ${ln('#fff', 4)} opacity=".85"/>`],
  heartglasses: [170, 70, `<path d="${heart(44, 36, 30)}" fill="#ff8fb8" fill-opacity=".42" ${ln('#c9407a', 5)}/><path d="${heart(126, 36, 30)}" fill="#ff8fb8" fill-opacity=".42" ${ln('#c9407a', 5)}/>`
    + `<path d="M76 28 Q85 21 94 28" fill="none" ${ln('#c9407a', 5)}/>` + shine(30, 26, 7, 3.5, -40, 0.9) + shine(112, 26, 7, 3.5, -40, 0.9)],
  bowtie: [110, 70, lin('o', '#9ad6ff', '#3d8fe0')
    + `<path d="M50 35 L12 10 Q4 8 4 18 L4 52 Q4 62 12 60 Z" fill="${u('o')}" ${ln('#2a6bb0')}/><path d="M60 35 L98 10 Q106 8 106 18 L106 52 Q106 62 98 60 Z" fill="${u('o')}" ${ln('#2a6bb0')}/>`
    + `<circle cx="18" cy="25" r="4" fill="#fff" opacity=".9"/><circle cx="24" cy="45" r="4" fill="#fff" opacity=".9"/><circle cx="92" cy="25" r="4" fill="#fff" opacity=".9"/><circle cx="86" cy="45" r="4" fill="#fff" opacity=".9"/>`
    + `<rect x="44" y="24" width="22" height="22" rx="8" fill="${u('o')}" ${ln('#2a6bb0')}/>`],
  sash: [220, 160, lin('s', '#ffa2ae', '#e0506a', 1, 0) + lin('m', GOLD[0], GOLD[1])
    + `<path d="M0 -10 L62 -10 L222 112 L222 172 Z" fill="${u('s')}" ${ln('#b83a4f')}/>`
    + `<path d="M14 -6 L48 -6 L214 120 L214 150 Z" fill="none" ${ln('#ffe27a', 2.5)} opacity=".9"/>`
    + `<path d="M98 92 L86 136 L97 130 L103 140 L110 98 Z M122 92 L134 136 L123 130 L117 140 L110 98 Z" fill="#6fb8ff" ${ln('#2f7fd6', 3)}/>`
    + `<polygon points="${starPts(110, 80, 31, 25, 12)}" fill="#7cc2ff" ${ln('#2f7fd6', 3)}/>`
    + `<circle cx="110" cy="80" r="17" fill="${u('m')}" ${ln(GOLD[2], 3)}/><polygon points="${starPts(110, 81, 9, 4)}" fill="#fff6c8"/>` + shine(52, 26, 18, 4, 39, 0.5)],
  heartpin: [70, 70, rad('h', '#ffd6e6', '#ff5c93')
    + `<path d="${heart(35, 36, 26)}" fill="${u('h')}" ${ln('#c9407a')}/>` + shine(24, 26, 6, 3.5, -40, 0.9)],
  wings: [380, 120, lin('wg', '#ffffff', '#d4e9ff') + WING + mirrorX(380, WING)],
  schoolbag: [120, 120, lin('k', '#ffa4b4', '#e8586e')
    + `<path d="M42 22 Q42 6 60 6 Q78 6 78 22" fill="none" ${ln('#b83a4f', 7)}/>`
    + `<rect x="12" y="20" width="96" height="92" rx="26" fill="${u('k')}" ${ln('#b83a4f')}/>`
    + `<path d="M14 46 Q14 22 40 22 L80 22 Q106 22 106 46 L106 58 Q60 70 14 58 Z" fill="#ff8496" ${ln('#b83a4f')}/>`
    + `<rect x="51" y="54" width="18" height="14" rx="4" fill="${GOLD[1]}" ${ln(GOLD[2], 3)}/>`
    + `<rect x="30" y="78" width="60" height="26" rx="10" fill="#ffbac6" ${ln('#b83a4f', 3)}/>` + shine(36, 32, 12, 3.5, -8, 0.7)],
  butterfly: [380, 120, rad('bu', '#ffe6f6', '#b68bff', 0.7, 0.6) + rad('bl', '#ffe0ee', '#ff8fc0', 0.7, 0.3) + BFLY + mirrorX(380, BFLY)],
  wand: [70, 130, lin('d', GOLD[0], GOLD[1])
    + `<rect x="31" y="48" width="8" height="80" rx="4" fill="#b98a5e" ${ln('#7a5232', 2.5)}/><rect x="30" y="100" width="10" height="20" rx="4" fill="#ff9cbd" ${ln('#d94c80', 2.5)}/>`
    + `<polygon points="${starPts(35, 32, 30, 13)}" fill="${u('d')}" ${ln(GOLD[2], 4)}/>` + shine(35, 14, 2.5, 5, 0, 0.85)
    + `<path d="M8 8 L8 16 M4 12 L12 12 M62 50 L62 56 M59 53 L65 53" fill="none" ${ln('#ffd23f', 2.5)}/>`],
  icecream: [70, 120, lin('n', '#ffd99a', '#dc9a4e') + rad('i', '#fff0f5', '#ff8fb3')
    + `<path d="M12 50 L58 50 L35 118 Z" fill="${u('n')}" ${ln('#a86a2a', 3.5)}/>`
    + `<path d="M19 62 L44 98 M30 56 L50 84 M44 54 L54 66 M51 62 L26 98 M40 56 L20 82" fill="none" ${ln('#c0803a', 2.2)} opacity=".7"/>`
    + `<path d="M8 52 Q3 30 22 22 Q30 8 46 14 Q66 18 62 40 Q67 52 56 55 Q35 61 14 55 Z" fill="${u('i')}" ${ln('#d94c80', 3.5)}/>`
    + `<path d="M40 7 Q42 0 50 -1" fill="none" ${ln('#4fa86b', 2.5)}/><circle cx="40" cy="11" r="6.5" fill="#ff4f6d" ${ln('#b8263f', 2.5)}/>`
    + `<rect x="20" y="34" width="7" height="3" rx="1.5" fill="#6fb8ff" transform="rotate(-30 23 35)"/><rect x="42" y="30" width="7" height="3" rx="1.5" fill="#ffd23f" transform="rotate(25 45 31)"/><rect x="32" y="44" width="7" height="3" rx="1.5" fill="#8edba4" transform="rotate(-10 35 45)"/>`
    + shine(22, 30, 5, 3, -30, 0.9)],
};

// 飾物店圖示：翼要兩邊靠埋先睇得清楚（戴喺寵物身上先要中間留位）
const ICON = {
  wings: [230, 120, lin('wg', '#ffffff', '#d4e9ff') + WING + mirrorX(230, WING)],
  butterfly: [210, 120, rad('bu', '#ffe6f6', '#b68bff', 0.7, 0.6) + rad('bl', '#ffe0ee', '#ff8fc0', 0.7, 0.3) + BFLY + mirrorX(210, BFLY)],
};

let uid = 0;
export const GEAR_KEYS = Object.keys(VEC);
export const hasGear = (key) => !!VEC[key];
export function gearSVG(key, icon = false) {
  const v = (icon && ICON[key]) || VEC[key]; if (!v) return '';
  const [w, h, body] = v; const p = `g${(++uid).toString(36)}_`;
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${body.replace(/@@/g, p)}</svg>`;
}
