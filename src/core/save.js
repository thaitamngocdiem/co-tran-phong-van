// Lưu tiến trình trên máy, có phiên bản. Admin dùng ô riêng để không đụng tiến trình thật.
import { DATA } from '../data/registry.js';
import { expNeed } from '../combat/stats.js';
const K = { main: 'ctpv.save', admin: 'ctpv.save.admin', cfg: 'ctpv.cfg', over: 'ctpv.over', pin: 'ctpv.pin' }; export const MAXLV = 30;
const mem = {}; const rd = k => { try { return localStorage.getItem(k); } catch { return mem[k] ?? null; } }, wr = (k, v) => { mem[k] = v; try { localStorage.setItem(k, v); } catch { /* chế độ riêng tư */ } };
const num = (v, d, a, b) => Number.isFinite(+v) ? Math.min(b, Math.max(a, +v)) : d;
export const fresh = () => ({ v: 1, name: 'Đại Hiệp', sect: 'thienvuong', silver: 0, chars: {}, stars: {}, duel: [0, 0], war: [0, 0], seen: { tip: false } });
const freshChar = () => ({ lv: 1, exp: 0, pts: 0, sk: { s1: 1, s2: 1, s3: 1, s4: 1 }, gear: { weapon: 0, armor: 0, horse: 0 } });
export function clean(j) { // chấp nhận dữ liệu cũ/hỏng mà không làm treo game
  const s = fresh(); if (!j || typeof j !== 'object') return s; if (typeof j.name === 'string') s.name = j.name.replace(/[<>\u0000-\u001f]/g, '').slice(0, 16) || s.name; if (j.sect in DATA.sects) s.sect = j.sect; s.silver = Math.floor(num(j.silver, 0, 0, 1e9));
  for (const k in DATA.sects) if (j.chars?.[k]) { const c = j.chars[k], d = freshChar(); d.lv = Math.floor(num(c.lv, 1, 1, 99)); d.exp = Math.floor(num(c.exp, 0, 0, 1e9)); d.pts = Math.floor(num(c.pts, 0, 0, 999)); for (const q in d.sk) d.sk[q] = Math.floor(num(c.sk?.[q], 1, 1, 10)); for (const q in d.gear) d.gear[q] = Math.floor(num(c.gear?.[q], 0, 0, 20)); s.chars[k] = d; }
  for (const k in DATA.stages) if (j.stars?.[k]) s.stars[k] = Math.floor(num(j.stars[k], 0, 0, 3)); for (const k of ['duel', 'war']) if (Array.isArray(j[k])) s[k] = [0, 1].map(i => Math.floor(num(j[k][i], 0, 0, 1e6))); if (j.seen && typeof j.seen === 'object') s.seen = { tip: !!j.seen.tip }; return s;
}
let slot = 'main'; export let save = fresh(); export const slotName = () => slot;
export function load(which = 'main') { slot = which; let j = null; try { j = JSON.parse(rd(K[which]) || 'null'); } catch { j = null; } save = clean(j); return save; }
export const store = () => wr(K[slot], JSON.stringify(save));
export function wipe() { save = fresh(); store(); }
export function char(sect = save.sect) { return save.chars[sect] ||= freshChar(); }
export function gainExp(v, sect = save.sect) { const c = char(sect); let up = 0; c.exp += v; while (c.lv < MAXLV && c.exp >= expNeed(c.lv)) { c.exp -= expNeed(c.lv); c.lv++; c.pts++; up++; } if (c.lv >= MAXLV) c.exp = 0; return up; }
export const cfg = { sfx: .8, music: .45, shake: 1, flash: 1, lowres: false, size: 1, ...(() => { try { return JSON.parse(rd(K.cfg) || '{}'); } catch { return {}; } })() }; export const storeCfg = () => wr(K.cfg, JSON.stringify(cfg));
export const loadOver = () => { try { return JSON.parse(rd(K.over) || 'null'); } catch { return null; } }; export const storeOver = o => wr(K.over, JSON.stringify(o));
// PIN chỉ là chốt cửa trên máy này, lưu dạng băm
const hash = async p => { const s = 'ctpv:' + p; if (globalThis.crypto?.subtle) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); } let h = 5381; for (const c of s) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return 'x' + h; };
export const hasPin = () => !!rd(K.pin); export const setPin = async p => wr(K.pin, await hash(p)); export const checkPin = async p => rd(K.pin) === await hash(p);
