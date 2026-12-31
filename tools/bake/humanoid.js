// Khung xương người chibi: tư thế (IK) + trang phục -> khối 3D
import { V, THREE, lerp, plot } from './core.js';
const rad = d => d * Math.PI / 180;

// IK hai khớp: trả về khớp giữa
function joint(a, b, l1, l2, pole) {
  const d = b.clone().sub(a); let L = d.length(); const max = l1 + l2 - 0.05;
  if (L > max) { b.copy(a).addScaledVector(d, max / L); L = max; d.copy(b).sub(a); }
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const n = d.clone().normalize(), p = pole.clone().addScaledVector(n, -pole.dot(n)).normalize();
  return a.clone().addScaledVector(n, x).addScaledVector(p, h);
}

export const REST = {
  hx: 0, hy: 20, lean: 2, yaw: 42, head: 26, nod: 0, fn: [-5, 0, 0], ff: [5, 0, 0],
  w: [-13, 27, 6], wa: 94, wy: 0, ga: 0, gb: null, hf: [9, 20, 2], hn: null, spin: 0, squash: 1, wind: [0, 0], face: 'calm', noW: false,
};

export function solve(P, o) {
  const s = o.size || 1, J = {};
  const yaw = rad(P.yaw + P.spin), lean = rad(P.lean);
  const f = V(Math.sin(yaw), 0, Math.cos(yaw)), sd = V(Math.cos(yaw), 0, -Math.sin(yaw));
  const up = V(Math.sin(lean), Math.cos(lean), 0);
  const legL = o.leg || 10.2;
  J.hip = V(P.hx, P.hy, 0); J.f = f; J.sd = sd; J.up = up;
  J.chest = J.hip.clone().addScaledVector(up, 13); J.neck = J.hip.clone().addScaledVector(up, 18.5);
  const hy = rad(P.head * .62 + P.spin), nod = rad(P.lean * 0.45 + P.nod);
  J.hf = V(Math.sin(hy) * Math.cos(nod), -Math.sin(nod), Math.cos(hy) * Math.cos(nod)).normalize();
  J.hu = V(Math.sin(nod), Math.cos(nod), 0); J.hs = J.hu.clone().cross(J.hf).normalize(); J.hu = J.hf.clone().cross(J.hs).normalize();
  J.headC = J.neck.clone().addScaledVector(J.hu, 12.2).addScaledVector(up, 1);
  const sw = o.shoulder || 7.6;
  J.shN = J.neck.clone().addScaledVector(up, -3.2).addScaledVector(sd, -sw); J.shF = J.neck.clone().addScaledVector(up, -3.2).addScaledVector(sd, sw);
  J.hipN = J.hip.clone().addScaledVector(sd, -3.4); J.hipF = J.hip.clone().addScaledVector(sd, 3.4);
  J.ftN = V(P.fn[0], P.fn[1] + 1.6, 3.6); J.ftF = V(P.ff[0], P.ff[1] + 1.6, -3.6);
  const fwd = V(1, 0.1, 0.25);
  J.knN = joint(J.hipN, J.ftN, legL, legL, fwd); J.knF = joint(J.hipF, J.ftF, legL, legL, fwd);
  const wa = rad(P.wa), wy = rad(P.wy);
  J.wd = V(Math.cos(wa) * Math.cos(wy), Math.sin(wa), Math.cos(wa) * Math.sin(wy)).normalize();
  J.wp = V(...P.w);
  J.haN = P.hn ? V(...P.hn) : J.wp.clone().addScaledVector(J.wd, P.ga);
  J.haF = P.gb != null ? J.wp.clone().addScaledVector(J.wd, P.gb) : V(...P.hf);
  const arm = o.arm || 9.4;
  J.elN = joint(J.shN, J.haN, arm, arm, V(-0.8, -0.6, 0.5)); J.elF = joint(J.shF, J.haF, arm, arm, V(0.3, -1, -0.2));
  if (!P.hn) J.wp = J.haN.clone().addScaledVector(J.wd, -P.ga);
  return J;
}

