// 介面共用工具：轉義、提示、確認、寵物頭像、加分祝賀。
import { petImageUrl, petLabel, progressInfo, STAGE_LABELS, speciesByKey, accessoryByKey } from '../shared/pet-logic.js';
import { backdropSVG } from './backdrops.js';
import { sceneFX } from './bg-fx.js';

export const ASSET_BASE = globalThis.TM_ASSET_BASE || '';
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const fmtDate = (iso) => { if (!iso) return ''; const d = new Date(iso); return `${d.getMonth() + 1}月${d.getDate()}日`; };
export const fmtTime = (iso) => { const d = new Date(iso); return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
export const signed = (n) => (n > 0 ? `+${n}` : `${n}`);

export const ICON = {
  tick: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
};

// 圖片載入失敗時，顯示該品種顏色的圓形及名稱（仍是同一品種，不會換成別的寵物）
// （用事件捕捉，不用 inline onerror，因伺服器 CSP 禁止 inline script）
document.addEventListener('error', (e) => {
  const img = e.target; if (!(img instanceof HTMLImageElement)) return;
  const box = img.closest('.avatar'); const sp = speciesByKey[box?.dataset.species];
  if (!box || !sp) return;
  box.innerHTML = `<span class="initial" style="border-style:solid;border-color:${sp.color};color:${sp.color};font-size:calc(var(--size,72px)*.2)">${esc(sp.name)}</span>`;
}, true);

// ---------- 寵物頭像：全站只用這一個函數 ----------
// 有寵物 → 依 StudentPet.species_key + stage 取圖；未派蛋 → 姓名首字。
// 寵物小屋背景：學生用緊嘅一幅（冇就唔畫）
export function backdropKey(gear) {
  let keys = []; try { keys = Array.isArray(gear) ? gear : JSON.parse(gear || '[]'); } catch { keys = []; }
  return keys.find(k => accessoryByKey[k]) || '';
}
export function avatar(student, size) {
  const style = size ? ` style="--size:${typeof size === 'number' ? size + 'px' : size}"` : '';
  const pet = student?.pet;
  if (!pet) {
    return `<span class="avatar" data-student="${student?.id ?? ''}" data-species="none" data-stage="none"${style}><span class="initial" aria-label="${esc(student?.name)}（未派蛋）">${esc((student?.name || '?').slice(-1))}</span></span>`;
  }
  if (pet.student_record_id !== student.id) throw new Error('寵物與學生對應錯誤'); // 防止錯配
  // 冰封中（欠交功課太耐）：變灰並加鎖頭；小屋背景放喺寵物後面（唔改寵物原圖）
  const bg = backdropKey(student.gear);
  return `<span class="avatar${pet.locked ? ' locked' : ''}${bg ? ' has-bg' : ''}" data-student="${student.id}" data-species="${pet.species_key}" data-stage="${pet.stage}"${pet.locked ? ' data-locked="1"' : ''}${bg ? ` data-bg="${bg}"` : ''}${style}>${bg ? `<span class="bg-scene">${backdropSVG(bg)}</span>` : ''}<span class="pf"><img src="${petImageUrl(pet, ASSET_BASE)}" alt="${esc(petLabel(pet))}${pet.locked ? '（冰封中）' : ''}" draggable="false"></span>${pet.locked ? '<span class="lock-badge" aria-hidden="true">🔒</span>' : ''}</span>`;
}
// 圖鑑用：品種＋階段（不屬於任何學生）
export function dexImage(species_key, stage, extraClass = '') {
  return `<span class="avatar ${extraClass}" data-species="${species_key}" data-stage="${stage}"><span class="pf"><img src="${petImageUrl({ species_key, stage }, ASSET_BASE)}" alt="${esc(speciesByKey[species_key].name + STAGE_LABELS[stage])}"></span></span>`;
}
export function xpBar(pet, thresholds) {
  if (!pet) return '';
  const p = progressInfo(pet, thresholds);
  return `<div class="xpbar" title="XP ${pet.xp}"><i style="width:${p.pct}%"></i></div>`;
}
export function petStatus(pet, thresholds) {
  if (!pet) return '未派蛋';
  const p = progressInfo(pet, thresholds);
  return p.next ? `${petLabel(pet)} · XP ${pet.xp}／${p.need}` : `${petLabel(pet)} · XP ${pet.xp}（已完全進化）`;
}

// ---------- 提示 ----------
export function toast(msg, { error = false, action, actionLabel, ms = 3200 } = {}) {
  let box = $('.toasts'); if (!box) { box = document.createElement('div'); box.className = 'toasts'; box.setAttribute('role', 'status'); document.body.appendChild(box); }
  const t = document.createElement('div'); t.className = 'toast' + (error ? ' err' : '');
  t.innerHTML = `<span style="flex:1">${esc(msg)}</span>`;
  if (action) { const b = document.createElement('button'); b.className = 'btn'; b.textContent = actionLabel; b.onclick = () => { t.remove(); action(); }; t.appendChild(b); }
  box.appendChild(t); while (box.children.length > 2) box.firstElementChild.remove(); setTimeout(() => t.remove(), action ? ms + 3000 : ms);
}

// ---------- 對話框（不使用 alert/confirm） ----------
export function openDialog(html, { full = false, onClose } = {}) {
  const d = document.createElement('dialog'); if (full) d.className = 'full';
  d.innerHTML = `<div class="sheet" tabindex="-1" autofocus>${html}</div>`;
  document.body.appendChild(d);
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); if (e.target.closest('[data-close]')) d.close(); });
  d.addEventListener('close', () => { d.remove(); onClose?.(); });
  d.showModal();
  return d;
}
export function confirmBox(message, { ok = '確定', danger = false } = {}) {
  return new Promise((resolve) => {
    let answered = false;
    const d = openDialog(`<p style="font-size:1.05rem;margin:4px 0 18px">${esc(message)}</p>
      <div class="row" style="justify-content:flex-end"><button class="btn" data-close>取消</button><button class="btn ${danger ? 'primary' : 'blue'}" data-ok>${esc(ok)}</button></div>`,
      { onClose: () => { if (!answered) resolve(false); } });
    d.querySelector('[data-ok]').onclick = () => { answered = true; resolve(true); d.close(); };
  });
}

