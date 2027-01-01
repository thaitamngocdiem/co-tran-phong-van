// Tải ảnh + khung hình. Bản bóng trắng/băng tạo khi cần.
import { DATA } from '../data/registry.js';
import { aoMax, NU } from './inventory.js';
const base = new URL('../../assets/', import.meta.url).href; export const img = {}, meta = {}; 
const loadImg = (k, u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { img[k] = i; ok(); }; i.onerror = () => no(new Error('Không tải được ' + u)); i.src = base + u; });
const loadJson = async (k, u) => { const r = await fetch(base + u); if (!r.ok) throw new Error('Không tải được ' + u); meta[k] = await r.json(); };
const HERO = Object.keys(DATA.sects).flatMap(s => NU.has(s) ? [s, s + '_nu'] : [s]).flatMap(s => [s, 'ride_' + s]), SPR = ['mangxa', 'mangvuong', 'bocap', 'nganlang', 'thophi', 'camve', 'cungthu', 'daokhach', 'thachtang', 'bonloi', 'kimcang', 'tuongquan', 'fx', ...Object.keys(DATA.sects).map(s => 'fx_' + s)];
/* ---- nhân vật vẽ hai lớp: áo (ao1-3) và vũ khí (vk1-5). Lớp nào cần mới tải. ---- */
const jobsOn = new Map(), ready = k => img[k] && meta[k];
export function need(k) { if (ready(k)) return Promise.resolve(); let p = jobsOn.get(k); if (!p) { p = Promise.all([loadImg(k, `sprites/${k}.png`), loadJson(k, `sprites/${k}.json`)]).catch(e => { console.warn(e.message); if (/_nu_ao1$/.test(k) || k.includes('_nu_')) { hong.add(k.slice(0, k.indexOf('_nu_'))); need(k.replace('_nu_', '_')); } setTimeout(() => jobsOn.delete(k), 4000); }); jobsOn.set(k, p); } return p; }
export const needLook = (sect, L, ride = true) => Promise.all([sect, ...(ride ? ['ride_' + sect] : [])].map(s => body(s, L)).flatMap(s => [need(`${s}_ao${L.ao}`), need(`${s}_vk${L.vk}`)]));
/** tên bộ hình theo giới tính; bản nữ tải hỏng thì dùng bản nam */
const hong = new Set(), body = (s, L) => L.nu && NU.has(s.replace('ride_', '')) && !hong.has(s) ? s + '_nu' : s;
export const LOOK = { ao: 2, vk: 3 };
function layer(s, t, n, max) { const k = `${s}_${t}${n}`; if (ready(k)) return k; need(k); for (let d = 1; d < max; d++) for (const q of [n - d, n + d]) if (q > 0 && q <= max && ready(`${s}_${t}${q}`)) return `${s}_${t}${q}`; return null; } // đang tải thì mượn lớp gần nhất
const layers = (s, L) => { const b = body(s, L); return [layer(b, 'ao', L.ao, aoMax(s.replace('ride_', ''))), layer(b, 'vk', L.vk, 5)]; };
export function drawHero(g, s, L, an, i, x, y) { for (const k of layers(s, L)) { const f = k && frame(k, an, i); if (f && f[2] > 1) g.drawImage(img[k], f[0], f[1], f[2], f[3], x - f[4], y - f[5], f[2], f[3]); } }
/** cắt tấm hiệu ứng thành từng khung nhỏ (f[6]): vẽ một khung không phải kéo theo cả tấm lớn, nhẹ hơn nhiều khi đông người */
async function slice(k) { if (!globalThis.createImageBitmap) return; try { await Promise.all(Object.values(meta[k]).flat().map(async f => { f[6] = await createImageBitmap(img[k], f[0], f[1], f[2], f[3]); })); } catch (e) { console.warn('Không cắt được ' + k, e.message); } }
export async function loadAll(onP, own) {
  const jobs = []; for (const s of HERO) jobs.push(() => meta[s + '_ao1'] ? 0 : loadJson(s + '_ao1', `sprites/${s}_ao1.json`).catch(e => { if (!s.endsWith('_nu')) throw e; hong.add(s.slice(0, -3)); })); /* hình nhân vật tải khi cần: 14 bộ tải hết thì nặng máy */ for (const [s, L] of own || []) jobs.push(() => needLook(s, L)); for (const k of ['vukhi', 'phitieu', 'trangbi']) jobs.push(() => loadImg(k, `sprites/${k}.png`)); for (const s of SPR) jobs.push(() => loadImg(s, `sprites/${s}.png`), () => loadJson(s, `sprites/${s}.json`));
  for (const b of ['town_far', 'cave_far', 'oasis_far', 'hall_far', 'town_mid', 'cave_mid', 'oasis_mid']) jobs.push(() => loadImg(b, `bg/${b}.png`)); jobs.push(() => loadJson('bg', 'bg/bg.json'), () => loadJson('deco', 'tiles/deco.json'));
  for (const t of ['town', 'cave', 'oasis', 'hall']) jobs.push(() => loadImg(t + '_body', `tiles/${t}_body.png`), () => loadImg(t + '_top', `tiles/${t}_top.png`)); for (const t of ['plank', 'post', 'deco']) jobs.push(() => loadImg(t, `tiles/${t}.png`));
  let n = 0; const tot = jobs.length; await Promise.all(Array.from({ length: 8 }, async () => { while (jobs.length) { await jobs.shift()(); onP(++n / tot); } })); await Promise.all(SPR.filter(k => k.startsWith('fx')).map(slice));
}
/** khung bao (lệch so với điểm neo) của một dáng, tính cả hai lớp áo và vũ khí */
export function bounds(p) { const L = p[3] ? layers(p[0], p[3]) : [p[0]]; let a = 0, b = 0, c = 1, d = 1; for (const k of L) { const f = k && frame(k, p[1], p[2]); if (!f) continue; a = Math.min(a, -f[4]); b = Math.min(b, -f[5]); c = Math.max(c, f[2] - f[4]); d = Math.max(d, f[3] - f[5]); } return [Math.floor(a) - 1, Math.floor(b) - 1, Math.ceil(c - a) + 2, Math.ceil(d - b) + 2]; }
/** ghép các lớp của một dáng lên giấy nháp, tuỳ chọn in thành bóng một màu (chớp trắng, băng). Chỉ đụng vùng b cho nhẹ máy */
let pad = null; export function stamp(color, draw, b) { if (!pad || pad.width < b[2] || pad.height < b[3]) { const o = pad; pad = document.createElement('canvas'); pad.width = Math.max(200, b[2], o?.width || 0); pad.height = Math.max(180, b[3], o?.height || 0); } const g = pad.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, b[2], b[3]); g.imageSmoothingEnabled = false; draw(g, -b[0], -b[1]); if (color) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = color; g.fillRect(0, 0, b[2], b[3]); } return pad; }
export function frame(k, anim, i) { const a = meta[k]?.[anim]; return a ? a[Math.max(0, Math.min(a.length - 1, i | 0))] : null; }
export const count = (k, anim) => (meta[k] || meta[k + '_ao1'])?.[anim]?.length || 0;
