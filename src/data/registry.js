// Một cửa duy nhất cho mọi số liệu: DATA = gốc + ghi đè (overrides.json rồi tới Admin trên máy).
import { BASE, ELEMENTS } from './base.js';
export { ELEMENTS };
const clone = o => JSON.parse(JSON.stringify(o));
export const DATA = clone(BASE);
const SHIPPED = {}; const LOCAL = {}; const undo = []; const subs = new Set();
export const onChange = f => { subs.add(f); return () => subs.delete(f); };
const fire = p => subs.forEach(f => f(p));

// nhãn + khoảng cho từng trường: [tên, min, max, bước]
export const FIELD = {
  hp: ['Máu', 1, 999999, 50], atk: ['Công', 0, 99999, 5], def: ['Thủ', 0, 9999, 5], crit: ['Tỉ lệ chí mạng', 0, 1, 0.01], critDmg: ['Sát thương chí mạng', 1, 10, 0.05], acc: ['Chính xác', 0, 2, 0.01], eva: ['Né tránh', 0, 0.9, 0.01], speed: ['Tốc độ', 0, 900, 5],
  mul: ['Hệ số sát thương', 0, 50, 0.05], cd: ['Hồi chiêu (s)', 0, 120, 0.5], dur: ['Thời gian ra chiêu (s)', 0.1, 5, 0.02], kb: ['Đẩy lùi', 0, 1500, 10], lift: ['Hất tung', 0, 1200, 10], stun: ['Khựng khi trúng (s)', 0, 5, 0.02], statusT: ['Thời gian hiệu ứng (s)', 0, 30, 0.1], dash: ['Tốc độ lao', 0, 1500, 10], step: ['Bước tới', 0, 600, 5],
  shots: ['Số ám khí', 1, 40, 1], spread: ['Độ xòe', 0, 3, 0.05], shotV: ['Tốc độ đạn', 50, 1500, 10], shotLife: ['Thời gian bay (s)', 0.1, 5, 0.05], traps: ['Số bẫy', 1, 12, 1], trapLife: ['Bẫy tồn tại (s)', 1, 60, 1], dot: ['Độc mỗi giây (x công)', 0, 5, 0.02], slowT: ['Làm chậm (s)', 0, 30, 0.1],
  buffT: ['Buff kéo dài (s)', 0, 120, 0.5], buffAcc: ['+ Chính xác', 0, 3, 0.05], buffDef: ['+ Thủ', 0, 5, 0.05], buffAtk: ['+ Công', 0, 5, 0.05], buffSpeed: ['+ Tốc độ', 0, 3, 0.05], buffLeech: ['+ Hút máu', 0, 1, 0.01], clone: ['Số phân thân đánh theo', 0, 6, 1], burn: ['Thêm sát thương lên kẻ đang bỏng', 0, 5, 0.01], stack: ['Bỏng cộng dồn tối đa (lớp)', 0, 20, 1], fire: ['Số cột lửa sau cú bổ', 0, 30, 1], fireMul: ['Hệ số mỗi cột lửa', 0, 20, 0.05], heal: ['Hồi máu (tỉ lệ)', 0, 1, 0.01], shield: ['Khiên (tỉ lệ máu)', 0, 3, 0.01], shieldT: ['Khiên kéo dài (s)', 0, 60, 0.5], radius: ['Bán kính', 5, 900, 5],
  rage: ['Nộ cần', 0, 100, 5], spin: ['Thời gian xoáy (s)', 0.1, 6, 0.1], tick: ['Nhịp gây sát thương (s)', 0.03, 10, 0.01], slam: ['Hệ số đòn kết', 0, 50, 0.1], pull: ['Lực hút', 0, 900, 10], stealth: ['Ẩn thân (s)', 0, 20, 0.1], back: ['Lùi lại', 0, 600, 10], decoyT: ['Hình nhân tồn tại (s)', 0, 20, 0.1], decoyMul: ['Hình nhân nổ (hệ số)', 0, 20, 0.1], needles: ['Số châm', 1, 200, 1], swords: ['Số kiếm', 1, 80, 1], reach: ['Tầm với', 5, 900, 5],
  sight: ['Tầm nhìn', 0, 2000, 10], range: ['Tầm đánh', 5, 900, 5], wind: ['Báo trước (s)', 0, 5, 0.05], rest: ['Nghỉ giữa đòn (s)', 0, 20, 0.1], exp: ['Kinh nghiệm', 0, 99999, 1], silver: ['Bạc', 0, 99999, 1], parry: ['Tỉ lệ gạt ám khí khi vung kiếm', 0, 1, 0.05], ward: ['Giảm sát thương ám khí', 0, 0.95, 0.05], weight: ['Độ lì', 0.1, 50, 0.1], w: ['Bề ngang', 8, 300, 1], h: ['Chiều cao', 8, 400, 1], n: ['Số lượng', 1, 40, 1], time: ['Thời gian (s)', 0.1, 3600, 0.1], rage2: ['Cuồng nộ giai đoạn 2', 1, 5, 0.05],
  react: ['Phản xạ (s, nhỏ = nhanh)', 0, 2, 0.01], think: ['Nhịp suy nghĩ (s)', 0.05, 2, 0.01], aggro: ['Hung hăng', 0, 1, 0.05], dodge: ['Tỉ lệ né', 0, 1, 0.02], combo: ['Nối đòn', 0, 1, 0.02], skill: ['Dùng chiêu', 0, 1, 0.02], power: ['Sức mạnh', 0.1, 10, 0.05], lv: ['Cấp', 1, 99, 1],
  gravity: ['Trọng lực', 100, 6000, 50], fallMul: ['Rơi nhanh hơn', 0.5, 4, 0.05], maxFall: ['Tốc độ rơi tối đa', 100, 1500, 10], jumpV: ['Lực nhảy', 100, 1500, 10], jump2V: ['Lực nhảy lần 2', 0, 1500, 10], jumpCut: ['Nhả phím cắt nhảy', 0, 1, 0.05], coyote: ['Nhảy trễ khi rời mép (s)', 0, 0.5, 0.01], buffer: ['Nhớ phím (s)', 0, 0.5, 0.01], accel: ['Gia tốc', 100, 9000, 50], airControl: ['Lái trên không', 0, 2, 0.05],
  dashSpeed: ['Tốc độ lướt', 50, 1500, 10], dashTime: ['Thời gian lướt (s)', 0.05, 1, 0.01], dashCd: ['Hồi lướt (s)', 0, 20, 0.1], dashInv: ['Bất tử khi lướt (s)', 0, 1, 0.01], rideMul: ['Ngựa nhanh gấp', 1, 6, 0.05], mountTime: ['Lên ngựa (s)', 0, 3, 0.05], defK: ['Hằng số phòng thủ', 10, 5000, 10], variance: ['Dao động sát thương', 0, 0.9, 0.01], elemBonus: ['Tương khắc', 0, 3, 0.05], pvpDamage: ['Hệ số sát thương PK', 0.05, 5, 0.05], pvpHp: ['Hệ số máu PK', 0.1, 20, 0.1], critCap: ['Trần chí mạng', 0, 1, 0.05],
  rageHit: ['Nộ khi đánh trúng', 0, 100, 1], rageHurt: ['Nộ khi bị đánh', 0, 100, 1], rageKill: ['Nộ khi hạ gục', 0, 100, 1], cloneMul: ['Sức mỗi phân thân khi tỷ võ', 0, 1, 0.01], cloneFoe: ['Sức mỗi phân thân khi đánh quái', 0, 1, 0.01], cloneMax: ['Phân thân tối đa mỗi người', 0, 6, 1], stunGuard: ['Miễn choáng sau khi choáng (s)', 0, 20, 0.1], comboWindow: ['Thời gian nối đòn (s)', 0.05, 3, 0.05], levelGrow: ['Tăng mỗi cấp', 0, 1, 0.01], mobGrow: ['Quái: máu thêm mỗi cấp', 0, 1, 0.005], mobAtk: ['Quái: công thêm mỗi cấp', 0, 1, 0.005], skillGrow: ['Tăng mỗi cấp chiêu', 0, 1, 0.01], gearGrow: ['Tăng mỗi cấp trang bị', 0, 1, 0.01], horseGrow: ['Tăng mỗi cấp ngựa', 0, 1, 0.01], expBase: ['Kinh nghiệm gốc', 1, 99999, 10], expPow: ['Độ dốc kinh nghiệm', 0.5, 4, 0.05], gearCost: ['Giá nâng cấp gốc', 0, 99999, 10], gearPow: ['Độ dốc giá', 0.5, 4, 0.05], dropPotion: ['Tỉ lệ rơi bình máu', 0, 1, 0.01], potion: ['Bình máu hồi', 0, 1, 0.01],
  points: ['Điểm thắng', 50, 99999, 50], capTime: ['Thời gian chiếm cờ (s)', 0.5, 60, 0.5], capRadius: ['Bán kính cờ', 20, 400, 2], killPoints: ['Điểm mỗi mạng', 0, 999, 1], respawn: ['Hồi sinh sau (s)', 0, 60, 0.5],
  rideAtk: ['Sát thương trên ngựa (x)', 0, 5, 0.05], rideReach: ['Tầm đánh trên ngựa (x)', 0.5, 4, 0.05], rideFall: ['Ngã ngựa: chờ lên lại (s)', 0, 60, 0.5], openS2: ['Mở chiêu 2 ở cấp', 1, 99, 1], openS3: ['Mở chiêu 3 ở cấp', 1, 99, 1], openS4: ['Mở tuyệt kỹ ở cấp', 1, 99, 1],
  pow: ['Sức mạnh thêm (tỉ lệ)', 0, 20, 0.02], price: ['Giá bán gốc', 0, 99999, 5], rate: ['Độ dễ rơi (tỉ trọng)', 0, 1000, 1], subs: ['Số dòng phụ', 0, 7, 1], sell: ['Hệ số giá bán', 0, 100, 0.5], muHp: ['Mũ: máu mỗi bậc', 0, 2, 0.005], muDef: ['Mũ: thủ mỗi bậc', 0, 2, 0.005], giaySpeed: ['Giày: tốc độ mỗi bậc', 0, 1, 0.005], giayEva: ['Giày: né mỗi bậc', 0, 0.2, 0.002], ngocCrit: ['Ngọc: chí mạng mỗi bậc', 0, 0.2, 0.002], ngocAtk: ['Ngọc: công mỗi bậc', 0, 2, 0.005],
  mob: ['Quái rơi đồ (tỉ lệ)', 0, 1, 0.01], stage: ['Vượt ải được đồ (tỉ lệ)', 0, 1, 0.05], bossExtra: ['Boss rơi thêm món nữa (tỉ lệ)', 0, 1, 0.05], luckBoss: ['Boss: may mắn phẩm chất (x)', 0, 50, 0.1], godBoss: ['Boss cuối rơi Thần Binh (tỉ lệ)', 0, 1, 0.01], bag: ['Số ô túi', 5, 300, 5], respec: ['Giá tẩy cây kỹ năng', 0, 99999, 50], horseMax: ['Cấp ngựa tối đa', 0, 50, 1],
  unlock: ['Mở tháp ở cấp', 1, 99, 1], startLv: ['Cấp quái tầng 1', 1, 99, 1], perFloor: ['Cấp tăng mỗi tầng', 0, 10, 0.05], tough: ['Quái cứng thêm mỗi tầng', 0, 1, 0.005], mobs: ['Số quái tầng 1', 1, 20, 1], mobsPer: ['Quái thêm mỗi tầng', 0, 5, 0.05], mobsMax: ['Số quái tối đa', 1, 30, 1], bossHp: ['Máu boss tháp (x)', 0.05, 10, 0.05], milestone: ['Bạc mốc 5 tầng', 0, 99999, 10], pct: ['Cộng theo tỉ lệ', 0, 10, 0.01], flat: ['Cộng thẳng', 0, 10, 0.01], need: ['Số lượng cần'], gift: ['Quà (vd vukhi3, mu1, hom)'],
  thienvuong: ['Vũ khí Thiên Vương'], duongmon: ['Vũ khí Đường Môn'], ngami: ['Vũ khí Nga Mi'], caibang: ['Vũ khí Cái Bang'], t1: ['Tên bậc 1'], t2: ['Tên bậc 2'], t3: ['Tên bậc 3'], t4: ['Tên bậc 4'], t5: ['Tên bậc 5'],
  name: ['Tên'], title: ['Danh hiệu'], info: ['Mô tả'], desc: ['Mô tả'], style: ['Lối chơi'], weapon: ['Vũ khí'], teamA: ['Tên phe ta'], teamB: ['Tên phe địch'],
};
/** nhãn và khoảng theo đường dẫn: dòng phụ của đồ và nhánh kỹ năng dùng chung tên chỉ số nhưng khác thang */
export function fieldOf(path) {
  const k = path.split('.').pop(); if (path.startsWith('items.subs.')) return [FIELD[k]?.[0] + ' (dòng phụ, tỉ lệ)', 0, 1, 0.005]; if (path === 'items.drop.boss') return ['Boss rơi đồ (tỉ lệ)', 0, 1, 0.05]; if (path === 'tower.exp' || path === 'tower.silver') return [FIELD[k][0] + ' mỗi tầng', 0, 99999, 1];
  const m = /^([xp])_(.+)$/.exec(k); if (m) { const f = FIELD[m[2]] || [m[2]]; return m[1] === 'x' ? [f[0] + ' (nhân)', 0, 10, 0.05] : [f[0] + ' (cộng thêm)', -100, 100, f[3] || 0.05]; } return FIELD[k];
}
export const LOCKED = new Set(['stat', 'go', 'elem', 'sprite', 'type', 'fx', 'status', 'who', 'id', 'map', 'far', 'mid', 'tile', 'light', 'dust', 'boss']);
const BANNED = new Set(['__proto__', 'constructor', 'prototype']);
export function get(path, root = DATA) { let o = root; for (const k of path.split('.')) { if (o == null || BANNED.has(k) || !Object.hasOwn(o, k)) return undefined; o = o[k]; } return o; }
function put(path, v) { const ks = path.split('.'), last = ks.pop(), o = ks.length ? get(ks.join('.')) : DATA; if (o && typeof o === 'object') o[last] = v; }

