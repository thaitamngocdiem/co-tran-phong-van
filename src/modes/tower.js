// Tháp thử thách: mỗi tầng là một World riêng. carry mang máu, nộ, phúc lợi sang tầng kế.
import { DATA } from '../data/registry.js';
import { World, DT, rng } from '../combat/world.js';
import { stat } from '../combat/stats.js';
import { roll } from '../core/inventory.js';
import { spoils } from './modes.js';
const T = () => DATA.tower;
export const floorLv = f => Math.round(T().startLv + T().perFloor * (f - 1));
export const checkpoint = best => Math.floor(best / 5) * 5 + 1; // leo tiếp từ mốc 5 tầng gần nhất
export const perkMods = L => L.filter(k => T().perks[k]).map(k => { const p = T().perks[k]; return { src: 'phuc:' + k, stat: p.stat, ...(p.pct ? { pct: p.pct } : { flat: p.flat }) }; });
export const offer = (rnd = Math.random, n = 3) => { const L = Object.keys(T().perks), out = []; while (out.length < n && L.length) out.push(L.splice(Math.floor(rnd() * L.length), 1)[0]); return out; };
/** leo từ giữa tháp thì được bù phúc lợi của các tầng đã bỏ qua */
export const headstart = (f, rnd = Math.random) => Array.from({ length: Math.floor((f - 1) / 5) * 2 }, () => offer(rnd, 1)[0]);

export function tower({ hero, floor = 1, carry = {}, seed = 1 }) {
  const maps = Object.keys(DATA.maps).filter(k => Object.values(DATA.stages).some(s => s.map === k && !s.boss)), bosses = Object.keys(DATA.bosses), block = Math.floor((floor - 1) / 5), mapId = maps[block % maps.length], isBoss = floor % 5 === 0, lv = floorLv(floor), perks = [...(carry.perks || [])];
  const layout = isBoss ? Object.values(DATA.stages).find(s => s.boss && s.map === mapId)?.layout || DATA.maps[mapId].duel : DATA.maps[mapId].duel, w = new World({ layout, mapId, seed }), W = layout.w, rnd = rng(seed ^ 0x3c6ef372);
  const me = w.hero(hero.sect, { ...hero, mods: [...(hero.mods || []), ...perkMods(perks)], x: 190, team: 0, me: true }); me.hp = me.maxHp * Math.min(1, carry.hp ?? 1); me.rage = carry.rage || 0;
  const m = { kind: 'tower', floor, lv, isBoss, state: 'ready', t: 0, time: 0, me, perks, exp: 0, silver: 0, mobs: 0, bossN: 0, loot: [], alive: [], left: 0, result: null, rnd, sect: hero.sect }; w.mode = m; w.hall = isBoss && bosses[block % bosses.length] === 'kimcang';
  const grow = k => (1 + T().tough * k) ** (floor - 1), harden = b => { b.hpMul = (b.hpMul || 1) * grow(1); b.power = grow(.8); b.maxHp = stat(b, 'hp'); b.hp = b.maxHp; };
  const pool = [...new Set(Object.values(DATA.stages).filter(s => s.map === mapId).flatMap(s => s.waves.flatMap(q => q.list.map(e => e[0]))))], queue = [];
  if (isBoss) { const b = m.boss = w.boss(bosses[block % bosses.length], lv, W - 300); b.hpMul = T().bossHp; harden(b); b.asleep = true; m.alive = [b]; m.left = 1; }
  else { const n = Math.min(T().mobsMax, Math.floor(T().mobs + T().mobsPer * (floor - 1))); for (let i = 0; i < n; i++) queue.push(pool[Math.floor(rnd() * pool.length)]); m.left = n; }
  const call = () => { let i = 0; while (queue.length && m.alive.filter(a => !a.dead).length < 4) { const side = i++ % 2 ? 1 : -1, x = Math.max(40, Math.min(W - 40, me.x + side * (230 + rnd() * 160) + (me.x + side * 230 > W - 40 || me.x + side * 230 < 40 ? -side * 480 : 0))), b = w.spawn(queue.shift(), lv, x, 1); harden(b); b.angry = true; m.alive.push(b); w.emit('spawn', { x: b.x, y: b.y }); } };
  w.emit('floor', { n: floor, boss: isBoss ? m.boss.name : '' });
  const win = m.win = () => { if (m.state === 'win') return; m.state = 'win'; const g = 1 + .11 * (lv - 1); m.exp += Math.round(T().exp * g); m.silver += Math.round(T().silver * g); for (const d of w.drops) { if (d.kind === 'do') m.loot.push(d.it); else if (d.kind === 'xu') m.silver += d.v; } w.drops = []; m.result = { win: true, floor, time: m.time, next: { perks, rage: me.rage, hp: Math.min(1, me.hp / me.maxHp + T().heal) } }; w.emit('win', m.result); };
  m.lose = () => { if (m.state === 'lose' || m.state === 'win') return; m.state = 'lose'; m.result = { win: false, floor }; w.emit('lose', {}); };
  m.update = () => {
    m.t += DT; w.idleX = W / 2; if (m.state === 'ready') { me.cmd = {}; me.buf = {}; me.stop = .05; if (m.t > 1.3) { m.state = 'fight'; m.t = 0; if (m.boss) m.boss.asleep = false; else call(); } return; }
    if (m.state !== 'fight') return; m.time += DT; if (me.dead) { if (me.deadT > 1.6) m.lose(); return; }
    m.left = queue.length + m.alive.filter(a => !a.dead).length; if (queue.length && m.alive.filter(a => !a.dead).length <= 1) call();
    if (!m.left) { if (m.boss) for (const q of w.actors) if (q.kind === 'mob') w.kill(q, me); m.endT = (m.endT || 0) + DT; if (m.endT > (m.boss ? 2.2 : .9)) win(); }
  };
  m.onKill = (_, t) => { spoils(w, m, t, { share: .6, sect: hero.sect, lv, god: isBoss && floor >= 20 ? DATA.items.drop.godBoss * 1.5 : 0 }); };
  m.onPick = (_, d) => { if (d.kind === 'xu') m.silver += d.v; else if (d.kind === 'do') m.loot.push(d.it); };
  return w;
}
/** thưởng lần đầu ở mốc 5 tầng */
export function milestone(floor, sect, lv, rnd = Math.random) { const n = Math.floor(floor / 5), god = floor >= 25; return { silver: T().milestone * n, it: roll({ lv, sect, rnd, luck: 4, slot: n % 2 || god ? 'vukhi' : undefined, tier: god ? 5 : undefined }) }; }
