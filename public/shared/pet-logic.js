// Tick and Mark — 寵物系統共用邏輯（伺服器、瀏覽器、測試共用同一份）
// 規則：StudentPet 是學生寵物的唯一資料來源；畫面只可經 petImageUrl() 取圖。

export const STAGES = ['egg', 'baby', 'junior', 'adult', 'evolved'];
export const STAGE_LABELS = { egg: '蛋', baby: '寶寶', junior: '少年', adult: '成年', evolved: '進化' };

export const SPECIES = [
  { key: 'fire_fox',    name: '火狐狸', element: '火', color: '#e8553d' },
  { key: 'metal_cat',   name: '金貓',   element: '金', color: '#d99a1e' },
  { key: 'wood_deer',   name: '木鹿',   element: '木', color: '#5a9a3a' },
  { key: 'water_otter', name: '水獺',   element: '水', color: '#2f86c9' },
  { key: 'earth_bear',  name: '土熊',   element: '土', color: '#a86a2c' },
  { key: 'metal_bird',  name: '金鳥',   element: '金', color: '#c99419' },
  { key: 'wood_rabbit', name: '木兔',   element: '木', color: '#e07a8f' },
  { key: 'water_koi',   name: '水錦鯉', element: '水', color: '#3156c4' },
  // 🌙 星夜系列（老師提供嘅圖，2026-12 加入）
  { key: 'comet_squirrel', name: '彗尾飛鼠', element: '星', color: '#e0a11b', series: 'starry' },
  { key: 'ink_whale',      name: '墨潮鯨',   element: '星', color: '#2b3f8f', series: 'starry' },
  { key: 'lily_hedgehog',  name: '鈴蘭刺蝟', element: '星', color: '#9a7fd1', series: 'starry' },
  { key: 'wick_axolotl',   name: '燈芯螈',   element: '星', color: '#ee7a6a', series: 'starry' },
  { key: 'moon_moth',      name: '月帆蛾',   element: '星', color: '#4fb39a', series: 'starry' },
];
export const SPECIES_KEYS = SPECIES.map(s => s.key);
export const speciesByKey = Object.fromEntries(SPECIES.map(s => [s.key, s]));

// 達到某階段所需的累積寵物 XP（老師可改）。egg 永遠是 0。
export const DEFAULT_THRESHOLDS = { baby: 5, junior: 20, adult: 50, evolved: 100 };

export function normalizeThresholds(t) {
  const out = { ...DEFAULT_THRESHOLDS };
  for (const k of ['baby', 'junior', 'adult', 'evolved']) {
    const v = Number(t?.[k]);
    if (Number.isFinite(v) && v >= 1) out[k] = Math.round(v);
  }
  // 門檻必須遞增
  if (!(out.baby < out.junior && out.junior < out.adult && out.adult < out.evolved)) {
    throw new Error('升級門檻必須由小至大：孵化 < 少年 < 成年 < 進化');
  }
  return out;
}

export function stageIndex(stage) {
  const i = STAGES.indexOf(stage);
  if (i < 0) throw new Error(`未知階段：${stage}`);
  return i;
}

export function stageForXp(xp, thresholds = DEFAULT_THRESHOLDS) {
  let s = 'egg';
  for (const k of ['baby', 'junior', 'adult', 'evolved']) if (xp >= thresholds[k]) s = k;
  return s;
}

// 寵物階段只會前進，不會倒退（扣分或撤銷都不會令寵物退化）
export function nextStage(currentStage, xp, thresholds) {
  const byXp = stageForXp(xp, thresholds);
  return stageIndex(byXp) > stageIndex(currentStage) ? byXp : currentStage;
}

// 一筆分數事件可否計入寵物 XP：
//  - 必須是正向加分（delta > 0）且屬於課堂加分（kind = 'point'）
//  - 必須在派蛋之後才產生（event.id > pet.baseline_event_id）
//  - 未被撤銷，且未曾入帳（ledger 唯一鍵另外保證）
export function isXpEligible(event, pet) {
  if (!pet) return false;
  if (event.student_id !== pet.student_record_id) return false;
  if (event.kind !== 'point') return false;
  if (!(event.delta > 0)) return false;
  if (event.undone_at) return false;
  return event.id > pet.baseline_event_id;
}

