// Bãi luyện: quái hồi liên tục, bot giang hồ luyện cùng, đủ cấp thì hỏi rồi tự sang bãi kế. Thuần logic.
import { DATA } from '../data/registry.js';
import { World, DT, rng } from '../combat/world.js';
import { thu } from '../data/giangho.js';
import { spoils } from './modes.js';
import { thaBot, chonBot, Kenh, pheOf } from './giangho.js';
const Z = () => DATA.farm.zones, keys = () => Object.keys(Z());
/** bãi cao nhất vừa cấp */
export const baiCho = lv => keys().filter(k => Z()[k].lv <= lv).at(-1) || keys()[0];
export const baiKe = k => keys()[keys().indexOf(k) + 1] || null;
export const baiKey = k => k in Z() ? k : keys()[0];

export function farm({ bai, hero, doi = [], bang = '', pk = false, tuDong = true, seed = 1, tiep = null }) {
  bai = baiKey(bai); const F = DATA.farm, B = Z()[bai], w = new World({ layout: B.layout, mapId: B.map, seed }), W = w.layout.w, me = w.hero(hero.sect, { ...hero, x: 130, team: 0, me: true, free: true, bang });
  const m = { kind: 'farm', bai, B, state: 'fight', t: 0, time: 0, exp: 0, silver: 0, loot: [], mobs: 0, bossN: 0, rnd: rng(seed ^ 0x3c6ef372), result: null, me, doi: [], pk: false, tuDong, hoi: [], ask: 0, next: null, vao: me.lv, bossT: F.boss * .5, boss: null, sum: tiep?.sum || { exp: 0, silver: 0, mobs: 0, bossN: 0, loot: [], up: 0 }, tong: tiep?.tong || 0 }; w.mode = m;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), phe = pheOf(bang), lvBot = () => clamp(Math.round(B.lv + m.rnd() * (B.den - B.lv)), B.lv, B.den);
  const chat = m.chat = new Kenh(w, { me, quai: DATA.monsters[B.waves[0].list[0][0]].name, boss: DATA.bosses[B.boss]?.name || '', bai: B.name, nen: a => a.team !== 0 ? 'treu' : m.doi.length < F.moiMax && !m.doi.includes(a) && m.rnd() < .16 ? 'rudoi' : 'farm' });
  const them = (b, x) => { const a = thaBot(w, b, { lv: lvBot(), x: x ?? clamp(200 + m.rnd() * (W - 400), 60, W - 60), level: 'caothu' }); a.inv = .8; return a; };
  m.them = them;
  for (const ten of doi) { const b = typeof ten === 'string' ? chonBot(w, 1, [], q => q.ten === ten)[0] : ten; const a = them(b, 80 + m.doi.length * 40); m.doi.push(a); }
  for (const b of chonBot(w, F.bot, m.doi.map(a => a.name), pk ? q => thu(pheOf(q.bang), phe) && w.rnd() < .5 : null)) them(b);
  /** bật PK: người của phe đối đầu thành phe thứ ba; tắt thì ai về đường nấy */
  m.setPk = on => { m.pk = on; for (const a of w.actors) if (a.gh && !m.doi.includes(a)) a.team = on && thu(pheOf(a.bang), phe) ? 2 : 0; if (on && !w.actors.some(a => a.team === 2)) { const b = chonBot(w, 1, w.actors.filter(a => a.gh).map(a => a.name), q => thu(pheOf(q.bang), phe))[0]; const a = them(b); a.team = 2; } if (!on) { w.shots = w.shots.filter(s => s.team !== 2); w.zones = w.zones.filter(z => z.team !== 2); } };
  m.moi = a => { if (m.doi.includes(a) || m.doi.length >= F.moiMax || a.team !== 0) return false; m.doi.push(a); a.goal = null; a.replan = 0; chat.hang.unshift({ loai: 'nhan', loc: q => q === a, n: 1, tu: w.time + .5, den: w.time + 6 }); a.noiLuc = -99; chat.cuoi = -99; return true; };
  m.tha = a => { const i = m.doi.indexOf(a); if (i < 0) return false; m.doi.splice(i, 1); a.goal = null; a.replan = 0; a.noiLuc = -99; chat.hen('roi', { loc: q => q === a, sau: .4 }); if (m.pk) m.setPk(true); return true; };
  /* quái: đủ dân số, sinh xa người chơi */
  const kho = B.waves[0].list.flatMap(([id, n]) => Array(n).fill(id)); let ix = 0;
  const sinh = (gan = false) => { const id = kho[ix++ % kho.length], lv = clamp(me.lv + (m.rnd() < .3 ? -1 : 0), B.lv, B.den); let x = 0; for (let i = 0; i < 12; i++) { x = clamp(260 + m.rnd() * (W - 360), 200, W - 60); if ((gan ? Math.abs(x - me.x) > 200 : Math.abs(x - me.x) > 420) && !w.actors.some(a => a.kind === 'mob' && !a.dead && Math.abs(a.x - x) < 60)) break; } const a = w.mob(id, lv, x, 1); const up = w.layout.plats.find(p => x > p[0] + 20 && x < p[0] + p[2] - 20); if (up && m.rnd() < .4) { a.y = a.py = up[1]; a.plat = up; } w.emit('spawn', { x, y: a.y }); return a; };
  for (let i = 0; i < F.dan; i++) sinh(true);
  /* đi tìm đàn quái ít người đánh nhất, khỏi túm tụm một chỗ */
  const tim = a => { let g = null, bs = -1e9; for (const t of w.actors) { if (t.dead || t.team === a.team || t.kind === 'decoy' || (t.kind === 'hero' && a.koPk) || (t.kind !== 'hero' && a.koFarm)) continue; const dong = w.actors.filter(q => q !== a && q.kind === 'hero' && !q.dead && q.team === a.team && Math.abs((q.goal?.x ?? q.x) - t.x) < 150).length, s = -Math.abs(t.x - a.x) / 520 - dong * .7 + (t.kind === 'boss' ? 1.6 : 0) + m.rnd() * .25; if (s > bs) { bs = s; g = t; } } return g ? { x: g.x, note: 'tìm ' + g.name, leash: 250, r: 40 } : { x: clamp(a.x + (m.rnd() - .5) * 700, 100, W - 100), note: 'dạo bãi', leash: 120, r: 30 }; };
  const theo = (a, i) => ({ x: clamp(me.x - me.face * (54 + i * 42), 30, W - 30), note: 'theo ' + me.name, leash: 330, r: 46 });
  m.onLevel = () => { const k = baiKe(bai), N = k && Z()[k]; chat.hen('mung', { loc: a => a.team === 0 && Math.abs(a.x - me.x) < 700 }); if (!N || m.ask || m.o || me.lv < N.lv || m.vao >= N.lv) return; m.next = k; w.emit('ducap', { k, N }); if (m.tuDong) m.ask = F.cho; else m.o = true; };
  m.oLai = () => { m.ask = 0; m.o = true; };
  m.update = () => {
    m.t += DT; m.time += DT; m.tong += DT; w.idleX = null; chat.update();
    if (m.ask > 0) { m.ask -= DT; if (m.ask <= 0) { m.ask = 0; m.o = true; w.emit('doibai', { k: m.next }); } }
    for (let i = m.hoi.length - 1; i >= 0; i--) if ((m.hoi[i] -= DT) <= 0) { m.hoi.splice(i, 1); sinh(); }
    if (B.boss && (!m.boss || m.boss.dead) && (m.bossT -= DT) <= 0) { m.bossT = F.boss; let x = me.x < W / 2 ? W - 260 : 260; const b = m.boss = w.boss(B.boss, clamp(me.lv, B.lv, B.den), x); b.hpMul = F.bossHp; b.power = F.bossSuc; b.maxHp = 1; b.hp = 1; w.emit('trum', { a: b }); chat.hen('boss', { sau: 1, n: 2, han: 16 }); }
    if (!me.dead && me.hp < me.maxHp * .25 && !(m.cuuT > w.time)) { m.cuuT = w.time + 40; chat.hen('cuu', { loc: a => a.team === 0 && Math.abs(a.x - me.x) < 420, sau: .1, han: 4 }); }
    for (const a of w.actors) {
      if (a.kind !== 'hero') continue; if (a.dead) { if (a.deadT > (a === me ? F.respawn : F.respawn * 2)) { w.revive(a, a === me ? clamp(me.x < W / 2 ? 130 : W - 130, 60, W - 60) : m.doi.includes(a) ? clamp(me.x - 60, 30, W - 30) : clamp(100 + m.rnd() * (W - 200), 60, W - 60)); a.goal = null; } continue; }
      if (w.time - (a.dauLuc ?? -9) > 5 && a.hp < a.maxHp) a.hp = Math.min(a.maxHp, a.hp + a.maxHp * F.hoiMau * DT); if (!a.brain) continue;
      const i = m.doi.indexOf(a); if (i >= 0 && Math.abs(a.x - me.x) > 1150 && !me.dead) { a.x = a.px = clamp(me.x - me.face * 90, 30, W - 30); a.y = a.py = w.groundAt(a.x); a.plat = null; a.goal = null; w.emit('revive', { x: a.x, y: a.y }); }
      if (a.order) continue; if ((a.replan = (a.replan ?? 0) - DT) <= 0 || !a.goal) { a.replan = i >= 0 ? .4 : 1.6 + m.rnd() * 1.6; a.goal = i >= 0 ? theo(a, i) : tim(a); }
    }
  };
  m.onKill = (_, t, src) => {
    if (t.kind === 'hero') { if (src?.kind === 'hero') w.emit('frag', { a: src, t }); if (t.gh) chat.hen('nga', { loc: a => a === t, sau: F.respawn * 2 + .5, han: F.respawn * 2 + 6 }); if (src?.team === 2 && t.team === 0) chat.hen('dap', { loc: a => a.team === 0 }); return; }
    if (t.kind === 'mob') m.hoi.push(F.hoi * (.7 + m.rnd() * .6)); if (t.kind === 'boss') chat.hen('bossxong', { loc: a => a.team === 0 });
    if (src === me || m.doi.includes(src) || w.time - (t.meLuc ?? -99) < 10) spoils(w, m, t, { share: F.thuong, sect: me.sect, lv: me.lv });
  };
  m.onPick = (_, d) => { if (d.kind === 'xu') m.silver += d.v; else if (d.kind === 'do') m.loot.push(d.it); };
  if (pk) m.setPk(true); return w;
}
