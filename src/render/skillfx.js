// Hiệu ứng chiêu thức từng phái: chọn tấm hình, chỗ đặt, độ mạnh theo bậc vũ khí. Chỉ là phần nhìn, không đụng tới World.
// Hình dựng bằng three.js ở tools/bake/vfx.js, xuất thành sprite sheet fx_<phái>.
import { LOOK, img, count } from '../core/assets.js';
import { view } from '../core/viewport.js';
import { cfg } from '../core/save.js';
import { light } from './terrain.js';
export const LUM = { kim: '255,205,90', hoa: '255,120,40', thuy: '110,190,255', moc: '110,235,150', tho: '220,180,120', mau: '255,80,60', sen: '255,190,215', vd: '255,240,190' };
/** bộ màu đòn cơ bản: Võ Đang dùng vàng ngà thay cho nâu đất của hệ Thổ */
export const tone = a => a?.sect === 'vodang' ? 'vd' : a?.elem || 'kim';
/** bậc vũ khí đang cầm: 1-5 */
export const tier = a => a.kind === 'hero' || a.kind === 'decoy' ? (a.look || LOOK).vk : 4;
const SIZE = [0, .8, .88, 1, 1.05, 1.14], DIM = [0, .68, .8, 1, 1, 1]; export const big = a => SIZE[tier(a)], dim = a => DIM[tier(a)];
const TRAIL = ['#b98d5a', '#c9d0d8', '#dfe8f2', '#a8ffc4', '#d6ff8a'];

