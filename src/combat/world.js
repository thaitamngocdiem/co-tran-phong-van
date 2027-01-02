// Mô phỏng trận đấu, không đụng tới DOM nên chạy được cả trong node (test, cân bằng).
import { DATA, ELEMENTS } from '../data/registry.js';
import { stat, bonus, addMod, dropMods, rollDamage, defOf } from './stats.js';
import { monsterBrain, bossBrain } from '../ai/monster.js';
export const DT = 1 / 60;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const k0 = k => k[0] === 'a'; // đòn đánh thường
/** chuỗi đánh thường của phái dài mấy đòn (a1, a2, ...) */
export const soDon = M => { let n = 1; while (M['a' + (n + 1)]) n++; return n; };
const KEYS = ['jump', 'atk', 's1', 's2', 's3', 's4', 'dash', 'mount', 'drop'];
let uid = 1;

export class World {
  constructor({ layout, mapId = 'town', seed = 1, pvp = false }) {
    this.layout = layout; this.mapId = mapId; this.pvp = pvp; this.rnd = rng(seed); this.time = 0; this.actors = []; this.shots = []; this.zones = []; this.drops = []; this.events = []; this.gateL = 0; this.gateR = layout.w; this.cheat = {};
  }
  get R() { return DATA.rules; }
  emit(e, o) { if (this.events.length < 400) this.events.push({ ...o, e }); }
  /* ---- địa hình ---- */
  groundAt(x) { const g = this.layout.ground; if (x < 0) x = 0; for (let i = 0; i < g.length; i++) if (x < g[i][1]) return g[i][2]; return g[g.length - 1][2]; }
  platUnder(x, y, tol = 1) { for (const p of this.layout.plats) if (x >= p[0] && x <= p[0] + p[2] && Math.abs(y - p[1]) <= tol) return p; return null; }
  floorBelow(x, y) { let f = this.groundAt(x); for (const p of this.layout.plats) if (x >= p[0] && x <= p[0] + p[2] && p[1] >= y - 1 && p[1] < f) f = p[1]; return f; }
  /* ---- sinh nhân vật ---- */
  _actor(o) {
    const a = { uid: uid++, x: 0, y: 0, px: 0, py: 0, vx: 0, vy: 0, face: 1, w: 24, h: 62, team: 0, lv: 1, mods: [], st: { choang: 0, bang: 0, cham: 0, doc: 0, bong: 0 }, dots: [], act: null, stunT: 0, downT: 0, inv: 0, stop: 0, dead: false, deadT: 0, ground: true, plat: null, shield: 0, shieldT: 0, flash: 0, combo: 0, comboT: 0, juggle: 0, guard: 0, hitN: 0, stealth: 0, sure: 0, cd: {}, rage: 0, buf: {}, cmd: {}, jumps: 0, airT: 0, moveT: 0, gear: {}, skillLv: {}, kills: 0, deaths: 0, dealt: 0, riding: false, weight: 1, rideHit: 0, tal: null, locked: null, look: null, ...o, mods: [...(o.mods || [])] };
    a.maxHp = stat(a, 'hp'); a.hp = a.maxHp; a.px = a.x; a.py = a.y; this.actors.push(a); return a;
  }
  hero(sect, o = {}) { return this._actor({ kind: 'hero', sect, id: sect, name: DATA.sects[sect].name, elem: DATA.sects[sect].elem, pvp: this.pvp, y: this.groundAt(o.x || 0), ...o }); }
  mob(id, lv, x, team = 1, y) { const d = DATA.monsters[id]; return this._actor({ kind: 'mob', id, name: d.name, elem: d.elem, lv, x, y: y ?? this.groundAt(x), w: d.w, h: d.h, team, weight: d.weight, brain: monsterBrain, home: x, face: -1 }); }
  boss(id, lv, x, team = 1) { const d = DATA.bosses[id]; return this._actor({ kind: 'boss', id, name: d.name, elem: d.elem, lv, x, y: this.groundAt(x), w: d.w, h: d.h, team, weight: d.weight, brain: bossBrain, home: x, face: -1, phase: 1 }); }
  /** công trình: có máu, không bị hất, không choáng, không đi lại bằng vật lý */
  congtrinh(id, team, x) { const d = DATA.siege.ct[id]; return this._actor({ kind: 'congtrinh', id, name: d.name, elem: 'tho', x, y: this.groundAt(x), w: d.w, h: d.h, team, weight: 99, brain: null, face: team ? -1 : 1 }); }
  spawn(id, lv, x, team = 1) { return id in DATA.bosses ? this.boss(id, lv, x, team) : this.mob(id, lv, x, team); }
  foes(a) { return this.actors.filter(t => t.team !== a.team && !t.dead); }
  /* ---- vòng lặp ---- */
  step() {
    this.time += DT; if (this.mode) this.mode.update(this);
    const A = this.actors;
    for (let i = 0; i < A.length; i++) this.stepActor(A[i]);
    this.stepShots(); this.stepZones(); this.stepDrops();
    for (let i = A.length - 1; i >= 0; i--) { const a = A[i]; if (a.dead && a.kind !== 'hero' && (a.kind !== 'congtrinh' || a.id === 'xe') && a.deadT > (a.kind === 'boss' ? 2.4 : 1)) A.splice(i, 1); }
  }
  stepActor(a) {
    a.px = a.x; a.py = a.y; if (a.kind === 'hero') { a.w = a.riding ? 34 : 24; a.h = a.riding ? 88 : 62; } else { a.w = defOf(a).w || a.w; a.h = defOf(a).h || a.h; }
    const mh = stat(a, 'hp'); if (mh !== a.maxHp) { a.hp = a.hp / a.maxHp * mh; a.maxHp = mh; }
    if (a.flash > 0) a.flash -= DT; if (a.clones?.length) this.stepClones(a);
    if (a.kind === 'congtrinh') { if (a.dead) a.deadT += DT; else a.brain?.(this, a); return; }
    if (a.dead) { a.deadT += DT; a.act = null; this.physics(a, 0); return; }
    if (a.kind === 'decoy') { a.life -= DT; if (a.life <= 0) this.burstDecoy(a); return; }
    if (a.stop > 0) { a.stop -= DT; if (a.brain && a.kind === 'hero') a.brain(this, a); this.buffer(a); return; }
    for (const k in a.cd) if (a.cd[k] > 0) a.cd[k] -= DT * (this.cheat.nocd && a.me ? 60 : 1);
    if (this.cheat.nocd && a.me) a.rage = 100;
    for (const k of ['inv', 'stealth', 'guard', 'comboT', 'rideHit']) if (a[k] > 0) a[k] -= DT;
    if (a.shieldT > 0) { a.shieldT -= DT; if (a.shieldT <= 0) a.shield = 0; }
    if (a.mods.length) a.mods = a.mods.filter(m => !m.until || m.until > this.time);
    for (const k in a.st) if (a.st[k] > 0) a.st[k] -= DT;
    this.stepDots(a); if (a.dead) return;
    const locked = a.st.choang > 0 || a.st.bang > 0;
    if (a.stunT <= 0 && !locked) { a.juggle = Math.max(0, a.juggle - DT * .8); a.calm = (a.calm || 0) + DT; if (a.calm > .4) a.hitN = 0; } else a.calm = 0;
    if (a.brain) a.brain(this, a);
    this.buffer(a);
    if (a.downT > 0) { a.downT -= DT; if (a.downT <= 0 && a.kind === 'hero') a.inv = Math.max(a.inv, .4); this.physics(a, 0); return; }
    if (a.stunT > 0 || locked) { if (a.stunT > 0) a.stunT -= DT; if (a.act) a.act = null; this.physics(a, null); return; }
    if (a.kind === 'hero') this.heroStep(a); else this.physics(a, a.act ? null : a.want || 0);
  }
  buffer(a) { const c = a.cmd; for (const k of KEYS) if (c[k]) a.buf[k] = this.time; }
  take(a, k, w = this.R.buffer) { if (a.buf[k] != null && this.time - a.buf[k] <= w) { a.buf[k] = null; return true; } return false; }
  peek(a, k) { return a.buf[k] != null && this.time - a.buf[k] <= this.R.buffer; }

