// Lưu tiến trình trên máy, có phiên bản. Admin dùng ô riêng để không đụng tiến trình thật.
// v1: gear {weapon, armor, horse} theo cấp. v2: món đồ thật, túi, nhiệm vụ, tháp, cây kỹ năng. v3: bãi luyện, bang phái, thành tích công thành. v4: bang tự lập, thế cuộc các bang, Biện Kinh, danh hiệu. v5: ô áo choàng (người chơi cũ được tặng một áo choàng đúng cấp).
import { DATA } from '../data/registry.js';
import { expNeed } from '../combat/stats.js';
import { make, cleanItem, tierFor, SLOTS, MAXPLUS, NU } from './inventory.js';
import { freshQuests, cleanQuests } from './quests.js';
import { BANG, datNha } from '../data/giangho.js';
import { freshTG, freshBK, cleanBang } from './bang.js';
import { DANH } from '../data/danhhieu.js';
const K = { main: 'ctpv.save', admin: 'ctpv.save.admin', cfg: 'ctpv.cfg', over: 'ctpv.over', pin: 'ctpv.pin' }; export const MAXLV = 30;
const mem = {}; const rd = k => { try { return localStorage.getItem(k); } catch { return mem[k] ?? null; } }, wr = (k, v) => { mem[k] = v; try { localStorage.setItem(k, v); } catch { /* chế độ riêng tư */ } };
const num = (v, d, a, b) => Number.isFinite(+v) ? Math.min(b, Math.max(a, +v)) : d, int = (v, d, a, b) => Math.floor(num(v, d, a, b));
export const START_SILVER = 100;
export const fresh = () => ({ v: 5, name: 'Đại Hiệp', sect: 'thienvuong', silver: START_SILVER, intro: false, bag: [], chars: {}, stars: {}, duel: [0, 0], war: [0, 0], thanh: [0, 0], tower: { best: 0 }, farm: { bai: '', tuDong: true, pk: false }, bang: '', bh: null, tg: freshTG(), bk: freshBK(), dh: { co: [], deo: '' }, dem: { mob: 0, boss: 0 }, quest: freshQuests(), seen: { tip: false } });
const freshChar = sect => ({ lv: 1, exp: 0, pts: 0, sk: { s1: 1, s2: 1, s3: 1, s4: 1 }, tal: {}, open: false, nu: false, horse: 0, eq: { vukhi: make('vukhi', 1, 'trang', sect), ao: make('ao', 1), mu: null, giay: null, ngoc: null, khoac: null } });
export function clean(j) { // chấp nhận dữ liệu cũ/hỏng mà không làm treo game
  const s = fresh(); if (!j || typeof j !== 'object') return s; const old = !(+j.v >= 2), v5 = +j.v >= 5;
  if (typeof j.name === 'string') s.name = j.name.replace(/[<>\u0000-\u001f]/g, '').slice(0, 16) || s.name; if (j.sect in DATA.sects) s.sect = j.sect; s.silver = int(j.silver, START_SILVER, 0, 1e9);
  for (const k in DATA.sects) if (j.chars?.[k]) {
    const c = j.chars[k], d = freshChar(k); d.lv = int(c.lv, 1, 1, 99); d.exp = int(c.exp, 0, 0, 1e9); d.pts = int(c.pts, 0, 0, 999); for (const q in d.sk) d.sk[q] = int(c.sk?.[q], 1, 1, 10);
    if (old) { const t = tierFor(d.lv), g = c.gear || {}; d.eq.vukhi = { ...make('vukhi', t, 'trang', k), p: int(g.weapon, 0, 0, MAXPLUS) }; d.eq.ao = { ...make('ao', t), p: int(g.armor, 0, 0, MAXPLUS) }; d.horse = int(g.horse, 0, 0, 20); d.open = true; } // người chơi cũ: giữ cấp nâng, không khoá lại chiêu
    else { for (const q of SLOTS) { const it = cleanItem(c.eq?.[q]); if (it && it.s === q && (q !== 'vukhi' || it.c === k)) d.eq[q] = it; } d.horse = int(c.horse, 0, 0, 20); d.open = !!c.open; d.nu = !!c.nu && NU.has(k); for (const q in c.tal || {}) if (/^s[1-4][01]$/.test(q) && (c.tal[q] === 0 || c.tal[q] === 1)) d.tal[q] = c.tal[q]; }
    if (!v5 && !d.eq.khoac && d.lv > 1) d.eq.khoac = make('khoac', tierFor(d.lv)); s.chars[k] = d;
  }
  for (const k in DATA.stages) if (j.stars?.[k]) s.stars[k] = int(j.stars[k], 0, 0, 3); if (j.farm && typeof j.farm === 'object') s.farm = { bai: j.farm.bai in DATA.farm.zones ? j.farm.bai : '', tuDong: j.farm.tuDong !== false, pk: !!j.farm.pk }; if (typeof j.bang === 'string' && Object.hasOwn(BANG, j.bang)) s.bang = j.bang;
  for (const k of ['duel', 'war', 'thanh']) if (Array.isArray(j[k])) s[k] = [0, 1].map(i => int(j[k][i], 0, 0, 1e6)); if (j.seen && typeof j.seen === 'object') s.seen = { tip: !!j.seen.tip };
  if (Array.isArray(j.bag)) { const ids = new Set(); for (const q of j.bag.slice(0, 300)) { const it = cleanItem(q); if (it && !ids.has(it.u)) { ids.add(it.u); s.bag.push(it); } } } s.tower.best = int(j.tower?.best, 0, 0, 9999); s.quest = cleanQuests(j.quest);
  cleanBang(s, j); for (const k in s.dem) s.dem[k] = int(j.dem?.[k], 0, 0, 1e9); if (Array.isArray(j.dh?.co)) s.dh.co = [...new Set(j.dh.co.filter(k => typeof k === 'string' && Object.hasOwn(DANH, k)))]; if (s.dh.co.includes(j.dh?.deo)) s.dh.deo = j.dh.deo;
  s.intro = old ? Object.values(s.stars).some(n => n > 0) || Object.values(s.chars).some(c => c.lv > 1 || c.exp > 0) || s.duel[0] + s.duel[1] + s.war[0] + s.war[1] > 0 : !!j.intro; return s;
}
let slot = 'main'; export let save = fresh(); export const slotName = () => slot;
export function load(which = 'main') { slot = which; let j = null; try { j = JSON.parse(rd(K[which]) || 'null'); } catch { j = null; } save = clean(j); if (which === 'admin') save.intro = true; return save; }
export const store = () => wr(K[slot], JSON.stringify(save));
export function wipe() { save = fresh(); datNha(null); store(); }
export function char(sect = save.sect) { return save.chars[sect] ||= freshChar(sect); }
export const openLv = k => ({ s2: DATA.rules.openS2, s3: DATA.rules.openS3, s4: DATA.rules.openS4 })[k] || 1;
export const opened = (c, k) => c.open || c.lv >= openLv(k);
export const locks = c => Object.fromEntries(['s1', 's2', 's3', 's4'].filter(k => !opened(c, k)).map(k => [k, openLv(k)]));
export function gainExp(v, sect = save.sect) { const c = char(sect); let up = 0; c.exp += v; while (c.lv < MAXLV && c.exp >= expNeed(c.lv)) { c.exp -= expNeed(c.lv); c.lv++; c.pts++; up++; } if (c.lv >= MAXLV) c.exp = 0; return up; }
export const cfg = { sfx: .8, music: .45, voice: .9, sfxOn: true, musicOn: true, do3d: true, voiceOn: true, shake: 1, flash: 1, lowres: false, net: '', size: 1, ...(() => { try { return JSON.parse(rd(K.cfg) || '{}'); } catch { return {}; } })() }; if (!['tudong', 'cao', 'vua', 'thap', 'cu'].includes(cfg.net)) cfg.net = cfg.do3d === false ? 'cu' : cfg.lowres ? 'thap' : 'tudong'; /* hai ô bật tắt cũ gộp thành một lựa chọn chất lượng */ export const storeCfg = () => wr(K.cfg, JSON.stringify(cfg));
export const loadOver = () => { try { return JSON.parse(rd(K.over) || 'null'); } catch { return null; } }; export const storeOver = o => wr(K.over, JSON.stringify(o));
// PIN chỉ là chốt cửa trên máy này, lưu dạng băm
const hash = async p => { const s = 'ctpv:' + p; if (globalThis.crypto?.subtle) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); } let h = 5381; for (const c of s) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return 'x' + h; };
export const hasPin = () => !!rd(K.pin); export const setPin = async p => wr(K.pin, await hash(p)); export const checkPin = async p => rd(K.pin) === await hash(p);
