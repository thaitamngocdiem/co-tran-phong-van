// Ngoại trang trên người: mũ, giày, ngọc bội, đai, áo choàng. Mỗi món là một mảnh ảnh có ma trận riêng, bám theo bảng neo (tools/neo.py). Cùng một danh sách mảnh cho WebGL và Canvas.
import { img, meta } from '../core/assets.js';
import { muCua } from '../core/ngoai.js';
const RONG = [[], []], RAD = Math.PI / 180, kep = (v, a, b) => v < a ? a : v > b ? b : v; export const SO_LAT = 7;
/* canh: [tên mảnh, x, y, a, b, c, d, cắt bớt phía trên, góc rủ, độ cuộn, pha gợn, biên gợn, sáng] ; x' = a·x + c·y, y' = b·x + d·y */
const manh = (k, x, y, g, sx, sy, f = 1, cat = 0, sang = 0) => { const c = Math.cos(g * RAD), s = Math.sin(g * RAD); return [k, x, y, c * sx * f, s * sx * f, -s * sy, c * sy, cat, 0, 0, 0, 0, sang]; };
/** nhịp của áo choàng, ngọc theo cách di chuyển; gọi mỗi khung cho mỗi người */
export function nhip(a, t) {
  const v = a.nhipDo ||= { t, th: 14, w: 0, bay: 0, lac: 0, lw: 0, di: 0 }, dt = kep(t - v.t, 0, .05); v.t = t; const di = a.vx * a.face, kho = !a.ground && !a.riding, max = a.act?.k === 'dash' ? 84 : 76; let dich = 12 + kep(di / 300, -.3, 1.45) * 40 + (a.riding ? 8 : 0); if (kho) dich += kep(a.vy / 620, -.35, 1) * 62; dich = kep(dich, -14, max + 40);
  v.w += ((dich - v.th) * 95 - v.w * 11) * dt; v.th = kep(v.th + v.w * dt, -24, 128); v.bay += ((kho ? 1 : a.act?.k === 'dash' ? -1 : 0) - v.bay) * Math.min(1, dt * 10); v.lw += (-v.lac * 130 - v.lw * 5 - (di - v.di) * 2.2) * dt; if (dt > 0) v.di = di; v.lac = kep(v.lac + v.lw * dt, -38, 38); return v;
}
const TINH = { th: 13, w: 0, bay: 0, lac: 0, di: 0, t: 0 };
/** hai danh sách mảnh: [sau lưng, trên người]. p là kết quả Scene.pose(); gốc là điểm chân, mặt nhìn sang phải */
export function ngoai(p, v = p[4]) {
  const L = p[3], M = meta.neo; if (!L || !M || !meta.ngoaitrang || !(L.mu || L.giay || L.ngoc || L.khoac)) return RONG; const goc = p[0].replace('ride_', ''), ten = L.nu && M[p[0] + '_nu'] ? p[0] + '_nu' : p[0], B = M[ten], A = B?.A[p[1]]; if (!A) return RONG; const N = B.K[A[Math.max(0, Math.min(A.length - 1, p[2] | 0))]]; if (!N) return RONG;
  v ||= TINH; const t = v.t, s = B.w / 28, f = N[15] ? -1 : 1, sau = [], tren = [], chay = Math.min(1, Math.abs(v.di) / 260), sg = q => q > 4 ? .34 + .16 * Math.sin(t * 4) : q > 3 ? .1 : 0;
  if (L.khoac) { const q = L.khoac, k = (L.theu ? 'q_' : '_') + q, c = s * (L.theu ? .87 : 1), m = manh('choang' + k, N[3] + 1.5 * s, N[4] - 1, 0, c, c), R = meta.ngoaitrang.A['choang' + k], dai = R ? (R[3] - R[5]) / meta.ngoaitrang.z * c : 0, cham = p[0].startsWith('ride_') || dai < 3 - N[4] ? 0 : (Math.acos((3 - N[4]) / dai) / RAD - 2.5) / .85; /* áo dài hơn từ vai tới đất thì xoè chếch ra sau cho gấu vừa chạm đất */ m[8] = Math.max(v.th, cham * (1 - Math.min(1, Math.abs(v.bay)))); m[9] = kep(-v.w * .05, -26, 26) + 5; m[10] = t * (3 + chay * 7); m[11] = (2.5 + chay * 9 + Math.abs(v.bay) * 7) * (L.theu ? .8 : 1) /* vải nặng hơn */; m[12] = sg(q) * .5; sau.push(m); tren.push(manh('vai' + k, N[3] + 1.5 * s, N[4] - .5 * s, N[5] * .8, s * .92, s * .92, f)); }
  if (L.giay && !p[0].startsWith('ride_')) for (const i of [12, 9]) if (N[i] != null) { tren.push(manh('giay_' + L.giay, N[i], N[i + 1] + .6, N[i + 2], s * .96, s * .96, f, Math.max(0, 11.5 - B.o / s), sg(L.giay) * .7)); if (L.ong && B.o > 7) tren.push(manh('ong_' + L.ong, N[i], N[i + 1] + .6, N[i + 2], s * .96, s * .96, f, 0, sg(L.ong) * .5)); }
  if (L.dai) tren.push(manh('dai_' + L.dai, N[6], N[7], N[8], s * .95, s * .9, f, 0, sg(L.dai) * .6)); if (L.ngoc) tren.push(manh('ngoc_' + L.ngoc, N[6] - 5.5 * s * f, N[7] + 1, v.lac + Math.sin(t * 2.6) * 3 + chay * 16, s * .78, s * .78, 1, 0, sg(L.ngoc)));
  if (L.mu > 4 && /^mu_(nam_1|nu_2)_5$/.test(muCua(goc, L.nu, L.mu))) sau.push(manh('hao_5', N[0] - 4.5 * s, N[1] + s, N[2] + t * 9, s, s, 1, 0, .3 + .12 * Math.sin(t * 3))); /* hào quang xoay chậm sau đầu */ if (L.mu) { const k = muCua(goc, L.nu, L.mu); tren.push(manh(k, N[0], N[1], N[2], s, s, f, 0, sg(L.mu) * (k === 'mu_nu_1_5' ? .2 : 1) /* sen ngọc vốn đã trắng, thêm sáng là cháy hình */)); } return [sau, tren];
}
/** toạ độ sống áo choàng tại phần s (0..1) của chiều dài D: [x, y, góc] */
export function song(m, s, D) { let x = 0, y = 0, g = 0; const n = 6; for (let i = 0; i < n; i++) { const u = (i + .5) / n * s; g = (m[8] * (.62 + .46 * u) + m[9] * u + Math.sin(u * 5 - m[10]) * m[11] * u) * RAD; const d = D * s / n; x -= Math.sin(g) * d; y += Math.cos(g) * d; } return [x, y, g]; }
/** vẽ các mảnh bằng Canvas; g đang ở hệ toạ độ có gốc là điểm chân tại (x, y) */
export function veNgoai(g, L, x, y) {
  const I = img.ngoaitrang, J = meta.ngoaitrang; if (!I || !L.length) return; const z = J.z, mn = g.imageSmoothingEnabled; g.imageSmoothingEnabled = true;
  for (const m of L) { const r = J.A[m[0]]; if (!r) continue; g.save(); g.translate(x + m[1], y + m[2]); const cat = Math.round(m[7] * z);
    if (m[11]) { const s = Math.hypot(m[3], m[4]), D = (r[3] - r[5]) / z * s, dau = r[5]; /* phần trên cổ áo vẽ liền với lát đầu */ for (let i = 0; i < SO_LAT; i++) { const a = i / SO_LAT, b = (i + 1) / SO_LAT, [px, py] = song(m, a, D), [qx, qy] = song(m, b, D), gg = Math.atan2(-(qx - px), qy - py), c = Math.cos(gg), n = Math.sin(gg), k = s / z, y0 = i ? dau + (r[3] - dau) * a : 0, y1 = dau + (r[3] - dau) * b; g.save(); g.transform(c * k, n * k, -n * k, c * k, px, py); g.drawImage(I, r[0], r[1] + y0, r[2], y1 - y0 + (i < SO_LAT - 1 ? 1.5 : 0), -r[4], i ? 0 : -dau, r[2], y1 - y0 + (i < SO_LAT - 1 ? 1.5 : 0)); g.restore(); } }
    else { g.transform(m[3] / z, m[4] / z, m[5] / z, m[6] / z, 0, 0); if (cat < r[3]) { const c0 = m[7] ? Math.max(0, r[5] - Math.round((11.9 - m[7]) * z)) : 0; g.drawImage(I, r[0], r[1] + c0, r[2], r[3] - c0, -r[4], c0 - r[5], r[2], r[3] - c0); } }
    g.restore(); } g.imageSmoothingEnabled = mn;
}