  /* ---- điều khiển nhân vật ---- */
  heroStep(a) {
    const c = a.cmd, S = DATA.sects[a.sect];
    if (a.act) { this.runAct(a); const m = a.act; if (m && !this.canCancel(a, m)) return; }
    else if (a.comboT <= 0) a.combo = 0;
    if (a.mountT > 0) { a.mountT -= DT; if (a.mountT <= 0) { a.riding = true; this.emit('ride', { x: a.x, y: a.y }); } this.physics(a, 0); return; }
    if (this.peek(a, 'dash') && !(a.cd.dash > 0) && this.take(a, 'dash')) return this.startDash(a);
    if (this.mode?.peace) { /* trong trấn không rút binh khí */ } else for (const k of ['s4', 's3', 's2', 's1']) if (this.peek(a, k) && this.ready(a, k) && this.take(a, k)) { a.riding = false; return this.startMove(a, k); }
    if ((c.atkHeld || this.peek(a, 'atk')) && S.moves.a1 && !this.mode?.peace) { this.take(a, 'atk'); if (a.riding) return this.startMove(a, 'ra'); a.combo = a.combo % soDon(S.moves) + 1; return this.startMove(a, 'a' + a.combo); }
    if (a.act) return;
    if (this.peek(a, 'mount') && a.ground && this.take(a, 'mount')) { if (a.riding) { a.riding = false; this.emit('ride', { x: a.x, y: a.y, off: 1 }); } else if (a.cd.mount > 0) { if (a.me) this.emit('text', { x: a.x, y: a.y - a.h, s: 'Ngựa chưa quay lại', c: '#e8d2a8' }); } else a.mountT = this.R.mountTime; }
    // nhảy: trễ mép, nhớ phím, nhảy lần hai
    if (this.peek(a, 'drop') && a.plat && this.take(a, 'drop')) { a.plat = null; a.ground = false; a.y += 3; a.vy = 60; a.dropT = .2; a.jumps = 1; }
    else if (this.peek(a, 'jump')) {
      if ((a.ground || a.airT <= this.R.coyote) && a.jumps === 0) { this.take(a, 'jump'); a.vy = -this.R.jumpV * (a.riding ? .95 : 1); a.ground = false; a.plat = null; a.jumps = 1; a.airT = 1; a.cut = false; this.emit('jump', { x: a.x, y: a.y }); }
      else if (!a.ground && a.jumps < 2 && !a.riding) { this.take(a, 'jump'); a.vy = -this.R.jump2V; a.jumps = 2; a.flipT = .42; a.cut = false; this.emit('jump2', { x: a.x, y: a.y }); }
    }
    if (a.flipT > 0) a.flipT -= DT;
    if (!a.ground && a.vy < 0 && !c.jumpHeld && !a.cut && a.airT > .05) { a.vy *= this.R.jumpCut; a.cut = true; }
    if (c.mx) a.face = c.mx > 0 ? 1 : -1;
    a.moveT = Math.abs(c.mx || 0) > .1 ? a.moveT + DT : 0;
    this.physics(a, clamp(c.mx || 0, -1, 1) * stat(a, 'speed'));
  }
  canCancel(a, act) { const m = act.m; if (act.k === 'dash') return act.t > act.dur * .85; if (act.k === 'ra') return act.t > m.hits[0] + .16; if (act.k[0] === 'a') { const last = m.hits[m.hits.length - 1]; return act.t > last + (m.lien || .09); } return act.t >= act.dur; }
  /** thông số chiêu sau khi áp nhánh kỹ năng; 'ra' là đòn đánh trên ngựa suy ra từ ba đòn thường */
  move(a, k) {
    const D = DATA.sects[a.sect], M = D.moves, R = this.R; if (k === 'ra') { const m = M.a1, N = soDon(M); let n = 0; for (let i = 1; i <= N; i++) n += M['a' + i].mul * (M['a' + i].shots || 1) / N; n *= D.ngua || 1; const o = { ...m, name: 'Kỵ kích', mul: n * R.rideAtk, dur: .44, hits: [.16], step: 0, ride: 1, fx: m.fx || '' }; if (m.box) o.box = [m.box[0] + 10, -4, m.box[2] * R.rideReach, 104]; if (m.shots) o.shotLife = m.shotLife * R.rideReach; return o; }
    const m = M[k], t = a.tal; if (!m || !t || k[0] !== 's') return m; let o = m; for (let i = 0; i < 2; i++) { const p = t[k + i], e = p == null ? null : DATA.talents[a.sect]?.[k]?.[i]?.[p]?.eff; if (!e) continue; if (o === m) o = { ...m }; for (const q in e) { const f = q.slice(2), v = e[q]; if (q[0] === 'x') o[f] = Array.isArray(o[f]) ? [o[f][0] * v, o[f][1], o[f][2] * v, o[f][3]] : (o[f] || 0) * v; else o[f] = (o[f] || 0) + v; } } return o;
  }
  ready(a, k) { if (a.locked?.[k]) return false; const m = this.move(a, k); if (!m) return false; if (m.rage) return a.rage >= m.rage; return !(a.cd[k] > 0); }
  startDash(a) { const c = a.cmd; if (c.mx) a.face = c.mx > 0 ? 1 : -1; a.riding = false; a.cd.dash = this.R.dashCd; a.inv = Math.max(a.inv, this.R.dashInv); a.act = { k: 'dash', m: {}, t: 0, dur: this.R.dashTime, dir: a.face }; a.vy = Math.min(a.vy, 0); this.emit('dash', { x: a.x, y: a.y, a }); }
  startMove(a, k) {
    const m = this.move(a, k), c = a.cmd; if (c.mx) a.face = c.mx > 0 ? 1 : -1; else if (a.aim) a.face = a.aim > a.x ? 1 : -1;
    a.act = { k, m, t: 0, dur: m.dur, hi: 0, seen: new Set(), mul: k[0] === 's' ? 1 + this.R.skillGrow * ((a.skillLv?.[k] || 1) - 1) : 1, n: 0 };
    if (m.cd) a.cd[k] = m.cd * (1 - Math.min(.6, bonus(a, 'cdr'))); if (m.rage) { a.rage = 0; a.inv = Math.max(a.inv, .25); } else if (k[0] === 's') this.addRage(a, 5);
    if (a.stealth > 0 && k !== 's3') a.stealth = Math.min(a.stealth, .12);
    if (m.inv) a.inv = Math.max(a.inv, m.dur + .06);
    if (m.spend && a.noi) { a.act.mul *= 1 + m.spend * a.noi; a.act.noi = a.noi; a.noi = 0; }
    this.emit(k[0] === 's' ? 'skill' : 'swing', { a, k, x: a.x, y: a.y, name: m.name, fx: m.fx });
  }
  runAct(a) {
    const c = a.act, m = c.m, D = DATA.sects[a.sect]; c.t += DT;
    if (c.k === 'dash') { a.vx = c.dir * this.R.dashSpeed * (c.t < c.dur * .7 ? 1 : .55); a.vy = 0; this.physics(a, null, true); if (c.t >= c.dur) { a.act = null; a.vx *= .4; } return; }
    const hit = (box, mul, o = {}) => this.boxHit(a, box, mul * c.mul, { kb: m.kb, lift: m.lift, stun: m.stun, status: m.status, statusT: m.statusT, dot: m.dot, stack: m.stack, heavy: m.heavy, no: k0(c.k) ? D.noThuong : 1, stunPk: m.stunPk, ...o });
    let float = false;
    if (m.dash) { // lao xuyên
      const half = m.back && c.t > c.dur * .64; if (half && !c.turn) { c.turn = 1; c.seen.clear(); a.face *= -1; this.emit('swing', { a, k: c.k, x: a.x, y: a.y, fx: m.fx }); }
      const on = c.t < c.dur * (m.back ? 1 : .84); a.vx = on ? a.face * m.dash * (m.back ? .8 : 1) : a.vx * .8; a.vy = 0; float = true; if (on) hit(m.box, m.mul, { once: c.seen });
    } else if (m.spin) { // xoáy rồi bổ
      if (c.t < m.spin) { float = true; a.vy = c.t < .2 ? -90 : 0; a.vx = (a.cmd.mx || 0) * 120; c.n += DT; for (const t of this.foes(a)) { const d = a.x - t.x; if (Math.abs(d) < m.box[2] + 60 && Math.abs(t.y - a.y) < 130 && t.weight < 5) t.x += clamp(Math.sign(d) * m.pull * DT, -Math.abs(d), Math.abs(d)); } if (c.n >= m.tick) { c.n = 0; hit(m.box, m.mul, { kb: 0, lift: 70, stun: .22, status: null }); } }
      else { if (!c.slam) { c.slam = 1; a.vy = 620; a.vx = a.face * 60; } if (c.slam === 1 && (a.ground || c.t > m.spin + .2)) { c.slam = 2; hit(m.box, m.slam, { heavy: 1 }); this.emit('slam', { x: a.x + a.face * 40, y: a.y, elem: D.elem, a }); for (let i = 0; i < (m.fire || 0); i++) { const x = clamp(a.x + a.face * 40 + (i % 2 ? -1 : 1) * (40 + (i >> 1) * 42), 10, this.layout.w - 10); this.zones.push({ kind: 'hoa', src: a, team: a.team, x, y: this.floorBelow(x, a.y - 60), r: 30, h: 84, t: 0, delay: .06 + (i >> 1) * .09, life: .5 + (i >> 1) * .09, mul: m.fireMul * c.mul, kb: 50, lift: 130, stun: .26, status: 'bong', statusT: 3 }); } } }
    } else if (m.needles) { float = true; a.vy = c.t < .22 ? -190 : 0; a.vx = 0; const T = m.dur - .3, want = Math.floor(clamp((c.t - .15) / T, 0, 1) * m.needles); while (c.n < want) { const i = c.n++, g = (this.foes(a).sort((p, q) => Math.abs(p.x - a.x) - Math.abs(q.x - a.x))[0]); let an = i * 2.4 + this.rnd() * .3; if (g && i % 2) an = Math.atan2(g.y - g.h * .5 - (a.y - 40), g.x - a.x) + (this.rnd() - .5) * .5; this.shoot(a, { kind: 'cham', x: a.x, y: a.y - 40, vx: Math.cos(an) * m.shotV, vy: Math.sin(an) * m.shotV, life: m.shotLife, r: 7, mul: m.mul * c.mul, kb: m.kb, stun: m.stun, noGround: i % 2 === 0 }); if (i % 4 === 0) this.emit('throw', { x: a.x, y: a.y }); } }
    else if (m.swords) { a.vx = 0; const T = m.dur - .35, want = Math.floor(clamp((c.t - .3) / T, 0, 1) * m.swords); if (!c.at) c.at = a.x + a.face * 40; while (c.n < want) { const i = c.n++, last = i >= m.swords - 4, x = c.at + a.face * ((i * .618) % 1) * m.reach; this.zones.push({ kind: 'kiem', src: a, team: a.team, x, y: this.floorBelow(x, a.y - 60), r: 34, t: 0, delay: .26, mul: m.mul * c.mul, kb: m.kb, stun: m.stun, status: last ? m.status : null, statusT: m.statusT, life: .55 }); } }
    else {
      if (m.ride) { /* ngựa vẫn chạy khi đánh */ } else if (m.step && c.t < .14 && (c.near ??= k0(c.k) ? this.facing(a, (m.box?.[2] || 90) + 40) : true)) a.vx = a.face * m.step / .14; else a.vx *= a.ground ? (k0(c.k) ? .45 : .8) : .96;
      if (m.clone && !c.cl) { c.cl = 1; this.clones(a, c, m); }
      while (m.hits && c.hi < m.hits.length && c.t >= m.hits[c.hi]) {
        const last = c.hi === m.hits.length - 1; c.hi++;
        if (m.shots) for (let i = 0; i < m.shots; i++) { const an = m.shots > 1 ? (i / (m.shots - 1) - .5) * m.spread : 0, el = m.shots > 3 ? an - .12 : an; this.shoot(a, { kind: 'phitieu', x: a.x + a.face * 16, y: a.y - (m.ride ? 58 : 34), vx: Math.cos(el) * m.shotV * a.face, vy: Math.sin(el) * m.shotV + (m.ride ? 60 : 0), life: m.shotLife, r: 9, mul: m.mul * c.mul, kb: m.kb, lift: m.lift, stun: m.stun }); }
        else if (m.wave) this.shoot(a, { kind: 'khi', x: a.x + a.face * 26, y: a.y - 32, vx: a.face * m.shotV, vy: 0, life: m.shotLife, r: 26, n: c.hi - 1, mul: m.mul * c.mul * (1 + (m.ramp || 0) * (c.hi - 1)), kb: m.kb, lift: m.lift, stun: m.stun, status: m.status, statusT: m.statusT, pierce: 1 });
        else if (m.box) { const n = hit(m.box, m.mul, last ? {} : { lift: 0, kb: 0 }); if (n && m.gain) this.focus(a, m.gain); }
        if (m.shots) this.emit('throw', { x: a.x, y: a.y });
      }
      if (m.giam && !c.ho && c.t >= m.hits[0]) { c.ho = 1; dropMods(a, 'hothe'); addMod(a, 'hothe', 'giam', 'flat', m.giam, this.time + m.giamT); a.ho = this.time + m.giamT; if (!c.seen.size && m.gain) this.focus(a, 1); this.emit('ho', { a, v: m.giam }); }
      if (!c.done && c.t > c.dur * .45) {
        if (m.tran) { c.done = 1; const y = this.floorBelow(a.x, a.y - 30); this.zones.push({ kind: 'batquai', src: a, team: a.team, x: a.x, y, r: m.tran, h: 130, t: 0, delay: m.tranT, life: m.tranT + .5, mul: m.mul * c.mul, kb: m.kb, stun: m.stun, status: m.status, statusT: m.statusT }); this.emit('tran', { a, x: a.x, y, r: m.tran, T: m.tranT }); }
        else if (m.buffT) { c.done = 1; dropMods(a, 'buff'); const u = this.time + m.buffT, list = []; for (const [k, stat, kind, name, g] of [['buffAcc', 'acc', 'flat', 'chính xác', 1], ['buffDef', 'def', 'pct', 'phòng thủ', c.mul], ['buffAtk', 'atk', 'pct', 'công', c.mul], ['buffSpeed', 'speed', 'pct', 'tốc độ', 1], ['buffLeech', 'leech', 'flat', 'hút máu', 1]]) if (m[k]) { addMod(a, 'buff', stat, kind, m[k] * g, u); list.push(`+${Math.round(m[k] * g * 100)}% ${name}`); } if (m.buffAcc) a.eye = u; else a.drunk = u; this.emit('buff', { a, list }); }
        else if (m.heal) { c.done = 1; for (const t of this.actors) if (t.team === a.team && !t.dead && t.kind === 'hero' && Math.abs(t.x - a.x) <= m.radius && Math.abs(t.y - a.y) < 160) { const k = t === a ? 1 : .5; t.dots = []; t.st.doc = t.st.bong = t.st.cham = 0; this.heal(t, t.maxHp * m.heal * k * c.mul * (this.pvp ? .7 : 1)); t.shield = Math.max(t.shield, t.maxHp * m.shield * k); t.shieldT = m.shieldT; } this.emit('lotus', { a, x: a.x, y: a.y, r: m.radius }); }
        else if (m.traps) { c.done = 1; for (let i = 0; i < m.traps; i++) { const x = clamp(a.x + a.face * (46 + i * 44), 10, this.layout.w - 10); this.zones.push({ kind: 'bay', src: a, team: a.team, x, y: this.floorBelow(x, a.y - 30), r: 26, t: 0, delay: .35, life: m.trapLife, mul: m.mul * c.mul, stun: m.stun, status: m.status, statusT: m.statusT, dot: m.dot, slowT: m.slowT, kb: 30 }); } this.emit('throw', { x: a.x, y: a.y }); }
        else if (m.stealth) { c.done = 1; const d = this._actor({ kind: 'decoy', sect: a.sect, id: a.sect, name: a.name, team: a.team, x: a.x, y: a.y, face: a.face, life: m.decoyT, owner: a, look: a.look, boom: m.decoyMul * c.mul, elem: a.elem, brain: null, lv: a.lv }); d.hp = 1; a.x = this.clampX(a, a.x - a.face * m.back); a.y = Math.min(a.y, this.floorBelow(a.x, a.y - 40)); a.vy = 0; a.plat = this.platUnder(a.x, a.y); a.stealth = m.stealth; a.sure = this.time + m.stealth + 1.5; a.inv = Math.max(a.inv, .3); this.emit('vanish', { x: d.x, y: d.y, x2: a.x, y2: a.y }); }
      }
    }
    if (float) this.physics(a, null, true); else if (m.ride && a.riding) this.physics(a, clamp(a.cmd.mx || 0, -1, 1) * stat(a, 'speed') * .9); else this.physics(a, null);
    if (c.t >= c.dur && a.act === c) { a.act = null; if (c.k[0] === 'a') a.comboT = this.R.comboWindow; else a.combo = 0; }
  }
  /** có địch ngay trước mặt trong tầm r không */
  facing(a, r) { return this.actors.some(t => t.team !== a.team && !t.dead && Math.abs(t.y - a.y) < 90 && (t.x - a.x) * a.face > -10 && Math.abs(t.x - a.x) < r); }
  /** bóng mờ nối đuôi sau lưng: bóng thứ i lặp lại đòn của chủ trễ thêm một nhịp và bám theo chủ. Không có thân thể nên không bị nhắm, không làm choáng */
  clones(a, c, m) {
    const L = a.clones ||= [], n = Math.min(m.clone, this.R.cloneMax); for (let i = 0; i < n; i++) L.push({ k: c.k, m, mul: c.mul, i, t: -this.R.cloneTre * (i + 1), dur: m.dur, hi: 0, noi: L.some(q => q.i === i && q.t > 0), ride: a.riding });
  }
  stepClones(a) {
    const L = a.clones, f = this.pvp ? this.R.cloneMul : this.R.cloneFoe; if (a.dead) { L.length = 0; return; }
    for (const q of L) { const t0 = q.t, H = q.m.hits; q.t += DT; if (t0 < 0 && q.t >= 0) for (const p of L) if (p !== q && p.i === q.i && p.t > q.t) p.het = 1; if (q.t < 0 || q.het) continue;
      const xa = this.R.cloneXa * (q.i + 1), x = a.x - a.face * xa; if (t0 < H[0] - .07 && q.t >= H[0] - .07) this.emit('echo', { a, x, y: a.y, face: a.face, fx: q.m.fx, i: q.i, ride: q.ride });
      while (q.hi < H.length && q.t >= H[q.hi]) { q.hi++; const B = q.m.box; this.boxHit({ ...a, x, sure: 0, stop: 0 }, [Math.max(0, B[0] - xa), B[1], B[2] + xa, B[3]], q.m.mul * q.mul * f, { kb: 0, lift: 0, stun: 0, src: a, ghost: 1, no: DATA.sects[a.sect]?.noThuong }); } }
    for (let i = L.length - 1; i >= 0; i--) if (L[i].het || L[i].t >= L[i].dur) L.splice(i, 1);
  }
  /** tích nội lực (Võ Đang) */
  focus(a, n) { const M = DATA.sects[a.sect].noiMax; if (M) a.noi = Math.min(M, (a.noi || 0) + n); }
  burstDecoy(d) { d.dead = true; d.deadT = 9; for (const t of this.foes(d)) if (Math.abs(t.x - d.x) < 74 && Math.abs(t.y - d.y) < 80) this.applyHit(d.owner, t, { mul: d.boom, kb: 160, lift: 160, stun: .4, status: 'doc', statusT: 3, dir: Math.sign(t.x - d.x) || 1 }); this.emit('burst', { x: d.x, y: d.y, elem: 'moc', a: d }); }
  clampX(a, x) { const l = a.team === 1 || a.free ? 0 : this.gateL, r = a.team === 1 || a.free ? this.layout.w : this.gateR; if (this.chan) for (const g of this.chan) if (!g.dead && g.team !== a.team) { const h = g.w / 2 + 8; if (a.x <= g.x) { if (x > g.x - h) x = Math.max(a.x, g.x - h); } else if (x < g.x + h) x = Math.min(a.x, g.x + h); } /* cổng thành chặn phe đối địch */ return clamp(x, l + 14, r - 14); }