// chuỗi mềm (tóc, áo choàng, dải lụa) bằng Verlet
export class Chain {
  constructor(n, seg, stiff = 0.0) { this.n = n; this.seg = seg; this.p = null; this.stiff = stiff; }
  step(root, dir, wind, dt, damp = 0.9, floor = -1) {
    if (!this.p) { this.p = []; for (let i = 0; i < this.n; i++) this.p.push(root.clone().addScaledVector(dir, i * this.seg)); this.o = this.p.map(q => q.clone()); }
    const P = this.p, O = this.o; P[0].copy(root); O[0].copy(root);
    for (let i = 1; i < this.n; i++) {
      const v = P[i].clone().sub(O[i]).multiplyScalar(damp); O[i].copy(P[i]);
      P[i].add(v).add(V(wind.x, wind.y - 420, wind.z).multiplyScalar(dt * dt));
      if (this.stiff) P[i].lerp(P[i - 1].clone().addScaledVector(dir, this.seg), this.stiff / i);
    }
    for (let k = 0; k < 6; k++) for (let i = 1; i < this.n; i++) {
      const d = P[i].clone().sub(P[i - 1]), L = d.length() || 1; P[i].copy(P[i - 1]).addScaledVector(d, this.seg / L);
      if (P[i].y < floor) P[i].y = floor;
    }
    return P;
  }
}

/* ---------- Mặt vẽ tay theo từng pixel (nhìn nghiêng 3/4 về phải) ---------- */
const FACES = {
  calm: { w: 15, rows: [
    '...............',
    'BBBB.....BBBB..',
    '..BBB...BBB....',
    '.KKKK...KKKK...',
    '.KWKK...KWKK...',
    '.KKKK...KKKK...',
    '.sKKs...sKKs...',
    '...............',
    '......s........',
    '...............',
    '.....MMM.......'] },
  fierce: { w: 15, rows: [
    'BB.........BB..',
    'BBBB.....BBBB..',
    '..BBB...BBB....',
    '.KKKK...KKKK...',
    '.KWKK...KWKK...',
    '.sKKK...KKKs...',
    '...............',
    '......s........',
    '...............',
    '.....MMMM......',
    '....M..........'] },
  hurt: { w: 15, rows: [
    '...............',
    '..BBB...BBB....',
    'BBB.......BBB..',
    '.K.K....K.K....',
    '..K......K.....',
    '.K.K....K.K....',
    '...............',
    '...............',
    '.....MMM.......',
    '.....MMM.......',
    '...............'] },
  lady: { w: 15, rows: [
    '...............',
    '.BBB.....BBB...',
    '...............',
    'KKKKK...KKKKK..',
    '.KWEK...KWEK...',
    '.KEEK...KEEK...',
    '.sEEs...sEEs...',
    'PP.........PP..',
    '......s........',
    '...............',
    '.....RR........'] },
  mask: { w: 15, rows: [
    'BB.........BB..',
    'BBBB.....BBBB..',
    '..BB.....BB....',
    '.KKKK...KKKK...',
    '.KWKK...KWKK...',
    '.sKKK...KKKs...',
    'mmmmmmmmmmmmmmm',
    'mmmmmmmmmmmmmmm',
    'mmmmmmmmmmmmmmm',
    'mmmmmmmmmmmmmmm',
    'mmmmmmmmmmmmmmm',
    'mmmmmmmmmmmmmmm',
    'mmmmmmmmmmmmmmm'] },
};
export function paintFace(fr, img, J, o, P) {
  if (o.noFace) return;
  const k = P.face === 'hurt' ? 'hurt' : (o.face || (P.face === 'fierce' ? 'fierce' : 'calm')), F = FACES[k];
  const c = J.headC.clone().addScaledVector(J.hf, 11);
  if (J.hf.z < 0.2) return;
  const roll = Math.round((P.roll || 0) / 90) * 90; if (P.roll && Math.abs(P.roll - roll) > 12) return;
  const ra = (P.roll || 0) * Math.PI / 180, z = fr.zoom || 1; let X0 = c.x, Y0 = c.y;
  if (P.roll) { const dx = c.x, dy = c.y - 26; X0 = dx * Math.cos(ra) - dy * Math.sin(ra); Y0 = 26 + dx * Math.sin(ra) + dy * Math.cos(ra) + (P.dy || 0); }
  const cx = Math.round(fr.ox + X0 * z + (o.fx || 0)), cy = Math.round(fr.oy - Y0 * z + (o.fy || 0)), q = ((roll / 90) % 4 + 4) % 4;
  const pal = { B: o.brow ?? 0x1a1210, K: 0x140d0e, W: 0xffffff, s: o.skinSh || 0xc98a6c, M: 0x8a4636, m: o.maskC || 0x1c2a28, E: o.eye || 0x3b5c9a, P: 0xf2a58f, R: 0xc4344a };
  F.rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const ch = r[i]; if (ch === '.') continue; let u = i - 7, v = j - 5; for (let k = 0; k < q; k++) [u, v] = [v, -u]; const x = cx + u, y = cy + v; if (x < 0 || y < 0 || x >= fr.w || y >= fr.h) continue; if (fr.G[y * fr.w + x] === 2) plot(img, x, y, pal[ch]); } });
}