/** lúc bắt đầu tung chiêu. Trả về false nếu phái này không có hình riêng */
export function cast(sc, e) {
  const a = e.a, S = a.sect, q = tier(a), k = 'fx_' + S, d = a.face, K = big(a), A = dim(a), act = a.act, own = (an, x, y, o) => sc.addFx(an, x, y, { k, flip: d < 0, a: A, scale: K, ...o }), on = () => a.act === act, lite = view.gon, rgb = LUM[a.elem]; if (!img[k]) return false; const T = act?.dur || .5;
  if (S === 'thienvuong') {
    if (e.k === 's1') { const r = { follow: a, loop: T * .86, fps: 26, while: on }; own('tao_s', a.x, a.y - 24, { ...r, under: 1 }); own('tao_t', a.x, a.y - 24, { ...r, lum: [rgb, 92, .3] }); if (q >= 4 && !lite) { own('tao_s', a.x, a.y - 52, { ...r, under: 1, scale: K * .72, delay: .08, loop: T * .7 }); own('tao_t', a.x, a.y - 52, { ...r, scale: K * .72, delay: .08, loop: T * .7 }); } if (q === 5) own('song', a.x + d * 40, a.y - 32, { T: .3, scale: .8, delay: .4 }); }
    if (e.k === 's2') { own('khoan', a.x + d * 12, a.y - 32, { follow: a, loop: T * .92, fps: 26, while: on, lum: [rgb, 64, .4] }); own('song', a.x + d * 14, a.y - 32, { T: .32, scale: K * .62 }); if (q >= 3) own('song', a.x + d * 34, a.y - 32, { follow: a, T: .3, delay: .16, scale: K * .5 }); if (q === 5) own('song', a.x + d * 44, a.y - 32, { follow: a, T: .3, delay: .28, scale: K * .66 }); }
    if (e.k === 's3') { own('thannhan', a.x, a.y - 142, { flip: false, follow: a, T: 1.15, lum: [rgb, 60, .45] }); sc.addFx('cot_kim', a.x, a.y + 3, { T: .6, a: A * .8, under: 1, scale: K }); }
    if (e.k === 's4') sc.addFx('cot_kim', a.x, a.y + 3, { T: .5, a: A, under: 1, scale: K });
  } else if (S === 'duongmon') {
    if (e.k === 's1') { own('canh', a.x + d * 16, a.y - 36, { T: .95, delay: .12, lum: [rgb, 50, .3] }); if (q >= 4 && !lite) own('canh', a.x + d * 10, a.y - 30, { T: 1.1, delay: .2, scale: .8 }); sc.addFx('dam_moc', a.x + d * 14, a.y - 34, { flip: d < 0, T: .24, delay: .14, a: A, scale: K }); }
    if (e.k === 's2') sc.addFx('chem_moc', a.x + d * 14, a.y - 34, { flip: d < 0, T: .26, a: A * .7, scale: .8 });
    if (e.k === 's4') { own('hoa', a.x, a.y - 54, { follow: a, T: T * 1.05, fade: 3.2, under: 1, a: A * .92, flip: false, scale: K * .92, lum: [LUM.sen, 110, .35] }); for (let i = 0; i < (q >= 4 && !lite ? 3 : 2); i++) own('canh', a.x, a.y - 44, { follow: a, T: 1, delay: .22 + i * .3, flip: !!(i % 2), a: A }); }
  } else if (S === 'ngami') {
    if (e.k === 's1') sc.addFx('chem_thuy', a.x + d * 24, a.y - 36, { flip: d < 0, T: .26, delay: .14, a: A, scale: K, follow: a });
    if (e.k === 's2') own('luot', a.x - d * 30, a.y - 32, { follow: a, T: .32, while: on, lum: [rgb, 56, .35] });
    if (e.k === 's4') { const R = act?.m?.reach || 270, hang = Math.min(a.y - 176, a.y - 176); own('tran', a.x + d * (R * .5 + 20), hang, { T: T + .1, flip: false, scale: K, lum: [rgb, 130, .3] }); if (q >= 4 && !lite) own('tran', a.x + d * (R * .5 + 20), hang - 26, { T, delay: .1, flip: true, scale: K * .62 }); sc.addFx('cot_thuy', a.x, a.y + 3, { T: .6, a: A, under: 1, scale: K }); }
  } else if (S === 'caibang') {
    if (e.k === 's1') { const H = act?.m?.hits || [.1, .22, .34, .46, .6]; H.forEach((t, i) => { const end = i === H.length - 1, o = { follow: a, delay: Math.max(0, t - .05), while: on, a: A }; if (i === 2) own('dam', a.x + d * 6, a.y - 32, { ...o, T: .3, scale: K * 1.05 }); else own('bong', a.x + d * (end ? 30 : 20 + i * 3), a.y - 38, { ...o, T: end ? .44 : .32, flipY: i % 2 === 1, scale: K * (end ? 1.12 : .8 + i * .04), lum: [rgb, 62, .32] }); if (end && q >= 3) own('cot', a.x + d * 74, a.y + 3, { T: .55, delay: t, while: null, scale: K * .8 }); }); }
    if (e.k === 's2') { if (q >= 3) own('rong', a.x + d * 2, a.y - 34, { follow: a, loop: T * .96, fps: 24, while: on, lum: [rgb, 80, .5] }); else own('dam', a.x - d * 26, a.y - 32, { follow: a, T: T * .95, while: on, scale: K * 1.3, lum: [rgb, 56, .4] }); for (let i = 0; i < (q === 5 ? 5 : q >= 3 ? 3 : 2); i++) own('cot', a.x + d * i * 48, a.y + 3, { T: .5, delay: .05 + i * .07, scale: K * .55, under: 1 }); }
    if (e.k === 's3') { own('ruou', a.x, a.y + 3, { follow: a, T: .95, delay: .12, flip: false, under: 1, a: A, lum: [rgb, 78, .4] }); own('ruou', a.x, a.y + 5, { follow: a, T: .8, delay: .16, flip: true, scale: K * .62, a: A * .55 }); }
    if (e.k === 's4') own('ruou', a.x, a.y + 3, { T: .6, under: 1, flip: false, scale: K * 1.1 });
  } else if (S === 'vodang') {
    if (e.k === 's2') { own('chuong', a.x + d * 26, a.y - 34, { T: .5, delay: .1, lum: [LUM.vd, 84, .45] }); if (q >= 4 && !lite) own('chuong', a.x + d * 34, a.y - 34, { T: .55, delay: .2, scale: K * .66, a: .7 }); }
    if (e.k === 's4') { own('thaicuc', a.x, a.y + 2, { loop: (act?.m?.spin || 1) + .15, fps: 20, under: 1, flip: false, while: on, lum: [LUM.vd, 150, .4] }); const n = lite ? 6 : 7 + q * 2; for (let i = 0; i < n; i++) own('kiemroi', a.x + ((i * .618) % 1 - .5) * 236, a.y + 4, { T: .42, delay: .16 + i * (.86 / n), flip: !!(i % 2), scale: K * .95 }); }
  } else return false; return true;
}
/** cú bổ cuối tuyệt kỹ của Thiên Vương và Cái Bang */
export function slam(sc, e) {
  const a = e.a, S = a?.sect, k = 'fx_' + S, q = a && tier(a); if (!img[k] || !['thienvuong', 'caibang', 'vodang'].includes(S)) return false; const K = big(a), o = { k, a: dim(a), scale: K };
  if (S === 'vodang') { sc.addFx('tranno', e.x, e.y + 3, { ...o, T: .8, lum: [LUM.vd, 150, .5] }); sc.jet(e.x, e.y - 8, 0, q >= 3 ? 16 : 8, ['#fffbe6', '#e2ca84', '#7488ac'], 240); return true; }
  sc.addFx(S === 'caibang' ? 'nut' : 'no', e.x, e.y + 3, { ...o, T: .95, lum: [LUM[a.elem], 130, .5] });
  if (S === 'thienvuong') { const n = [0, 0, 0, 1, 2, 3][q]; for (let i = 0; i < n; i++) sc.addFx('set', e.x + [0, -74, 78][i], e.y + 4, { k, T: .42, delay: i * .1, flip: i === 1, a: cfg.flash ? 1 : .6, lum: [LUM.thuy, 90, cfg.flash ? .4 : .15] }); }
  sc.jet(e.x, e.y - 8, 0, q >= 3 ? 16 : 8, S === 'caibang' ? ['#ffe388', '#ff7420', '#d23c10'] : ['#fff4c0', '#eeb43c', '#c8821c'], 260); return true;
}
/** hiệu ứng kéo dài gắn với người: vẽ sau lưng (front = false) hoặc trước mặt */
export function aura(sc, g, a, x, y, t, front) {
  if (a.dead || a.stealth > 0) return; sc.gsM = a === sc.w.mode?.me || a.kind === 'boss' ? 1 : .5; const s = a.st, dz = a.uid * .37; if (a.kind === 'hero') {
    const S = a.sect, k = 'fx_' + S, w = sc.w, n = an => count(k, an), A = dim(a), K = big(a), c = a.act;
    if (img[k]) {
      if (!front && a.eye > w.time) sc.spr(g, k, 'an', t * 10 % n('an'), x, y + 1, false, .75 * A, img[k], K * .82);
      if (front && a.ho > w.time) sc.spr(g, k, 'hothe', (t * 12 + dz) % n('hothe'), x, y + 4, false, .8 * A, img[k], 1);
      if (!front && a.drunk > w.time) sc.spr(g, k, 'say', (t * 13 + dz) % n('say'), x, y + 2, false, .8 * A, img[k], K);
      if (c?.m?.spin && c.t < c.m.spin) { const sz = K * Math.min(1, .45 + c.t * 3), sd = front ? 't' : 's'; if (!front && !view.gon && !sc.gs) light(g, x, y - 8, 110, LUM[a.elem], .55); sc.spr(g, k, 'loc_' + sd, t * 22 % n('loc_s'), x, y + 4, false, front ? .84 * A : A, img[k], sz); if (S === 'thienvuong' && tier(a) >= 4) sc.spr(g, k, 'rong_' + sd, t * 15 % 12, x, y + 4, false, 1, img[k], sz); }
    }
    if (front && a.eye > w.time) sc.spr(g, 'fx', 'mat', t * 8 % 4, x, y - 104 + Math.round(Math.sin(t * 3) * 2), false);
  }
  const wide = Math.max(1, a.w / 30), N = an => count('fx', an); if (!front) return;
  if (s.bong > 0) sc.spr(g, 'fx', 'tt_bong', (t * 12 + dz) % N('tt_bong'), x, y + 1, false, .85, img.fx, wide); if (s.doc > 0) sc.spr(g, 'fx', 'tt_doc', (t * 9 + dz) % N('tt_doc'), x, y, false, .9, img.fx, wide); if (s.bang > 0) sc.spr(g, 'fx', 'tt_bang', t * 5 % N('tt_bang'), x, y + 2, false, .8, img.fx, Math.max(wide, a.h / 82)); if (s.choang > 0) sc.spr(g, 'fx', 'tt_choang', t * 14 % N('tt_choang'), x, y - a.h - 8, false, 1, img.fx, Math.min(1.6, wide));
}
/** đuôi sáng vẽ sẵn một lần cho mỗi màu */
const Tl = new Map(); function tail(c) { let m = Tl.get(c); if (!m) { m = document.createElement('canvas'); m.width = 40; m.height = 3; const g = m.getContext('2d'); g.fillStyle = c; for (let i = 0; i < 40; i++) { g.globalAlpha = (i / 40) ** 1.4 * .8; g.fillRect(i, i > 22 ? 0 : 1, 1, i > 22 ? 3 : 1); } Tl.set(c, m); } return m; }
/** đạn: trả về true nếu đã vẽ. Ám khí có đuôi sáng, kiếm khí Nga Mi có hình riêng */
export function shot(sc, g, s, x, y, t) {
  sc.gsM = !s.src || s.src === sc.w.mode?.me || s.src.kind === 'boss' ? 1 : .6; const k = 'fx_' + s.src?.sect, q = s.src ? tier(s.src) : 3; if (s.kind === 'khi' && s.src?.sect === 'ngami' && img[k]) { sc.spr(g, k, 'kiemkhi', t * 16 % count(k, 'kiemkhi'), x, y, s.vx < 0, dim(s.src), img[k], big(s.src) * .86); return true; }
  if (s.kind === 'khi' && s.src?.sect === 'vodang' && img[k]) { sc.spr(g, k, 'kiem' + Math.min(3, (s.n || 0) + 1), t * 16 % 8, x, y, s.vx < 0, dim(s.src), img[k], big(s.src)); return true; }
  if (s.kind === 'phitieu' || s.kind === 'cham') { const v = Math.hypot(s.vx, s.vy), L = Math.min(s.t * v, s.kind === 'cham' ? 16 + q * 3 : 18 + q * 5) | 0; if (L > 4) { g.save(); g.translate(x, y); g.rotate(Math.atan2(s.vy, s.vx)); g.globalAlpha = DIM[q]; g.drawImage(tail(s.kind === 'cham' ? '#ffd0dc' : TRAIL[q - 1]), 0, 0, 40, 3, -L, -1, L, q >= 3 ? 3 : 2); g.restore(); } } return false;
}
