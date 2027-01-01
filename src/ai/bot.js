// Bộ não bot và nút Auto. Chỉ ra lệnh qua a.cmd như người chơi, không sửa thẳng trạng thái.
// Ngoài: ưu tiên phản ứng (né > mục tiêu > đánh). Trong: chấm điểm 0..1 để chọn chiêu, có quán tính.
import { DATA } from '../data/registry.js';
import { nearest } from './monster.js';
const DT = 1 / 60, cl = v => v < 0 ? 0 : v > 1 ? 1 : v;
export const comp = (s, n) => s <= 0 ? 0 : s + (1 - s) * (1 - 1 / n) * s; // bù khi nhân nhiều yếu tố

export function steer(w, a, tx, ty, c, stopAt = 10) {
  const dx = tx - a.x, ax = Math.abs(dx), dy = ty - a.y; c.mx = ax > stopAt ? Math.sign(dx) : 0; c.jumpHeld = true;
  if (a.blocked && a.ground && c.mx) c.jump = true;
  if (dy < -44 && ax < 150) { if (a.ground) c.jump = true; else if (a.vy > -40 && a.jumps < 2) c.jump = true; }
  else if (!a.ground && a.vy > 60 && a.jumps < 2 && w.groundAt(a.x + Math.sign(dx) * 30) < a.y - 20) c.jump = true;
  if (dy > 44 && a.plat && ax < 170) c.drop = true;
}
function threat(w, a) {
  for (const z of w.zones) if (z.team !== a.team && !z.fired && (z.warn || z.kind === 'kiem' || z.kind === 'hoa' || z.kind === 'batquai') && z.delay - z.t < .5 && Math.abs(z.x - a.x) < (z.w || z.r) + 16 && a.y > z.y - (z.h || 70)) return { id: z, x: z.x, t: z.delay - z.t, w: z.w || z.r };
  for (const s of w.shots) if (s.team !== a.team && Math.sign(s.vx) === Math.sign(a.x - s.x) && Math.abs(a.x - s.x) < Math.abs(s.vx) * .34 && Math.abs(s.y - (a.y - 30)) < 42) return { id: s, x: s.x, t: .2, shot: 1, w: 20 };
  for (const t of w.actors) if (t.team !== a.team && !t.dead && t.act && (t.act.k === 'wind' || t.act.t < .2 || t.act.m?.spin || t.act.m?.dash) && t.act.k !== 'dash' && Math.abs(t.y - a.y) < 90) { const reach = t.act.m?.box ? t.act.m.box[2] + 14 : t.kind === 'hero' ? 0 : 90; const d = Math.abs(t.x - a.x); if (d < reach + (t.act.m?.dash ? 150 : 0) && (Math.sign(a.x - t.x) === t.face || t.act.m?.spin)) return { id: t.act, x: t.x, t: .12, w: reach }; }
  for (const t of w.actors) if (t.team !== a.team && t.kind === 'mob' && t.ai?.s === 'wind' && t.ai.T - t.ai.t < .28 && Math.abs(t.x - a.x) < 120 && Math.abs(t.y - a.y) < 60) return { id: t.ai, x: t.x, t: .2, w: 70 };
  return null;
}
const LIKES = { thienvuong: { near: 84, min: 0 }, ngami: { near: 70, min: 0 }, duongmon: { near: 235, min: 120 }, caibang: { near: 76, min: 0 }, vodang: { near: 78, min: 0 } };

