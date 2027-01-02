// Ba chế độ: đi ải, tỷ võ, chiến trường. Thuần logic, giao diện đọc qua mode.hud / sự kiện.
import { mang, dhBot } from '../core/danhhieu.js';
import { DATA, mapKey } from '../data/registry.js';
import { World, DT, rng } from '../combat/world.js';
import { roll, tierAt, tierFor, aoOf, NU } from '../core/inventory.js';
import { ngoaiBot } from '../core/ngoai.js';
import { makeBot } from '../ai/bot.js';
export { congthanh } from './congthanh.js';
export const BOT_NAMES = ['Độc Cô Hành', 'Lãnh Nguyệt', 'Tiêu Dao Khách', 'Mộ Dung Yên', 'Hàn Phong', 'Tạ Vô Ưu', 'Lục Tiểu Đao', 'Cố Trường Sinh', 'Thẩm Băng', 'Yến Thập Tam', 'Bạch Lạc Mai', 'Đoàn Phi Vũ'];
const SECTS = () => Object.keys(DATA.sects);
/** ngoại hình bot theo trình độ: chỉ để nhìn, không cộng chỉ số */
/** diện mạo của bot có tên: đúng giới tính đã ghi */
export const lookBot = (V, lv, r, sect) => { const L = botLook(lv, r, sect); if (V) { delete L.nu; if (V.nu && NU.has(sect)) L.nu = 1; } return L; };
export const botLook = (level, r = Math.random(), sect = '') => { const t = level === 'tanthu' ? (r < .5 ? 1 : 2) : level === 'tongsu' ? (r < .3 ? 4 : 5) : r < .5 ? 3 : 4; let s = Math.floor(r * 1e6) + 1; return { ao: aoOf(sect, level === 'tongsu' ? 5 : t), vk: t, ...ngoaiBot(t, () => (s = s * 16807 % 2147483647) / 2147483647), ...(NU.has(sect) && r * 7919 % 1 < .5 ? { nu: 1 } : null) }; };
/** chiến lợi phẩm khi hạ quái hoặc boss, dùng chung cho đi ải và tháp */
export function spoils(w, m, t, { share = 1, sect, lv, god = 0, first = false }) {
  if (t.team === 0 || t.kind === 'decoy') return; const B = t.kind === 'boss', D = DATA.items.drop, d = B ? DATA.bosses[t.id] : DATA.monsters[t.id], g = 1 + .11 * (t.lv - 1), e = Math.round(d.exp * g * share * (B && t.hpMul ? t.hpMul : 1)), at = [t.x, t.y - 20]; m.exp += e; m[B ? 'bossN' : 'mobs']++; w.emit('exp', { x: t.x, y: t.y - t.h, v: e });
  const n = B ? 12 : 2, v = Math.max(1, Math.round(d.silver * g * share / n)); for (let i = 0; i < n; i++) w.drop('xu', ...at, v); if (B || w.rnd() < DATA.rules.dropPotion) w.drop('binh', ...at, 0);
  const o = { lv, sect, rnd: m.rnd, luck: B ? D.luckBoss : 1, god: B ? god : 0 }; if (B) { if (first) w.drop('do', ...at, 0, roll({ ...o, slot: 'vukhi', tier: Math.max(tierFor(lv), tierAt(lv, m.rnd, god)) })); else if (m.rnd() < D.boss) w.drop('do', ...at, 0, roll(o)); if (m.rnd() < D.bossExtra) w.drop('do', ...at, 0, roll(o)); } else if (m.rnd() < D.mob) w.drop('do', ...at, 0, roll(o));
}

