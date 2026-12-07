// 寵物飾物：像素畫（SVG，每格一個像素）＋每隻寵物、每個階段各自量度嘅位置。
// 位置以寵物圖片嘅百分比表示：x、y＝錨點，w＝飾物闊度（佔圖片闊度 %），r＝傾側角度。
//   head：頭頂（帽嘅底邊中間）  face：兩隻眼中間  neck：頸  side：身邊嘅空位（浮喺度嘅氣球、星星）
// 寵物原圖完全唔改，飾物只係疊喺上面。

// ---------- 像素畫 ----------
const PAL = {
  K: '#3a2a3f', // 外框
  Y: '#ffd23f', y: '#e3a21a', // 金
  W: '#fffbe6', // 高光
  R: '#ff5d73', r: '#d63d55', // 紅
  B: '#55a8ff', b: '#2f7fd6', // 藍
  P: '#ff9ec0', p: '#e0648f', // 粉紅
  G: '#5fd08f', // 綠
  k: '#2f2642', // 黑（眼鏡、帽）
  L: '#a8dcff', // 淺藍（鏡片反光）
  O: '#ffb347', o: '#e8862a', // 橙
  s: '#9aa4b5', // 繩
  V: '#a58bff', v: '#7458e0', // 紫
  N: '#b07a45', // 木
  M: '#c9f2e0', // 薄荷雪糕
};
// 由左右兩半砌出對稱圖案（例如眼鏡、翼）
const join = (L, mid, R) => L.map((row, i) => row + mid[i] + R[i]);
const mirror = (rows) => rows.map(r => [...r].reverse().join(''));
const LENS = ['.KKKK.', 'KLWLLK', 'KLLLLK', 'KLLLLK', '.KKKK.'];
const HEART = ['.KK.KK.', 'KPPKPPK', 'KPWPPPK', 'KPPPPPK', '.KPPPK.', '..KPK..', '...K...'];
const WING = [
  '......KKKKK', '....KKWWWWK', '...KWWWWWWK', '..KWWWWWWWK', '.KWWLWWWWWK', 'KWWWWLWWWWK',
  'KWWWWWLWWWK', '.KWWWWWWWK.', '..KWWWLWWK.', '...KWWWWK..', '....KWWK...', '.....KK....',
];
const BFLY = [
  'KKKK......', 'KVVVKK....', 'KVPPVVK...', 'KVPPPVVK..', '.KVPPVVVK.', '..KVVVVVVK',
  '..KKKKKVVK', '.KPPPKKVK.', 'KPPWPPKK..', 'KPPPPPK...', '.KPPPK....', '..KKK.....',
];
const ART = {
  crown: [
    '.K....KK....K.',
    'KWK..KYYK..KYK',
    'KYYK.KYYK.KYYK',
    'KYYYKYYYYKYYYK',
    'KYWYYYRRYYYYYK',
    'KYYBYYRRYYBYYK',
    'KYYYYYYYYYYYYK',
    'KyyyyyyyyyyyyK',
    '.KKKKKKKKKKKK.',
  ],
  tophat: [
    '...KKKKKKKK...',
    '...KkLkkkkK...',
    '...KkLkkkkK...',
    '...KkkkkkkK...',
    '...KRRRRRRK...',
    '...KrrrrrrK...',
    'KKKKkkkkkkKKKK',
    'KkkkkkkkkkkkkK',
    '.KKKKKKKKKKKK.',
  ],
  bow: [
    'KK...........KK',
    'KPKK.......KKPK',
    'KPWPKK...KKPPPK',
    'KPPPPPKKKPPPPPK',
    'KPPPPPKpKPPPPPK',
    'KPPPPPKKKPPPPPK',
    'KpPPKK...KKPPpK',
    'KpKK.......KKpK',
    'KK...........KK',
  ],
  flower: [
    '...KKK.KKK...',
    '..KPPPKPPPK..',
    '..KPWPKPPPK..',
    'KKKKPPPPPKKKK',
    'KPPPKYYYKPPPK',
    'KPWPKYWYKPPPK',
    'KPPPKYYYKPPPK',
    'KKKKPPPPPKKKK',
    '..KPPPKPPPK..',
    '..KpPPKPPpK..',
    '...KKK.KKK...',
  ],
  glasses: [
    'KKKKKKKKKKKKKKKKKK',
    'KkkLkkkKKKKkkLkkkK',
    'KkLkkkkK..KkLkkkkK',
    'KkkkkkkK..KkkkkkkK',
    '.KkkkkK....KkkkkK.',
    '..KKKK......KKKK..',
  ],
  scarf: [
    '.KKKKKKKKKKKKKK.',
    'KRRWRRRWRRRWRRRK',
    'KrrrrrrrrrrrrrrK',
    '.KKKKKKKKRRRRKK.',
    '........KRWRK...',
    '........KrrrK...',
    '........KKKKK...',
  ],
  medal: [
    'KK......KK',
    'KBK....KBK',
    '.KBK..KbK.',
    '..KBKKbK..',
    '...KBbK...',
    '...KKKK...',
    '..KYYYYK..',
    '.KYWYYYYK.',
    '.KYWYYYYK.',
    '.KYYYYYyK.',
    '.KYYYYyyK.',
    '..KyyyyK..',
    '...KKKK...',
  ],
  balloon: [
    '..KKKKK..',
    '.KRRRRRK.',
    'KRWWRRRRK',
    'KRWRRRRRK',
    'KRRRRRRRK',
    'KRRRRRRrK',
    '.KRRRRrK.',
    '..KRRrK..',
    '...KrK...',
    '....s....',
    '...s.....',
    '...s.....',
    '....s....',
    '....s....',
    '...s.....',
  ],
  partyhat: [
    '.....W.....',
    '....WWW....',
    '....KKK....',
    '....KPK....',
    '...KPBPK...',
    '...KBPPK...',
    '..KPPBPPK..',
    '..KBPPPBK..',
    '.KPPBPPPPK.',
    '.KPBPPPBPK.',
    'KPPPPBPPPPK',
    'KKKKKKKKKKK',
  ],
  wizardhat: [
    '.........KKK...',
    '........KVVK...',
    '.......KVVK....',
    '......KVVVK....',
    '......KVYVK....',
    '.....KVYYYVK...',
    '.....KVVYVVK...',
    '....KVVVVVVVK..',
    '....KVVVVVVVK..',
    '...KvvvvvvvvvK.',
    'KKKKKKKKKKKKKKK',
    'KVVVVVVVVVVVVVK',
    '.KKKKKKKKKKKKK.',
  ],
  roundglasses: join(LENS, ['....', 'KKKK', '....', '....', '....'], LENS),
  heartglasses: join(HEART, ['...', 'KKK', '...', '...', '...', '...', '...'], HEART),
  bowtie: [
    'KK.......KK',
    'KBKK...KKBK',
    'KBBBKKKBBBK',
    'KBBBKbKBBBK',
    'KBBBKKKBBBK',
    'KBKK...KKBK',
    'KK.......KK',
  ],
  sash: [
    'WRRKK.................',
    'RWWRRK................',
    'KRRWRRK...............',
    '.KRRWRRKK.............',
    '..KKRRWRRKKK..........',
    '....KRRWKKBBKK........',
    '.....KRRKBBBBK........',
    '......KKBBYYBBK.......',
    '.......KBBYYBBKK......',
    '........KBBBBKRRK.....',
    '........KKBBKKWRRK....',
    '..........KKKRRWRRKK..',
    '.............KKRRWRRK.',
    '...............KRRWRRK',
    '................KRRWWR',
    '.................KKRRW',
  ],
  heartpin: HEART.map(r => r.replace(/P/g, 'R')),
  wings: join(WING, Array(12).fill('................'), mirror(WING)),
  schoolbag: [
    '...KKKKKK...',
    '..K......K..',
    '..K......K..',
    'KKKKKKKKKKKK',
    'KRRRRRRRRRRK',
    'KRWRRRRRRRRK',
    'KKKKKYYKKKKK',
    'KRRRRYYRRRRK',
    'KRRRRRRRRRRK',
    'KRRrRRRRRrRK',
    'KrRRRRRRRRrK',
    '.KKKKKKKKKK.',
  ],
  butterfly: join(BFLY, Array(12).fill('..................'), mirror(BFLY)),
  wand: [
    '...K...',
    '..KYK..',
    'KKYYYKK',
    '.KYWYK.',
    '.KYKYK.',
    '.KK.KK.',
    '...N...',
    '...N...',
    '...N...',
    '...N...',
    '...N...',
    '..KNK..',
    '..KKK..',
  ],
  icecream: [
    '..KKK..',
    '.KPPPK.',
    'KPWPPPK',
    'KPPPPPK',
    'KMMMMMK',
    'KMWMMMK',
    'KKKKKKK',
    '.KOoOK.',
    '.KoOoK.',
    '..KOK..',
    '..KoK..',
    '...K...',
  ],
  star: [
    '.....K.....',
    '....KYK....',
    '....KYK....',
    'KKKKYWYKKKK',
    'KYYYYWYYYYK',
    '.KYYYYYYYK.',
    '..KYYYYYK..',
    '..KYYKYYK..',
    '.KYYK.KYYK.',
    '.KYK...KYK.',
    '.KK.....KK.',
  ],
};
const svgCache = {};
export function gearSVG(key) {
  if (svgCache[key]) return svgCache[key];
  const rows = ART[key]; if (!rows) return '';
  const w = rows[0].length; const h = rows.length; let rects = '';
  rows.forEach((row, y) => {
    for (let x = 0; x < w;) { // 同色相連嘅格合併成一條，SVG 細啲
      const c = row[x]; let n = 1; while (x + n < w && row[x + n] === c) n++;
      if (c !== '.' && PAL[c]) rects += `<rect x="${x}" y="${y}" width="${n}" height="1" fill="${PAL[c]}"/>`;
      x += n;
    }
  });
  return (svgCache[key] = `<svg viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${rects}</svg>`);
}
export const gearAspect = (key) => (ART[key] ? ART[key].length / ART[key][0].length : 1);

