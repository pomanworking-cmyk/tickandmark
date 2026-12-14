// 小屋背景專屬特效：加分彈窗（同埋買背景嗰陣）會飄出同場景配合嘅粒子。
// 全部用 CSS 畫（唔用 emoji），樣式喺 app.css 嘅「背景特效」部分。
const FX = {
  meadow: { name: '蝴蝶飛舞', parts: [['butterfly', 7], ['petal-w', 12]] },
  sakura: { name: '櫻花飄落', parts: [['petal', 30]] },
  beach: { name: '陽光閃閃', parts: [['glint', 18], ['bubble', 8]] },
  ocean: { name: '泡泡上升', parts: [['bubble', 26]] },
  forest: { name: '螢火蟲', parts: [['firefly', 20], ['leaf-g', 8]] },
  autumn: { name: '楓葉飄飄', parts: [['leaf', 26]] },
  snow: { name: '雪花紛飛', parts: [['snow', 40]] },
  candy: { name: '糖果彩紙', parts: [['confetti', 34]] },
  rainbow: { name: '彩虹星光', parts: [['confetti', 18], ['star', 12]] },
  night: { name: '流星閃爍', parts: [['star', 22], ['shoot', 3]] },
  space: { name: '星際流星', parts: [['star', 18], ['shoot', 4], ['planet', 3]] },
  castle: { name: '魔法光點', parts: [['magic', 26], ['star', 8]] },
  dome_sea: { name: '水母泡泡', parts: [['bubble', 24], ['glint', 6]] },
  biodome: { name: '露珠螢光', parts: [['firefly', 16], ['leaf-g', 12]] },
  lava: { name: '火花飛升', parts: [['ember', 34]] },
  robo_lab: { name: '齒輪閃光', parts: [['gear', 10], ['glint', 14]] },
  star_port: { name: '飛船流星', parts: [['shoot', 4], ['star', 18]] },
  aurora: { name: '極光雪晶', parts: [['snow', 26], ['star', 10]] },
  moon_base: { name: '月光星塵', parts: [['star', 20], ['petal-w', 10], ['planet', 2]] },
  neon_city: { name: '霓虹細雨', parts: [['rain', 34], ['magic', 10]] },
  sky_city: { name: '雲端花瓣', parts: [['petal', 22], ['glint', 10]] },
  tree_post: { name: '花瓣同螢火', parts: [['petal', 18], ['firefly', 12]] },
  tide_library: { name: '月光泡泡', parts: [['bubble', 18], ['star', 10]] },
  lily_garden: { name: '露珠螢光', parts: [['petal-w', 16], ['firefly', 14]] },
  lantern_pond: { name: '花燈點點', parts: [['ember', 16], ['firefly', 12]] },
  star_hill: { name: '觀星流星', parts: [['star', 20], ['shoot', 4]] },
};
export const fxName = (key) => FX[key]?.name || '';

export function sceneFX(key, host) {
  const spec = FX[key]; if (!spec || !host) return null;
  const reduce = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const layer = document.createElement('div'); layer.className = 'fx-layer'; layer.dataset.scene = key; layer.setAttribute('aria-hidden', 'true');
  const r = Math.random;
  for (const [type, n] of spec.parts) {
    for (let i = 0; i < (reduce ? Math.ceil(n / 5) : n); i++) {
      const p = document.createElement('i'); p.className = `fx fx-${type}`;
      p.style.cssText = `--x:${(r() * 100).toFixed(1)}%;--y:${(r() * 100).toFixed(1)}%;--d:${(1.6 + r() * 1.6).toFixed(2)}s;--delay:${(r() * 0.9).toFixed(2)}s;`
        + `--s:${(0.6 + r() * 0.8).toFixed(2)};--sway:${((r() - 0.5) * 140).toFixed(0)}px;--rot:${(r() * 360).toFixed(0)}deg;--hue:${Math.floor(r() * 360)}`;
      layer.appendChild(p);
    }
  }
  host.appendChild(layer);
  setTimeout(() => layer.remove(), 5200);
  return layer;
}