/* ---------- Vũ khí ---------- */
export function weapon(m, J, kind, o = {}) {
  const d = J.wd, side = (Math.abs(d.z) > 0.8 ? V(1, 0, 0) : V(-d.y, d.x, 0)).normalize(), at = t => J.wp.clone().addScaledVector(d, t);
  if (kind === 'kich') { // phương thiên họa kích
    m.group = 40; m.limb(at(-34), at(36), 1.25, 1.25, 0x4f86e0, { noCap: true, glow: 0x12306a });
    m.group = 41; for (const t of [-34, -22, 30]) m.limb(at(t), at(t + 7), 1.75, 1.75, 0xf0b63a, { noCap: true, glow: 0x4a2c00 });
    m.limb(at(36), at(39), 2.6, 1.8, 0xf6cf62, { glow: 0x503000 });
    m.group = 42; m.plate([[0, -2.6], [13, -1.9], [20, 0], [13, 1.9], [0, 2.6]], 1.5, 0xd8ecff, at(38), d, side, { glow: 0x26466a });
    m.group = 43; const moon = []; for (let i = 0; i <= 10; i++) { const a = -1.15 + i * .23; moon.push([Math.cos(a) * 11 - 5, Math.sin(a) * 11]); } for (let i = 10; i >= 0; i--) { const a = -1.15 + i * .23; moon.push([Math.cos(a) * 7.2 - 4.2, Math.sin(a) * 9]); }
    const ax2 = side.clone(), ay2 = d.clone();
    m.plate(moon, 1.4, 0xeaf4ff, at(37).addScaledVector(side, 4.5), ax2, ay2, { glow: 0x24405e });
    m.plate(moon, 1.4, 0xeaf4ff, at(37).addScaledVector(side, -4.5), ax2.clone().negate(), ay2, { glow: 0x24405e });
    m.group = 44; m.limb(at(32), at(29).add(V(-2, -6, 1)), 1.6, .8, 0xb3202c);
  } else if (kind === 'kiem') { // trường kiếm
    m.group = 41; m.limb(at(-5), at(2), 1.1, 1.1, 0x5b6fb0); m.ball(at(-6), 1.6, 0xf3d27a);
    m.group = 42; m.plate([[0, -4.4], [2.4, -3], [2.4, 3], [0, 4.4]], 2, 0xf3d27a, at(2), d, side);
    m.group = 43; m.plate([[0, -1.8], [28, -1.5], [33, 0], [28, 1.5], [0, 1.8]], 1.2, 0xe6f6ff, at(4), d, side, { glow: 0x3a6a9a });
    m.group = 44; m.limb(at(-6), at(-9).add(V(-3, -5, 0)), .9, .5, 0xe88aa8);
  } else if (kind === 'phitieu') { // đoản đao + phi tiêu
    m.group = 41; m.limb(at(-3), at(2), 1.2, 1.2, 0x2b2f2c);
    m.group = 43; m.plate([[0, -1.6], [11, -2.2], [16, .6], [10, 1.6], [0, 1.6]], 1.2, 0xbfeed8, at(2), d, side, { glow: 0x145a40 });
  } else if (kind === 'dao') {
    m.group = 41; m.limb(at(-4), at(2), 1.2, 1.2, 0x5a3424);
    m.group = 43; m.plate([[0, -1.8], [16, -2.6], [25, 1.8], [15, 2.2], [0, 1.6]], 1.3, 0xc8ccd0, at(3), d, side);
    m.group = 42; m.plate([[0, -3], [1.8, -3], [1.8, 3], [0, 3]], 2.4, 0xb58a3c, at(1.6), d, side);
  } else if (kind === 'thuong') {
    m.group = 40; m.limb(at(-26), at(32), 1.1, 1.1, 0x7c4a2e, { noCap: true });
    m.group = 43; m.plate([[0, -2.4], [6, -2.6], [15, 0], [6, 2.6], [0, 2.4]], 1.4, 0xd4d8dc, at(32), d, side);
    m.group = 44; m.ball(at(31), [2.6, 2.6, 2.6], 0xb3282e);
  } else if (kind === 'cung') {
    m.group = 41; const pts = []; for (let i = -6; i <= 6; i++) pts.push(at(-Math.abs(i) * Math.abs(i) * .22 + 3).addScaledVector(side, i * 3.2)); m.tube(pts, i => 1.4 - Math.abs(i - .5) * 1.2, 0x8a4f2c);
    m.group = 45; m.limb(pts[0], at(-(o.draw || 5)), .35, .35, 0xe8e0d0, { noCap: true }); m.limb(pts[12], at(-(o.draw || 5)), .35, .35, 0xe8e0d0, { noCap: true });
    if (o.draw > 5) { m.group = 46; m.limb(at(-o.draw), at(14), .6, .6, 0xd8cbb0); }
  } else if (kind === 'con') {
    m.group = 40; m.limb(at(-28), at(34), 1.9, 1.9, 0x8d7a62, { noCap: true }); m.group = 41; for (const t of [-28, 28]) m.limb(at(t), at(t + 6), 2.5, 2.5, 0xd0a94a);
  } else if (kind === 'chuy') { // chùy sấm
    m.group = 40; m.limb(at(-10), at(22), 1.5, 1.5, 0x5b2c22); m.group = 43; m.ball(at(25), 6.4, 0xd9803a, { glow: 0x7a2400, seg: 8, seg2: 6, flat: true }); for (let i = 0; i < 8; i++) { const a = i * .785; m.limb(at(25).addScaledVector(d, Math.cos(a) * 5).addScaledVector(side, Math.sin(a) * 5), at(25).addScaledVector(d, Math.cos(a) * 9.5).addScaledVector(side, Math.sin(a) * 9.5), 1.7, .2, 0xffc05a, { glow: 0x5a2000 }); }
  } else if (kind === 'daidao') { // đại đao của tướng quân
    m.group = 40; m.limb(at(-30), at(26), 1.5, 1.5, 0x3a2a24, { noCap: true }); m.group = 41; m.limb(at(24), at(28), 2.6, 2.6, 0xe0b34a); m.limb(at(-30), at(-26), 2.2, 2.2, 0xe0b34a);
    m.group = 43; m.plate([[0, -3], [14, -6.5], [30, -3], [36, 6], [24, 2.8], [10, 3.6], [0, 2.4]], 1.8, 0xe8eef2, at(27), d, side, { glow: 0x2a2a30 });
  }
}

