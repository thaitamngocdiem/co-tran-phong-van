import { hd, V, Model, snap, pack, THREE, lerp, rng } from './core.js';
import { shoot as shootH } from './chars.js';
import { build, solve, Chain, paintFace, REST } from './humanoid.js';
import { OUTFITS } from './outfits.js';
import { ANIMS } from './anims.js';
const PI2 = Math.PI * 2, sh = (c, k) => new THREE.Color(c).multiplyScalar(k).getHex();
const run = (list, cfg, draw) => { const fr = []; for (const [anim, n, loop] of list) for (let i = 0; i < n; i++) { const m = new Model(); draw(m, anim, loop ? i / n : n > 1 ? i / (n - 1) : 0); const f = snap(m, cfg); fr.push({ anim, n: i, img: f.finish(), ox: cfg.ox, oy: cfg.oy }); m.dispose(); } return pack(fr, 1024); };

// rắn: đường cong thân -> ống, bụng vàng
function snake(m, pts, rad, col, belly, o = {}) {
  const c = new THREE.CatmullRomCurve3(pts), N = 56, P = c.getPoints(N), R = rng(5);
  const spots = Array.from({ length: 90 }, () => [R(), R() * PI2]);
  m.group = 1; m.tube(P, t => rad(t), 0, { seg: 18, colorAt: (t, a, p) => { const d = Math.cos(a - (o.bellyA || 0)); if (d > .55) return sh(belly, .86 + .22 * (Math.floor(t * 46) % 2)); const k = .9 + .16 * Math.sin(t * 60) * Math.cos(a * 2); return sh(col, spots.some(s => Math.abs(s[0] - t) < .012 && Math.abs(s[1] - a) < .3) ? 1.6 : k); } });
  return P;
}
function snakeHead(m, p, ang, s, col, belly, open, o = {}) {
  const d = V(Math.cos(ang), Math.sin(ang), .25).normalize(), u = V(-Math.sin(ang), Math.cos(ang), 0), q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(d, u, d.clone().cross(u).normalize()));
  const at = (x, y, z) => p.clone().addScaledVector(d, x * s).addScaledVector(u, y * s).add(V(0, 0, z * s));
  m.group = 2; m.ball(at(3, 1.2, 0), [8 * s, 3.8 * s, 5 * s], col, { q }); m.ball(at(-2, .6, 0), [5.4 * s, 4.6 * s, 5.2 * s], col, { q });
  const jq = q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), -open * .9));
  m.group = 3; const jd = V(1, 0, 0).applyQuaternion(jq); m.ball(at(-1, -2, 0).addScaledVector(jd, 3.6 * s), [6.4 * s, 1.7 * s, 4 * s], belly, { q: jq });
  if (open > .25) { m.group = 4; m.ball(at(1.5, -1.2 - open, 0), [4 * s, 1.6 * s, 3 * s], 0x9c2a2a, { q }); m.group = 5; for (const z of [2, 3.4]) m.limb(at(8, -.6, z), at(8.4, -4.2, z), .8 * s, .15 * s, 0xf8f0dc); m.group = 6; m.limb(at(4, -2.2 - open, 2), at(13, -2.6 - open * 2, 3), .5 * s, .3 * s, 0xd2303a); }
  m.group = 7; m.ball(at(3.6, 2.7, 3.6), [1.7 * s, 1.5 * s, 1.3 * s], o.eye || 0xffd040, { glow: 0x805000, q }); m.ball(at(4, 2.7, 4.8), [.6 * s, 1.2 * s, .5 * s], 0x140404, { q });
  m.group = 8; m.limb(at(1, 4.4, 3.4), at(7, 3.8, 3.4), 1.1 * s, .7 * s, sh(col, .7));
  if (o.horns) { m.group = 9; for (const z of [-2.4, 3]) m.tube([at(-1, 3.6, z), at(-6, 8, z * 1.6), at(-13, 9.6, z * 2)], t => 1.8 * s * (1 - t * .88), 0xe8d6a8); for (let i = 0; i < 4; i++) m.limb(at(-3 - i * 1.5, -3 - i, 3), at(-9 - i * 2, -8 - i * 1.6, 4), 1.2 * s, .2 * s, sh(belly, .9)); }
}
export function bakeSnake(boss) {
  const s = boss ? 2.1 : 1, col = boss ? 0x3c6a58 : 0x6e4a78, belly = boss ? 0xe0b858 : 0xe6cc84, base = (t) => (t < .12 ? 1.2 + t * 38 : t < .62 ? 5.8 : t < .92 ? 5.6 : 5) * s * (t < .02 ? .5 : 1);
  const w = Math.round(116 * s), h = Math.round(92 * s), cfg = hd({ w, h, ox: Math.round(58 * s), oy: Math.round(80 * s) });
  const v = (x, y, z = 0) => V(x * s, y * s, z * s);
  return run([['idle', 6, 1], ['run', 6, 1], ['wind', 1], ['a1', 4], ['a2', 4], ['hurt', 1], ['down', 2]], cfg, (m, an, p) => {
    const a = p * PI2, sw = Math.sin(a), cs = Math.cos(a); let P, ang = -.12, open = 0;
    if (an === 'idle') P = [v(-24, 3), v(-16, 4, -4), v(6, 5, -9), v(17, 6, -2), v(10, 7, 9), v(-9, 8, 9), v(-15 , 15, 4), v(-4 + sw, 27, 1), v(8 + sw * 1.4, 38 + cs, 0), v(3 + sw * 1.8, 50 + cs * 1.4, 0), v(10 + sw * 2, 55 + cs * 1.4, 1)];
    else if (an === 'run') { const q = k => Math.sin(a + k) * 5; P = [v(-46, 3), v(-36, 4 + Math.max(0, q(0)) * .8, 4), v(-22, 4 + Math.max(0, q(1.6)) * 1.3, -4), v(-8, 5 + Math.max(0, q(3.2)) * 1.2, 4), v(5, 7, 0), v(13, 17, 0), v(9 + sw, 30, 0), v(12 + sw, 38 + cs, 0), v(18 + sw, 41 + cs, 1)]; ang = -.2; }
    else if (an === 'wind') { P = [v(-24, 3), v(-10, 4, -7), v(10, 5, -7), v(14, 6, 5), v(-4, 7, 9), v(-18, 12, 4), v(-20, 26, 1), v(-10, 38, 0), v(-14, 50, 0), v(-6, 56, 1)]; open = .9; ang = .1; }
    else if (an === 'a1' || an === 'a2') { const k = an === 'a1' ? [0, 1, .85, .4][Math.round(p * 3)] : [0, 1, 1, .5][Math.round(p * 3)]; P = [v(-26, 3), v(-18, 4, -6), v(2, 5, -8), v(8, 6, 6), v(-10, 8, 8), v(lerp(-18, -10, k), lerp(14, 14, k), 3), v(lerp(-16, 6, k), lerp(28, 24, k), 0), v(lerp(-12, 24, k), lerp(42, 25, k), 0), v(lerp(-8, 38, k), lerp(52, 22, k), 1)]; open = .3 + k * .6; ang = lerp(.1, -.18, k); }
    else if (an === 'hurt') { P = [v(-24, 3), v(-10, 4, -6), v(12, 5, -6), v(14, 6, 6), v(-6, 7, 8), v(-14, 14, 4), v(-12, 27, 0), v(-14, 38, 0), v(-22, 46, 0)]; ang = 1.1; open = .7; }
    else { const k = p; P = [v(-34, 3), v(-20, 4, 6), v(-4, 4, -7), v(10, 4 + (1 - k) * 8, 5), v(24, 4 + (1 - k) * 12, -2), v(36, 4 + (1 - k) * 10, 0)]; ang = -.1; open = .5; }
    const Q = snake(m, P, base, col, belly, { bellyA: an === 'run' ? -.6 : .1 }), e = Q[Q.length - 1]; snakeHead(m, e, ang, s * 1.05, col, belly, open, { horns: boss, eye: boss ? 0xff6030 : 0 });
    if (boss) { m.group = 10; for (let i = 14; i < 52; i += 3) { const q = Q[i], t = Q[i + 1].clone().sub(q).normalize(), n = V(-t.y, t.x, 0); if (n.x > 0 && Math.abs(t.y) > .4) n.negate(); m.limb(q.clone().addScaledVector(n, 5 * s), q.clone().addScaledVector(n, 9.4 * s).addScaledVector(t, -3 * s), 1.8 * s, .2 * s, 0xb8864a); } }
  });
}
export function bakeScorpion() {
  const cfg = hd({ w: 116, h: 84, ox: 54, oy: 70, pitch: .32 }), C = 0x9a5434, D = 0x5e3220, L = 0xd89a54;
  return run([['idle', 4, 1], ['run', 6, 1], ['wind', 1], ['a1', 4], ['a2', 4], ['hurt', 1], ['down', 1]], cfg, (m, an, p) => {
    const a = p * PI2, mv = an === 'run' ? 1 : 0, b = an === 'idle' ? Math.sin(a) * .8 : 0, k = an === 'wind' ? -1 : an[0] === 'a' ? [0, 1, .9, .3][Math.round(p * 3)] : 0, flip = an === 'down' ? -1 : 1, y0 = an === 'down' ? 12 : 12 + b;
    const v = (x, y, z) => V(x, flip < 0 ? 16 - (y - 6) : y, z);
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { m.group = s > 0 ? 2 : 1; const x = 10 - i * 7, ph = Math.sin(a + i * 1.6 + (s > 0 ? 0 : 3.1)) * mv, f = V(x + (1.5 - i) * 9 + ph * 6, Math.max(0, Math.cos(a + i * 1.6 + (s > 0 ? 0 : 3.1))) * mv * 4 + .8, s * 17), kn = V(x + (1.5 - i) * 5 + ph * 2.4, 17, s * 11); if (flip < 0) { f.y = 26; kn.y = 19; } m.limb(v(x, y0 - 1, s * 4), kn, 1.9, 1.5, s > 0 ? C : D); m.limb(kn, f, 1.4, .6, s > 0 ? C : D); }
    m.group = 3; for (let i = 0; i < 6; i++) m.ball(v(12 - i * 5.4, y0 + 1 + Math.sin(i * .6) * 2, 0), [5.6, 7.4 - i * .5, 9 - i * .8], i % 2 ? C : sh(C, 1.2));
    m.group = 4; const t0 = V(-16, y0 + 2, 0), tip = an === 'hurt' ? V(-36, 26, 0) : V(lerp(-6 + b, 34, Math.max(0, k)) - (k < 0 ? 12 : 0), lerp(46 + b, 17, Math.max(0, k)) + (k < 0 ? 6 : 0), 2); const mid = [V(-26, y0 + 10, 0), V(-28 + k * 8, 34 + k * 2, 0), V(lerp(-20, 6, Math.max(0, k)), 47, 0)]; const pts = new THREE.CatmullRomCurve3([t0, ...mid, tip].map(q => flip < 0 ? V(q.x - 10, Math.max(4, 30 - q.y * .5), q.z) : q)).getPoints(8);
    pts.forEach((q, i) => { if (i < 8) { m.limb(q, pts[i + 1], 3, 2.6, D); m.ball(q.clone().lerp(pts[i + 1], .5), 4.6 - i * .22, i % 2 ? C : L); } }); const e = pts[8], dd = e.clone().sub(pts[7]).normalize(); m.group = 5; m.ball(e, 3.6, L); m.limb(e, e.clone().addScaledVector(dd, 5).add(V(3, -5, 0)), 1.8, .2, 0x2a1410);
    for (const s of [-1, 1]) { const cx = 25 + (an === 'a1' ? k * 9 : b), cy = 11 + (s > 0 ? 0 : 3) + (an === 'wind' ? 6 : 0); m.group = s > 0 ? 7 : 6; const c = s > 0 ? C : D; m.limb(v(13, y0, s * 5), v(20, y0 + 3, s * 11), 2.2, 2.2, c); m.limb(v(20, y0 + 3, s * 11), v(cx, cy, s * 9), 2.2, 2.4, c); m.ball(v(cx + 3, cy, s * 9), [6, 4.2, 4], sh(c, 1.15)); m.tube([v(cx + 6, cy + 2, s * 9), v(cx + 12, cy + 5, s * 8), v(cx + 16, cy + 1, s * 7)], t => 2 * (1 - t * .85), L); m.tube([v(cx + 6, cy - 2, s * 9), v(cx + 11, cy - 4, s * 8), v(cx + 15, cy - 1, s * 7)], t => 1.7 * (1 - t * .85), L); }
    m.group = 8; for (const z of [-1.6, 2.6]) m.ball(v(16, y0 + 2.6, z), 1.2, 0xffe070, { glow: 0x806000 });
  });
}
// thú bốn chân: ngựa chiến và sói bạc
function quad(m, p, o) {
  const s = o.s, a = p * PI2, g = o.gait, C = o.c, b = g ? Math.sin(a) * o.bob : Math.sin(a) * .5, tilt = g ? Math.cos(a) * o.tilt : (o.pitch || 0), y = o.leg + b;
  const v = (x, yy, z = 0) => V(x * s * Math.cos(tilt) - (yy) * s * Math.sin(tilt), y * s + x * s * Math.sin(tilt) + yy * s * Math.cos(tilt), z * s);
  const leg = (x, z, ph, grp, far, hind) => { const c = far ? sh(C.leg, .62) : C.leg, q = a + ph, hip = v(x, -2, z * .8), sw = g ? Math.cos(q) * o.stride : 0, lift = g ? Math.max(0, -Math.sin(q)) * o.lift : 0, ft = V((x + sw + (o.stand || 0) * (hind ? -1 : 1)) * s, (1.2 + lift) * s, z * s), kn = hip.clone().lerp(ft, .5).add(V((hind ? -3.6 : 2.6) * s + (g ? (hind ? -1 : 1) * lift * .35 * s : 0), lift * .25 * s, 0)); m.group = grp; m.limb(hip, kn, o.thigh * s, o.shin * 1.15 * s, c); m.limb(kn, ft, o.shin * s, o.shin * .8 * s, c); m.group = grp + 1; if (o.horse) { m.limb(kn.clone().lerp(ft, .35), kn.clone().lerp(ft, .9), 2.7 * s, 3 * s, far ? 0x6a707c : 0xaab2c0); m.limb(ft.clone().add(V(0, 1.4 * s, 0)), ft.clone().add(V(1.4 * s, -.6 * s, 0)), 2.5 * s, 2.9 * s, 0x2c2628); } else m.ball(ft.clone().add(V(1.6 * s, 0, 0)), [2.8 * s, 1.5 * s, 2 * s], c); };
  const P = o.phases || [0, .7, 3.1, 3.8];
  leg(o.len * .5, -4, P[1], 1, true, false); leg(-o.len * .5, -4, P[3], 3, true, true);
  // đuôi
  m.group = 5; const tw = g ? 1 : 0; const tl = o.tail.map((q, i) => v(-o.len * .62 + q[0] - tw * i * (o.horse ? 3 : 1.5), q[1] + tw * i * (o.horse ? 4 : 1) + Math.sin(a - i * .9) * (tw ? 2.5 : 1) * i * .5, q[2] || 0)); m.tube(new THREE.CatmullRomCurve3(tl).getPoints(12), t => o.tailR(t) * s, C.tail, { colorAt: (t, q) => sh(C.tail, .8 + .5 * Math.max(0, Math.sin(q * 3 + t * 5))) });
  m.group = 6; m.tube(new THREE.CatmullRomCurve3([v(-o.len * .68, 2), v(-o.len * .5, 2.6), v(-o.len * .1, .8), v(o.len * .3, 1), v(o.len * .6, 3), v(o.len * .72, 4)]).getPoints(12), t => o.bodyR(t) * s, C.body, { seg: 16, colorAt: (t, q) => sh(C.body, .94 + (o.horse ? .06 : .16) * Math.sin(t * 34 + q * 5)) });
  // cổ, đầu
  const nk = g ? Math.sin(a + .6) * 1.6 : Math.sin(a) * .6, n0 = v(o.len * .55, 5), n1 = v(o.len * .55 + o.neck[0], 5 + o.neck[1] + nk, 0), hd = o.headA + (g ? Math.sin(a) * .06 : 0) + tilt; m.group = 7; m.limb(n0, n1, o.neckR[0] * s, o.neckR[1] * s, C.body);
  const d = V(Math.cos(hd), Math.sin(hd), .12).normalize(), u = V(-Math.sin(hd), Math.cos(hd), 0), at = (x, yy, z = 0) => n1.clone().addScaledVector(d, x * s).addScaledVector(u, yy * s).add(V(0, 0, z * s));
  o.head(m, { at, d, u, s, a, C, v, n0, n1, g });
  leg(o.len * .5, 4, P[0], 9, false, false); leg(-o.len * .5, 4, P[2], 11, false, true);
  return { v, at, y, tilt };
}
const HORSE = g => ({ s: 1, horse: true, gait: g, len: 30, leg: 27, thigh: 5.4, shin: 2.5, stride: 13, lift: 11, bob: 2.6, tilt: .09, c: { body: 0xdfe0e8, leg: 0xd2d4de, tail: 0x5a5266, mane: 0x4a4258 }, tail: [[0, 3], [-5, 5], [-11, -1], [-13, -12], [-12, -21]], tailR: t => t < .1 ? 2 : 4.6 * (1 - t * .75), bodyR: t => t < .1 ? 6 : t < .35 ? 9.4 : t < .65 ? 9 : t < .9 ? 9.6 : 7, neck: [11, 17], neckR: [7.4, 4.6], headA: -.62, phases: [0, .8, 2.7, 3.5],
  head(m, k) { const { at, C, n0, n1, a, g } = k; m.group = 8; m.limb(at(-1, 0), at(8, 0), 5, 3.8, C.body); m.limb(at(8, 0), at(15, -.6), 3.6, 2.9, C.body); m.group = 13; m.plate([[-3, 0], [9, 2.4], [16, .4], [15, -1.4], [6, -.6], [-3, -2]], 7, 0xb9c2d2, at(-.5, 4.4), k.d, k.u); m.limb(at(3, 5), at(1.4, 11), 1.3, .2, 0xf0c050); m.group = 14; for (const z of [-2.6, 2.8]) m.limb(at(-3, 4, z), at(-5.4, 10, z * 1.2), 1.7, .3, C.body); m.group = 15; m.ball(at(4.6, .8, 4.2), 1.2, 0x181018); m.ball(at(14.6, -1, 2.4), .8, 0x3a2c34);
    m.group = 16; const n = 7; for (let i = 0; i < n; i++) { const t = i / (n - 1), b = n0.clone().lerp(at(-2, 4), t).add(V(-4.6 + t * 2, 3, 0)); m.tube([b, b.clone().add(V(-5 - (g ? 4 : 0), 1 + Math.sin(a + i) * 1.4, 2)), b.clone().add(V(-9 - (g ? 7 : 0), -4 + (g ? 5 : 0) + Math.sin(a + i) * 2, 3))], q => 2.8 * (1 - q * .85), i % 2 ? C.mane : sh(C.mane, 1.35)); } m.group = 17; m.limb(at(1, -3.6, 0), at(11, -2.8, 0), .7, .7, 0x8a4a30); } });