  /* ---- vật lý ---- want: vận tốc mong muốn; null = giữ đà */
  physics(a, want, float = false) {
    const R = this.R;
    if (want != null) { const k = R.accel * (a.ground ? 1 : R.airControl) * DT, d = want - a.vx; a.vx += clamp(d, -k * (a.ground && !want ? 1.3 : 1), k * (a.ground && !want ? 1.3 : 1)); }
    else if (!float && !a.act) a.vx *= a.ground ? .86 : .985;
    let nx = this.clampX(a, a.x + a.vx * DT); a.blocked = Math.abs(nx - a.x - a.vx * DT) > .01 ? Math.sign(a.vx) : 0;
    if (a.dropT > 0) a.dropT -= DT;
    if (a.ground) {
      if (a.plat) { if (nx < a.plat[0] - 4 || nx > a.plat[0] + a.plat[2] + 4) { a.plat = null; a.ground = false; a.airT = 0; a.vy = 0; a.x = nx; } else { const g = this.groundAt(nx); if (g < a.y - 18) { a.blocked = Math.sign(a.vx); } else { a.x = nx; if (!this.layout.plats.includes(a.plat)) a.plat = null, a.ground = false; } } }
      else { const g = this.groundAt(nx); if (g < a.y - 18) { a.blocked = Math.sign(a.vx); a.vx = 0; } else if (g > a.y + 18) { a.ground = false; a.airT = 0; a.vy = 0; a.x = nx; } else { a.x = nx; a.y = g; } }
      if (a.ground) { a.jumps = 0; a.airT = 0; a.vy = 0; return; }
    } else {
      a.airT += DT; const g = this.groundAt(nx); if (a.y > g + 6) { a.blocked = Math.sign(a.vx); a.vx = 0; } else a.x = nx;
    }
    if (float) { a.y = Math.min(a.y + a.vy * DT, this.groundAt(a.x)); if (a.y >= this.groundAt(a.x)) { a.ground = true; a.vy = 0; a.jumps = 0; } return; }
    a.vy = Math.min(a.vy + R.gravity * (a.vy > 0 ? R.fallMul : 1) * DT, a.act?.slam ? 900 : R.maxFall);
    const y0 = a.y, y1 = a.y + a.vy * DT, g = this.groundAt(a.x);
    if (a.vy >= 0) { if (!(a.dropT > 0)) for (const p of this.layout.plats) if (a.x >= p[0] && a.x <= p[0] + p[2] && y0 <= p[1] + .5 && y1 >= p[1]) return this.land(a, p[1], p); if (y1 >= g) return this.land(a, g, null); }
    a.y = y1; if (a.y > g) a.y = g;
  }
  land(a, y, p) { const v = a.vy; a.y = y; a.plat = p; a.ground = true; a.jumps = 0; a.airT = 0; a.vy = 0; if (v > 260) this.emit('land', { x: a.x, y, v }); if (a.tumble && !a.dead) { a.tumble = false; a.downT = a.kind === 'hero' ? .32 : .4; a.stunT = 0; if (a.kind === 'hero') a.inv = Math.max(a.inv, .32); this.emit('land', { x: a.x, y, v: 500 }); } }

