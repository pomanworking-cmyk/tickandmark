// 資料庫共用：建立資料表、舊資料庫升級。適用於本機 SQLite 及 Turso（libSQL）。
import { SCHEMA } from './schema.js';

export function splitSql(sql) {
  return sql.split('\n').map(l => l.replace(/--.*$/, '')).join('\n')
    .split(';').map(s => s.trim()).filter(Boolean);
}

const UPGRADES = [
  ['classes', 'seat_cols', 'INTEGER NOT NULL DEFAULT 6'],
  ['settings', 'hunger_days', 'INTEGER NOT NULL DEFAULT 3'],
  ['students', 'seat_row', 'INTEGER'],
  ['students', 'seat_col', 'INTEGER'],
  ['teachers', 'is_admin', 'INTEGER NOT NULL DEFAULT 0'],
  ['teachers', 'last_login_at', 'TEXT'],
  ['teachers', 'last_seen_at', 'TEXT'],
  ['settings', 'lock_days', 'INTEGER NOT NULL DEFAULT 3'],
  ['homework_submissions', 'missing_since', 'TEXT'],
  ['homework_submissions', 'missing_until', 'TEXT'],
  ['student_pets', 'unlocked_at', 'TEXT'],
  ['classes', 'thresholds', 'TEXT'],
  ['classes', 'bg_prices', 'TEXT'],
];

export async function initSchema(db) {
  // 先升級舊表（加欄位），再建立缺少的表及索引。一次查詢讀取全部現有欄位，減少雲端冷啟動時間。
  let existing;
  try {
    const rows = await db.all("SELECT m.name AS t, p.name AS c FROM sqlite_master m JOIN pragma_table_info(m.name) p WHERE m.type = 'table'");
    existing = new Set(rows.map(r => `${r.t}.${r.c}`)); const tables = new Set(rows.map(r => r.t));
    for (const [t, c, def] of UPGRADES) if (tables.has(t) && !existing.has(`${t}.${c}`)) await db.run(`ALTER TABLE ${t} ADD COLUMN ${c} ${def}`);
  } catch {
    // 後備：逐個表檢查
    const has = async (t) => !!(await db.get("SELECT 1 AS x FROM sqlite_master WHERE type = 'table' AND name = ?", t));
    const cols = async (t) => (await db.all(`PRAGMA table_info(${t})`)).map(c => c.name);
    for (const [t, c, def] of UPGRADES) if ((await has(t)) && !(await cols(t)).includes(c)) await db.run(`ALTER TABLE ${t} ADD COLUMN ${c} ${def}`);
  }
  const stmts = splitSql(SCHEMA);
  if (db.execMany) await db.execMany(stmts); else for (const stmt of stmts) await db.run(stmt);
  await dropSpeciesCheck(db, stmts);
}

// 舊資料庫：student_pets 同 pet_collection 嘅 species_key 有寫死 8 個品種嘅 CHECK，加新品種會被拒絕。
// SQLite 唔可以直接改 CHECK，要重建資料表。全部喺同一個交易入面做：
//  - 寵物 id 保持不變；pet_xp_ledger（XP 入帳紀錄）先備份，重建後原樣放返
//  - 無論外鍵檢查開定關都得出同一個結果；中途出錯會成個回滾，資料唔會變
const PET_COLS = 'id, teacher_id, student_record_id, species_key, stage, xp, baseline_event_id, nickname, accessories, assigned_at, hatched_at, unlocked_at, updated_at';
const COLL_COLS = 'id, teacher_id, student_record_id, species_key, nickname, xp, assigned_at, hatched_at, completed_at';
const LEDGER_COLS = 'score_event_id, pet_id, xp, stage_before, stage_after, reversed_at';
const hasOldCheck = async (db, table) => /fire_fox/.test((await db.get("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = ?", table))?.sql || '');
export async function dropSpeciesCheck(db, stmts = splitSql(SCHEMA)) {
  if (!(await hasOldCheck(db, 'student_pets')) && !(await hasOldCheck(db, 'pet_collection'))) return false;
  const def = (table) => stmts.find(x => new RegExp(`^CREATE TABLE IF NOT EXISTS ${table}\\s*\\(`).test(x)).replace(`IF NOT EXISTS ${table}`, `${table}__new`);
  const indexes = stmts.filter(x => /^CREATE (UNIQUE )?INDEX/.test(x) && / ON (student_pets|pet_collection)\(/.test(x));
  return db.tx(async () => {
    const pets = await hasOldCheck(db, 'student_pets'); const coll = await hasOldCheck(db, 'pet_collection'); // 交易入面再檢查一次（另一個實例可能啱啱做完）
    const q = [];
    if (pets) q.push(
      ['DROP TABLE IF EXISTS pet_xp_ledger__bak'],
      [`CREATE TABLE pet_xp_ledger__bak AS SELECT ${LEDGER_COLS} FROM pet_xp_ledger`],
      ['DROP TABLE IF EXISTS student_pets__new'],
      [def('student_pets')],
      [`INSERT INTO student_pets__new (${PET_COLS}) SELECT ${PET_COLS} FROM student_pets WHERE student_record_id IN (SELECT id FROM students) AND teacher_id IN (SELECT id FROM teachers)`],
      ['DROP TABLE student_pets'],
      ['ALTER TABLE student_pets__new RENAME TO student_pets'],
      ['DELETE FROM pet_xp_ledger'],
      [`INSERT INTO pet_xp_ledger (${LEDGER_COLS}) SELECT ${LEDGER_COLS} FROM pet_xp_ledger__bak WHERE pet_id IN (SELECT id FROM student_pets) AND score_event_id IN (SELECT id FROM score_events)`],
      ['DROP TABLE pet_xp_ledger__bak']);
    if (coll) q.push(
      ['DROP TABLE IF EXISTS pet_collection__new'],
      [def('pet_collection')],
      [`INSERT INTO pet_collection__new (${COLL_COLS}) SELECT ${COLL_COLS} FROM pet_collection WHERE student_record_id IN (SELECT id FROM students) AND teacher_id IN (SELECT id FROM teachers)`],
      ['DROP TABLE pet_collection'],
      ['ALTER TABLE pet_collection__new RENAME TO pet_collection']);
    if (!q.length) return false;
    q.push(...indexes.map(x => [x]));
    await db.batch(q);
    return true;
  });
}

// 已停用嘅商品（例如舊飾物）：自動退回分數並刪除，學生唔會蝕分。每次冷啟動都安全（冇嘢做就乜都唔改）。
export async function retireItems(db, validKeys) {
  if (!validKeys.length) return;
  const q = validKeys.map(() => '?').join(',');
  const old = await db.get(`SELECT COUNT(*) AS n FROM student_accessories WHERE item_key NOT IN (${q})`, ...validKeys);
  if (!old?.n) return;
  await db.tx(() => db.batch([
    [`UPDATE redemptions SET undone_at = ? WHERE undone_at IS NULL AND id IN (SELECT redemption_id FROM student_accessories WHERE item_key NOT IN (${q}))`, new Date().toISOString(), ...validKeys],
    [`DELETE FROM student_accessories WHERE item_key NOT IN (${q})`, ...validKeys]]));
}
