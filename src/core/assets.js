// Tải ảnh + khung hình. Bản bóng trắng/băng tạo khi cần.
import { DATA } from '../data/registry.js';
import { aoMax } from './inventory.js';
const base = new URL('../../assets/', import.meta.url).href; export const img = {}, meta = {}; 
const loadImg = (k, u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { img[k] = i; ok(); }; i.onerror = () => no(new Error('Không tải được ' + u)); i.src = base + u; });
const loadJson = async (k, u) => { const r = await fetch(base + u); if (!r.ok) throw new Error('Không tải được ' + u); meta[k] = await r.json(); };
const HERO = Object.keys(DATA.sects).flatMap(s => [s, 'ride_' + s]), SPR = ['mangxa', 'mangvuong', 'bocap', 'nganlang', 'thophi', 'camve', 'cungthu', 'daokhach', 'thachtang', 'bonloi', 'kimcang', 'tuongquan', 'fx'];
/* ---- nhân vật vẽ hai lớp: áo (ao1-3) và vũ khí (vk1-5). Lớp nào cần mới tải. ---- */
const jobsOn = new Map(), ready = k => img[k] && meta[k];
export function need(k) { if (ready(k)) return Promise.resolve(); let p = jobsOn.get(k); if (!p) { p = Promise.all([loadImg(k, `sprites/${k}.png`), loadJson(k, `sprites/${k}.json`)]).catch(e => { console.warn(e.message); setTimeout(() => jobsOn.delete(k), 4000); }); jobsOn.set(k, p); } return p; }
export const needLook = (sect, L, ride = true) => Promise.all([sect, ...(ride ? ['ride_' + sect] : [])].flatMap(s => [need(`${s}_ao${L.ao}`), need(`${s}_vk${L.vk}`)]));
export const LOOK = { ao: 2, vk: 3 };
function layer(s, t, n, max) { const k = `${s}_${t}${n}`; if (ready(k)) return k; need(k); for (let d = 1; d < max; d++) for (const q of [n - d, n + d]) if (q > 0 && q <= max && ready(`${s}_${t}${q}`)) return `${s}_${t}${q}`; return null; } // đang tải thì mượn lớp gần nhất
export function drawHero(g, s, L, an, i, x, y) { for (const k of [layer(s, 'ao', L.ao, aoMax(s.replace('ride_', ''))), layer(s, 'vk', L.vk, 5)]) { const f = k && frame(k, an, i); if (f && f[2] > 1) g.drawImage(img[k], f[0], f[1], f[2], f[3], x - f[4], y - f[5], f[2], f[3]); } }
export async function loadAll(onP, own) {
  const jobs = []; for (const s of HERO) { jobs.push(() => meta[s + '_ao1'] ? 0 : loadJson(s + '_ao1', `sprites/${s}_ao1.json`)); for (const k of ['ao2', 'vk3', 'vk4']) jobs.push(() => need(`${s}_${k}`)); } for (const [s, L] of own || []) jobs.push(() => needLook(s, L)); for (const k of ['vukhi', 'phitieu', 'trangbi']) jobs.push(() => loadImg(k, `sprites/${k}.png`)); for (const s of SPR) jobs.push(() => loadImg(s, `sprites/${s}.png`), () => loadJson(s, `sprites/${s}.json`));
  for (const b of ['town_far', 'cave_far', 'oasis_far', 'hall_far', 'town_mid', 'cave_mid', 'oasis_mid']) jobs.push(() => loadImg(b, `bg/${b}.png`)); jobs.push(() => loadJson('bg', 'bg/bg.json'), () => loadJson('deco', 'tiles/deco.json'));
  for (const t of ['town', 'cave', 'oasis', 'hall']) jobs.push(() => loadImg(t + '_body', `tiles/${t}_body.png`), () => loadImg(t + '_top', `tiles/${t}_top.png`)); for (const t of ['plank', 'post', 'deco']) jobs.push(() => loadImg(t, `tiles/${t}.png`));
  let n = 0; const tot = jobs.length; await Promise.all(Array.from({ length: 8 }, async () => { while (jobs.length) { await jobs.shift()(); onP(++n / tot); } }));
}
/** in một khung thành bóng một màu (chớp trắng, băng, khiên) bằng giấy nháp nhỏ, không giữ bản sao cả tấm */
let pad = null; export function stamp(color, draw) { if (!pad) { pad = document.createElement('canvas'); pad.width = 300; pad.height = 260; } const g = pad.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 300, 260); g.imageSmoothingEnabled = false; draw(g, 150, 200); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, 300, 260); return pad; }
export function frame(k, anim, i) { const a = meta[k]?.[anim]; return a ? a[Math.max(0, Math.min(a.length - 1, i | 0))] : null; }
export const count = (k, anim) => (meta[k] || meta[k + '_ao1'])?.[anim]?.length || 0;