  /* ---- trúng đòn ---- */
  boxHit(a, box, mul, o) {
    const x0 = a.face > 0 ? a.x - box[0] : a.x - box[2], x1 = a.face > 0 ? a.x + box[2] : a.x + box[0], y0 = a.y - box[3], y1 = a.y - box[1]; let n = 0;
    a.lastBox = [Math.min(x0, x1), y0, Math.max(x0, x1), y1, this.time];
    for (const t of this.actors) { if (t.team === a.team || t.dead || o.once?.has(t.uid)) continue; if (t.x + t.w / 2 < Math.min(x0, x1) || t.x - t.w / 2 > Math.max(x0, x1) || t.y < y0 || t.y - t.h > y1) continue; if (this.applyHit(o.src || a, t, { mul, ...o, dir: o.dir ?? (box[0] > 60 ? Math.sign(t.x - a.x) || a.face : a.face) })) { n++; o.once?.add(t.uid); } }
    if (n) { a.stop = Math.max(a.stop, o.heavy ? .085 : .04); }
    return n;
  }
  shoot(a, o) { this.shots.push({ src: a, team: a.team, elem: a.elem, seen: new Set(), t: 0, px: o.x, py: o.y, sure: a.sure > this.time, ...o }); }
  stepShots() {
    for (let i = this.shots.length - 1; i >= 0; i--) {
      const s = this.shots[i]; s.t += DT; s.life -= DT; s.px = s.x; s.py = s.y; if (s.g) s.vy += s.g * DT; s.x += s.vx * DT; s.y += s.vy * DT; let kill = s.life <= 0 || s.x < -40 || s.x > this.layout.w + 40;
      if (!s.noGround && !s.pierce && s.y > this.groundAt(s.x)) { kill = true; this.emit('spark', { x: s.x, y: s.y }); }
      if (!kill) for (const t of this.actors) { if (t.team === s.team || t.dead || s.seen.has(t.uid)) continue; if (Math.abs(t.x - s.x) > t.w / 2 + s.r || s.y < t.y - t.h - s.r || s.y > t.y + s.r) continue; const D = t.kind === 'hero' && DATA.sects[t.sect]; if (D?.parry && !s.pierce && t.act && (t.act.k[0] === 'a' || t.act.k === 's2') && t.face === -(Math.sign(s.vx) || 1) && this.rnd() < D.parry) { kill = true; this.emit('parry', { x: s.x, y: s.y, t }); break; } const ok = this.applyHit(s.src, t, { by: s.kind, mul: s.mul, kb: s.kb, lift: s.lift, stun: s.stun, status: s.status, statusT: s.statusT, dot: s.dot, dir: Math.sign(s.vx) || 1, shot: 1 }); if (ok) { s.seen.add(t.uid); if (!s.pierce) { kill = true; break; } } }
      if (kill) this.shots.splice(i, 1);
    }
  }
  stepZones() {
    for (let i = this.zones.length - 1; i >= 0; i--) {
      const z = this.zones[i]; z.t += DT;
      if (z.src?.dead && z.warn) { this.zones.splice(i, 1); continue; }
      if (z.visual) { if (z.t >= z.delay) this.zones.splice(i, 1); continue; }
      if (!z.fired && z.t >= z.delay) {
        const W = z.w || z.r, H = z.h || 70; let any = false;
        for (const t of this.actors) { if (t.team === z.team || t.dead) continue; if (Math.abs(t.x - z.x) > W + t.w / 2 || t.y < z.y - H || t.y - t.h > z.y + 14) continue; any = true; if (z.kind === 'bay' && z.fired) break; this.applyHit(z.src, t, { slowT: z.slowT, mul: z.mul, kb: z.kb, lift: z.lift, stun: z.stun, status: z.status, statusT: z.statusT, dot: z.dot, dir: Math.sign(t.x - z.x) || 1, zone: 1 }); }
        if (z.kind === 'bay') { if (any) { z.life = 0; this.emit('burst', { x: z.x, y: z.y, elem: 'moc', small: 1, a: z.src }); } } else { z.fired = true; this.emit('zone', { z, x: z.x, y: z.y }); }
      }
      if (z.t >= (z.life || z.delay + .3) || z.life === 0) this.zones.splice(i, 1);
    }
  }
  heal(t, v) { const h = Math.min(t.maxHp - t.hp, v); if (h > 0) { t.hp += h; this.emit('heal', { x: t.x, y: t.y - t.h, v: Math.round(h) }); } }
  applyHit(src, t, o) {
    if (t.dead || t.inv > 0 || (this.cheat.god && t.me)) return false; const R = this.R;
    if (t.kind === 'decoy') { t.life = 0; return true; }
    if (o.stunPk && t.kind === 'hero') o = { ...o, stun: o.stunPk }; /* chuỗi đòn dày: đối thủ là người thì khựng ngắn để còn lối thoát */
    const sure = !o.ghost && src.sure > this.time, chance = clamp(stat(src, 'acc') - stat(t, 'eva'), .2, 1);
    if (!sure && !o.zone && this.rnd() > chance) { if (!o.ghost) this.emit('miss', { x: t.x, y: t.y - t.h }); return true; }
    const stunned = t.stunT > 0 || t.st.choang > 0; if (!o.ghost) t.hitN = stunned ? t.hitN + 1 : Math.max(0, t.hitN); if (!stunned && t.calm > .4) t.hitN = 0;
    let el = 1; if (!this.pvp) { const b = R.elemBonus * (src.kind === 'boss' || t.kind === 'boss' ? .5 : 1); if (ELEMENTS[src.elem]?.beats === t.elem) el += b; else if (ELEMENTS[t.elem]?.beats === src.elem) el -= b; }
    const pk = this.pvp || src.kind === 'hero' && t.kind === 'hero', Dt = t.kind === 'hero' && DATA.sects[t.sect], ward = o.shot && Dt ? 1 - (Dt.ward || 0) - (pk ? Dt.wardPk || 0 : 0) : 1; let scale = pk ? R.pvpDamage * Math.max(.35, 1 - t.hitN * .06) / (this.pvp ? 1 : R.pvpHp) : 1; /* ngoài bãi máu không nhân như tỷ võ nên chia lại sát thương */ if (this.cheat.onehit && src.me) scale = 1e4;
    const heat = src.kind === 'hero' && t.st.bong > 0 ? 1 + (DATA.sects[src.sect].burn || 0) : 1, r = rollDamage({ atk: stat(src, 'atk'), mul: o.mul * heat, def: stat(t, 'def'), crit: sure ? 1 : stat(src, 'crit'), critDmg: stat(src, 'critDmg'), elem: el, scale: scale * ward, rnd: this.rnd }); if (sure) src.sure = 0;
    const gi = t.mods.length ? Math.min(.8, bonus(t, 'giam')) : 0; if (gi) r.dmg = Math.max(1, Math.round(r.dmg * (1 - gi)));
    this.hurt(t, r.dmg, src); if (!o.ghost) t.flash = .1; /* bóng mờ đánh dồn dập, không làm chớp trắng */
    this.emit('hit', { x: t.x, y: t.y - t.h * .6, top: t.y - t.h, dmg: r.dmg, crit: r.crit, elem: src.elem, a: src, t, dir: o.dir, heavy: o.heavy || r.crit, by: o.by, ghost: o.ghost });
    if (src.kind === 'hero') { this.addRage(src, R.rageHit * (o.no ?? 1) * (o.ghost ? .2 : o.shot ? .55 : 1)); const L = bonus(src, 'leech'); if (L > 0 && !src.dead) src.hp = Math.min(src.maxHp, src.hp + r.dmg * L); } if (t.kind === 'hero') this.addRage(t, R.rageHurt);
    if (t.dead) return true;
    const armor = t.guard > 0 || t.act?.m?.armor || t.kind === 'boss' || t.kind === 'congtrinh' || (t.weight > 2 && !o.heavy && (o.stun || 0) < .4);
    // trên ngựa: đòn nhẹ chỉ làm khựng ngựa, đòn nặng mới hất xuống
    if (!armor && o.stun && t.riding && !(o.heavy || (o.lift || 0) >= 110 || o.stun >= .34)) { t.rideHit = .2; t.vx *= .55; }
    else if (!armor && o.stun) {
      if (t.riding) this.unseat(t);
      const k = 1 / Math.sqrt(t.weight || 1); t.stunT = Math.max(t.stunT, o.stun * k); t.act = null; t.want = 0; t.wind = 0; t.mountT = 0; if (t.kind !== 'hero') t.ai = null;
      t.vx = o.dir * (o.kb || 0) * k; if (o.lift) { t.vy = -o.lift * k; t.ground = false; t.plat = null; t.tumble = o.lift > 190; } t.stop = Math.max(t.stop, o.heavy || r.crit ? .08 : .04); t.face = -o.dir || t.face;
      if (pk) { t.juggle += o.stun; if (t.juggle > 2.1) { t.juggle = 0; t.guard = 1.5; t.stunT = 0; t.inv = Math.max(t.inv, .35); this.emit('text', { x: t.x, y: t.y - t.h, s: 'Hóa giải', c: '#bfe3ff' }); } }
    }
    if (o.status) this.afflict(src, t, o.status, o.statusT, o.dot, o.stack); if (o.slowT) this.afflict(src, t, 'cham', o.slowT);
    if (t.kind === 'mob') t.alert = src; return true;
  }
  unseat(t) { t.riding = false; t.cd.mount = this.R.rideFall; this.emit('text', { x: t.x, y: t.y - t.h - 10, s: 'Ngã ngựa!', c: '#ffc27a' }); this.emit('ride', { x: t.x, y: t.y, off: 1 }); }
  addRage(a, v) { a.rage = Math.min(100, a.rage + v * (1 + bonus(a, 'rage'))); }
  hurt(t, dmg, src) {
    if (t.shield > 0) { const s = Math.min(t.shield, dmg); t.shield -= s; dmg -= s; }
    t.hp -= dmg; t.dauLuc = this.time; if (src) { src.dealt += dmg; if (t.kind === 'congtrinh') src.pha = (src.pha || 0) + Math.min(dmg, Math.max(0, t.hp + dmg)) / t.maxHp; src.dauLuc = this.time; if (src.me) t.meLuc = this.time; } if (t.hp <= 0) this.kill(t, src);
  }
  afflict(src, t, k, T, dot, stack) {
    if (t.kind === 'congtrinh') return; /* gỗ đá không choáng, không trúng độc */
    if (k === 'choang' || k === 'bang') {
      const R = this.R;
      if (t.kind === 'boss') { if (t.joltUntil > this.time) return; t.joltUntil = this.time + 3; t.stop = Math.max(t.stop, .14); t.st.cham = Math.max(t.st.cham, R.bossJolt); this.emit('text', { x: t.x, y: t.y - t.h, s: 'Khựng!', c: '#ffe7b0' }); return; } // boss không bị khoá, chỉ khựng và chậm lại
      if (t.guard > 0 || t.ccUntil > this.time) return;
      // kháng dần: mỗi lần dính trong cùng quãng thì ngắn đi, lần thứ tư miễn nhiễm
      if (!(this.time - t.drAt < R.drWin)) t.dr = 0; const f = [1, R.dr2, R.dr3, 0][Math.min(3, t.dr || 0)]; t.dr = (t.dr || 0) + 1; if (t.dr === 1) t.drAt = this.time;
      if (!f) { if (t.dr === 4) this.emit('text', { x: t.x, y: t.y - t.h, s: 'Kháng choáng', c: '#bfe3ff' }); return; } T = (this.pvp ? Math.min(T, 1.2) : T) * f; t.st[k] = T; t.ccUntil = this.time + T + this.R.stunGuard; t.act = null; t.ai = null; t.want = 0; t.mountT = 0; if (t.riding) this.unseat(t); this.emit('text', { x: t.x, y: t.y - t.h, s: k === 'bang' ? 'Đóng băng!' : 'Choáng!', c: k === 'bang' ? '#a8e4ff' : '#fff04a', big: 1 }); }
    else if (k === 'cham') { t.st.cham = Math.max(t.st.cham, T); }
    else { const fresh = !(t.st[k] > 0), old = fresh ? null : t.dots.find(d => d.k === k), n = stack ? Math.min(stack, (old?.lv || 0) + 1) : 1; if (stack && old && !old.lv && old.dps > 0) { t.st[k] = Math.max(t.st[k], T); return; } t.st[k] = T; /* lửa chồng lớp không đè lên vết bỏng nặng đang cháy */ t.dots = t.dots.filter(d => d.k !== k); t.dots.push({ k, src, lv: stack ? n : 0, n: old?.n || 0, dps: stat(src, 'atk') * (dot || (k === 'bong' ? .14 : .12)) * n * (this.pvp ? this.R.pvpDamage : 1), until: this.time + T }); if (fresh) this.emit('text', { x: t.x, y: t.y - t.h, s: k === 'bong' ? 'Hỏa sát' : 'Độc sát', c: k === 'bong' ? '#ff7a3c' : '#7dff8a' }); }
  }
  stepDots(a) { if (!a.dots.length) return; for (const d of a.dots) { d.n += DT; if (d.n >= .5) { d.n = 0; if (this.cheat.god && a.me) continue; const v = Math.max(1, Math.round(d.dps * .5)); this.hurt(a, v, d.src); this.emit('dot', { x: a.x, y: a.y - a.h, dmg: v, k: d.k, t: a, src: d.src }); if (a.dead) return; } } a.dots = a.dots.filter(d => d.until > this.time); }
  kill(t, src) {
    if (t.dead) return; t.hp = 0; t.dead = true; t.deadT = 0; t.deaths++; t.act = null; t.riding = false; t.dots = []; for (const k in t.st) t.st[k] = 0; t.mods = t.mods.filter(m => !m.until); t.shield = 0; t.stealth = 0;
    if (t.kind === 'congtrinh') t.vx = 0; else if (t.ground) { t.vy = -170; t.ground = false; t.plat = null; } if (t.kind !== 'congtrinh') t.vx = (src ? Math.sign(t.x - src.x) || 1 : 1) * (t.kind === 'boss' ? 20 : 110);
    if (src) { if (t.kind !== 'mob' || !this.pvp) src.kills += t.kind === 'congtrinh' ? 0 : 1; if (src.kind === 'hero') this.addRage(src, this.R.rageKill); } this.emit('die', { t, src, x: t.x, y: t.y - t.h * .5 }); this.mode?.onKill?.(this, t, src);
  }
  revive(a, x) { Object.assign(a, { dead: false, deadT: 0, hp: a.maxHp, x, y: this.groundAt(x), vx: 0, vy: 0, ground: true, plat: null, stunT: 0, downT: 0, inv: 2, act: null, stop: 0, tumble: false, juggle: 0, guard: 0 }); a.px = a.x; a.py = a.y; this.emit('revive', { x, y: a.y }); }
  /* ---- vật rơi ---- */
  drop(kind, x, y, v, it) { this.drops.push({ kind, it, x, y, px: x, py: y, vx: (this.rnd() - .5) * 150, vy: -190 - this.rnd() * 110, v, t: 0 }); }
  stepDrops() { for (let i = this.drops.length - 1; i >= 0; i--) { const d = this.drops[i]; d.t += DT; d.px = d.x; d.py = d.y; const me = this.actors.find(a => a.me && !a.dead); if (me && d.t > .55) { const dx = me.x - d.x, dy = me.y - 30 - d.y, L = Math.hypot(dx, dy); if (L < 130 || d.t > 5) { const s = 380 * DT; d.x += dx / L * s; d.y += dy / L * s; if (L < 16) { this.drops.splice(i, 1); if (d.kind === 'binh') this.heal(me, me.maxHp * this.R.potion); this.mode?.onPick?.(this, d); this.emit('pick', { x: d.x, y: d.y, kind: d.kind, v: d.v, it: d.it }); } continue; } } d.vy += 900 * DT; d.x = clamp(d.x + d.vx * DT, 10, this.layout.w - 10); d.y += d.vy * DT; const f = this.floorBelow(d.x, d.py - 2) - 4; if (d.y > f) { d.y = f; d.vy *= -.35; d.vx *= .6; } } }
}
