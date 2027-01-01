// Công Thành Tống – Kim: phe 0 (Kim) phá cổng ngoài, cổng trong rồi hạ soái kỳ; phe 1 (Tống) giữ thành tới hết giờ. Thuần logic.
import { DATA } from '../data/registry.js';
import { World, DT } from '../combat/world.js';
import { makeBot } from '../ai/bot.js';
import { BOTS } from '../data/giangho.js';
import { lookBot } from './modes.js';
import { mang, dhBot } from '../core/danhhieu.js';
const MAIN = ['cong1', 'cong2', 'soaiky'];
export const PHE = () => [DATA.siege.teamA, DATA.siege.teamB];

export function congthanh({ hero, phe = 0, level = 'caothu', seed = 1, all = false, van = null }) { /* van: trận Biện Kinh giữa hai bang, cùng dạng với battlefield */
  const C = DATA.siege, w = new World({ layout: C.layout, mapId: 'congthanh', seed, pvp: true }), W = w.layout.w, m = { kind: 'congthanh', state: 'fight', t: 0, clock: C.time, phe, level, result: null, me: null, ct: {}, xe: [], xeT: C.xeDau, linhT: 1, vo: 0, ten: van?.ten || [C.teamA, C.teamB], bangChien: !!van }, dh = all ? '' : hero?.dh; w.mode = m; w.idleX = null;
  /* công trình */
  const dung = (id, team) => { const a = w.congtrinh(id, team, C.ct[id].x); m.ct[id] = a; return a; };
  for (const id of MAIN) dung(id, 1); for (const id of ['thap1', 'thap2']) { const a = dung(id, 1); a.brain = thap; a.nhip = w.rnd() * C.thapNhip; } w.chan = [m.ct.cong1, m.ct.cong2];
  m.muc = () => m.ct[MAIN[m.vo]]; /* công trình đang là mục tiêu */ m.main = MAIN;
  /** tháp canh: bắn người của Kim gần nhất trong tầm */
  function thap(w, a) { if ((a.nhip -= DT) > 0) return; let g = null, d0 = C.thapTam; for (const t of w.actors) { if (t.team === a.team || t.dead || t.stealth > 0) continue; const d = Math.abs(t.x - a.x) + (t.kind === 'hero' ? 0 : 60); if (d < d0) { d0 = d; g = t; } } if (!g) { a.nhip = .3; return; } a.nhip = C.thapNhip; const sx = a.x + Math.sign(g.x - a.x) * 20, sy = a.y - 150, dx = g.x + g.vx * .25 - sx, dy = g.y - g.h * .5 - sy, L = Math.hypot(dx, dy) || 1, v = 460; w.shoot(a, { kind: 'ten', x: sx, y: sy, vx: dx / L * v, vy: dy / L * v, life: 1.6, r: 7, mul: 1, kb: 60, stun: .16 }); w.emit('throw', { x: sx, y: sy }); }
  /** xe húc: đẩy tới cổng rồi nện theo nhịp */
  const xe = (w, a) => { const g = m.muc(); if (!g || m.vo > 1) { a.hp -= a.maxHp * DT / 8; if (a.hp <= 0) w.kill(a, null); return; } const tx = g.x - 118, gan = w.actors.some(t => t.kind === 'hero' && !t.dead && t.team === 0 && Math.abs(t.x - a.x) < 260); if (a.x < tx) { a.vx = C.ct.xe.speed * (gan ? 1.5 : 1); a.x = Math.min(tx, a.x + a.vx * DT); a.y = w.groundAt(a.x); a.lan = (a.lan || 0) + a.vx * DT; a.huc = 0; } else { a.vx = 0; a.huc = (a.huc || 0) + DT / C.xeNhip; if (a.huc >= 1) { a.huc = 0; const d = Math.round(g.maxHp * C.xeDam); w.hurt(g, d, a); g.flash = .12; w.emit('huc', { x: g.x - 30, y: g.y - 30, dmg: d, a }); } } };
  /* mười hai người: mỗi phe sáu */
  const nha = t => t ? [C.nhaB1, C.nhaB2, C.nhaB3][m.vo] : [C.nhaA1, C.nhaA2, C.nhaA3][m.vo]; m.nha = nha; const S = Object.keys(DATA.sects), P = [...BOTS].map(b => [b, w.rnd()]).sort((a, b) => a[1] - b[1]).map(q => q[0]);
  for (let t = 0; t < 2; t++) for (let i = 0; i < C.nguoi; i++) { const me = !all && t === phe && !i, V = me ? null : van?.doi[t][t === phe ? i - 1 : i], lv = van?.cap[t] || level, sect = me ? hero.sect : V ? V.phai : S[(i + seed + t * 2) % S.length], x = nha(t) + (t ? -1 : 1) * (i * 30 - 60), k = P.findIndex(b => b.phai === sect), B = me ? null : V || P.splice(Math.max(0, k), 1)[0]; const a = w.hero(sect, { name: me ? hero.name : B.ten, ...mang(me ? dh : dhBot(w.rnd, dh)), team: t, x, free: true, face: t ? -1 : 1, me, look: me && hero.look || lookBot(V, lv, w.rnd(), sect), brain: me ? null : makeBot(lv), power: me ? 1 : DATA.ai[lv].power * (V?.suc || 1), role: i, pha: 0, giu: 0 }); if (me) m.me = a; }
  m.me ||= w.actors.find(a => a.kind === 'hero'); w.emit('fight', {});
  const linh = t => { const L = w.actors.filter(a => a.kind === 'mob' && a.team === t && !a.dead).length, n = Math.min(C.linhDot, C.linhMax - L), K = t ? ['camve', 'cungthu'] : ['thophi', 'daokhach']; for (let i = 0; i < n; i++) { const a = w.mob(K[i % 2], 1, nha(t) + (t ? 1 : -1) * (20 + i * 34), t); a.hpMul = C.linhHp; a.power = C.linhAtk; a.angry = true; a.face = t ? -1 : 1; } };
  m.update = () => {
    if (m.state !== 'fight') return; m.t += DT; m.clock = Math.max(0, C.time - m.t); if ((m.linhT -= DT) <= 0) { m.linhT = C.linhNhip; linh(0); linh(1); }
    if (m.vo < 2 && (m.xeT -= DT) <= 0) { m.xeT = C.xeCach; m.xe = m.xe.filter(a => !a.dead); if (m.xe.length < 2) { const a = w.congtrinh('xe', 0, Math.max(60, nha(0) - 60)); a.brain = xe; m.xe.push(a); w.emit('xe', { a }); } }
    const F = m.muc();
    for (const a of w.actors) {
      if (a.kind !== 'hero') continue; if (a.dead) { if (a.deadT > C.respawn) { w.revive(a, Math.max(20, Math.min(W - 20, nha(a.team) + (w.rnd() - .5) * 80))); a.rage = Math.max(a.rage, 20); a.goal = null; } continue; }
      if (Math.abs(a.x - nha(a.team)) < 140 && w.time - (a.dauLuc ?? -9) > 2 && a.hp < a.maxHp) a.hp = Math.min(a.maxHp, a.hp + a.maxHp * .1 * DT);
      if (a.team === 1 && F && Math.abs(a.x - F.x) < 380 && F.dauLuc > w.time - 4) a.giu += DT; // giữ thành lúc công trình đang bị đánh
      if (a.brain && (a.replan ??= 0) <= 0) { a.replan = .7 + w.rnd() * .8; a.goal = a.koThanh ? null : plan(a, F); } a.replan -= DT;
    }
    if (m.clock <= 0) xong(1);
  };
  /* Kim dồn vào mục tiêu, một hai người hộ tống xe húc; Tống giữ trước mục tiêu, có người ra phá xe */
  const plan = (a, F) => {
    if (!F) return null; const X = m.xe.find(q => !q.dead); if (a.hp < a.maxHp * .2 && w.rnd() < .45) return { x: nha(a.team), note: 'về hồi máu', leash: 90, r: 40 };
    if (!a.team) { if (X && a.role > 3) return { x: X.x - 40, note: 'hộ tống xe húc', leash: 260, r: 60 }; const T = m.ct['thap' + (m.vo + 1)]; if (T && !T.dead && a.role === 2) return { x: T.x - 46, note: 'phá tháp canh', leash: 130, r: 34, ct: 1 }; return { x: F.x - 58 - a.role * 9, note: 'đánh ' + F.name.toLowerCase(), leash: 170, r: 34, ct: 1 }; }
    if (X && X.x > F.x - 900 && a.role % 3 !== 0) return { x: X.x + 60, note: 'phá xe húc', leash: 190, r: 46, ct: 1 }; return { x: F.x - 20 + (a.role - 2.5) * 46, note: 'giữ ' + F.name.toLowerCase(), leash: 330, r: 50 };
  };
  const xong = team => { if (m.state !== 'fight') return; m.state = 'over'; m.thang = team; const win = team === m.me.team; m.result = { win, thang: team, time: m.t, vo: m.vo }; w.emit(win ? 'win' : 'lose', m.result); };
  m.win = () => xong(m.me.team); m.lose = () => xong(1 - m.me.team);
  m.onKill = (_, t, src) => {
    if (t.kind === 'hero') { if (src?.kind === 'hero') w.emit('frag', { a: src, t }); return; } if (t.kind !== 'congtrinh') return; w.emit('vo', { a: t, x: t.x, y: t.y }); if (t.id === 'soaiky') return xong(0);
    if (t.id === MAIN[m.vo]) { m.vo++; m.clock = Math.max(0, C.time - m.t); for (const a of w.actors) { a.goal = null; a.replan = 0; } for (const q of m.xe) if (!q.dead) w.kill(q, null); m.xeT = C.xeDau; }
  };
  /** công trạng: hạ địch, phá công trình, giữ thành */
  m.cong = a => Math.round(a.kills * C.diemHa + a.pha * C.diemPha + a.giu * C.diemGiu); return w;
}
