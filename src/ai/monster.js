// Quái và boss: máy trạng thái nhỏ. Đòn nào cũng có pha báo trước (wind).
import { DATA } from '../data/registry.js';
import { stat, defOf } from '../combat/stats.js';
const DT = 1 / 60;
export function nearest(w, a, sight = 1e9) {
  let best = null, bs = sight; for (const t of w.actors) { if (t.team === a.team || t.dead || t.stealth > 0) continue; let d = Math.abs(t.x - a.x) + Math.abs(t.y - a.y) * .8; if (t.kind === 'decoy') d *= .35; if (d < bs) { bs = d; best = t; } } return best;
}
const busy = (w, a) => { let n = 0; for (const t of w.actors) if (t !== a && t.team === a.team && !t.dead && t.kind === 'mob' && t.ai && (t.ai.s === 'wind' || t.ai.s === 'atk')) n++; return n; };

export function monsterBrain(w, a) {
  const d = defOf(a), A = a.ai || (a.ai = { s: 'rest', t: 0, T: d.rest * .4 }); A.t += DT; if (a.jit == null) a.jit = .85 + w.rnd() * .3;
  const go = (s, T = 0) => { a.ai = { s, t: 0, T, x: A.x }; a.act = null; };
  const tg = a.alert && !a.alert.dead && !(a.alert.stealth > 0) && A.s !== 'idle' ? (nearest(w, a, d.sight * 2.2) || a.alert) : nearest(w, a, a.angry ? 1e4 : d.sight), sp = stat(a, 'speed') * a.jit;
  if (a.stunT > 0 || a.st.choang > 0 || a.st.bang > 0 || a.downT > 0) { a.want = 0; return; }
  if (A.s === 'idle') { if (tg) return go('chase'); const k = Math.sin(w.time * .7 * a.jit + a.uid); a.want = Math.abs(k) > .5 && Math.abs(a.x - a.home) < 80 ? Math.sign(k) * sp * .4 : a.x - a.home > 60 ? -sp * .4 : a.x - a.home < -60 ? sp * .4 : 0; if (a.want) a.face = Math.sign(a.want); return; }
  if (!tg) { a.want = 0; if (A.t > .6) go('idle'); return; }
  const dx = tg.x - a.x, ax = Math.abs(dx), dy = tg.y - a.y, dir = Math.sign(dx) || 1;
  if (A.s === 'chase') {
    a.face = dir; const near = ax < d.range + tg.w * .4 && Math.abs(dy) < (d.type === 'ranged' ? 170 : 56);
    if (d.type === 'ranged' && ax < 120 && A.t < 1.6) { a.want = -dir * sp; if (a.blocked) a.want = 0; if (A.t > .9) go('wind', d.wind); return; }
    if (near) { a.want = 0; if (busy(w, a) < 3) go('wind', d.wind); return; }
    const crowd = w.actors.some(t => t !== a && t.team === a.team && t.kind === 'mob' && !t.dead && Math.abs(t.x - a.x) < 22 && Math.abs(t.y - a.y) < 20 && t.uid < a.uid);
    a.want = dir * sp * (crowd ? .35 : 1);
    if (dy < -46 && ax < 90) { a.want = 0; if (!['mangxa', 'bocap'].includes(a.id) && a.ground && A.t > .8) { a.vy = dy < -110 ? -620 : -540; a.ground = false; a.plat = null; a.jumps = 1; a.want = dir * 60; A.t = 0; } else a.want = Math.sin(w.time * 1.3 + a.uid) * sp * .5; }
    else if (a.blocked && a.ground) { a.vy = -470; a.ground = false; a.plat = null; }
    else if (dy > 46 && a.plat && ax < 60) a.want = dir * sp;
    return;
  }
  if (A.s === 'wind') { a.want = 0; if (A.t < A.T * .6) a.face = dir; if (A.t >= A.T) { go('atk'); a.ai.seen = new Set(); const v = w.rnd() < .35 ? 'a2' : 'a1'; a.act = { k: v, m: {}, t: 0, dur: .4 }; if (d.type === 'leap') { a.vx = a.face * Math.min(330, ax * 2.4 + 90); a.vy = -250; a.ground = false; a.plat = null; } else if (d.type === 'rush') a.vx = a.face * 400; else a.vx = a.face * 50; w.emit('swing', { a, k: v, x: a.x, y: a.y, mob: 1 }); } return; }
  if (A.s === 'atk') {
    const t = A.t, o = { kb: d.kb, lift: 40, stun: .26, status: d.status, statusT: d.statusT, once: A.seen }; if (a.act) a.act.t = t;
    if (d.type === 'ranged') { if (!A.hit && t > .05) { A.hit = 1; const ty = tg.y - tg.h * .5 - (a.y - 27), L = Math.hypot(dx, ty) || 1; w.shoot(a, { kind: 'ten', x: a.x + a.face * 16, y: a.y - 27, vx: Math.max(.5, ax / L) * d.shotV * a.face, vy: Math.max(-.6, Math.min(.6, ty / L)) * d.shotV, life: 1.3, r: 5, mul: d.mul, kb: d.kb, stun: .2 }); w.emit('throw', { x: a.x, y: a.y }); } }
    else if (d.type === 'leap') { if (t < .5) w.boxHit(a, [4, 0, d.w * .5 + 14, d.h + 8], d.mul, o); }
    else if (d.type === 'rush') { if (t < .28) w.boxHit(a, [2, 0, 50, d.h], d.mul, o); else a.vx *= .8; }
    else if (!A.hit && t > .09) { A.hit = 1; w.boxHit(a, [6, -4, d.range + 8, d.h + 6], d.mul, o); a.vx = 0; }
    if (t > (d.type === 'leap' ? .55 : .42) && (a.ground || t > 1.2)) go('rest', d.rest * (.8 + w.rnd() * .5)); return;
  }
  if (A.s === 'rest') { a.face = dir; a.want = ax < 40 ? -dir * sp * .5 : 0; if (A.t >= A.T) go('chase'); }
}