export function campaign({ stageId, hero, seed = 1, first = false }) {
  const S = DATA.stages[stageId], w = new World({ layout: S.layout, mapId: S.map, seed }), me = w.hero(hero.sect, { ...hero, x: S.boss ? 170 : 90, team: 0, me: true });
  const m = { kind: 'campaign', stageId, S, state: 'go', i: 0, t: 0, time: 0, exp: 0, silver: 0, me, mobs: 0, bossN: 0, loot: [], rnd: rng(seed ^ 0x5bd1e995), result: null, alive: [], done: 0, par: S.boss ? 95 : 32 + S.waves.length * 21 };
  w.mode = m; w.hall = S.boss === 'kimcang';
  const total = S.waves.length + (S.boss ? 1 : 0); m.total = total;
  if (S.boss) { m.boss = w.boss(S.boss, S.lv, S.layout.w - 330); m.boss.asleep = true; m.state = 'intro'; m.alive = [m.boss]; w.emit('bossIntro', { a: m.boss }); }
  m.trigger = i => Math.min(S.layout.w - 520, S.waves[i].x);
  m.update = () => {
    m.t += DT; if (m.state !== 'win' && m.state !== 'lose') m.time += DT;
    const A = me; if (A.dead && m.state !== 'lose' && m.state !== 'win' && A.deadT > 1.6) { if (m.boss && !m.boss.dead) m.exp += Math.round(DATA.bosses[m.boss.id].exp * (1 + .11 * (S.lv - 1)) * .35 * (1 - m.boss.hp / m.boss.maxHp)); /* thua boss vẫn học được kinh nghiệm */ m.state = 'lose'; m.result = { win: false }; w.emit('lose', {}); }
    if (m.state === 'intro') { A.cmd = {}; A.buf = {}; A.stop = .05; if (m.t > 3.1) { m.state = 'boss'; m.boss.asleep = false; m.t = 0; } }
    if (m.state === 'go') { if (m.i < S.waves.length) { const tx = m.trigger(m.i); A.goal = { x: tx + 30, note: 'tiến lên', leash: 260 }; if (A.x >= tx) { const W = S.waves[m.i]; w.gateL = Math.max(0, tx - 250); w.gateR = Math.min(S.layout.w, tx + 520); m.alive = []; let n = 0; for (const [id, k] of W.list) for (let j = 0; j < k; j++, n++) { const side = n % 3 === 2 ? -1 : 1, x = Math.max(w.gateL + 30, Math.min(w.gateR - 30, side > 0 ? tx + 210 + (n * 67) % 270 : tx - 170 - (n * 31) % 60)); const pl = w.layout.plats.filter(p => p[0] > w.gateL && p[0] + p[2] < w.gateR), up = pl.length && n % 4 === 1 ? pl[n % pl.length] : null; const b = w.spawn(id, S.lv, up ? up[0] + up[2] / 2 : x, 1); if (up) { b.y = up[1]; b.plat = up; b.home = b.x; } b.py = b.y; b.angry = n > 0; m.alive.push(b); w.emit('spawn', { x: b.x, y: b.y }); } m.state = 'fight'; w.emit('wave', { i: m.i + 1, n: total }); } } else { A.goal = { x: S.layout.w - 60, note: 'ra cửa', leash: 200 }; if (A.x > S.layout.w - 96) win(); } }
    else if (m.state === 'fight') { A.goal = null; w.idleX = (w.gateL + w.gateR) / 2; if (m.alive.every(b => b.dead)) { m.i++; m.done++; m.state = 'go'; m.t = 0; w.gateR = S.layout.w; w.emit('clear', {}); } }
    else if (m.state === 'boss') { A.goal = null; const q = m.boss.hp / m.boss.maxHp; if (!m.boss.dead && q < .8 - .2 * (m.pots || 0) && (m.pots || 0) < 4) { m.pots = (m.pots || 0) + 1; w.drop('binh', m.boss.x, m.boss.y - 60, 0); } if (m.boss.dead) { if (!m.endT) { m.endT = m.time; for (const q of w.actors) if (q.kind === 'mob') w.kill(q, A); } if (m.time - m.endT > 2.6) win(); } }
  };
  const win = m.win = () => { if (m.state === 'win') return; m.state = 'win'; const hp = me.hp / me.maxHp, stars = 1 + (hp >= .4 ? 1 : 0) + (m.time <= m.par ? 1 : 0), bonus = Math.round(220 * S.lv ** .8 * (S.boss ? 2 : 1)); m.exp += bonus; m.silver += Math.round(bonus * .28); for (const d of w.drops) { if (d.kind === 'do') m.loot.push(d.it); else if (d.kind === 'xu') m.silver += d.v; } w.drops = []; if (!S.boss && m.rnd() < DATA.items.drop.stage) m.loot.push(roll({ lv: S.lv, sect: hero.sect, rnd: m.rnd, luck: 1.4 })); m.result = { win: true, stars, time: m.time, par: m.par, hp, exp: m.exp, silver: m.silver }; w.emit('win', m.result); };
  m.lose = () => { m.state = 'lose'; m.result = { win: false }; w.emit('lose', {}); };
  const final = S.boss && S.lv >= 21; /* hai boss cuối đều có thể rơi thần binh */
  m.onKill = (_, t) => spoils(w, m, t, { sect: hero.sect, lv: S.lv, first, god: final ? DATA.items.drop.godBoss : 0 });
  m.onPick = (_, d) => { if (d.kind === 'xu') m.silver += d.v; else if (d.kind === 'do') m.loot.push(d.it); };
  return w;
}

