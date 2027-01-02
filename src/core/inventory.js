// Túi đồ và trang bị. Thuần logic trên dữ liệu lưu, không đụng DOM.
// Món đồ: { u: mã, s: ô, c: phái (chỉ vũ khí), t: bậc 1-5, q: phẩm chất, p: cường hoá, b: [[chỉ số, giá trị]], k: khoá }
import { DATA } from '../data/registry.js';
import { gearCost } from '../combat/stats.js';
import { ngoaiLook, quy } from './ngoai.js';
export const SLOTS = ['vukhi', 'ao', 'mu', 'giay', 'ngoc', 'khoac'], QS = ['trang', 'xanh', 'tim', 'vang'], MAXPLUS = 10;
export const STAT = { atk: 'Công', hp: 'Máu', def: 'Thủ', crit: 'Chí mạng', acc: 'Chính xác', eva: 'Né tránh', speed: 'Tốc độ' };
const I = () => DATA.items, T = it => I().tiers['t' + it.t], Q = it => I().quality[it.q];
let seq = 0; const uid = () => Date.now().toString(36) + (seq++).toString(36) + Math.floor(Math.random() * 1296).toString(36);
export function make(s, t, q = 'trang', c = '', rnd = Math.random) {
  const it = { u: uid(), s, t, q, p: 0, b: [] }; if (s === 'vukhi') it.c = c; const pool = Object.keys(I().subs); for (let i = 0; i < I().quality[q].subs; i++) { const k = pool.splice(Math.floor(rnd() * pool.length), 1)[0]; it.b.push([k, +(I().subs[k] * (.6 + rnd() * .8) * (1 + (t - 1) * .18)).toFixed(4)]); } return it;
}
export const nameOf = it => it.s === 'vukhi' ? T(it)[it.c] : I().slots[it.s][(it.s === 'khoac' && quy(it.q) ? 'c' : 't') + it.t]; export const fullName = it => nameOf(it) + (it.p ? ` +${it.p}` : ''); export const qName = it => Q(it).name; export const tName = it => T(it).name; export const needLv = it => T(it).lv;
/** các dòng chỉ số của một món: [chỉ số, loại, giá trị] */
export function mods(it) {
  const B = I().base, m = Q(it).mul, pl = 1 + DATA.rules.gearGrow * it.p, t = it.t, out = []; if (it.s === 'vukhi') out.push(['atk', 'pct', T(it).pow * m + (m - 1) * .6]); else if (it.s === 'ao') out.push(['hp', 'pct', T(it).pow * m + (m - 1) * .6], ['def', 'pct', T(it).pow * m + (m - 1) * .6]);
  else if (it.s === 'mu') out.push(['hp', 'pct', B.muHp * t * m * pl], ['def', 'pct', B.muDef * t * m * pl]); else if (it.s === 'giay') out.push(['speed', 'pct', B.giaySpeed * t * m * pl], ['eva', 'flat', B.giayEva * t * m * pl]); else if (it.s === 'khoac') out.push(['hp', 'pct', B.khoacHp * t * m * pl], ['eva', 'flat', B.khoacEva * t * m * pl]); else out.push(['crit', 'flat', B.ngocCrit * t * m * pl], ['atk', 'pct', B.ngocAtk * t * m * pl]);
  for (const [k, v] of it.b) out.push([k, ['crit', 'acc', 'eva'].includes(k) ? 'flat' : 'pct', v]); return out.filter(x => x[2] > 0);
}
/** điểm sức mạnh để so sánh và chọn "đồ tốt nhất" */
export function score(it) { if (!it) return 0; const W = { atk: 1, hp: .8, def: .45, crit: 1.3, acc: .5, eva: 1, speed: .5 }; let s = mods(it).reduce((a, [k, , v]) => a + v * W[k], 0); if (it.s === 'vukhi') s += DATA.rules.gearGrow * it.p; if (it.s === 'ao') s += DATA.rules.gearGrow * it.p * 1.2; return Math.round(s * 1000) + it.t; }
/** đổ trang bị vào nhân vật: cấp cường hoá + lớp cộng thêm theo nguồn */
export function loadout(c) { const e = c.eq, g = { weapon: e.vukhi?.p || 0, armor: e.ao?.p || 0, horse: c.horse || 0 }, m = []; for (const s of SLOTS) if (e[s]) for (const [stat, kind, v] of mods(e[s])) m.push({ src: 'do:' + s, stat, [kind]: v }); return { gear: g, mods: m, look: look(c) }; }
/** bậc áo -> diện mạo: phần lớn phái có 3, Cái Bang có 4 */
const AO = { caibang: [1, 2, 3, 3, 4], vodang: [1, 2, 3, 3, 4] }; /** phái có cả nhân vật nam và nữ; phái khác cố định */
export const NU = new Set(['thienvuong', 'vodang']); export const aoOf = (sect, t) => (AO[sect] || [1, 1, 2, 2, 3])[t - 1], aoMax = sect => aoOf(sect, 5);
export const look = c => ({ ao: aoOf(c.eq.vukhi?.c, c.eq.ao?.t || 1), vk: c.eq.vukhi?.t || 1, ...ngoaiLook(c.eq), ...(c.nu && NU.has(c.eq.vukhi?.c) ? { nu: 1 } : null) });
/** điểm của món x nếu đem thay món đang mặc: cấp cường hoá cao hơn được chuyển sang */
export const swapScore = (x, cur) => score(cur && cur.p > x.p ? { ...x, p: cur.p } : x);
export const canWear = (it, sect, lv) => (it.s !== 'vukhi' || it.c === sect) && lv >= needLv(it);
export function equip(save, sect, u) { const c = save.chars[sect], i = save.bag.findIndex(x => x.u === u); if (i < 0) return 'Không tìm thấy món đồ.'; const it = save.bag[i]; if (it.s === 'vukhi' && it.c !== sect) return `Vũ khí này của phái ${DATA.sects[it.c].name}.`; if (c.lv < needLv(it)) return `Cần cấp ${needLv(it)}.`; const old = c.eq[it.s]; save.bag.splice(i, 1); if (old && old.p > it.p) [it.p, old.p] = [old.p, it.p]; c.eq[it.s] = it; if (old) save.bag.push(old); return ''; }
export function takeOff(save, sect, s) { const c = save.chars[sect], it = c.eq[s]; if (!it) return 'Ô này đang trống.'; if (s === 'vukhi' || s === 'ao') return 'Không thể tháo, chỉ đổi sang món khác.'; if (full(save)) return 'Túi đầy.'; c.eq[s] = null; save.bag.push(it); return ''; }
export const full = save => save.bag.length >= I().drop.bag;
export const sellPrice = it => Math.round(T(it).price * Q(it).sell * (1 + it.p * .25));
/** nhận đồ: túi đầy thì tự đổi thành bạc, không mất trắng */
export function give(save, it) { if (full(save)) { const v = sellPrice(it); save.silver += v; return { it, sold: v }; } save.bag.push(it); return { it }; }
export function sell(save, u) { const i = save.bag.findIndex(x => x.u === u); if (i < 0 || save.bag[i].k) return 0; const v = sellPrice(save.bag[i]); save.bag.splice(i, 1); save.silver += v; return v; }
export function sellJunk(save) { let n = 0, v = 0; for (const it of save.bag.filter(x => x.q === 'trang' && !x.k && !x.p)) { v += sell(save, it.u); n++; } return { n, v }; }
export const forgeCost = it => Math.round(gearCost(it.p) * (.7 + it.t * .3) * ({ vukhi: 1, ao: 1 }[it.s] || .6));
export function forge(save, it) { if (it.p >= MAXPLUS) return 'Đã cường hóa tối đa.'; const c = forgeCost(it); if (save.silver < c) return `Cần ${c} bạc.`; save.silver -= c; it.p++; return ''; }
export function best(save, sect) { const c = save.chars[sect]; let n = 0; for (const s of SLOTS) { const b = save.bag.filter(x => x.s === s && canWear(x, sect, c.lv)).sort((a, z) => swapScore(z, c.eq[s]) - swapScore(a, c.eq[s]))[0]; if (b && swapScore(b, c.eq[s]) > score(c.eq[s])) { equip(save, sect, b.u); n++; } } return n; }
/* ---- rơi đồ ---- */
export function rollQ(rnd, luck = 1) { const L = QS.map((k, i) => [k, I().quality[k].rate * (i ? luck : 1)]), sum = L.reduce((a, b) => a + b[1], 0); let r = rnd() * sum; for (const [k, w] of L) if ((r -= w) < 0) return k; return 'trang'; }
/** bậc đồ rơi ở cấp lv; Thần Binh không rơi thường, chỉ từ boss cuối và tháp */
export function tierAt(lv, rnd, god = 0) { let t = 1; for (let i = 1; i <= 4; i++) if (lv >= I().tiers['t' + i].lv) t = i; if (god && rnd() < god) return 5; if (t < 4 && rnd() < .12 && lv + 2 >= I().tiers['t' + (t + 1)].lv) t++; else if (t > 1 && rnd() < .28) t--; return t; }
export function roll({ lv, sect, rnd = Math.random, luck = 1, god = 0, slot, tier }) { const s = slot || (rnd() < .3 ? 'vukhi' : SLOTS[1 + Math.floor(rnd() * (SLOTS.length - 1))]), c = s === 'vukhi' ? (rnd() < .75 || slot ? sect : Object.keys(DATA.sects)[Math.floor(rnd() * 3)]) : ''; return make(s, tier || tierAt(lv, rnd, god), rollQ(rnd, luck), c, rnd); }
/** quà nhiệm vụ: 'vukhi3', 'mu1', 'hom' */
export function gift(code, sect, lv) { if (!code) return null; if (code === 'hom') return roll({ lv, sect, luck: 2 }); const m = /^([a-z]+)([1-5])$/.exec(code); return m && SLOTS.includes(m[1]) ? make(m[1], +m[2], 'xanh', m[1] === 'vukhi' ? sect : '') : null; }
/* ---- kiểm tra dữ liệu lưu ---- */
export function cleanItem(j) {
  if (!j || typeof j !== 'object' || !SLOTS.includes(j.s) || !QS.includes(j.q)) return null; const t = Math.floor(+j.t); if (!(t >= 1 && t <= 5)) return null; const it = { u: typeof j.u === 'string' ? j.u.slice(0, 24) : uid(), s: j.s, t, q: j.q, p: Math.min(MAXPLUS, Math.max(0, Math.floor(+j.p) || 0)), b: [] }; if (j.s === 'vukhi') { if (!(j.c in DATA.sects)) return null; it.c = j.c; }
  if (Array.isArray(j.b)) for (const x of j.b.slice(0, 3)) if (Array.isArray(x) && x[0] in STAT && Number.isFinite(+x[1])) it.b.push([x[0], Math.min(.5, Math.max(0, +x[1]))]); if (j.k) it.k = 1; return it;
}
export const tierFor = lv => { let t = 1; for (let i = 1; i <= 4; i++) if (lv >= I().tiers['t' + i].lv) t = i; return t; };