export function progressInfo(pet, thresholds = DEFAULT_THRESHOLDS) {
  const i = stageIndex(pet.stage);
  if (i === STAGES.length - 1) return { next: null, need: 0, pct: 100 };
  const next = STAGES[i + 1];
  const prevNeed = i === 0 ? 0 : thresholds[pet.stage];
  const need = thresholds[next];
  const pct = Math.max(0, Math.min(100, Math.round(((pet.xp - prevNeed) / (need - prevNeed)) * 100)));
  return { next, need, remaining: Math.max(0, need - pet.xp), pct };
}

// 唯一的取圖函數。沒有寵物 → null（顯示姓名縮寫）；資料錯誤 → 直接拋錯，絕不改用其他品種。
export function petImageUrl(pet, base = '') {
  if (!pet) return null;
  if (!speciesByKey[pet.species_key]) throw new Error(`未知品種：${pet.species_key}`);
  stageIndex(pet.stage);
  const path = `assets/pets/${pet.species_key}/${pet.stage}.webp`;
  const embedded = globalThis.TM_PET_IMAGES?.[path]; // 預覽版：圖片已內嵌在頁面
  return embedded || `${base}${path}`;
}

export function petLabel(pet) {
  if (!pet) return '未派蛋';
  const sp = speciesByKey[pet.species_key];
  return pet.stage === 'egg' ? `${sp.name}蛋` : `${sp.name}${STAGE_LABELS[pet.stage]}`;
}

// 平均分配品種（全班派蛋時用），以已有數量最少者優先
export function balancedSpecies(count, existingCounts = {}, rand = Math.random) {
  const counts = Object.fromEntries(SPECIES_KEYS.map(k => [k, existingCounts[k] || 0]));
  const out = [];
  for (let n = 0; n < count; n++) {
    const min = Math.min(...Object.values(counts));
    const pool = SPECIES_KEYS.filter(k => counts[k] === min);
    const pick = pool[Math.floor(rand() * pool.length)];
    counts[pick]++; out.push(pick);
  }
  return out;
}

// ---------- 肚餓提示 ----------
// 由「最後一次因加分得到 XP」（未有則派蛋日）起計，只數星期一至五（周末唔計），
// 超過 days 個上課日 → 1（肚餓），超過 2×days → 2（好肚餓，要主人幫忙）。days = 0 代表關閉。
export function schoolDaysBetween(fromIso, now = new Date()) {
  const a = new Date(fromIso); a.setHours(0, 0, 0, 0);
  const b = new Date(now); b.setHours(0, 0, 0, 0);
  let n = 0;
  for (const d = new Date(a); d < b; d.setDate(d.getDate() + 1)) {
    const next = new Date(d); next.setDate(next.getDate() + 1);
    if (next.getDay() !== 0 && next.getDay() !== 6) n++;
  }
  return n;
}
export function hungerLevel(pet, days = 3, now = new Date()) {
  if (!pet || !days) return 0;
  const since = pet.last_fed_at || pet.assigned_at;
  if (!since) return 0;
  const n = schoolDaysBetween(since, now);
  return n >= days * 2 ? 2 : n >= days ? 1 : 0;
}
export function hungerMessage(pet, level) {
  if (!level) return '';
  const egg = pet.stage === 'egg';
  if (level === 1) return egg ? '好凍呀，想主人陪下我～' : '我有啲肚餓呀～';
  return egg ? '我好凍呀！主人快啲幫我孵化啦！' : '好肚餓呀！主人幫幫我！';
}

