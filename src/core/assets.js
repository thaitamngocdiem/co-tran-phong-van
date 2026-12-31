// Tải ảnh + khung hình. Bản bóng trắng/băng tạo khi cần.
const base = new URL('../../assets/', import.meta.url).href; export const img = {}, meta = {}; const tint = new Map();
const loadImg = (k, u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { img[k] = i; ok(); }; i.onerror = () => no(new Error('Không tải được ' + u)); i.src = base + u; });
const loadJson = async (k, u) => { const r = await fetch(base + u); if (!r.ok) throw new Error('Không tải được ' + u); meta[k] = await r.json(); };
const SPR = ['thienvuong', 'duongmon', 'ngami', 'ride_thienvuong', 'ride_duongmon', 'ride_ngami', 'mangxa', 'mangvuong', 'bocap', 'nganlang', 'thophi', 'camve', 'cungthu', 'daokhach', 'thachtang', 'bonloi', 'kimcang', 'tuongquan', 'fx'];
export async function loadAll(onP) {
  const jobs = []; for (const s of SPR) jobs.push(() => loadImg(s, `sprites/${s}.png`), () => loadJson(s, `sprites/${s}.json`));
  for (const b of ['town_far', 'cave_far', 'oasis_far', 'hall_far', 'town_mid', 'cave_mid', 'oasis_mid']) jobs.push(() => loadImg(b, `bg/${b}.png`)); jobs.push(() => loadJson('bg', 'bg/bg.json'), () => loadJson('deco', 'tiles/deco.json'));
  for (const t of ['town', 'cave', 'oasis', 'hall']) jobs.push(() => loadImg(t + '_body', `tiles/${t}_body.png`), () => loadImg(t + '_top', `tiles/${t}_top.png`)); for (const t of ['plank', 'post', 'deco']) jobs.push(() => loadImg(t, `tiles/${t}.png`));
  let n = 0; const tot = jobs.length; await Promise.all(Array.from({ length: 8 }, async () => { while (jobs.length) { await jobs.shift()(); onP(++n / tot); } }));
}
export function tinted(k, color) { const id = k + color; let c = tint.get(id); if (!c) { const i = img[k]; c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height); tint.set(id, c); if (tint.size > 24) tint.delete(tint.keys().next().value); } return c; }
export function frame(k, anim, i) { const a = meta[k]?.[anim]; return a ? a[Math.max(0, Math.min(a.length - 1, i | 0))] : null; }
export const count = (k, anim) => meta[k]?.[anim]?.length || 0;
