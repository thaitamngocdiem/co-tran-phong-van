// Cảnh động theo từng bản đồ: trời trôi, toàn cảnh, thứ chuyển động trong tranh, thời tiết phía trước.
// Hạt thời tiết dùng mảng cố định cấp một lần, không tạo rác khi chơi.
import { img, meta } from '../core/assets.js';
import { view } from '../core/viewport.js';
import { glow } from './terrain.js';
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, soft = new Map();
/** đốm mờ tròn hoặc dẹt vẽ sẵn: khói, sương */
export function puff(c, w = 64, h = 64) { const k = c + w + h; let s = soft.get(k); if (!s) { s = mk(w, h); const g = s.getContext('2d'); g.scale(1, h / w); const q = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); q.addColorStop(0, `rgba(${c},.85)`); q.addColorStop(.5, `rgba(${c},.42)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(0, 0, w, w); soft.set(k, s); } return s; }
// toạ độ trong TRANH GỐC; k (tỉ lệ) lấy từ bg.json
export const CANH = {
  balang: { troi: 2.6, lua: [], khoi: [], tt: 'hoa', mau: ['#ffc4d8', '#ffe4ee', '#f79ab8'], ho: [[852, 272, 196, 58], [872, 388, 78, 40]], thuyen: [945, 320, 78], nang: 1 },
  truongbach: { troi: 3.6, lua: [[186, 246, 30], [286, 234, 26]], khoi: [], tt: 'tuyet', thac: [[322, 120, 30, 104], [316, 312, 38, 88], [948, 346, 34, 84], [724, 440, 40, 10]], suong: '226,238,248' },
  congthanh: { troi: 4.6, may: '52,48,50', lua: [[48, 288, 46], [236, 304, 30], [672, 270, 22], [1006, 216, 30], [926, 412, 34], [1296, 162, 34], [120, 388, 20]], khoi: [[60, 220, 1], [240, 288, .7], [676, 262, .55], [1010, 206, .8], [1330, 110, 1]], tt: 'tro', mau: ['#ffb050', '#ff7a30', '#ffd890'], suong: '120,104,90' },
  town: { troi: 3.2, khoi: [[520, 330, .7], [1620, 330, .9]], tt: 'bui', nhat: 1, suong: '214,160,112' }, cave: { troi: 0, lua: [[1229, 620, 26], [1390, 618, 24], [1528, 588, 34], [1727, 598, 30], [1799, 588, 34], [1620, 626, 34], [1900, 648, 26]], tt: 'nen', mau: ['#ffb860', '#ff8a3a', '#ffe0a0'] }, hall: { tt: 'nen', mau: ['#ffb860', '#ff8a3a', '#ffe0a0'] }, oasis: { troi: 3, ho: [[480, 540, 640, 90]], tt: 'cat', mau: ['#f6e4ba', '#e8cf98'] },
};
const N = { hoa: 30, tuyet: 110, tro: 40, nen: 16, cat: 26, bui: 10 };
export class Canh {
  constructor(key, map, L) {
    this.key = key; this.C = CANH[key] || {}; this.L = L; this.m = meta.bg[map.far]; this.pano = this.m?.k ? map.far : null; this.sky = this.pano && map.far.replace('_canh', '_troi');
    const n = N[this.C.tt] || 0; this.n = n; this.p = new Float32Array(n * 5); for (let i = 0; i < n; i++) { this.p[i * 5] = Math.random() * 1000; this.p[i * 5 + 1] = Math.random() * 400; this.p[i * 5 + 2] = .4 + Math.random() * .6; this.p[i * 5 + 3] = Math.random() * 6.28; this.p[i * 5 + 4] = Math.random(); } this.t0 = 0;
  }
  /** vẽ trời và toàn cảnh. Trả về false nếu bản đồ này không có tranh lớn */
  back(g, cam, VW, t) {
    if (!this.pano || !img[this.pano]) return false; const C = this.C, f = img[this.pano], W = f.width, H = f.height, k = this.m.k, rise = -(cam.y + 250), lite = view.gon;
    const room = Math.max(1, this.L.w - VW * .7), pf = Math.min(.36, Math.max(0, W - VW) / room), mid = Math.max(0, W - VW - pf * room) / 2, px = Math.round(-Math.min(Math.max(0, W - VW), Math.max(0, mid + Math.max(0, cam.x + VW * .1) * pf))), py = Math.round(264 - H + Math.min(H - 264, rise * .34)); this.at = [px, py, k];
    g.fillStyle = C.nen || '#8aa0ac'; g.fillRect(0, 0, VW, 360); const s = img[this.sky]; if (s) { let x = -((cam.x * .03 + t * C.troi) % s.width); if (x > 0) x -= s.width; for (; x < VW; x += s.width) g.drawImage(s, Math.round(x), py); }
    g.drawImage(f, px, py); if (py + H < 330) g.drawImage(f, 0, H - 2, W, 2, px, py + H - 1, W, 330 - py - H); const X = x => px + x * k, Y = y => py + y * k;
    if (!s && !lite && C.may) { const im = puff(C.may, 320, 70); for (let i = 0; i < 6; i++) { const x = ((i * 231 + t * (C.troi + i * 1.7) - cam.x * .05) % (VW + 420) + VW + 420) % (VW + 420) - 380; g.globalAlpha = .2 + .06 * Math.sin(t * .2 + i); g.drawImage(im, x, py + 6 + (i * 37) % 70, 380 + i * 30, 54 + i * 7); } g.globalAlpha = 1; }
    if (C.khoi && !lite) this.smoke(g, C.khoi, X, Y, t);
    if (C.nang) { const a = .1 + .045 * Math.sin(t * .35); g.fillStyle = '#fff2c4'; for (const [x, w, q] of [[150, 70, 0], [270, 46, 1.4], [390, 84, 2.6]]) { g.globalAlpha = Math.max(0, a * (.7 + .3 * Math.sin(t * .5 + q))); g.beginPath(); g.moveTo(X(x), 0); g.lineTo(X(x + w), 0); g.lineTo(X(x + w * 1.9 + 190), 262); g.lineTo(X(x + 120), 262); g.fill(); } g.globalAlpha = 1; }
    for (const [x, y, w, h] of C.ho || []) for (let i = 0; i < w / 7; i++) { const u = (i * 61.8 + Math.sin(t * .7 + i) * 5) % w, v = (i * 37.3) % h, b = Math.sin(t * 1.6 + i * 1.9); if (b < -.1) continue; g.globalAlpha = .18 + b * .34; g.fillStyle = '#ffffff'; g.fillRect(X(x + u) | 0, Y(y + v) | 0, 5 + i % 4 * 3, 1); } g.globalAlpha = 1;
    if (C.thuyen) { const q = meta.bg[this.pano.replace('_canh', '_vat')]?.thuyen, im = img[this.pano.replace('_canh', '_vat')]; if (q && im) { const u = Math.sin(t * .07), x = X(C.thuyen[0] + C.thuyen[2] * u), y = Y(C.thuyen[1]) + Math.sin(t * 1.4) * 1.1, back = Math.cos(t * .07) < 0; g.fillStyle = 'rgba(24,60,70,.28)'; g.fillRect(x - q[2] * .4 | 0, y | 0, q[2] * .8, 2); g.save(); g.translate(Math.round(x), Math.round(y)); if (back) g.scale(-1, 1); g.drawImage(im, q[0], q[1], q[2], q[3], -q[2] >> 1, -q[3] + 1, q[2], q[3]); g.restore(); } }
    for (const [x, y, w, h] of C.thac || []) { g.fillStyle = '#f4fbff'; const n = w * .55 | 0; for (let i = 0; i < n; i++) { const u = (i * 7.31) % w, v = (t * (70 + i % 3 * 22) + i * 29.7) % h; g.globalAlpha = .5 * Math.sin(v / h * 3.1416); g.fillRect(X(x + u + v * .06) | 0, Y(y + v) | 0, 1, 5); } g.globalAlpha = 1; }
    if (!lite) for (const [i, [x, y, r]] of (C.lua || []).entries()) { const sx = X(x); if (sx > -60 && sx < VW + 60) glow(g, sx, Y(y), r * (1 + .12 * Math.sin(t * 9 + i * 2) + .06 * Math.sin(t * 23 + i)), '255,140,50', .36 + .08 * Math.sin(t * 11 + i * 3)); }
    if (C.suong) { const im = puff(C.suong, 320, 70), m = lite ? 2 : 5; for (let i = 0; i < m; i++) { const sp = 7 + i * 3.4, x = ((i * 263 + t * sp - cam.x * (.12 + i * .04)) % (VW + 380) + VW + 380) % (VW + 380) - 350; g.globalAlpha = .3 + .12 * Math.sin(t * .3 + i * 2); g.drawImage(im, x, 128 + i * 24 + Math.sin(t * .24 + i) * 7, 340 + i * 36, 62 + i * 6); } g.globalAlpha = 1; }
    return true;
  }
  smoke(g, L, X, Y, t) { const im = puff(this.C.nhat ? '120,110,104' : '34,30,30'); for (let j = 0; j < L.length; j++) { const [x, y, z] = L[j], sx = X(x); if (sx < -90 || sx > 940) continue; for (let i = 0; i < 6; i++) { const q = (t * .085 + i / 6 + j * .13) % 1, r = (12 + q * 58) * z; g.globalAlpha = (this.C.nhat ? .2 : .4) * Math.min(1, q * 7) * (1 - q); g.drawImage(im, sx + Math.sin(q * 5 + j + i) * 7 * z + q * 44 * z - r, Y(y) - q * 128 * z - r, r * 2, r * 2); } } g.globalAlpha = 1; }
  /** khói mỏng cho bản đồ cũ: toạ độ tính theo màn hình */
  thin(g, cam, VW, t) { if (this.pano || !this.C.khoi || view.gon) return; this.smoke(g, this.C.khoi, x => ((x * 1.9 - cam.x * .3) % (VW + 200) + VW + 200) % (VW + 200) - 100, y => y, t); }
  /** thời tiết phía trước nhân vật */
  front(g, cam, VW, t, dt) {
    const C = this.C, k = C.tt, P = this.p; if (!this.n) return; const n = view.gon ? this.n >> 1 : this.n, W = VW + 60, cx = cam.x, cy = cam.y; dt = Math.min(.05, dt);
    if (k === 'tuyet') { const gust = 46 + 30 * Math.sin(t * .31) + 14 * Math.sin(t * 1.1); for (let z = 0; z < 3; z++) { g.fillStyle = ['#c8d8e6', '#e6f0f8', '#ffffff'][z]; g.globalAlpha = [.55, .75, .95][z]; const s = z + 1, fall = 26 + z * 26; for (let i = z; i < n; i += 3) { const q = i * 5; P[q] -= (gust * (.5 + z * .35)) * dt; P[q + 1] += fall * P[q + 2] * dt; if (P[q + 1] > 400) { P[q + 1] -= 420; P[q] = Math.random() * 1000; } const x = ((P[q] + Math.sin(t * 1.2 + P[q + 3]) * 6 - cx * (.3 + z * .35)) % W + W) % W - 30, y = ((P[q + 1] - cy * (.2 + z * .2)) % 400 + 400) % 400 - 20; g.fillRect(x | 0, y | 0, s > 2 ? 2 + (i % 2) : s, s > 2 ? 2 : s); } } g.globalAlpha = 1; return; }
    for (let i = 0; i < n; i++) { const q = i * 5, v = P[q + 2], ph = P[q + 3]; let a = 1, w = 2, h = 2;
      if (k === 'hoa') { P[q] -= (16 + 12 * v) * dt; P[q + 1] += (13 + 15 * v) * dt; const r = Math.sin(t * 2.4 + ph); w = 2 + (r > 0 ? 1 : 0); h = r > .3 ? 1 : 2; a = .9; }
      else if (k === 'tro' || k === 'nen') { P[q] += (k === 'tro' ? 22 : 4) * v * dt; P[q + 1] -= (k === 'tro' ? 34 : 16) * v * dt; w = h = P[q + 4] > .7 ? 2 : 1; a = .45 + .5 * Math.sin(t * 5 + ph); }
      else if (k === 'cat') { P[q] -= 120 * v * dt; P[q + 1] += 5 * dt; w = 5 + v * 8; h = 1; a = .34; } else { P[q] -= 30 * v * dt; w = 3; h = 1; a = .22; }
      if (P[q + 1] > 400) P[q + 1] -= 420; if (P[q + 1] < -20) P[q + 1] += 420; const x = ((P[q] + Math.sin(t * 1.3 + ph) * 12 * (k === 'cat' ? 0 : 1) - cx * (.5 + v * .5)) % W + W) % W - 30, y = ((P[q + 1] - cy * .5) % 400 + 400) % 400 - 20; if (a <= 0) continue; g.globalAlpha = a; g.fillStyle = C.mau ? C.mau[i % C.mau.length] : '#c9b79a'; g.fillRect(x | 0, y | 0, w, h); }
    g.globalAlpha = 1;
  }
}