// ---------- 欠交功課冰封（寵物變灰，老師問一條問題後解鎖） ----------
// 日子一律用香港日期計（伺服器喺外國都一樣），週末唔計。
export const DEFAULT_LOCK_DAYS = 3;
const HK_FMT = typeof Intl !== 'undefined' ? new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Hong_Kong', year: 'numeric', month: '2-digit', day: '2-digit' }) : null;
export function hkDate(v) {
  if (!v) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
  const d = v instanceof Date ? v : new Date(v); if (Number.isNaN(d.getTime())) return null;
  return HK_FMT ? HK_FMT.format(d) : d.toISOString().slice(0, 10);
}
// 由 dateStr 起計第 n 個上課日（星期一至五）的日期
export function addSchoolDays(dateStr, n) {
  const d = new Date(dateStr + 'T00:00:00Z'); let k = 0;
  while (k < n) { d.setUTCDate(d.getUTCDate() + 1); const w = d.getUTCDay(); if (w !== 0 && w !== 6) k++; }
  return d.toISOString().slice(0, 10);
}
// rows：該學生曾被記「欠交」的功課 [{ status, since（記欠交時間）, until（改為已交的時間）, updated_at, title }]
// 欠交超過 days 個上課日仍未交（或過咗期限先交）就冰封；老師解鎖（unlocked_at）之後，只有新到期的欠交先會再冰封。
export function lockInfo(pet, rows, days = DEFAULT_LOCK_DAYS, now = new Date()) {
  const none = { locked: false, titles: [] };
  if (!pet || !days || !Array.isArray(rows) || !rows.length) return none;
  const today = hkDate(now); const unlock = hkDate(pet.unlocked_at);
  const titles = [];
  for (const r of rows) {
    if (r.status === 'excused') continue; // 豁免唔計
    const start = hkDate(r.since || r.updated_at); if (!start) continue;
    const lockDate = addSchoolDays(start, days);
    const hit = r.status === 'missing' ? today >= lockDate : !!(r.until && hkDate(r.until) >= lockDate);
    if (hit && (!unlock || lockDate > unlock)) titles.push(r.title);
  }
  return titles.length ? { locked: true, titles } : none;
}