// ---------- 每件飾物喺所屬位置點擺 ----------
// size：相對錨點闊度；dx、dy：相對錨點闊度嘅偏移；ay：飾物本身邊一點對準錨點（0＝頂、0.5＝中、1＝底）
const ITEM = {
  crown: { size: 0.78, ay: 0.92 },
  tophat: { size: 0.66, ay: 0.9 },
  bow: { size: 0.5, dx: 0.32, ay: 0.75, rot: 14 },
  flower: { size: 0.4, dx: -0.3, ay: 0.7, rot: -10 },
  glasses: { size: 1, ay: 0.4 },
  scarf: { size: 1, ay: 0.28 },
  medal: { size: 0.32, ay: 0.08 },
  balloon: { size: 1, ay: 0.4 },
  star: { size: 0.72, ay: 0.5 },
  partyhat: { size: 0.5, ay: 0.92, rot: 10 },
  wizardhat: { size: 0.78, ay: 0.9 },
  roundglasses: { size: 0.95, ay: 0.4 },
  heartglasses: { size: 1, ay: 0.4 },
  bowtie: { size: 0.42, ay: 0.3 },
  sash: { size: 1.05, ay: 0.45 },
  heartpin: { size: 0.24, dx: -0.2, ay: 0.5 },
  wings: { size: 1, ay: 0.5, abs: true },
  schoolbag: { size: 0.56, dx: 0.42, ay: 0.45, rot: 6 },
  butterfly: { size: 1, ay: 0.5, abs: true },
  wand: { size: 0.62, ay: 0.5, rot: 18 },
  icecream: { size: 0.62, ay: 0.5 },
};

