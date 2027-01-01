// Nhiệm vụ chính và hằng ngày. Thuần logic: mọi nơi trong game gọi track(...) khi có việc xảy ra.
import { DATA } from '../data/registry.js';
import { give, gift, SLOTS } from './inventory.js';
const Q = () => DATA.quests, mains = () => Object.keys(Q().main);
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; // ngày trên máy, không phải giờ UTC
export const freshQuests = () => ({ i: 0, n: 0, day: '', d: [] });
function pick(day) { let h = 7; for (const c of day) h = (h * 31 + c.charCodeAt(0)) >>> 0; const L = Object.keys(Q().daily), out = []; while (out.length < 3 && L.length) { h = (Math.imul(h, 1103515245) + 12345) >>> 0; out.push(L.splice((h >>> 8) % L.length, 1)[0]); } return out; }
export function rollDay(save, now = new Date()) { const k = dayKey(now); if (save.quest.day === k) return false; save.quest.day = k; save.quest.d = pick(k).map(id => ({ id, n: 0, c: 0 })); return true; }
export const mainQuest = save => { const id = mains()[save.quest.i]; return id ? { id, ...Q().main[id] } : null; };
/** tiến độ thật: việc nào kiểm tra được từ dữ liệu lưu thì đọc thẳng, khỏi sợ lệch */
export function progress(save, need, n, sect = save.sect) {
  const [k, x, goal] = need, c = save.chars[sect]; let v = n; if (k === 'stage') v = (save.stars[x] || 0) > 0 ? 1 : 0; else if (k === 'skill') v = c ? Math.max(...Object.values(c.sk)) : 0; else if (k === 'plus') v = c ? Math.max(0, ...SLOTS.map(s => c.eq[s]?.p || 0), ...save.bag.map(i => i.p)) : 0; else if (k === 'tower') v = save.tower.best; else if (k === 'talent') v = c ? Object.keys(c.tal || {}).length : 0; else if (k === 'equip') v = Math.max(n, c && (c.eq.mu || c.eq.giay || c.eq.ngoc) ? 1 : 0); return Math.min(goal, v);
}
export function track(save, kind, n = 1) { if (save.dem && kind in save.dem) save.dem[kind] += n; const m = mainQuest(save); if (m && m.need[0] === kind) save.quest.n += n; for (const d of save.quest.d) { const q = Q().daily[d.id]; if (q && !d.c && q.need[0] === kind) d.n = Math.min(q.need[2], d.n + n); } }
export const mainDone = save => { const m = mainQuest(save); return !!m && progress(save, m.need, save.quest.n) >= m.need[2]; };
export const dailyDone = (save, d) => { const q = Q().daily[d.id]; return !!q && !d.c && d.n >= q.need[2]; };
export const waiting = save => (mainDone(save) ? 1 : 0) + save.quest.d.filter(d => dailyDone(save, d)).length;
function pay(save, q, addExp) { save.silver += q.silver; const c = save.chars[save.sect], up = addExp(q.exp), it = gift(q.gift, save.sect, c.lv), r = it ? give(save, it) : null; return { silver: q.silver, exp: q.exp, up, item: it, sold: r?.sold }; }
export function claimMain(save, addExp) { if (!mainDone(save)) return null; const q = mainQuest(save); save.quest.i++; save.quest.n = 0; return { name: q.name, ...pay(save, q, addExp) }; }
export function claimDaily(save, id, addExp) { const d = save.quest.d.find(x => x.id === id); if (!d || !dailyDone(save, d)) return null; d.c = 1; return { name: Q().daily[id].name, ...pay(save, Q().daily[id], addExp) }; }
export function cleanQuests(j) { const q = freshQuests(); if (!j || typeof j !== 'object') return q; q.i = Math.min(mains().length, Math.max(0, Math.floor(+j.i) || 0)); q.n = Math.max(0, Math.floor(+j.n) || 0); if (typeof j.day === 'string' && /^\d{4}-\d\d-\d\d$/.test(j.day) && Array.isArray(j.d)) { q.day = j.day; q.d = j.d.filter(d => d && d.id in Q().daily).slice(0, 3).map(d => ({ id: d.id, n: Math.max(0, Math.floor(+d.n) || 0), c: d.c ? 1 : 0 })); } return q; }
