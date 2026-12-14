// 寵物小屋背景：喺寵物後面嘅一幅小場景（寵物原圖完全唔改，只係放喺佢後面）。
// 畫風：柔和粉色系、漸變天空，細節放喺四邊同上面，中間留俾寵物。
// 每幅 viewBox 都係 100×100；「@@」會換成獨一無二嘅前綴，同一頁有好多幅都唔會撞 id。

const grad = (id, stops) => `<linearGradient id="@@${id}" x1="0" y1="0" x2="0" y2="1">${stops.map((c, i) => `<stop offset="${(i / (stops.length - 1)).toFixed(2)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const u = (id) => `url(#@@${id})`;
const sky = (stops) => grad('sky', stops) + `<rect width="100" height="100" fill="${u('sky')}"/>`;
const cloud = (x, y, s = 1, o = 0.95) => `<g fill="#fff" opacity="${o}" transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="9" ry="4.5"/><ellipse cx="5" cy="-3" rx="6" ry="4.5"/><ellipse cx="-4" cy="-2" rx="5" ry="3.5"/></g>`;
const dots = (list, r, fill, o = 1) => list.map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${rr || r}" fill="${fill}" opacity="${o}"/>`).join('');
const sparkle = (x, y, s, fill = '#fff') => `<path d="M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s} Z" fill="${fill}"/>`;
const petals = (list, fill) => list.map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="1.9" ry="1.1" fill="${fill}" transform="rotate(${a} ${x} ${y})"/>`).join('');
const flower = (x, y, c) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<circle cx="${(1.6 * Math.cos(a * Math.PI / 180)).toFixed(2)}" cy="${(1.6 * Math.sin(a * Math.PI / 180)).toFixed(2)}" r="1.3" fill="${c}"/>`).join('')}<circle r="0.9" fill="#ffd95e"/></g>`;
const lolly = (x, y, c) => `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 24}" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="7.5" fill="${c}"/><path d="M${x} ${y} m-4.5 0 a4.5 4.5 0 1 1 4.5 4.5 a3 3 0 1 1 -3 -3 a1.5 1.5 0 1 1 1.5 1.5" fill="none" stroke="#fff" stroke-width="1.3" opacity=".9"/>`;
const pine = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -16 L7 -4 L4 -4 L9 4 L-9 4 L-4 -4 L-7 -4 Z" fill="${c}"/><path d="M0 -16 L3.2 -10.5 Q0 -9 -3.2 -10.5 Z" fill="#fff"/><rect x="-1.2" y="4" width="2.4" height="3" fill="#b99a86"/></g>`;
const tree = (x, y, r, c, c2) => `<rect x="${x - 1.2}" y="${y}" width="2.4" height="${r * 1.4}" rx="1" fill="#c39a7a"/><circle cx="${x}" cy="${y - r * 0.3}" r="${r}" fill="${c}"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.6}" r="${r * 0.45}" fill="${c2}" opacity=".7"/>`;

