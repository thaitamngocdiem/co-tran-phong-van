// Trấn Ba Lăng: đi lại tự do, không đánh nhau. Người trong trấn mở các màn sẵn có. Thuần logic.
import { DATA } from '../data/registry.js';
import { World, DT, rng } from '../combat/world.js';
import { steer } from '../ai/bot.js';
import { thaBot, chonBot, Kenh } from './giangho.js';
import { NPC, DAN } from '../data/thoai.js';
import { DANH } from '../data/danhhieu.js';
export { NPC };
const CHOI = Object.keys(DANH).filter(k => DANH[k].bac !== 'ngoc'); export const npcOf = id => NPC.find(n => n.id === id);
export function tran({ hero, bang = '', seed = 1, x = 1250 }) {
  const T = DATA.farm.town, w = new World({ layout: T.layout, mapId: 'balang', seed }), W = w.layout.w, me = w.hero(hero.sect, { ...hero, x: Math.max(60, Math.min(W - 60, x)), team: 0, me: true, free: true, bang, locked: null }), rnd = rng(seed ^ 0x1f83d9ab);
  const m = { kind: 'tran', peace: true, state: 'fight', t: 0, time: 0, me, gan: null, result: null, npc: [], dich: null }; w.mode = m;
  for (const N of NPC) { const a = w.hero(N.sect, { name: N.ten, npc: N, look: N.look, x: Math.min(W - 80, N.x), free: true, face: 1, brain: null }); m.npc.push(a); }
  m.props = NPC.filter(n => n.vat).map(n => [n.x + n.vat[1], n.vat[0]]);
  /* đi dạo: cham là sức đi, dân làng thong thả và không cưỡi ngựa */
  const dao = dan => { let t = rnd() * 3, x = null, v = .5; return (w, a) => { const c = a.cmd = { mx: 0 }; if ((t -= DT) <= 0) { t = 3 + rnd() * 8; if (rnd() < .38 && !m.npc.some(n => Math.abs(n.x - a.x) < 95)) x = null; /* không đứng lại che người có việc */ else { for (let i = 0; i < 9; i++) { x = dan ? Math.max(110, Math.min(W - 110, a.x + (rnd() - .5) * 1100)) : 110 + rnd() * (W - 220); if (!m.npc.some(n => Math.abs(n.x - x) < 95) && !w.actors.some(q => q !== a && (q.gh || q.dan) && Math.abs(q.x - x) < 70)) break; } v = dan ? .36 : Math.abs(x - a.x) > 700 ? 1 : .5; } if (!dan && a.riding !== (v === 1) && a.ground && !a.mountT && !(a.cd.mount > 0)) c.mount = true; } if (x != null) { steer(w, a, x, w.groundAt(x), c, 16); c.mx *= v; c.jump = c.jump && a.blocked; if (Math.abs(x - a.x) < 20) x = null; } else if (Math.abs(me.x - a.x) < 90) a.face = me.x > a.x ? 1 : -1; }; };
  for (const b of chonBot(w, T.bot)) { const a = thaBot(w, b, { lv: 1 + Math.floor(rnd() * 29), x: 160 + rnd() * (W - 320), brain: dao() }); a.dao = a.brain; if (rnd() < .5) a.dh = CHOI[Math.floor(rnd() * CHOI.length)]; /* bot đeo danh hiệu cho trấn thêm màu */ }
  for (const D of DAN.slice(0, T.lang)) w.hero(D.sect, { name: D.ten, dan: D, look: D.look, x: 160 + rnd() * (W - 320), free: true, face: rnd() < .5 ? 1 : -1, brain: dao(true) });
  const chat = m.chat = new Kenh(w, { me, bai: 'bãi luyện', quai: 'quái', boss: 'trùm', nen: a => a.dan ? 'dan' : 'tran' });
  /** người trong trấn nói một câu trong lời thoại riêng, kèm khoá giọng */
  m.noi = (a, i) => { const L = a.npc.loi; i = (i ?? (a.cauI ?? -1) + 1) % L.length; a.cauI = i; chat.ghi(a, L[i], 1); w.emit('loi', { a, k: `npc_${a.npc.id}_${i}` }); return L[i]; };
  /** tự chạy tới một người; tới nơi thì báo npc với tu = 1 */
  m.di = id => { m.dich = m.npc.find(a => a.npc.id === id) || null; return m.dich; };
  m.lai = c => { const a = m.dich, d = Math.abs(a.x - me.x); if (d < 52) { m.dich = null; w.emit('npc', { a, N: a.npc, tu: 1 }); return; } steer(w, me, a.x, w.groundAt(a.x), c, 40); c.jump = c.jump && me.blocked; c.mount = d > 520 && !me.riding && me.ground && !me.mountT && !(me.cd.mount > 0); };
  m.update = () => {
    m.t += DT; m.time += DT; chat.update(); let g = null, d0 = 62; for (const a of m.npc) { a.cmd = {}; const d = Math.abs(a.x - me.x); if (d < 150) a.face = me.x > a.x ? 1 : -1; if (d < d0 && Math.abs(a.y - me.y) < 60) { d0 = d; g = a; } } if (g && g !== m.gan && !m.dich && m.t > 2 && !(g.chaoT > w.time)) { g.chaoT = w.time + 45; m.noi(g, 0); } m.gan = m.dich ? null : g;
    if (w.take(me, 'atk') && g) w.emit('npc', { a: g, N: g.npc });
    for (const a of w.actors) if (a.gh && !a.chaoR && Math.abs(a.x - me.x) < 80 && !chat.cho(a)) { a.chaoR = 1; if (rnd() < .55) chat.noi(a, bang && a.bang === bang ? 'cungbang' : 'chao'); }
  };
  return w;
}