export function duel({ mapId, teamA, teamB, level = 'caothu', best = 3, seed = 1, limit = 90 }) {
  mapId = mapKey(mapId); const w = new World({ layout: DATA.maps[mapId].duel, mapId, seed, pvp: true }), W = w.layout.w, m = { kind: 'duel', state: 'ready', t: 0, round: 1, score: [0, 0], need: Math.ceil(best / 2), limit, clock: limit, result: null, level };
  const dh = [...teamA, ...teamB].find(h => h.me)?.dh; /* người chơi đeo danh hiệu thì ai cũng có danh hiệu cùng mức cộng */
  const put = (list, team) => list.map((h, i) => { const x = team ? W - 250 + i * 52 : 250 - i * 52; return w.hero(h.sect, { lv: 1, look: botLook(h.level || level, w.rnd(), h.sect), ...mang(h.me ? dh : dhBot(w.rnd, dh)), ...h, x, team, face: team ? -1 : 1, sx: x, brain: h.brain || (h.me ? null : makeBot(h.level || level)), power: h.me || h.even ? 1 : DATA.ai[h.level || level]?.power || 1 }); });
  m.A = put(teamA, 0); m.B = put(teamB, 1); m.me = m.A.find(a => a.me) || m.A[0]; w.mode = m; w.emit('round', { n: 1 });
  m.update = () => {
    m.t += DT; w.idleX = W / 2;
    if (m.state === 'ready') { for (const a of w.actors) { a.cmd = {}; a.buf = {}; a.inv = .1; a.stop = .05; } if (m.t > 1.9) { m.state = 'fight'; m.t = 0; for (const a of w.actors) a.inv = 0; w.emit('fight', {}); } }
    else if (m.state === 'fight') { m.clock = Math.max(0, limit - m.t); const la = m.A.some(a => !a.dead), lb = m.B.some(a => !a.dead); if (!la || !lb || m.clock <= 0) { const f = L => L.reduce((s, a) => s + Math.max(0, a.hp) / a.maxHp, 0); const winA = la && !lb ? 1 : lb && !la ? 0 : f(m.A) >= f(m.B) ? 1 : 0; m.score[winA ? 0 : 1]++; m.last = winA ? 0 : 1; m.state = 'end'; m.t = 0; w.emit('roundEnd', { win: m.last }); } }
    else if (m.state === 'end' && m.t > 2.4) { if (m.score[0] >= m.need || m.score[1] >= m.need) { m.state = 'over'; m.result = { win: m.score[0] > m.score[1], score: [...m.score] }; w.emit(m.result.win ? 'win' : 'lose', m.result); } else { m.round++; m.state = 'ready'; m.t = 0; w.shots = []; w.zones = []; w.actors = w.actors.filter(a => a.kind === 'hero'); for (const a of w.actors) { w.revive(a, a.sx); a.inv = 0; a.cd = {}; a.rage = Math.min(a.rage, 40); a.st = { choang: 0, bang: 0, cham: 0, doc: 0, bong: 0 }; a.dots = []; a.mods = a.mods.filter(q => !q.until); a.face = a.team ? -1 : 1; a.riding = false; } w.emit('round', { n: m.round }); } }
  };
  return w;
}