// ---------- 加分祝賀彈窗 ----------
const stageWord = (from, to) => (from === 'egg' ? '孵化了！' : `進化成${STAGE_LABELS[to]}！`);
export function celebrate(results, { label, thresholds, quick = false, fed = new Set(), remind = new Map() }) {
  const pos = results.filter(r => r.delta > 0);
  if (!pos.length) return showDeduction(results, { label, quick });
  document.querySelector('.celebrate')?.remove();
  const el = document.createElement('div'); el.className = 'celebrate'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '加分');
  let inner;
  if (pos.length === 1) {
    const r = pos[0]; const st = { id: r.student_id, name: r.name, pet: r.pet, gear: r.gear };
    const before = r.pet ? { ...r.pet, xp: r.pet.xp - r.xp_gained, stage: r.stage_before || r.pet.stage } : null;
    const pb = before ? progressInfo(before, thresholds).pct : 0;
    const pa = r.pet ? progressInfo(r.pet, thresholds) : null;
    // 孵化／進化：舊樣震動 → 閃光 → 新樣彈出（新樣放第一個，方便核對）
    const evo = r.leveled_up && r.pet && r.stage_before;
    inner = `<div class="cele-card${evo ? ' evolving' : ''}" data-cele-student="${r.student_id}">
      ${evo ? `<div class="evo-stage"><span class="evo-rays"></span>${avatar(st)}${dexImage(r.pet.species_key, r.stage_before, 'evo-old')}<span class="evo-flash"></span></div>` : avatar(st)}
      ${r.pet?.locked ? '<div class="fed-bubble lock">好凍呀…我被冰封咗 🥶</div>' : ''}
      ${!r.pet?.locked && fed.has(r.student_id) ? `<div class="fed-bubble">${r.pet?.stage === 'egg' ? '好暖呀，多謝主人！🥰' : '多謝主人！我食飽喇～😋'}</div>` : ''}
      <div class="who">${esc(r.name)}</div>
      <div class="delta num">+${r.delta}</div>
      <div class="what">${esc(label || '')}</div>
      ${r.pet ? `<div class="xpline"><span>${esc(petLabel(r.pet))}${r.pet.nickname ? `「${esc(r.pet.nickname)}」` : ''}</span><span class="num">XP ${r.pet.xp}${pa.next ? '／' + pa.need : ''}</span></div>
        <div class="xpbar"><i style="width:${r.leveled_up ? 0 : pb}%" data-to="${pa.pct}"></i></div>` : '<div class="muted small" style="margin-top:8px">未派蛋，派蛋後的加分才會成為寵物 XP</div>'}
      ${r.leveled_up ? `<div class="levelup">${esc(stageWord(r.stage_before, r.stage_after))}</div>` : ''}
      ${r.pet?.locked ? '<div class="lock-line">🔒 寵物冰封中：分數照加，但暫時唔會長大。交齊功課、答啱老師一條問題就可以解鎖！</div>' : ''}
      ${remind.get(r.student_id) ? `<div class="remind-line">${esc(remind.get(r.student_id))}</div>` : ''}
    </div>`;
  } else {
    inner = `<div class="cele-card" style="width:min(640px,100%)">
      <div class="delta num">+${pos[0].delta}</div><div class="what">${esc(label || '')} · ${pos.length} 位同學</div>
      <div class="cele-multi">${pos.map((r, i) => `<div class="m" style="animation-delay:${Math.min(i, 20) * 40}ms" data-cele-student="${r.student_id}">
        ${avatar({ id: r.student_id, name: r.name, pet: r.pet, gear: r.gear })}<b>${esc(r.name)}</b>${r.pet?.locked ? '<span class="lv lock">冰封中 🔒</span>' : fed.has(r.student_id) ? '<span class="lv fed">食飽喇 😋</span>' : ''}${remind.get(r.student_id) ? '<span class="lv hw">記得交功課📕</span>' : ''}${r.leveled_up ? `<span class="lv">${esc(stageWord(r.stage_before, r.stage_after))}</span>` : ''}</div>`).join('')}</div>
    </div>`;
  }
  el.innerHTML = inner;
  document.body.appendChild(el);
  const card = el.querySelector('.cele-card');
  for (let i = 0; i < 18; i++) {
    const s = document.createElement('i'); s.className = 'spark';
    const a = (Math.PI * 2 * i) / 18; const d = 120 + Math.random() * 80;
    s.style.cssText = `left:50%;top:38%;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;background:${['var(--gold)', 'var(--accent)', 'var(--blue)', 'var(--good)'][i % 4]}`;
    card.appendChild(s);
  }
  requestAnimationFrame(() => requestAnimationFrame(() => { const bar = el.querySelector('[data-to]'); if (bar) bar.style.width = bar.dataset.to + '%'; }));
  const close = () => el.remove();
  card.addEventListener('click', close); // 背景不阻擋，老師可即時撳下一位學生
  const evolving = pos.length === 1 && pos[0].leveled_up;
  if (evolving) el.classList.add('evolve');
  // 有小屋背景：成個畫面染上場景色調，再飄出該背景嘅專屬特效（喺卡後面，唔會遮住分數）
  const bg = pos.length === 1 && !pos[0].pet?.locked ? backdropKey(pos[0].gear) : '';
  if (bg) { el.classList.add('has-scene', `scene-${bg}`); const fx = sceneFX(bg, el); if (fx) el.prepend(fx); }
  setTimeout(close, evolving ? 4800 : quick ? (pos.length === 1 ? (bg ? 2700 : 1900) : 2600) : (pos.length === 1 ? (bg ? 3200 : 2600) : 3200));
}

