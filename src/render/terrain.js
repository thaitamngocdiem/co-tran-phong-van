// Nền parallax + địa hình. Mặt đất và sàn gỗ vẽ sẵn theo từng khúc 512px.
import { DATA } from '../data/registry.js';
import { img, meta } from '../core/assets.js';
import { view } from '../core/viewport.js';
import { rng } from '../combat/world.js';
import { Canh } from './canh.js';
const CW = 512, TOP = -330, BOT = 170; const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const LOOK = {
  town: { fog: '196,140,96', top: '#786c64', fogA: .22, vat: [['cay', 2], ['cay2', 2], ['gieng', 1], ['rao', 2], ['quan', 1], ['thung', 1]], thua: [150, 330], deco: ['co_town0', 'co_town1', 'co_town2', 'co_town0', 'co_town1', 'da_town0', 'da_town1', 'da_town2', 'so'], vig: '20,10,6' },
  cave: { fog: '60,40,32', top: '#1a0e0a', deco: ['co_cave0', 'co_cave1', 'da_cave0', 'da_cave1', 'da_cave2', 'da_cave1', 'so', 'chum'], vig: '10,4,2' },
  oasis: { fog: '236,200,146', top: '#cdb68f', fogA: .16, vat: [['co', 2], ['co2', 2], ['leuxanh', 1], ['denda', 1], ['lau', 2], ['mang', 1], ['lu', 1], ['da', 2]], thua: [130, 320], deco: ['co_oasis0', 'co_oasis1', 'co_oasis2', 'co_oasis0', 'co_oasis1', 'da_oasis0', 'da_oasis2', 'chum'], vig: '50,28,10' },
  balang: { fog: '222,232,204', top: '#cfe3df', fogA: .2, deco: ['hoa0', 'hoa1', 'hoa2', 'co_balang0', 'co_balang1', 'co_balang2', 'hoa0', 'da_balang0', 'da_balang2'], vig: '30,44,20', vigA: .24, vat: [['lieu', 3], ['lieu2', 3], ['dao', 4], ['dinh', 1], ['bang', 1], ['gieng', 1], ['guong', 1.4]], thua: [90, 300] },
  truongbach: { fog: '222,234,244', top: '#a8bccc', fogA: .3, deco: ['tuyet0', 'tuyet1', 'tuyet0', 'canhkho0', 'canhkho1', 'da_truongbach0', 'da_truongbach1', 'tuyet1'], vig: '14,26,46', vigA: .36, vat: [['thong', 5], ['thapcanh', 1], ['lolua', 1.6], ['coc', 2]], thua: [110, 320] },
  congthanh: { fog: '70,54,44', top: '#4a4644', fogA: .34, deco: ['co_congthanh0', 'co_congthanh1', 'da_congthanh0', 'da_congthanh1', 'coc', 'ten', 'da_congthanh2', 'ten', 'so'], vig: '12,6,4', vigA: .5, vat: [['thapgo', 1], ['nemda', 1.6], ['xehuc', 1], ['lolua', 3]], thua: [200, 420], toi: .42 },
  hall: { fog: '30,14,8', top: '#070302', deco: [], vig: '8,3,1' },
};
export class Terrain {
  constructor(w) { this.w = w; this.map = DATA.maps[w.mapId]; this.key = w.hall ? 'hall' : this.map.tile; this.look = LOOK[this.key] || LOOK.town; this.chunks = new Map(); this.canh = new Canh(this.key, this.map, w.layout); this.build(); }
  build() {
    this.chunks.clear(); const G0 = this.w.layout.ground, last = G0.length - 1; this.vis = G0.map((q, i) => [i ? q[0] : q[0] - 420, i === last ? q[1] + 620 : q[1], q[2]]); // nới hai đầu để máy quay lố ra vẫn có đất
    const L = this.w.layout, r = rng(L.w + L.ground.length * 7 + 5); this.mid = []; this.deco = [];
    const V = this.look.vat; if (V) { const it = meta.bg[this.map.mid] || {}, P = V.filter(q => it[q[0]]), sum = P.reduce((s, q) => s + q[1], 0), end = (L.w * .8 + 900) * (this.look.toi || 1); let x = -160 + r() * 200, last = ''; while (P.length && x < end) { let k, n = 0; do { let u = r() * sum; k = P.find(q => (u -= q[1]) <= 0)?.[0] || P[0][0]; } while (k === last && n++ < 4); last = k; this.mid.push([x, k, k !== 'guong' && k !== 'bang' && r() < .5, 0]); x += it[k][2] + this.look.thua[0] + r() * this.look.thua[1]; } }
    else if (this.key !== 'hall') { const it = meta.bg[this.map.mid], ks = Object.keys(it); let x = -260 + r() * 80, last = ''; const end = L.w * .82 + 1000; while (x < end) { let k; do k = ks[Math.floor(r() * ks.length)]; while (k === last); last = k; this.mid.push([x, k, r() < .4, Math.floor(r() * 4)]); x += it[k][2] + (r() < .3 ? 60 + r() * 90 : -14 + r() * 26); } }
    const D = this.look.deco; if (D.length) for (const [x0, x1, y] of L.ground) if (x1 - x0 > 40) for (let x = x0 + 14; x < x1 - 14; x += 16 + r() * 62) this.deco.push([Math.round(x), y, D[Math.floor(r() * D.length)], r() < .5]);
  }
  chunk(i) {
    let c = this.chunks.get(i); if (c) return c; c = mk(CW, BOT - TOP); const g = c.getContext('2d'), X = i * CW, L = this.w.layout, body = img[this.key + '_body'], top = img[this.key + '_top']; g.imageSmoothingEnabled = false; g.translate(-X, -TOP);
    for (const [px, py, pw] of L.plats) if (px + pw > X - 60 && px < X + CW + 60) this.posts(g, px, py, pw);
    const pat = g.createPattern(body, 'repeat');
    this.vis.forEach(([x0, x1, y], k) => {
      if (x1 < X || x0 > X + CW) return; g.fillStyle = pat; g.fillRect(x0, y + 8, x1 - x0, BOT - y); const a = this.vis[k - 1], b = this.vis[k + 1];
      if (a && a[2] > y) { g.fillStyle = 'rgba(255,230,190,.16)'; g.fillRect(x0, y + 6, 2, a[2] - y); g.fillStyle = 'rgba(12,5,3,.9)'; g.fillRect(x0 - 1, y + 3, 1, a[2] - y); } if (b && b[2] > y) { g.fillStyle = 'rgba(12,5,3,.55)'; g.fillRect(x1 - 5, y + 8, 5, b[2] - y); g.fillStyle = 'rgba(12,5,3,.95)'; g.fillRect(x1 - 1, y + 3, 1, b[2] - y); }
    });
    const gr = g.createLinearGradient(0, 0, 0, BOT); gr.addColorStop(0, 'rgba(10,5,3,0)'); gr.addColorStop(.14, 'rgba(10,5,3,.42)'); gr.addColorStop(.32, 'rgba(10,5,3,.12)'); gr.addColorStop(1, 'rgba(8,4,2,.78)'); g.fillStyle = gr; g.globalCompositeOperation = 'source-atop'; g.fillRect(X, 0, CW, BOT); g.globalCompositeOperation = 'source-over';
    for (const [x0, x1, y] of this.vis) { if (x1 < X || x0 > X + CW) continue; for (let x = Math.floor(x0 / 512) * 512; x < x1; x += 512) { const s = Math.max(x, x0), e = Math.min(x + 512, x1); if (e > s) g.drawImage(top, s - x, 0, e - s, 34, s, y - 3, e - s, 34); } }
    for (const [px, py, pw] of L.plats) if (px + pw > X && px < X + CW) this.plank(g, px, py, pw);
    for (const [x, y, k, f] of this.deco) if (x > X - 50 && x < X + CW + 50) { const q = meta.deco[k]; g.save(); g.translate(x, y + 2); if (f) g.scale(-1, 1); g.drawImage(img.deco, q[0], q[1], q[2], q[3], -q[2] >> 1, -q[3], q[2], q[3]); g.restore(); }
    this.chunks.set(i, c); if (this.chunks.size > 9) this.chunks.delete(this.chunks.keys().next().value); return c;
  }
  posts(g, x, y, w) { const p = img.post; for (const px of [x + 12, x + w - 26]) { const f = this.w.groundAt(px + 7) + 6; for (let yy = y + 16; yy < f; yy += 128) { const h = Math.min(128, f - yy); g.drawImage(p, 0, 0, 14, h, px, yy, 14, h); } } g.lineCap = 'butt'; for (const [c, lw] of [['#0f0706', 8], ['#4a3328', 6], ['#6b4e3e', 2]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(x + 22, y + 58); g.lineTo(x + 54, y + 18); g.moveTo(x + w - 22, y + 58); g.lineTo(x + w - 54, y + 18); g.stroke(); } }
  plank(g, x, y, w) { const p = img.plank; g.drawImage(p, 0, 0, 32, 20, x, y - 1, 32, 20); for (let q = x + 32; q < x + w - 32; q += 32) { const n = Math.min(32, x + w - 32 - q); g.drawImage(p, 64 + (q & 32), 0, n, 20, q, y - 1, n, 20); } g.drawImage(p, 224, 0, 32, 20, x + w - 32, y - 1, 32, 20); if (this.key === 'truongbach') for (let q = 0; q < w; q++) { const s = 3 + Math.round(1.6 * Math.sin(q * .21 + x) + 1.2 * Math.sin(q * .07)), d = 2 + Math.max(0, Math.round(2.4 * Math.sin(q * .33 + x * .7))); g.fillStyle = '#f6fbff'; g.fillRect(x + q, y - s, 1, s); g.fillStyle = '#b9cede'; g.fillRect(x + q, y, 1, d); } }
  back(g, cam, VW, t) {
    const look = this.look, rise = -(cam.y + 250);
    if (this.key === 'hall') { const f = img.hall_far, W = f.width; g.fillStyle = '#070302'; g.fillRect(0, 0, VW, 360); let x = -((cam.x * .86) % W + W) % W - W; const y = Math.round(-cam.y - f.height + 14); for (; x < VW; x += W) g.drawImage(f, Math.round(x), y); this.glows(g, cam, VW, t, W, y); return; }
    if (this.canh.back(g, cam, VW, t)) return this.near(g, cam, VW, t, rise);
    const f = img[this.map.far], W = f.width; let x = -((cam.x * .16) % W); if (x > 0) x -= W; const y = Math.round(-40 + Math.min(40, rise * .14)); g.fillStyle = look.top; g.fillRect(0, 0, VW, 360); for (; x < VW; x += W) g.drawImage(f, Math.round(x), y);
    this.canh.thin(g, cam, VW, t); const fg = g.createLinearGradient(0, 120, 0, 270); fg.addColorStop(0, `rgba(${look.fog},0)`); fg.addColorStop(1, `rgba(${look.fog},.42)`); g.fillStyle = fg; g.fillRect(0, 0, VW, 360);
    const im = img[this.map.mid], it = meta.bg[this.map.mid], cx = cam.x * .8, by = Math.round(258 + rise * .9);
    if (im && it) for (const [mx, k, fl] of this.mid) { const q = it[k], sx = Math.round(mx - cx); if (sx > VW || sx + q[2] < 0) continue; if (fl) { g.save(); g.translate(sx + q[2], by - q[3]); g.scale(-1, 1); g.drawImage(im, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]); g.restore(); } else g.drawImage(im, q[0], q[1], q[2], q[3], sx, by - q[3], q[2], q[3]); }
    if (this.key === 'oasis') { const wy = Math.round(-cam.y - 30); g.fillStyle = '#26403c'; g.fillRect(0, wy, VW, 60); g.fillStyle = '#4c6e60'; g.fillRect(0, wy, VW, 1); for (let i = 0; i < 44; i++) { const yy = (i * 7) % 29, sp = .82 + yy * .005, ww = 10 + (i * 13) % 30, xx = (((i * 97 - cam.x * sp + Math.sin(t * .8 + i) * 5) % (VW + 60)) + VW + 60) % (VW + 60) - 30; g.fillStyle = i % 3 ? 'rgba(126,164,140,.34)' : 'rgba(226,214,170,.4)'; g.fillRect(xx | 0, wy + 2 + yy, ww, 1); } }
    if (this.key === 'cave') for (const [mx, k] of this.mid) if (k === 'lo') { const sx = mx - cx + 22; if (sx > -80 && sx < VW + 80) glow(g, sx, by - 62, 74 + Math.sin(t * 9 + mx) * 5, '255,140,50', .34); }
  }
  /** lớp vật gần của bản đồ có tranh lớn: cây, tháp, guồng nước quay */
  near(g, cam, VW, t, rise) {
    const L = this.look, fg = this.fg ||= (() => { const q = g.createLinearGradient(0, 130, 0, 268); q.addColorStop(0, `rgba(${L.fog},0)`); q.addColorStop(1, `rgba(${L.fog},${L.fogA})`); return q; })(); g.fillStyle = fg; g.fillRect(0, 0, VW, 360);
    const im = img[this.map.mid], it = meta.bg[this.map.mid]; if (!im || !it) return; const cx = cam.x * .8, by = Math.round(258 + rise * .9);
    for (const [mx, k, fl] of this.mid) { const q = it[k], sx = Math.round(mx - cx); if (sx > VW || sx + q[2] < 0) continue;
      if (k === 'guong') { const ox = sx + q[2] / 2, oy = by - q[3] / 2 - 4, sq = q[2] / q[3]; g.fillStyle = '#4a3322'; g.fillRect(ox - 34, by - 50, 5, 52); g.fillRect(ox + 29, by - 50, 5, 52); g.fillStyle = '#6e4e34'; g.fillRect(ox - 34, by - 50, 2, 52); g.fillRect(ox + 29, by - 50, 2, 52); g.save(); g.translate(ox, oy); g.scale(sq, 1); g.rotate(t * .55); g.scale(1 / sq, 1); g.drawImage(im, q[0], q[1], q[2], q[3], -q[2] / 2, -q[3] / 2, q[2], q[3]); g.restore(); g.fillStyle = '#3a2618'; g.fillRect(ox - 5, oy - 5, 10, 10); g.fillStyle = '#e8f6fb'; for (let i = 0; i < 9; i++) { const u = (t * 1.5 + i * .37) % 1; g.globalAlpha = .8 * (1 - u); g.fillRect(ox + 26 + Math.sin(i * 5) * 9 + u * 8 | 0, by - 42 + u * 42 | 0, 1, 3); } g.globalAlpha = 1; continue; }
      if (fl) { g.save(); g.translate(sx + q[2], by - q[3]); g.scale(-1, 1); g.drawImage(im, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]); g.restore(); } else g.drawImage(im, q[0], q[1], q[2], q[3], sx, by - q[3], q[2], q[3]);
      if (k === 'lolua') { const r = 40 + Math.sin(t * 9 + mx) * 4 + Math.sin(t * 21 + mx) * 2; glow(g, sx + q[2] / 2, by - q[3] * .66, r, '255,140,50', .5); for (let i = 0; i < 5; i++) { const u = (t * .8 + i * .2 + mx) % 1; g.globalAlpha = 1 - u; g.fillStyle = i % 2 ? '#ffcf70' : '#ff8a36'; g.fillRect(sx + q[2] / 2 + Math.sin(u * 7 + i * 2) * 7 | 0, by - q[3] * .7 - u * 40 | 0, 2, 2); } g.globalAlpha = 1; } }
  }
  /** lớp trước mặt nhân vật: cành đào và thời tiết */
  over(g, cam, VW, t, dt) {
    const q = this.key === 'balang' && meta.bg[this.map.mid]?.canh, im = img[this.map.mid]; if (q && im && !view.gon) for (let i = 0; i < 4; i++) { const x = Math.round(i * 1180 - 60 - cam.x * 1.14), y = Math.round(-52 + Math.sin(t * .8 + i) * 2 + Math.min(0, -(cam.y + 250) * .5)); if (x < VW && x + q[2] > 0) g.drawImage(im, q[0], q[1], q[2], q[3], x, y, q[2] * .8 | 0, q[3] * .8 | 0); }
    this.canh.front(g, cam, VW, t, dt);
  }
  glows(g, cam, VW, t, W, y) { let x = -((cam.x * .86) % W + W) % W - W; for (; x < VW; x += W) for (const [gx, gy] of [[30, 245], [594, 245]]) glow(g, x + gx, y + gy, 96 + Math.sin(t * 7 + gx) * 6, '255,130,40', .3); }
  front(g, cam, VW) { const i0 = Math.floor(cam.x / CW), i1 = Math.floor((cam.x + VW) / CW), y = TOP - cam.y; for (let i = i0; i <= i1; i++) g.drawImage(this.chunk(i), i * CW - cam.x, y); }
}
const G = new Map(); export function glow(g, x, y, r, c, a) { const k = c; let s = G.get(k); if (!s) { s = mk(64, 64); const q = s.getContext('2d'), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${c},1)`); gr.addColorStop(.4, `rgba(${c},.42)`); gr.addColorStop(1, `rgba(${c},0)`); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); G.set(k, s); } const o = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.drawImage(s, x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; g.globalCompositeOperation = o; }
/** quầng sáng dẹt trên mặt đất: ảnh nhỏ kéo giãn, không cộng màu nên nhẹ máy */
const Lt = new Map(); export function light(g, x, y, r, c, a) { let s = Lt.get(c); if (!s) { s = mk(48, 20); const q = s.getContext('2d'); q.scale(1, 20 / 48); const gr = q.createRadialGradient(24, 24, 0, 24, 24, 24); gr.addColorStop(0, `rgba(${c},.9)`); gr.addColorStop(.45, `rgba(${c},.36)`); gr.addColorStop(1, `rgba(${c},0)`); q.fillStyle = gr; q.fillRect(0, 0, 48, 48); Lt.set(c, s); } g.globalAlpha = Math.min(1, a); g.drawImage(s, Math.round(x - r), Math.round(y - r * .3), Math.round(r * 2), Math.round(r * .62)); g.globalAlpha = 1; }
const V = new Map(); export function vignette(g, VW, key) { const id = key + VW; let c = V.get(id); if (!c) { c = mk(VW, 360); const q = c.getContext('2d'), s = (LOOK[key] || LOOK.town).vig, gr = q.createRadialGradient(VW / 2, 190, 130, VW / 2, 180, VW * .62); gr.addColorStop(0, `rgba(${s},0)`); gr.addColorStop(1, `rgba(${s},${LOOK[key]?.vigA || (key === 'hall' || key === 'cave' ? .62 : .46)})`); q.fillStyle = gr; q.fillRect(0, 0, VW, 360); V.clear(); V.set(id, c); } g.drawImage(c, 0, 0); }