// ---------- 40 張寵物圖嘅錨點（逐張睇圖量度） ----------
// 每項：[x, y, w, r]
const EGG = { head: [50, 9, 36, 0], face: [50, 24, 40, 0], neck: [50, 58, 50, 0], side: [87, 16, 13, 0] };
const A = {
  fire_fox: {
    egg: EGG,
    baby: { head: [50, 21, 44, 0], face: [51, 52, 48, 0], neck: [51, 69, 40, 0], side: [88, 22, 14, 0] },
    junior: { head: [59, 23, 28, 2], face: [64, 37, 28, -4], neck: [62, 49, 28, 0], side: [12, 18, 14, 0] },
    adult: { head: [48, 18, 25, 0], face: [47, 27, 22, 0], neck: [48, 44, 24, 0], side: [10, 24, 13, 0] },
    evolved: { head: [63, 14, 21, 14], face: [66, 22, 15, -16], neck: [60, 34, 21, 8], side: [88, 46, 13, 0] },
  },
  metal_cat: {
    egg: EGG,
    baby: { head: [50, 18, 44, 0], face: [51, 53, 48, 0], neck: [51, 70, 40, 0], side: [88, 22, 14, 0] },
    junior: { head: [55, 22, 24, 4], face: [65, 35, 28, -6], neck: [61, 51, 28, 0], side: [12, 16, 14, 0] },
    adult: { head: [47, 17, 23, 0], face: [48, 27, 17, 0], neck: [46, 42, 22, 0], side: [10, 20, 13, 0] },
    evolved: { head: [64, 14, 19, 12], face: [67, 22, 13, -12], neck: [63, 35, 19, 8], side: [90, 52, 12, 0] },
  },
  wood_deer: {
    egg: EGG,
    baby: { head: [53, 15, 44, 0], face: [54, 47, 48, 0], neck: [54, 66, 40, 0], side: [90, 26, 14, 0] },
    junior: { head: [64, 25, 22, 4], face: [66, 33, 25, -4], neck: [62, 48, 26, 0], side: [12, 20, 14, 0] },
    adult: { head: [55, 22, 18, 0], face: [57, 30, 14, 0], neck: [53, 40, 20, 0], side: [10, 30, 12, 0] },
    evolved: { head: [59, 22, 17, 8], face: [62, 27, 13, -8], neck: [58, 36, 18, 6], side: [90, 22, 12, 0] },
  },
  water_otter: {
    egg: { ...EGG, face: [50, 27, 40, 0] },
    baby: { head: [51, 14, 44, 0], face: [51, 48, 48, 0], neck: [51, 68, 40, 0], side: [88, 20, 14, 0] },
    junior: { head: [70, 27, 27, 6], face: [75, 37, 28, -4], neck: [68, 52, 26, 0], side: [90, 16, 13, 0] },
    adult: { head: [55, 7, 18, 0], face: [57, 13, 13, 0], neck: [53, 24, 20, 0], side: [12, 22, 12, 0] },
    evolved: { head: [63, 12, 17, 10], face: [67, 18, 13, -10], neck: [62, 29, 18, 6], side: [90, 13, 12, 0] },
  },
  earth_bear: {
    egg: EGG,
    baby: { head: [51, 14, 44, 0], face: [52, 47, 48, 0], neck: [52, 67, 40, 0], side: [88, 22, 14, 0] },
    junior: { head: [62, 19, 30, 2], face: [65, 36, 28, -3], neck: [62, 50, 30, 0], side: [12, 18, 14, 0] },
    adult: { head: [45, 13, 24, 6], face: [51, 22, 15, -8], neck: [45, 38, 24, 0], side: [10, 12, 12, 0] },
    evolved: { head: [40, 22, 20, 4], face: [44, 28, 13, -6], neck: [40, 42, 22, 0], side: [10, 12, 12, 0] },
  },
  metal_bird: {
    egg: { ...EGG, face: [50, 28, 40, 0] },
    baby: { head: [52, 20, 42, 0], face: [53, 52, 48, 0], neck: [53, 70, 40, 0], side: [90, 30, 14, 0] },
    junior: { head: [63, 26, 25, 4], face: [65, 40, 26, -4], neck: [63, 54, 26, 0], side: [12, 22, 14, 0] },
    adult: { head: [44, 18, 18, -5], face: [47, 26, 13, 0], neck: [44, 38, 20, 0], side: [10, 15, 12, 0] },
    evolved: { head: [60, 29, 16, 6], face: [62, 33, 12, -6], neck: [60, 42, 16, 0], side: [88, 72, 12, 0] },
  },
  wood_rabbit: {
    egg: { ...EGG, face: [50, 25, 40, 0] },
    baby: { head: [50, 15, 44, 0], face: [50, 47, 48, 0], neck: [51, 67, 40, 0], side: [90, 20, 14, 0] },
    junior: { head: [66, 21, 27, 4], face: [65, 33, 28, -4], neck: [63, 49, 26, 0], side: [12, 18, 14, 0] },
    adult: { head: [56, 22, 16, 8], face: [58, 29, 12, -8], neck: [55, 42, 18, 0], side: [88, 62, 12, 0] },
    evolved: { head: [63, 20, 16, 10], face: [67, 25, 12, -10], neck: [62, 35, 18, 6], side: [90, 60, 12, 0] },
  },
  water_koi: {
    egg: { ...EGG, face: [50, 19, 40, 0] },
    baby: { head: [54, 15, 44, 0], face: [56, 50, 48, 0], neck: [55, 70, 40, 0], side: [88, 25, 14, 0] },
    junior: { head: [72, 28, 23, 4], face: [73, 42, 27, -4], neck: [70, 56, 22, 0], side: [92, 15, 12, 0] },
    adult: { head: [58, 18, 16, 10], face: [57, 26, 13, -6], neck: [54, 36, 18, 0], side: [10, 18, 12, 0] },
    evolved: { head: [65, 17, 16, 10], face: [68, 22, 12, -10], neck: [63, 31, 18, 6], side: [10, 12, 12, 0] },
  },
};
export const GEAR_ANCHORS = A;
export const GEAR_ART = ART;

