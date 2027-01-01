import { hd, V, Model, snap, pack, THREE } from './core.js';
import { build, solve, Chain, paintFace } from './humanoid.js';
import { OUTFITS } from './outfits.js';
import { ANIMS, mobSet } from './anims.js';

// chạy một động tác: mô phỏng tóc/vải rồi chụp từng khung
export function shoot(A, name, o, cfg, extra) {
  const out = [], sub = 10, fdt = (A.loop ? 0.62 : 0.4) / A.n, dt = fdt / sub;
  const C = { cape: o.cape && new Chain(6, 6.2), hair: o.longHair && new Chain(o.longHair, 5.4), rib: o.ribbons ? [new Chain(5, 5.4), new Chain(6, 5)] : null, skirt: V() };
  const passes = A.loop ? 3 : 1;
  const rec = (p, cap, i) => {
    const P = A.fn(p), w = P.wind || [0, 0];
    for (let k = 0; k < sub; k++) {
      const pp = A.loop ? (p + k / sub / A.n) % 1 : Math.min(1, p + (k / sub) / Math.max(1, A.n - 1)), Q = A.fn(pp), J = solve(Q, o), wob = Math.sin((pp + (i || 0)) * 12) * 160;
      const W = { x: w[0] + wob * .4, y: w[1] * .8 + (Math.abs(w[0]) > 600 ? 330 : 0) + wob * .5, z: 60 };
      const back = J.f.clone().multiplyScalar(-1);
      C.cape && (S.cape = C.cape.step(J.neck.clone().addScaledVector(J.up, -1.5).addScaledVector(back, 5), V(-.35, -1, -.2).normalize(), W, dt * 1.7, .93, 1.5));
      C.hair && (S.hair = C.hair.step(J.headC.clone().addScaledVector(J.hf, -9).addScaledVector(J.hu, o.face === 'mask' ? 9 : 3), V(-.5, -1, -.1).normalize(), W, dt * 1.6, .92, 3));
      if (C.rib) { const r0 = o.scarf ? J.neck.clone().addScaledVector(back, 5) : J.hip.clone().addScaledVector(back, 5).addScaledVector(J.up, 3); S.rib = [C.rib[0].step(r0, V(-.8, -.6, .1).normalize(), { ...W, x: W.x * 1.2 - 60 }, dt * 1.6, .94, 1), C.rib[1].step(r0.clone().add(V(0, -1, 2)), V(-.6, -.8, .2).normalize(), W, dt * 1.6, .93, 1)]; }
      const tx = Math.max(-7, Math.min(5, w[0] / 330)), ty = Math.abs(w[0]) > 1500 ? 4 : w[1] > 1000 ? 5 : 0; S.skirt.x += (tx - S.skirt.x) * .12; S.skirt.y += (ty - S.skirt.y) * .12;
    }
    S.t = p;
    if (!cap) return;
    const m = new Model(), J = build(m, P, o, S);
    if (extra) extra(m, P, J, p);
    if (P.roll) { m.root.position.set(0, 26 + (P.dy || 0), 0); m.root.rotation.z = P.roll * Math.PI / 180; m.root.children.forEach(c => { c.position.y -= 26; }); fixPivot(m); }
    const fr = snap(m, cfg); fr.zoom = cfg.zoom || 1; const img = fr.finish(); if (!P.noFacePaint) paintFace(fr, img, J, o, P);
    m.dispose(); out.push({ anim: name, n: i, img, ox: cfg.ox, oy: cfg.oy });
  };
  const S = { t: 0, skirt: C.skirt };
  const ph = i => A.loop ? i / A.n : A.n === 1 ? 0 : i / (A.n - 1);
  if (!A.loop) for (let k = 0; k < 4; k++) rec(0, false, 0);
  for (let q = 0; q < passes; q++) for (let i = 0; i < A.n; i++) rec(ph(i), q === passes - 1, i);
  return out;
}
function fixPivot(m) { /* mỗi mesh đã có ma trận riêng: dời trục y trong hệ cục bộ gốc là đủ */ }

const BOX = { w: 176, h: 136, ox: 88, oy: 104 };
export function bakeHero(id, only) {
  const o = OUTFITS[id], set = id === 'thienvuong' ? ANIMS.pole() : id === 'duongmon' ? ANIMS.thrower() : ANIMS.blade(); delete set.ride;
  let fr = []; for (const k in set) if (!only || only.includes(k)) fr = fr.concat(shoot(set[k], k, o, BOX));
  return pack(fr, 1024);
}
export function bakeMob(id, kind, zoom = 1) {
  const o = OUTFITS[id], set = mobSet(kind), z = zoom, cfg = hd({ w: Math.round(150 * z), h: Math.round(120 * z), ox: Math.round(75 * z), oy: Math.round(94 * z), zoom: z });
  let fr = []; for (const k in set) fr = fr.concat(shoot(set[k], k, o, cfg));
  return pack(fr, 1024);
}