const SCENES = {
  meadow: () => sky(['#d4efff', '#f4fbff']) + cloud(18, 18) + cloud(80, 26, 0.8)
    + `<path d="M0 64 Q25 52 50 60 T100 56 V100 H0Z" fill="#cdeccb"/>`
    + `<g transform="translate(80 47)"><rect x="0" y="7" width="13" height="10" rx="1" fill="#fff6e6" stroke="#e8cca5" stroke-width=".7"/><path d="M-2 8 L6.5 0.5 L15 8 Z" fill="#ff9c9c"/><rect x="5" y="11" width="3" height="6" rx="1" fill="#d39a6a"/><rect x="1.8" y="9.5" width="2.4" height="2.4" fill="#bfe3ff"/></g>`
    + grad('g', ['#bfe9ab', '#93d28a']) + `<path d="M0 74 Q50 64 100 74 V100 H0Z" fill="${u('g')}"/>`
    + flower(9, 83, '#ffb3cc') + flower(18, 92, '#fff') + flower(86, 84, '#fff') + flower(93, 93, '#ffb3cc') + flower(30, 96, '#ffd8a8') + flower(70, 95, '#ffb3cc'),
  sakura: () => sky(['#fff0f6', '#ffe0ec']) + `<path d="M0 70 Q30 60 60 68 T100 64 V100 H0Z" fill="#ffd3e3"/>`
    + `<path d="M0 80 Q50 72 100 82 V100 H0Z" fill="#f9e4ec"/>`
    + `<path d="M6 100 L10 52 Q12 40 22 34" stroke="#c09080" stroke-width="4" fill="none" stroke-linecap="round"/>`
    + dots([[4, 18, 14], [20, 12, 12], [33, 22, 10], [13, 32, 10], [-2, 36, 8]], 0, '#ffc2d8') + dots([[10, 14, 7], [26, 18, 6]], 0, '#ffd9e7')
    + dots([[92, 8, 10], [100, 20, 9], [84, 2, 7]], 0, '#ffcade')
    + petals([[46, 14, 30], [60, 30, -20], [74, 46, 50], [52, 52, 10], [88, 60, -30], [38, 40, 70], [66, 8, 15], [20, 60, -40], [80, 78, 20]], '#ff9fc0'),
  beach: () => sky(['#bfe9ff', '#fff3dc']) + `<circle cx="80" cy="18" r="14" fill="#ffe89a" opacity=".35"/><circle cx="80" cy="18" r="8.5" fill="#ffe27a"/>` + cloud(24, 16, 0.8)
    + `<rect y="55" width="100" height="18" fill="#8fd6f2"/><path d="M0 60 Q5 58 10 60 T20 60 T30 60 T40 60 T50 60 T60 60 T70 60 T80 60 T90 60 T100 60" stroke="#fff" stroke-width="1" fill="none" opacity=".8"/>`
    + `<path d="M0 68 Q50 62 100 70 V100 H0Z" fill="#fbe4b0"/><path d="M0 74 Q50 69 100 76" stroke="#fff" stroke-width="1.4" fill="none" opacity=".6"/>`
    + `<path d="M12 98 Q8 76 16 58" stroke="#c99a62" stroke-width="3" fill="none" stroke-linecap="round"/>`
    + `<g fill="#7fcf8e"><ellipse cx="9" cy="57" rx="9" ry="3" transform="rotate(20 9 57)"/><ellipse cx="23" cy="57" rx="9" ry="3" transform="rotate(-20 23 57)"/><ellipse cx="15" cy="52" rx="3" ry="8"/></g>`
    + `<path d="M88 88 l1.4 3 3.2.3 -2.4 2.1 .8 3.1 -3 -1.7 -3 1.7 .8 -3.1 -2.4 -2.1 3.2 -.3z" fill="#ffab8a"/>` + dots([[76, 94], [64, 90]], 1.2, '#fff', 0.8),
  ocean: () => sky(['#c4ecff', '#62b9e8']) + `<g fill="#fff" opacity=".16"><path d="M18 0 L30 0 L14 100 L2 100Z"/><path d="M58 0 L66 0 L58 100 L46 100Z"/><path d="M84 0 L92 0 L96 100 L86 100Z"/></g>`
    + `<path d="M0 82 Q30 76 60 82 T100 80 V100 H0Z" fill="#f6e4b4"/>`
    + `<path d="M8 100 Q4 90 9 82 T7 66 T10 54" stroke="#6fcf97" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M14 100 Q11 92 15 86 T13 74" stroke="#8edcaa" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
    + `<path d="M92 100 Q96 88 91 78 T94 60" stroke="#6fcf97" stroke-width="3" fill="none" stroke-linecap="round"/>`
    + `<g fill="#ff9fb8"><circle cx="80" cy="88" r="3.5"/><circle cx="84" cy="84" r="2.6"/><circle cx="76" cy="85" r="2.4"/></g>`
    + dots([[20, 30, 2.4], [24, 22, 1.6], [80, 40, 2.2], [84, 30, 1.4], [86, 20, 2.6], [16, 46, 1.4]], 0, '#fff', 0.55),
  forest: () => sky(['#e6f7e2', '#f7fdf1']) + [6, 20, 34, 48, 62, 76, 90].map((x, i) => `<circle cx="${x}" cy="${50 + (i % 2) * 4}" r="11" fill="#bfe4b7"/>`).join('')
    + tree(10, 56, 11, '#8fcf8f', '#b5e3a8') + tree(90, 58, 10, '#8fcf8f', '#b5e3a8')
    + `<path d="M0 72 Q50 64 100 72 V100 H0Z" fill="#cbe9a8"/>`
    + `<g><path d="M8 88 a5 4 0 0 1 10 0 Z" fill="#ff7f7f"/><rect x="11.8" y="88" width="2.4" height="4" fill="#fff4e4"/><circle cx="11" cy="86" r=".9" fill="#fff"/><circle cx="14.5" cy="85.2" r=".8" fill="#fff"/></g>`
    + `<g><path d="M84 92 a4 3.2 0 0 1 8 0 Z" fill="#ffa07a"/><rect x="87" y="92" width="2" height="3.4" fill="#fff4e4"/></g>`
    + dots([[30, 30], [70, 24], [60, 40], [40, 18]], 1, '#ffe98a', 0.8),
  autumn: () => sky(['#fff4df', '#ffe3c4']) + cloud(70, 16, 0.8)
    + `<path d="M0 66 Q30 58 60 64 T100 60 V100 H0Z" fill="#f8d9a8"/>`
    + tree(10, 50, 12, '#ffaa66', '#ffc98a') + tree(90, 54, 10, '#ff8f6b', '#ffb08a')
    + `<path d="M0 76 Q50 70 100 78 V100 H0Z" fill="#f2c48c"/>`
    + petals([[30, 20, 30], [50, 34, -20], [66, 44, 50], [24, 52, 10], [76, 30, -40], [40, 60, 70], [84, 74, 20], [16, 86, -30], [60, 90, 40]], '#ff8f5a')
    + petals([[44, 12, 60], [70, 60, -10], [30, 78, 20]], '#ffc94d'),
  snow: () => sky(['#dce8ff', '#f6f9ff']) + `<path d="M0 64 Q30 56 60 62 T100 58 V100 H0Z" fill="#eaf1ff"/>`
    + pine(10, 62, 1.1, '#a9cbe2') + pine(22, 66, 0.8, '#bcd8ea') + pine(88, 62, 1.1, '#a9cbe2') + pine(78, 67, 0.75, '#bcd8ea')
    + `<path d="M0 74 Q50 66 100 74 V100 H0Z" fill="#fff"/><path d="M0 80 Q50 74 100 82" stroke="#dfe8fb" stroke-width="2" fill="none"/>`
    + dots([[14, 12], [30, 24], [48, 8], [62, 22], [78, 10], [90, 28], [40, 40], [70, 42], [20, 44], [86, 46], [56, 54]], 1.2, '#fff', 0.95),
  candy: () => sky(['#ffe6f5', '#eef0ff']) + cloud(50, 14, 0.9)
    + `<path d="M0 64 Q20 50 40 62 Q60 52 80 62 Q92 56 100 60 V100 H0Z" fill="#bfeedd"/>`
    + `<path d="M0 74 Q25 64 50 74 T100 72 V100 H0Z" fill="#ffc6df"/><path d="M0 74 Q25 64 50 74 T100 72 L100 76 Q92 80 88 76 Q80 82 74 76 Q62 82 54 77 Q44 82 36 76 Q24 82 16 76 Q8 81 0 77 Z" fill="#fff" opacity=".9"/>`
    + lolly(12, 40, '#ff9fc4') + lolly(88, 44, '#9fd3ff')
    + `<g>${[[26, 88, '#ff8fb3', 20], [40, 94, '#ffd36b', -30], [66, 90, '#8fd3ff', 40], [78, 95, '#a6e6b8', -10], [54, 86, '#c9a8ff', 60]].map(([x, y, c, a]) => `<rect x="${x}" y="${y}" width="4" height="1.4" rx=".7" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`).join('')}</g>`,
  rainbow: () => sky(['#e2f1ff', '#fbeeff'])
    + ['#ffb3b3', '#ffd59e', '#fff0a0', '#bdecb5', '#b5d8ff', '#d8c4ff'].map((c, i) => { const r = 46 - i * 5; return `<path d="M${50 - r} 72 A${r} ${r} 0 0 1 ${50 + r} 72" stroke="${c}" stroke-width="5.2" fill="none" opacity=".75"/>`; }).join('')
    + cloud(8, 72, 1.6) + cloud(92, 72, 1.6) + `<path d="M0 86 Q12 78 24 86 Q36 78 50 86 Q64 78 76 86 Q88 78 100 86 V100 H0Z" fill="#fff"/>`
    + sparkle(20, 22, 3) + sparkle(80, 18, 2.5) + sparkle(64, 8, 2),
  night: () => sky(['#34387f', '#7a6bc0', '#c9a9e6']) + `<circle cx="78" cy="20" r="14" fill="#fff3c4" opacity=".18"/><path d="M78 11 A9 9 0 1 0 87.5 24 A7.5 7.5 0 1 1 78 11 Z" fill="#fff3c4"/>`
    + sparkle(16, 14, 2.6, '#fff8d6') + sparkle(40, 8, 1.8) + sparkle(60, 24, 2.2, '#fff8d6') + sparkle(26, 34, 1.6) + sparkle(90, 44, 1.8)
    + dots([[8, 30], [50, 16], [70, 8], [34, 22], [94, 8], [12, 48], [86, 32]], 0.6, '#fff', 0.9)
    + `<path d="M0 70 Q30 60 56 68 T100 64 V100 H0Z" fill="#5c54a8"/><path d="M0 82 Q50 72 100 82 V100 H0Z" fill="#4a4492"/>`
    + dots([[20, 88], [76, 90], [50, 94]], 0.8, '#ffe98a', 0.7),
  space: () => sky(['#1f2563', '#4c3f98']) + dots([[8, 10], [22, 40], [36, 6], [56, 18], [70, 44], [92, 52], [14, 60], [48, 32], [84, 6], [30, 54]], 0.7, '#fff', 0.9)
    + sparkle(62, 8, 2, '#fff6c8') + sparkle(10, 30, 1.8)
    + `<circle cx="16" cy="22" r="4.5" fill="#9ad6ff"/><circle cx="14.5" cy="20.5" r="1.4" fill="#fff" opacity=".6"/>`
    + `<circle cx="80" cy="24" r="10" fill="#ffb8d2"/><path d="M73 21 Q80 18 87 22" stroke="#ff95bd" stroke-width="1.6" fill="none"/><ellipse cx="80" cy="25" rx="17" ry="4" fill="none" stroke="#ffe3a0" stroke-width="1.8" transform="rotate(-18 80 25)"/>`
    + `<path d="M0 76 Q50 66 100 78 V100 H0Z" fill="#cfc8ee"/>` + `<ellipse cx="18" cy="86" rx="5" ry="1.8" fill="#b4abdf"/><ellipse cx="80" cy="90" rx="6" ry="2" fill="#b4abdf"/><ellipse cx="50" cy="96" rx="4" ry="1.4" fill="#b4abdf"/>`,
  castle: () => sky(['#ffe2ef', '#e4dcff']) + cloud(16, 20, 0.9) + sparkle(46, 12, 2.4) + sparkle(30, 34, 1.6)
    + `<g transform="translate(64 30)"><rect x="6" y="18" width="24" height="24" fill="#e2d6ff"/><rect x="0" y="10" width="9" height="32" fill="#d6c7ff"/><rect x="27" y="10" width="9" height="32" fill="#d6c7ff"/><rect x="13" y="6" width="10" height="16" fill="#e9e0ff"/>`
    + `<path d="M-1 10 L4.5 -2 L10 10 Z M26 10 L31.5 -2 L37 10 Z" fill="#ff9fc4"/><path d="M12 6 L18 -8 L24 6 Z" fill="#ffb3d1"/><path d="M18 -8 L18 -13 L22 -11.5 L18 -10" fill="#ffd36b"/>`
    + `<path d="M14 42 V33 a4 4 0 0 1 8 0 V42 Z" fill="#b8a3f0"/><rect x="3" y="18" width="3" height="4" rx="1.5" fill="#fff6c8"/><rect x="30" y="18" width="3" height="4" rx="1.5" fill="#fff6c8"/><rect x="16.5" y="11" width="3" height="4" rx="1.5" fill="#fff6c8"/></g>`
    + `<path d="M0 70 Q50 62 100 72 V100 H0Z" fill="#eadfff"/>` + cloud(84, 72, 1.2) + cloud(8, 78, 1.1),
};

// 科幻、星夜系列：用圖片（public/assets/backdrops/<key>.webp）
const IMAGES = new Set(['dome_sea', 'biodome', 'lava', 'robo_lab', 'star_port', 'aurora', 'moon_base', 'neon_city', 'sky_city',
  'tree_post', 'tide_library', 'lily_garden', 'lantern_pond', 'star_hill']);
const BASE = globalThis.TM_ASSET_BASE || '';

let uid = 0;
export const hasBackdrop = (key) => !!SCENES[key] || IMAGES.has(key);
// 回傳背景嘅 HTML（向量背景係 <svg>，科幻系列係一個鋪滿圖片嘅 <span>）
export function backdropSVG(key) {
  if (IMAGES.has(key)) return `<span class="bg-img" style="background-image:url('${BASE}assets/backdrops/${key}.webp')"></span>`;
  const f = SCENES[key]; if (!f) return '';
  const p = `b${(++uid).toString(36)}_`;
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${f().replace(/@@/g, p)}</svg>`;
}