/* ---------- Thân, giáp, đầu, tóc ---------- */
export function build(m, P, o, S) {
  const J = solve(P, o), C = o.col, sh = (c, k) => new THREE.Color(c).multiplyScalar(k).getHex();
  // áo choàng phía sau
  if (S.cape) {
    const pts = S.cape, wb = J.sd.clone().multiplyScalar(-1).add(V(-.25, 0, .35)).normalize(), L = [], R = [], wv = wb;
    const wat = i => { const t = pts[Math.min(i + 1, pts.length - 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize(); const n = V(t.y, -t.x, 0); if (n.dot(wb) < 0) n.negate(); return n.multiplyScalar(.95).add(V(0, 0, .5)).lerp(wb, i === 0 ? .8 : .25).normalize(); };
    pts.forEach((p, i) => { const t = i / (pts.length - 1), w = lerp(4.4, o.capeW || 8.5, Math.sqrt(t)) * (1 + .08 * Math.sin(i * 2 + S.t * 6)); const q = wat(i); L.push(p.clone().addScaledVector(q, w)); R.push(p.clone().addScaledVector(q, -w * .85)); });
    m.group = 10; m.strip(L, R, 0, { bulge: V(-.8, 0, -1.6), colorAt: (t, k) => { const c = new THREE.Color(C.cape).multiplyScalar(k === .5 ? .72 : 1.15 - t * .1); return c.getHex(); } });
    if (o.capeTrim) { m.group = 10; const n = pts.length - 1; m.limb(L[n], pts[n].clone().add(V(-.4, 0, -.8)), .7, .7, o.capeTrim, { noCap: true }); m.limb(pts[n].clone().add(V(-.4, 0, -.8)), R[n], .7, .7, o.capeTrim, { noCap: true }); for (let i = 2; i < n; i += 2) m.ball(pts[i].clone().addScaledVector(wv, 1).add(V(0, 0, .4)), 1.3, o.capeTrim); }
  }
  // tóc dài phía sau
  if (S.hair) { m.group = 11; m.tube(S.hair, t => { const w = (o.hairW || 5.4) * (t < .12 ? .7 + t * 2.5 : 1) * (1 - t * .72); return [w, w * .62]; }, C.hair, { colorAt: (t, a) => sh(C.hair, .85 + .4 * Math.max(0, Math.sin(a * 3 + t * 4))) }); }
  if (S.rib) S.rib.forEach((r, i) => { m.group = 12 + i; const nv = r.map((p, k) => { const t = r[Math.min(k + 1, r.length - 1)].clone().sub(r[Math.max(0, k - 1)]).normalize(); return V(t.y, -t.x, .35).normalize().multiplyScalar(1.9 * (1 - k / r.length * .35)); }); m.strip(r.map((p, k) => p.clone().add(nv[k])), r.map((p, k) => p.clone().sub(nv[k])), C.ribbon || C.trim, {}); });

  const leg = (h, k, ft, g, far) => {
    m.group = g; const c = far ? sh(C.pants, .72) : C.pants, b = far ? sh(C.boot, .72) : C.boot;
    m.limb(h, k, 3.5, 2.9, c); m.limb(k, ft, 2.9, 2.3, c);
    m.group = g + 1; const mid = k.clone().lerp(ft, .42); m.limb(mid, ft, 3.1, 2.7, b); m.limb(ft, ft.clone().add(V(4.4, -.5, .7)), 2.4, 1.7, b);
    if (C.greave) { m.group = g + 2; m.limb(k.clone().lerp(ft, .25), k.clone().lerp(ft, .75), 3.3, 2.9, far ? sh(C.greave, .7) : C.greave); }
  };
  leg(J.hipF, J.knF, J.ftF, 14, true); leg(J.hipN, J.knN, J.ftN, 17, false);

  // tay xa
  const arm = (a, e, h, g, far) => {
    m.group = g; const c = far ? sh(C.sleeve, .8) : C.sleeve;
    m.limb(a, e, 3, 2.6, c); m.limb(e, e.clone().lerp(h, .86), 2.6, o.wideSleeve ? 4.4 : 2.3, c);
    if (C.bracer) { m.group = g + 1; m.limb(e.clone().lerp(h, .35), e.clone().lerp(h, .85), 2.7, 2.4, far ? sh(C.bracer, .8) : C.bracer); }
    m.group = g + 2; m.ball(h, 2.35, far ? sh(C.skin, .9) : C.skin);
  };
  arm(J.shF, J.elF, J.haF, 20, true);

  // thân
  const u = J.up, at = (t, s = 0, f = 0) => J.hip.clone().addScaledVector(u, t).addScaledVector(J.sd, s).addScaledVector(J.f, f);
  const bq = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(J.sd, u, J.sd.clone().cross(u).normalize()));
  m.group = 24;
  m.lathe([[0, -2], [5.6, -2], [5.3, 3], [5.6, 7], [7, 12], [6.2, 15.6], [2.6, 18.2], [0, 18.6]], C.robe, J.hip, { scale: [1, 1, .74], q: bq });
  if (o.armor) {
    m.group = 25; m.lathe([[5.9, 5], [6.3, 8], [7.5, 12], [6.6, 15.4], [4, 17]], C.armor, J.hip, { scale: [1, 1, .8], q: bq });
    m.group = 26; m.ball(at(10.6, 0, 5.4), [2.6, 2.6, 1.5], C.trim, { q: bq }); m.ball(at(10.6, 0, 6.4), 1.1, C.gem || 0x9fd0ff, { glow: 0x204060 });
    m.limb(at(14.6, -5, 3.2), at(10.8, -1.5, 5.6), .8, .8, C.trim); m.limb(at(14.6, 5, 3.2), at(10.8, 1.5, 5.6), .8, .8, C.trim);
  } else { // vạt áo chéo
    m.group = 25; m.limb(at(17, -3.4, 2.4), at(6, 2.8, 4.9), 1.25, 1.25, C.trim); m.limb(at(17, 3.4, 2.4), at(12, .2, 5.3), 1.25, 1.25, C.trim);
  }
  if (o.bare) { m.group = 24; m.ball(at(12, -2.6, 3.6), [3, 2.2, 1.6], C.skin, { q: bq }); m.ball(at(12, 2.6, 3.6), [3, 2.2, 1.6], C.skin, { q: bq }); }
  // váy giáp / tà áo
  if (o.skirt) {
    const n = 14, len = o.skirt, L = [], bot = J.knN.clone().add(J.knF).multiplyScalar(.5), sway = S.skirt || V();
    const top = at(1.5), pos = [], idx = [], col = [], flare = o.flare || 7.6;
    for (let r = 0; r <= 3; r++) { const t = r / 3; for (let k = 0; k <= n; k++) { const a = k / n * Math.PI * 2, w = lerp(5.9, flare + (k % 2) * .7, t), c = Math.sin(a), s = Math.cos(a);
      const cx = lerp(top.x, lerp(P.hx, bot.x, .75) + sway.x, t * t * .4 + t * .6), cz = 0;
      const spreadX = Math.abs(J.knF.x - J.knN.x) * .42 * t;
      pos.push(cx + J.sd.x * s * (w + spreadX) + J.f.x * c * w * .8, top.y - len * t * (1 - .1 * Math.abs(s)) + sway.y * t, cz + J.sd.z * s * w + J.f.z * c * w * .8);
      const front = c > .78, cc = new THREE.Color(front && o.tabard ? C.tabard : (t > .9 ? C.trim : C.robe)).multiplyScalar(k % 2 ? .74 : 1.05); col.push(cc.r, cc.g, cc.b); } }
    for (let r = 0; r < 3; r++) for (let k = 0; k < n; k++) { const a = r * (n + 1) + k; idx.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    m.group = 27; m.add(g, 0xffffff, { vc: true });
  }
  m.group = 28; m.lathe([[5.7, 0], [6.3, .4], [6.3, 2.8], [5.7, 3.2]], C.belt, at(1), { scale: [1, 1, .8], q: bq }); m.group = 29; m.ball(at(2.6, 0, 5.2), [2, 1.7, 1], C.trim, { q: bq });
  if (o.gourd) { m.group = 30; m.ball(at(-2, -6, 1), 2.4, 0xb8743a); m.ball(at(1, -6, 1), 1.6, 0xb8743a); }

  // vũ khí + tay gần
  if (o.weapon && !P.noW) weapon(m, J, o.weapon, { draw: P.draw });
  if (o.shield && !P.noShield) { const c = J.haF.clone().add(V(2, 1, 3)); m.group = 47; const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(.45, .1, .9).normalize()); m.lathe([[0, 1.6], [6, 1.3], [10.5, 0], [11, -.6]], o.shieldC || 0x2a2c40, c, { q, seg: 20 }); m.group = 48; m.lathe([[9.6, .5], [11.8, .2], [11.8, -1]], C.trim, c, { q, seg: 10 }); m.ball(c.clone().addScaledVector(V(.45, .1, .9).normalize(), 1.6), [2.6, 2.6, 1.6], C.trim); }
  arm(J.shN, J.elN, J.haN, 31, false);

  // vai giáp + cổ lông
  if (o.pauldron) for (const [p, g, k] of [[J.shF, 34, .8], [J.shN, 35, 1]]) { m.group = g; m.ball(p.clone().addScaledVector(u, 1), [4.6, 3.6, 4.6], sh(C.armor, k)); m.ball(p.clone().addScaledVector(u, 2.4), [3.4, 2.4, 3.4], sh(C.trim, k)); if (o.spike) m.limb(p.clone().addScaledVector(u, 3), p.clone().addScaledVector(u, 9).add(V(p === J.shN ? -5 : 4, 0, 0)), 1.6, .2, sh(C.trim, k)); }
  if (o.fur) { m.group = 36; for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283; m.ball(J.neck.clone().addScaledVector(u, -1.2).addScaledVector(J.sd, Math.cos(a) * 7.4).addScaledVector(J.f, Math.sin(a) * 4.8), [2.7, 2.3 + (i % 3) * .4, 2.6], i % 2 ? C.fur : sh(C.fur, .78)); } }
  if (o.scarf) { m.group = 36; m.lathe([[3, 0], [5.4, .6], [5.6, 2.6], [4, 4.2]], C.ribbon, J.neck.clone().addScaledVector(u, -2), {}); }

  // đầu
  const H = J.headC, hu = J.hu, hf = J.hf, hs = J.hs, hq = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(hs, hu, hf));
  const h = (s, uu, f) => H.clone().addScaledVector(hs, s).addScaledVector(hu, uu).addScaledVector(hf, f);
  m.group = 1; m.limb(J.neck, h(0, -8, 0), 2.6, 2.6, C.skin);
  m.group = 2; const sk = { q: hq, seg: 24, seg2: 16, glow: C.skin, glowI: .34 }; m.ball(H, [11.4, 11.2, 11], C.skin, sk); m.ball(h(0, -4, 2.2), [9.2, 7, 8.8], C.skin, sk);
  if (!o.bald && !o.helmet) {
    m.group = 3; m.ball(h(0, 3, -2.8), [14, 13, 13], C.hair, { q: hq, seg: 24, seg2: 16 });
    m.ball(h(-11.4, -4, -.6), [2.6, 8, 4], C.hair, { q: hq }); m.ball(h(11.6, -4, -1.6), [2.4, 7.6, 3.6], C.hair, { q: hq });
    m.group = 4; // tóc mái
    const bang = o.bangs || [[-8.5, 10, 5, -11, -.5, 8], [-5.4, 12, 7, -8.6, 4, 10.4], [-1.4, 13, 8, -4.8, 6, 12], [2.4, 13, 8, .6, 6.6, 12], [6.4, 12, 6.4, 7.6, 4.4, 10.4], [9.4, 9.6, 4, 11.4, -1, 7]];
    for (const b of bang) { const a = h(b[0], b[1], b[2]), c = h(b[3], b[4], b[5]), mid = a.clone().lerp(c, .5).addScaledVector(hf, 1.6); m.tube([a, mid, c], t => [3.1 * (1 - t * .85), 1.8 * (1 - t * .7)], C.hair, { colorAt: t => sh(C.hair, 1.35 - t * .5) }); }
    for (const s of [-1, 1]) m.tube([h(s * 11.2, 3, 4), h(s * 12.8, -6, 4.6), h(s * 11.8, -14, 4)], t => [1.8 * (1 - t * .75), 1.4 * (1 - t * .6)], C.hair, { g: 5 });
  }
  if (o.ears !== false && (o.bald || o.helmet)) { m.group = 2; for (const s of [-1, 1]) m.ball(h(s * 10.4, -1, -.5), [1.8, 3, 2], C.skin, { q: hq }); }
  if (o.head) o.head(m, { h, hq, hu, hf, hs, J, sh, C, S, P });
  return J;
}