// 扣分：簡短的確認畫面（不灑彩紙），寵物照常顯示，不會退化
function showDeduction(results, { label, quick }) {
  if (!results.length) return;
  document.querySelector('.celebrate')?.remove();
  const el = document.createElement('div'); el.className = 'celebrate minus'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '扣分');
  const d = results[0].delta;
  el.innerHTML = results.length === 1
    ? `<div class="cele-card minus" data-cele-student="${results[0].student_id}">${avatar({ id: results[0].student_id, name: results[0].name, pet: results[0].pet }, 120)}
        <div class="who">${esc(results[0].name)}</div><div class="delta num">${d}</div><div class="what">${esc(label || '')}</div>
        <div class="muted small" style="margin-top:6px">現有 ${results[0].score} 分 · 寵物不會因扣分退化</div></div>`
    : `<div class="cele-card minus" style="width:min(560px,100%)"><div class="delta num">${d}</div><div class="what">${esc(label || '')} · ${results.length} 位同學</div>
        <div class="cele-multi">${results.map(r => `<div class="m" data-cele-student="${r.student_id}">${avatar({ id: r.student_id, name: r.name, pet: r.pet, gear: r.gear })}<b>${esc(r.name)}</b></div>`).join('')}</div></div>`;
  document.body.appendChild(el);
  const card = el.querySelector('.cele-card'); const close = () => el.remove();
  card.addEventListener('click', close);
  setTimeout(close, quick ? 1500 : 2000);
}