/** chiến trường cướp cờ. van: { doi: [đội ta, đội địch], cap: [trình độ hai bên], ten: [tên hai bên] } khi là bang chiến 6 đấu 6 */
export function battlefield({ mapId, hero, level = 'caothu', seed = 1, all = false, van = null }) {
  mapId = mapKey(mapId); const C = DATA.war, layout = C.layouts[mapId] || C.layouts.town, w = new World({ layout, mapId, seed, pvp: true }), W = layout.w, m = { kind: 'war', state: 'fight', t: 0, clock: C.time, pts: [0, 0], result: null, level, ten: van?.ten || [C.teamA, C.teamB], bangChien: !!van }, dh = all ? '' : hero?.dh; w.mode = m;
  m.flags = C.flags.map(([x, name], i) => ({ x: x / 3400 * W, name, own: -1, p: 0, i })); for (const f of m.flags) f.y = w.groundAt(f.x);
  const names = [...BOT_NAMES], S = SECTS(); const home = t => t ? W - 170 : 170; let k = seed;
  for (let t = 0; t < 2; t++) for (let i = 0; i < (van ? 6 : 5); i++) { const me = !t && !i && !all, V = me ? null : van?.doi[t][t ? i : i - 1], lv = van?.cap[t] || level, sect = me ? hero.sect : V ? V.phai : S[(i + k) % S.length], x = home(t) + (t ? 1 : -1) * (i * 26 - 40); const a = w.hero(sect, { lv: 1, name: me ? hero.name : V ? V.ten : names.splice(Math.floor(w.rnd() * names.length), 1)[0], ...mang(me ? dh : dhBot(w.rnd, dh)), team: t, x, free: true, face: t ? -1 : 1, me, gear: {}, skillLv: {}, look: me && hero.look || lookBot(V, lv, w.rnd(), sect), brain: me ? null : makeBot(lv), power: me ? 1 : DATA.ai[lv].power * (V?.suc || 1), caps: 0, role: i }); if (me) m.me = a; }
  m.me ||= w.actors[0]; w.emit('fight', {});
  m.update = () => {
    if (m.state !== 'fight') return; m.t += DT; m.clock = Math.max(0, C.time - m.t);
    for (const f of m.flags) { f.y = w.groundAt(f.x); const n = [0, 0]; f.by = []; for (const a of w.actors) if (a.kind === 'hero' && !a.dead && Math.abs(a.x - f.x) < C.capRadius && Math.abs(a.y - f.y) < 130) { n[a.team]++; f.by.push(a); } const d = Math.sign(n[0] - n[1]); f.busy = n[0] && n[1]; if (d) { const v = DT / C.capTime * (1 + .35 * (Math.abs(n[0] - n[1]) - 1)); f.p = Math.max(-1, Math.min(1, f.p + d * v)); if (f.p === 1 && f.own !== 0) take(f, 0); else if (f.p === -1 && f.own !== 1) take(f, 1); else if (f.own === 0 && f.p < 0 || f.own === 1 && f.p > 0) f.own = -1; } if (f.own >= 0) m.pts[f.own] += DT * C.tick / 3 * 1.0; }
    for (const a of w.actors) { if (a.kind !== 'hero') continue; if (a.dead) { if (a.deadT > C.respawn) { w.revive(a, home(a.team)); a.rage = Math.max(a.rage, 20); } continue; } if (Math.abs(a.x - home(a.team)) < 130 && a.hp < a.maxHp) a.hp = Math.min(a.maxHp, a.hp + a.maxHp * .12 * DT); if (a.brain && (a.replan ??= 0) <= 0) { a.replan = .8 + w.rnd() * .8; a.goal = a.koThanh ? null : plan(a); } a.replan -= DT; }
    if (m.pts[0] >= C.points || m.pts[1] >= C.points || m.clock <= 0) { m.state = 'over'; const win = m.pts[0] >= m.pts[1]; m.result = { win, score: m.pts.map(Math.floor) }; w.emit(win ? 'win' : 'lose', m.result); }
  };
  const take = (f, t) => { f.own = t; for (const a of f.by) if (a.team === t) a.caps++; w.emit('flag', { f, t }); };
  // điểm cờ: gần, chưa thuộc ta, đang ít đồng đội tới
  const plan = a => { const T = a.team; if (a.hp < a.maxHp * .22 && w.rnd() < .5) return { x: home(T), note: 'về hồi máu', leash: 90, r: 40 }; let b = null, bs = -1e9; for (const f of m.flags) { const mates = w.actors.filter(q => q !== a && q.team === T && !q.dead && q.goal?.f === f.i).length; let s = -Math.abs(f.x - a.x) / 700 - mates * .55 + (f.own !== T ? 1 : f.busy || w.actors.some(q => q.team !== T && !q.dead && q.kind === 'hero' && Math.abs(q.x - f.x) < 420) ? .8 : a.role === 4 ? -.2 : -1.3) + (a.role % 3 === f.i ? .4 : 0) + w.rnd() * .3; if (a.goal?.f === f.i) s += .25; if (s > bs) { bs = s; b = f; } } return { x: b.x + ((a.role - 2) * 16), f: b.i, note: 'chiếm ' + b.name, leash: 250, r: 24 }; };
  m.onKill = (_, t, src) => { if (t.kind === 'hero' && src) { m.pts[src.team] += C.killPoints; w.emit('frag', { a: src, t }); } };
  return w;
}