// kiểm tra và chuẩn hoá giá trị; trả về undefined nếu không hợp lệ
export function check(path, v) {
  const base = get(path, BASE), key = path.split('.').pop(); if (base === undefined || LOCKED.has(key)) return undefined;
  if (typeof base === 'number') { v = typeof v === 'string' && v.trim() === '' ? NaN : Number(v); if (!Number.isFinite(v)) return undefined; const f = fieldOf(path); return f && f.length > 1 ? Math.min(f[2], Math.max(f[1], v)) : v; }
  if (key === 'gift') return typeof v === 'string' && /^$|^hom$|^(vukhi|ao|mu|giay|ngoc)[1-5]$/.test(v.trim()) ? v.trim() : undefined;
  if (key === 'need') return Array.isArray(v) && v.length === 3 && v[0] === base[0] && (v[0] === 'stage' ? v[1] in BASE.stages : v[1] === base[1]) && Number.isInteger(v[2]) && v[2] >= 1 && v[2] <= 9999 ? clone(v) : undefined;
  if (typeof base === 'string') { if (typeof v !== 'string') return undefined; v = v.replace(/[<>\u0000-\u001f]/g, '').slice(0, 160); return v.trim() ? v : undefined; }
  if (key === 'ground') { if (!Array.isArray(v) || !v.length || v.length > 400) return undefined; let x = 0; for (const s of v) { if (!Array.isArray(s) || s.length !== 3 || !s.every(Number.isFinite) || s[0] !== x || s[1] <= s[0] || Math.abs(s[2]) > 2000) return undefined; x = s[1]; } return clone(v); }
  if (key === 'plats') { if (!Array.isArray(v) || v.length > 120 || !v.every(p => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite) && p[2] >= 32 && p[2] <= 2000)) return undefined; return clone(v); }
  if (key === 'waves') { if (!Array.isArray(v) || v.length > 30 || !v.every(q => q && Number.isFinite(q.x) && Array.isArray(q.list) && q.list.length <= 12 && q.list.every(e => Array.isArray(e) && (e[0] in BASE.monsters || e[0] in BASE.bosses) && Number.isInteger(e[1]) && e[1] > 0 && e[1] <= 20))) return undefined; return clone(v); }
  if (key === 'flags') { if (!Array.isArray(v) || !v.length || v.length > 7 || !v.every(f => Array.isArray(f) && Number.isFinite(f[0]) && typeof f[1] === 'string')) return undefined; return v.map(f => [f[0], f[1].replace(/[<>]/g, '').slice(0, 24)]); }
  if (Array.isArray(base) && base.every(n => typeof n === 'number')) { if (!Array.isArray(v) || !v.length || v.length > 12 || !v.every(Number.isFinite)) return undefined; return clone(v); }
  return undefined;
}
const baseOf = p => p in SHIPPED ? SHIPPED[p] : get(p, BASE), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export function set(path, v, record = true) {
  const c = check(path, v); if (c === undefined) return false; const old = clone(get(path)); if (same(old, c)) return true;
  if (record) { undo.push([path, old]); if (undo.length > 200) undo.shift(); }
  put(path, clone(c)); if (same(c, baseOf(path))) delete LOCAL[path]; else LOCAL[path] = clone(c); fire(path); return true;
}
export function undoLast() { const u = undo.pop(); if (!u) return null; set(u[0], u[1], false); return u[0]; }
export function reset(prefix = '') { for (const p of Object.keys(LOCAL)) if (!prefix || p === prefix || p.startsWith(prefix + '.')) { put(p, clone(baseOf(p))); delete LOCAL[p]; } undo.length = 0; fire(prefix || '*'); }
export const changed = p => p in LOCAL; export const changes = () => clone(LOCAL); export const canUndo = () => undo.length > 0;
export const exportJSON = () => JSON.stringify({ game: 'co-tran-phong-van', version: 1, values: { ...SHIPPED, ...LOCAL } }, null, 1);
function parse(text) { let j; try { j = typeof text === 'string' ? JSON.parse(text) : text; } catch { throw new Error('File không phải JSON hợp lệ.'); } if (!j || typeof j !== 'object' || !j.values || typeof j.values !== 'object' || Array.isArray(j.values)) throw new Error('Thiếu phần "values", đây không phải file cấu hình của game.'); return j.values; }
export function importJSON(text) { const vals = parse(text), bad = [], ok = []; for (const [p, v] of Object.entries(vals)) { const c = check(p, v); if (c === undefined) bad.push(p); else ok.push([p, c]); } if (!ok.length && bad.length) throw new Error('Không có mục nào hợp lệ.'); reset(); for (const [p, c] of ok) set(p, c, false); return { applied: ok.length, rejected: bad }; }
export function loadShipped(j) { let n = 0; for (const [p, v] of Object.entries(parse(j))) { const c = check(p, v); if (c !== undefined) { SHIPPED[p] = c; put(p, clone(c)); n++; } } return n; }
export function loadLocal(vals) { if (vals && typeof vals === 'object') for (const [p, v] of Object.entries(vals)) set(p, v, false); }