export function makeBot(level = 'caothu') {
  const M = { think: 0, seen: null, seenT: 0, act: null, last: '', note: '', side: 1, sideT: 0, hold: 0 };
  const brain = (w, a) => {
    const P = typeof level === 'string' ? DATA.ai[level] : level, c = a.cmd = { mx: 0 }; if (a.dead) return; M.think -= DT; M.sideT -= DT;
    if (a.order) { const o = a.order, d = Math.abs(o.x - a.x); M.note = d > 16 ? 'theo lệnh' : 'giữ chỗ'; if (d > 14) { steer(w, a, o.x, o.y ?? w.groundAt(o.x), c, 12); if (d > 420 && !a.riding && a.ground && !a.mountT && !(a.cd.mount > 0)) c.mount = true; } return; } /* Admin điều đi */
    // né đòn: chỉ phản ứng sau thời gian phản xạ, mỗi mối nguy tung xúc xắc đúng một lần
    const th = threat(w, a); if (th) { if (M.seen !== th.id) { M.seen = th.id; M.seenT = 0; M.roll = w.rnd() < P.dodge; } M.seenT += DT; if (M.roll && M.seenT >= Math.min(P.react, Math.max(.05, th.t))) { M.note = 'né'; M.roll = false; const away = Math.sign(a.x - th.x) || a.face, wall = a.x + away * 110 < w.gateL + 20 || a.x + away * 110 > w.gateR - 20; if (th.shot && a.ground && w.rnd() < .6) { c.jump = true; c.jumpHeld = true; } else if (!(a.cd.dash > 0)) { c.mx = wall ? -away : away; c.dash = true; } else { c.jump = true; c.jumpHeld = true; c.mx = away; } M.flee = .22; M.fdir = c.mx || away; return; } } else M.seen = null;
    if (M.flee > 0) { M.flee -= DT; c.mx = M.fdir; c.jumpHeld = true; return; }
    const tg = pick(w, a, M), S = DATA.sects[a.sect], L = LIKES[a.sect] || LIKES.thienvuong;
    const goal = a.goal, far = tg ? Math.abs(tg.x - a.x) + Math.abs(tg.y - a.y) : 1e9;
    // mục tiêu trận (cờ, cửa ra, bình máu)
    const pot = a.hp < a.maxHp * .7 && w.drops.find(d => d.kind === 'binh' && Math.abs(d.x - a.x) < 260 && d.t > .4); if (pot && far > 90) { M.note = 'nhặt máu'; steer(w, a, pot.x, pot.y, c, 4); return; }
    if (goal && (!tg || far > (goal.leash ?? 230))) { M.note = goal.note || 'tới mục tiêu'; const d = Math.abs(goal.x - a.x); steer(w, a, goal.x, goal.y ?? w.groundAt(goal.x), c, goal.r ?? 20); if (d > 420 && !a.riding && a.ground && !a.mountT && far > 420 && !(a.cd.mount > 0)) c.mount = true; if (a.riding && d < 70 && a.ground) c.mount = true; return; }
    if (!tg) { M.note = 'chờ'; if (w.idleX != null) steer(w, a, w.idleX, a.y, c, 40); return; }
    const dx = tg.x - a.x, ax = Math.abs(dx), dy = tg.y - a.y, dir = Math.sign(dx) || 1; a.aim = tg.x; M.stunned = tg.stunT > 0 || tg.st.choang > 0 || tg.st.bang > 0;
    if (M.think <= 0) { M.think = P.think * (.85 + w.rnd() * .3); decide(w, a, tg, M, P, S, L, ax, dy); }
    const k = M.act; if (k && k[0] === 's') { if (w.ready(a, k)) { c.mx = dir * (S.moves[k].stealth ? 1 : .2); a.face = dir; c[k] = true; M.act = null; return; } M.act = null; }
    if (k === 'atk') { M.hold -= DT; if (ax < reach(a, S) + tg.w * .5 && Math.abs(dy) < 64) { c.mx = Math.sign(dx) === a.face ? 0 : dir * .2; c.atkHeld = true; M.note = 'đánh'; if (L.min && ax < L.min * .6 && !M.stunned) c.mx = -dir; return; } if (M.hold <= 0) M.act = null; }
    // giữ cự ly
    if (L.min && ax < L.min && !M.stunned) { M.note = 'lùi'; const wall = a.x - dir * 60 < w.gateL + 20 || a.x - dir * 60 > w.gateR - 20; c.mx = wall ? dir : -dir; if (wall && a.ground) c.jump = true; c.jumpHeld = true; if (!(a.cd.dash > 0) && ax < 86 && (wall || w.rnd() < P.dodge * .12)) c.dash = true; return; }
    if (ax > L.near * .9 || Math.abs(dy) > 44) { M.note = 'áp sát'; steer(w, a, tg.x - dir * L.near * .5, tg.y, c, 8); return; }
    if (M.sideT <= 0) { M.sideT = .3 + w.rnd() * .6; M.side = w.rnd() < P.aggro ? 1 : -1; } c.mx = M.side > 0 ? 0 : -dir; M.note = 'dò'; if (M.side > 0) a.face = dir;
  };
  brain.M = M; brain.level = level; return brain;
}
const reach = (a, S) => (a.sect === 'duongmon' ? 270 : S.moves.a1.box[2] - 6) * (a.riding ? DATA.rules.rideReach : 1);
function pick(w, a, M) { let b = null, bs = 1e9; for (const t of w.actors) { if (t.team === a.team || t.dead || t.stealth > 0 || (a.koPk && t.kind === 'hero') || (a.koFarm && (t.kind === 'mob' || t.kind === 'boss'))) continue; let s = Math.abs(t.x - a.x) + Math.abs(t.y - a.y) * 1.3 + 90 * (t.hp / t.maxHp); if (t.kind === 'decoy') s *= .5; if (t === M.tg) s *= .8; if (t.kind === 'congtrinh') { if (a.koThanh) continue; s += t.id === 'xe' ? 30 : a.goal?.ct ? 60 : 190; s -= t.w * .5; } else if (t.kind === 'mob' && w.pvp) s += 70; if (t.inv > .5) s += 120; if (s < bs) { bs = s; b = t; } } M.tg = b; return b; }
function decide(w, a, tg, M, P, S, L, ax, dy) {
  const hp = a.hp / a.maxHp, crowd = w.actors.filter(t => t.team !== a.team && !t.dead && Math.abs(t.x - a.x) < 130 && Math.abs(t.y - a.y) < 90).length, lvl = Math.abs(dy) < 60 ? 1 : .15, dur = tg.hp > a.maxHp * .12 ? 1 : .4, R = k => w.ready(a, k), open = M.stunned || tg.act ? 1 : .72, inR = r => cl((r - ax) / 30 + .5);
  const O = [['atk', comp(cl(P.aggro + (M.stunned ? .3 : 0)) * inR(reach(a, S)) * lvl * .86, 3)]], add = (k, v) => { if (R(k)) O.push([k, v * (.35 + .65 * P.skill) * (w.rnd() < P.skill ? 1 : .2)]); };
  if (a.sect === 'thienvuong') { add('s1', comp(inR(100) * lvl * cl(.55 + crowd * .2) * open, 3)); add('s2', comp(cl(1 - Math.abs(ax - 140) / 130) * lvl * .95, 2)); add('s3', comp(cl(1.25 - ax / 380) * (a.eye > w.time ? 0 : 1) * .7 * dur, 3)); add('s4', comp(inR(120) * cl(.6 + crowd * .2) * dur, 3)); }
  else if (a.sect === 'duongmon') { add('s1', comp(inR(230) * lvl * .9, 2)); add('s2', comp(cl(1.25 - Math.abs(ax - 105) / 130) * lvl, 2)); add('s3', comp(cl((135 - ax) / 60) * cl(1.45 - hp * .75), 2)); add('s4', comp(inR(210) * dur, 2)); }
  else if (a.sect === 'caibang') { add('s1', comp(inR(104) * lvl * open, 2)); add('s2', comp(cl(1 - Math.abs(ax - 145) / 135) * lvl * .95, 2)); add('s3', comp(cl(1.2 - ax / 330) * (a.drunk > w.time ? 0 : 1) * .72 * dur, 3)); add('s4', comp(inR(116) * cl(.6 + crowd * .2) * dur, 3)); }
  else if (a.sect === 'vodang') { const n = (a.noi || 0) / (S.noiMax || 5); add('s1', comp(inR(215) * lvl * cl(.4 + n * .65) * open, 2)); add('s2', comp(inR(98) * lvl * (a.ho > w.time ? .25 : 1) * cl(1.3 - hp * .55), 2)); add('s3', comp(inR(128) * cl(.62 + crowd * .2) * (M.stunned ? .3 : 1) * (tg.dr >= 3 ? .3 : 1) * dur, 2)); add('s4', comp(inR(118) * cl(.6 + crowd * .2) * dur, 3)); }
  else { add('s1', comp(inR(270) * lvl * .85, 2)); add('s2', comp(cl(1.2 - Math.abs(ax - 140) / 130) * lvl * .95, 2)); add('s3', comp(cl((.78 - hp) * 2.4), 1)); add('s4', comp(inR(240) * lvl * dur, 3)); }
  for (const o of O) if (o[0] === M.last && o[1] > 0) o[1] += .05; O.sort((p, q) => q[1] - p[1]); M.scores = O; const b = O[0]; if (b[1] < .18) { M.act = null; return; }
  if (b[0] === 'atk' && w.rnd() > P.combo && M.last === 'atk') { M.act = null; M.last = ''; return; } M.act = M.last = b[0]; M.hold = .5; if (b[0] !== 'atk') M.note = S.moves[b[0]].name;
}