export function bakeRide(id) {
  const set = id === 'thienvuong' ? ANIMS.pole() : id === 'duongmon' ? ANIMS.thrower() : ANIMS.blade(), hold = set.ride, o = { ...OUTFITS[id], skirt: 0 }, cfg = { w: 190, h: 156, ox: 92, oy: 134 }, fr = [];
  for (const [anim, n, g] of [['idle', 4, 0], ['run', 6, 1]]) {
    const S = { t: 0 }, C = { cape: o.cape && new Chain(6, 6), hair: o.longHair && new Chain(o.longHair, 5.4), rib: o.ribbons ? [new Chain(5, 5.4), new Chain(6, 5)] : null };
    for (let q = 0; q < 3 * n; q++) { const i = q % n, p = i / n, H = HORSE(g), a = p * PI2, b = g ? Math.sin(a) * 2.6 : Math.sin(a) * .5;
      const P = { ...REST, ...hold, hx: -4, hy: 0, lean: g ? 16 : 3, yaw: 52, head: 36, fn: [6, -13, 0], ff: [6, -13, 0], w: [hold.w[0] - 3, hold.w[1] - 20, hold.w[2]], hf: hold.hf ? [hold.hf[0] - 2, hold.hf[1] - 20, hold.hf[2]] : [6, 6, 0] };
      const J = solve(P, o), back = J.f.clone().multiplyScalar(-1);
      for (let k = 0; k < 10; k++) { const W = { x: g ? -1500 : -80, y: g ? 380 : 0, z: 40 }, dt = .009; if (C.cape) S.cape = C.cape.step(J.neck.clone().addScaledVector(back, 5), V(-.4, -1, -.2).normalize(), { ...W, y: W.y + Math.sin(a + k * .1) * 200 }, dt * 1.6, .93, -22); if (C.hair) S.hair = C.hair.step(J.headC.clone().addScaledVector(J.hf, -9).addScaledVector(J.hu, 3), V(-.5, -1, 0).normalize(), W, dt * 1.6, .92, -10); if (C.rib) S.rib = [C.rib[0].step(J.neck.clone().addScaledVector(back, 5), V(-.8, -.6, 0).normalize(), W, dt * 1.6, .94, -20), C.rib[1].step(J.hip.clone().addScaledVector(back, 5), V(-.7, -.7, 0).normalize(), W, dt * 1.6, .94, -20)]; }
      if (q < 2 * n) continue;
      const m = new Model(); quad(m, p, H); m.group = 18; m.ball(V(-4, 27 + b + 8, 0), [9, 3.4, 9.6], 0x7a2a30); m.group = 19; m.ball(V(-4, 27 + b + 3, 4.4), [8, 6.4, 6.4], 0x3a3f58);
      const before = m.root.children.length; build(m, P, o, S); const dy = 27 + b + 11; for (const c of m.root.children.slice(before)) { c.position.y += dy; c.userData.g += 0; if (c.userData.g < 50) c.userData.g = c.userData.g === 2 ? 2 : c.userData.g + 0; }
      // mặt người ngồi trên ngựa: nhóm 2 của ngựa đã đổi để khỏi lẫn
      const f = snap(m, cfg), img = f.finish(); f.zoom = 1; const J2 = { ...J, headC: J.headC.clone().add(V(0, dy, 0)) }; paintFace(f, img, J2, o, P); m.dispose(); fr.push({ anim, n: i, img, ox: cfg.ox, oy: cfg.oy }); }
  }
  return pack(fr, 1024);
}
export function bakeWolf(snow) {
  const mk = (g, x = {}) => ({ s: 1, gait: g, len: 27, leg: 18, thigh: 4.4, shin: 1.9, stride: 12, lift: 7, bob: 2, tilt: .13, c: snow ? { body: 0xe8eef4, leg: 0xd4dee8, tail: 0xf6fafc } : { body: 0xaab4c2, leg: 0x98a2b2, tail: 0x8892a4 }, tail: [[0, 2], [-5, 3], [-11, 2], [-17, 0]], tailR: t => t < .1 ? 1.8 : 3.8 * (1 - Math.abs(t - .45) * 1.5) + .4, bodyR: t => t < .1 ? 4.6 : t < .4 ? 6.4 : t < .7 ? 7.6 : 7.4, neck: [7, 7], neckR: [7, 5], headA: -.2, phases: [0, .6, 3, 3.6], jaw: .15,
    head(m, k) { const { at, C, n0, n1 } = k; const j = this.jaw; m.group = 16; for (let i = 0; i < 9; i++) { const t = i / 8; const b = n0.clone().lerp(n1, t).add(V(-3 + t * 1, 4, 2)); m.limb(b, b.clone().add(V(-6.4, 1.6 - t * 3, 2)), 2.8, .3, i % 2 ? (snow ? 0xffffff : 0xc6d0dc) : snow ? 0xa8c4da : 0x8a94a6); } m.group = 8; m.ball(at(2, .6), [6, 5.2, 5.2], C.body); m.limb(at(5, -.4), at(13, -1.2), 3, 1.9, C.body); m.group = 13; m.limb(at(4, -2.6), at(4 + 8 * Math.cos(j), -2.8 - 9 * Math.sin(j)), 1.8, 1.1, 0x8a94a6); if (j > .3) { m.group = 14; m.ball(at(6.5, -3), [3.4, 1.4, 1.8], 0xa02c30); for (const x of [8, 11.6]) m.limb(at(x, -2.2, 1.8), at(x, -5, 1.8), .7, .1, 0xffffff); } m.group = 15; for (const z of [-2.6, 2.8]) m.limb(at(-1, 4, z), at(-3.4, 11, z), 2.3, .3, 0x7a8496); m.ball(at(5.4, 1.8, 3.6), 1.1, 0x60d8ff, { glow: 0x2080c0 }); m.ball(at(13.6, -.6, .6), 1.2, 0x1a1a22); }, ...x });
  const cfg = hd({ w: 110, h: 72, ox: 52, oy: 60 });
  return run([['idle', 4, 1], ['run', 6, 1], ['wind', 1], ['a1', 4], ['a2', 4], ['hurt', 1], ['down', 1]], cfg, (m, an, p) => {
    if (an === 'idle') quad(m, p, mk(0)); else if (an === 'run') quad(m, p, mk(1)); else if (an === 'wind') quad(m, 0, mk(0, { leg: 13, pitch: -.16, jaw: .5, stand: 3 })); else if (an[0] === 'a') { const k = Math.round(p * 3); quad(m, .15 * k, mk(k < 3 ? 1 : 0, { leg: [16, 23, 22, 18][k], jaw: [.6, .9, .3, .2][k], pitch: 0, headA: [.1, -.1, -.35, -.2][k] })); } else if (an === 'hurt') quad(m, 0, mk(0, { pitch: .28, headA: .5, jaw: .6 }));
    else { quad(m, 0, mk(0, { jaw: .3 })); m.root.rotation.x = -1.25; m.root.position.set(0, 5, 0); }
  });
}