// ---------- 寵物小屋背景（用可用分數購買；一次用一幅，屬於學生，換新蛋都保留） ----------
// 沿用「飾物」嘅資料表同 API（slot 一律係 bg）。舊飾物已停用，啟動時會自動退分（見 server/db-common.js）。
export const ACCESSORIES = [
  // ✨ 科幻系列（老師自己 gen 嘅背景圖，放喺 public/assets/backdrops/）
  { key: 'dome_sea', name: '海底圓頂城', icon: '🫧', slot: 'bg', cost: 30, series: 'scifi', img: true },
  { key: 'biodome', name: '生態溫室', icon: '🌿', slot: 'bg', cost: 30, series: 'scifi', img: true },
  { key: 'lava', name: '熔岩星球', icon: '🌋', slot: 'bg', cost: 35, series: 'scifi', img: true },
  { key: 'robo_lab', name: '機械人工作室', icon: '⚙️', slot: 'bg', cost: 35, series: 'scifi', img: true },
  { key: 'star_port', name: '星際港口', icon: '🛸', slot: 'bg', cost: 35, series: 'scifi', img: true },
  { key: 'aurora', name: '極光水晶星球', icon: '💎', slot: 'bg', cost: 40, series: 'scifi', img: true },
  { key: 'moon_base', name: '月球基地', icon: '🌍', slot: 'bg', cost: 40, series: 'scifi', img: true },
  { key: 'neon_city', name: '霓虹夜城', icon: '🌃', slot: 'bg', cost: 40, series: 'scifi', img: true },
  { key: 'sky_city', name: '天空之城', icon: '🏰', slot: 'bg', cost: 45, series: 'scifi', img: true },
  // 🌙 星夜系列（同星夜寵物一套，fit = 最夾嘅寵物）
  { key: 'tree_post', name: '樹頂郵局', icon: '📮', slot: 'bg', cost: 35, series: 'starry', img: true, fit: 'comet_squirrel' },
  { key: 'tide_library', name: '潮汐圖書館', icon: '📚', slot: 'bg', cost: 35, series: 'starry', img: true, fit: 'ink_whale' },
  { key: 'lily_garden', name: '鈴蘭露園', icon: '🌼', slot: 'bg', cost: 35, series: 'starry', img: true, fit: 'lily_hedgehog' },
  { key: 'lantern_pond', name: '花燈池塘', icon: '🏮', slot: 'bg', cost: 35, series: 'starry', img: true, fit: 'wick_axolotl' },
  { key: 'star_hill', name: '山丘觀星台', icon: '🔭', slot: 'bg', cost: 35, series: 'starry', img: true, fit: 'moon_moth' },
  // 🎨 經典系列（程式畫嘅向量背景，喺 public/js/backdrops.js）
  { key: 'meadow', name: '草地小屋', icon: '🏡', slot: 'bg', cost: 10 },
  { key: 'sakura', name: '櫻花樹下', icon: '🌸', slot: 'bg', cost: 15 },
  { key: 'beach', name: '金色沙灘', icon: '🏖️', slot: 'bg', cost: 15 },
  { key: 'ocean', name: '海底世界', icon: '🐚', slot: 'bg', cost: 20 },
  { key: 'forest', name: '森林小徑', icon: '🌳', slot: 'bg', cost: 20 },
  { key: 'autumn', name: '秋日楓葉', icon: '🍁', slot: 'bg', cost: 20 },
  { key: 'snow', name: '雪花冬日', icon: '❄️', slot: 'bg', cost: 25 },
  { key: 'candy', name: '糖果王國', icon: '🍭', slot: 'bg', cost: 25 },
  { key: 'rainbow', name: '彩虹雲朵', icon: '🌈', slot: 'bg', cost: 30 },
  { key: 'night', name: '星空夜晚', icon: '🌙', slot: 'bg', cost: 30 },
  { key: 'space', name: '太空探險', icon: '🪐', slot: 'bg', cost: 40 },
  { key: 'castle', name: '魔法城堡', icon: '🏰', slot: 'bg', cost: 40 },
];
export const accessoryByKey = Object.fromEntries(ACCESSORIES.map(a => [a.key, a]));

// 每班可以自訂背景價錢：classes.bg_prices 只記低同預設唔同嘅價錢，例如 {"lava": 20}
export const MAX_BG_PRICE = 999;
export function normalizeBgPrices(input) {
  const out = {};
  if (!input || typeof input !== 'object') return out;
  for (const [k, v] of Object.entries(input)) {
    const item = accessoryByKey[k]; if (!item) continue; // 已移除嘅背景：略過
    const n = Number(v);
    if (!Number.isInteger(n) || n < 1 || n > MAX_BG_PRICE) throw new Error(`「${item.name}」嘅價錢要係 1 至 ${MAX_BG_PRICE} 分`);
    if (n !== item.cost) out[k] = n;
  }
  return out;
}
export function parseBgPrices(json) { try { return normalizeBgPrices(JSON.parse(json || '{}')); } catch { return {}; } }
export const bgPrice = (key, custom = {}) => custom[key] ?? accessoryByKey[key]?.cost;
export const bgPriceTable = (custom = {}) => Object.fromEntries(ACCESSORIES.map(a => [a.key, bgPrice(a.key, custom)]));

// ---------- 開始課堂：每日主題（老師自己輸入；effect 可選「今日唔扣分」） ----------
export const THEME_EFFECTS = { '': '無特別規則', no_deduct: '今日老師唔扣分' };
export const DEFAULT_THEMES = [
  ['加分狂熱日：表現好就不停加分！', ''],
  ['老師今日唔扣分 😇', 'no_deduct'],
  ['安靜小勇士：全堂保持安靜有獎', ''],
  ['小組合作日：幫到組員就加分', ''],
  ['舉手達人：主動舉手答問題加分', ''],
  ['寵物開心日：交齊功課，寵物同你一齊慶祝', ''],
];