export function bossBrain(w, a) {
  const d = DATA.bosses[a.id], A = a.ai || (a.ai = { s: 'rest', t: 0, T: 1 }); A.t += DT; a.scd ||= {}; for (const k in a.scd) a.scd[k] -= DT;
  if (a.asleep) { a.want = 0; A.t = 0; return; }
  const rage = a.phase === 2 ? d.rage2 : 1, tg = nearest(w, a), go = (s, x = {}) => { a.ai = { s, t: 0, ...x }; };
  if (a.phase === 1 && a.hp < a.maxHp * .5) { a.phase = 2; w.emit('phase', { a, x: a.x, y: a.y }); a.act = null; go('roar', { T: 1 }); a.inv = 1; return; }
  if (!tg) { a.want = 0; a.act = null; return; }
  const dx = tg.x - a.x, ax = Math.abs(dx), dir = Math.sign(dx) || 1;
  if (A.s === 'roar') { a.want = 0; if (A.t > A.T) go('rest', { T: .2 }); return; }
  if (A.s === 'rest') {
    a.act = null; if (A.t < A.T) { a.want = 0; return; } a.face = dir;
    const opts = Object.entries(d.skills).filter(([k, s]) => !(a.scd[k] > 0) && (s.phase || 1) <= a.phase).map(([k, s]) => { let v = 1; if (s.type === 'strike') v = ax < s.reach + 10 ? 2.4 : 0; else if (s.type === 'charge') v = ax > 130 ? 1.8 : .5; else if (s.type === 'volley') v = ax > 110 ? 1.4 : .5; else if (s.type === 'summon') v = w.actors.filter(q => q.kind === 'mob' && q.team === a.team && !q.dead).length < 3 ? 1.6 : 0; else if (s.type === 'leap') v = 1.3; if (tg.y < a.y - 70 && s.type !== 'strike') v *= 1.5; return [k, s, v * (.6 + w.rnd() * .8)]; }).filter(q => q[2] > 0).sort((p, q) => q[2] - p[2]);
    const c = opts[0]; if (!c || (ax > 150 && c[2] < .75)) { a.want = dir * stat(a, 'speed') * rage; if (A.t > A.T + 2.5) A.t = 0; return; }
    const [k, s] = c, W = s.wind / (rage > 1 ? 1.12 : 1); a.scd[k] = s.cd / rage; a.want = 0; go('wind', { k, sk: s, T: W, x: tg.x }); a.act = { k: 'wind', m: {}, t: 0 }; w.emit('cast', { a, name: s.name, x: a.x, y: a.y });
    const z = o => w.zones.push({ src: a, team: a.team, t: 0, warn: 1, mul: s.mul, kb: s.kb, lift: 190, stun: .45, status: s.status, statusT: 3, ...o });
    if (s.type === 'strike') z({ kind: 'warn', x: a.x + a.face * (s.reach * .5 + 6), y: a.y, w: s.reach * .5, h: s.h, r: s.reach * .5, delay: W + .08, life: W + .3 });
    else if (s.type === 'charge') { const L = s.speed * s.time, x1 = Math.max(20, Math.min(w.layout.w - 20, a.x + a.face * L)); z({ kind: 'warn', visual: 1, x: (a.x + x1) / 2, y: a.y, w: Math.abs(x1 - a.x) / 2, h: 60, r: Math.abs(x1 - a.x) / 2, delay: W }); }
    else if (s.type === 'leap') { const x = Math.max(60, Math.min(w.layout.w - 60, tg.x + (tg.vx || 0) * .25)); a.ai.x = x; z({ kind: 'dap', x, y: w.groundAt(x), r: s.radius, w: s.radius, h: 74, delay: W + .5, life: W + .8, lift: 320 }); }
    else if (s.type === 'rain') for (let i = 0; i < s.n; i++) { const x = Math.max(30, Math.min(w.layout.w - 30, tg.x + (i - (s.n - 1) / 2) * s.radius * 2.5 + (w.rnd() - .5) * 40)); z({ kind: s.status === 'bong' ? 'lua' : 'sa', x, y: w.groundAt(x), r: s.radius, w: s.radius, h: 96, delay: W + .15 + ((i * 2) % s.n) * .13, life: W + .8 + ((i * 2) % s.n) * .13 }); }
    return;
  }
  if (A.s === 'wind') { a.act.t = A.t; if (A.t >= A.T) { const s = A.sk; go('atk', { k: A.k, sk: s, x: A.x, seen: new Set() }); a.act = { k: s.type === 'leap' ? 'a2' : 'a1', m: {}, t: 0 }; if (s.type === 'leap') { a.vy = -.5 * DATA.rules.gravity * .5; a.vx = (A.x - a.x) / .5; a.ground = false; a.leap = 1; } if (s.type === 'summon') for (let i = 0; i < s.n; i++) { const x = Math.max(40, Math.min(w.layout.w - 40, a.x + (i ? 1 : -1) * 130)); const m = w.spawn(s.who, a.lv, x, a.team); m.angry = 1; w.emit('burst', { x, y: m.y, elem: a.elem, small: 1 }); } if (s.type === 'volley') for (let i = 0; i < s.n; i++) { const an = (i / (s.n - 1) - .5) * s.spread - .12, y = a.y - a.h * .72; w.shoot(a, { kind: 'doc', x: a.x + a.face * 40, y, vx: Math.cos(an) * s.shotV * a.face, vy: Math.sin(an) * s.shotV, g: 130, life: 2.4, r: 11, mul: s.mul, kb: 60, stun: .2, status: s.status, statusT: 3 }); } w.emit('swing', { a, k: 'a1', x: a.x, y: a.y, mob: 1, boss: 1, type: s.type }); } return; }
  if (A.s === 'atk') { const s = A.sk; if (a.act) a.act.t = A.t; let T = .5;
    if (s.type === 'charge') { T = s.time + .15; if (A.t < s.time) { a.vx = a.face * s.speed; w.boxHit(a, [a.w * .5, 0, a.w * .5 + 22, a.h * .8], s.mul, { kb: s.kb, lift: 220, stun: .45, once: A.seen }); if (a.blocked) { a.ai.t = s.time; w.emit('slam', { x: a.x, y: a.y, elem: a.elem }); } } else a.vx *= .8; }
    else if (s.type === 'leap') { T = .75; if (a.ground && a.leap) { a.leap = 0; a.vx = 0; w.emit('slam', { x: a.x, y: a.y, elem: a.elem }); } }
    else a.vx *= .7;
    if (A.t > T && a.ground) { a.vx = 0; go('rest', { T: (.55 + w.rnd() * .5) / rage }); a.act = null; } }
}