// 產生疊喺寵物圖上面嘅飾物（位置全部用 % ，任何大細都啱）
// 身上（心口）同背後：冇特別量度嘅，就由頸嘅位置推算（頸以下半個頸闊係心口；背後中心略高）
// 蛋同寶寶身形圓碌碌，頸好低：心口同背後另外定位
// 翼係「左右兩邊」嘅造型（中間留空俾寵物個身），所以闊度跟成張圖計，唔跟頸闊
const BACK_W = { egg: 96, baby: 98, junior: 72, adult: 66, evolved: 62 };
function bodyAnchors(anc, stage) {
  const [x, y, w, r] = anc.neck;
  if (stage === 'egg') return { body: anc.body || [x, 46, 40, 0], back: anc.back || [x, 40, 34, 0] };
  if (stage === 'baby') return { body: anc.body || [x, y + 8, 32, 0], back: anc.back || [x, 46, 36, 0] };
  return { body: anc.body || [x, y + w * 0.5, w, r], back: anc.back || [x, y + w * 0.3, w, r] };
}
export function gearOverlay(keys, species, stage, slotOf) {
  const base = A[species]?.[stage]; if (!base) return '';
  const anc = { ...base, ...bodyAnchors(base, stage) };
  return keys.map((k) => {
    const slot = slotOf(k); const it = ITEM[k]; const a = anc[it?.at || slot]; if (!a || !it || !ART[k]) return '';
    const [x, y, w, r] = a; const size = it.abs ? (BACK_W[stage] || 70) * it.size : w * it.size;
    const left = x + (it.dx || 0) * w; const top = y + (it.dy || 0) * w;
    const rot = r + (it.rot || 0);
    return `<span class="gear gear-${slot} gear-${k}" style="left:${left.toFixed(1)}%;top:${top.toFixed(1)}%;width:${size.toFixed(1)}%;transform:translate(-50%,-${Math.round(it.ay * 100)}%) rotate(${rot}deg)">${gearSVG(k)}</span>`;
  }).join('');
}
