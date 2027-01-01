// Trấn Ba Lăng: đi lại tự do, không đánh nhau. Người trong trấn mở các màn sẵn có. Thuần logic.
import { DATA } from '../data/registry.js';
import { World, DT, rng } from '../combat/world.js';
import { steer } from '../ai/bot.js';
import { thaBot, chonBot, Kenh } from './giangho.js';
/** x: chỗ đứng; man: màn được mở; vat: đồ vật dựng cạnh (lấy trong tranh Ba Lăng) */
export const NPC = [
  { id: 'phuxe', ten: 'Phu xe Lão Hứa', viec: 'Đi bãi luyện', man: 'bai', x: 330, sect: 'caibang', look: { ao: 1, vk: 1 } },
  { id: 'bang', ten: 'Quản sự Ôn Nhu', viec: 'Bang phái', man: 'bang', x: 640, sect: 'vodang', look: { ao: 2, vk: 2, nu: 1 }, vat: ['dinh', -78] },
  { id: 'cao', ten: 'Vạn Sự Thông', viec: 'Nhiệm vụ', man: 'quests', x: 940, sect: 'vodang', look: { ao: 1, vk: 1 }, vat: ['bang', 54] },
  { id: 'ren', ten: 'Thợ rèn Thiết Chùy', viec: 'Túi đồ, cường hóa', man: 'bag', x: 1240, sect: 'caibang', look: { ao: 2, vk: 2 }, vat: ['gieng', -66] },
  { id: 'su', ten: 'Sư phụ Tịnh Tâm', viec: 'Nhân vật, chiêu thức', man: 'char', x: 1540, sect: 'ngami', look: { ao: 2, vk: 3 } },
  { id: 'loi', ten: 'Chủ lôi đài', viec: 'Tỷ võ', man: 'duel', x: 1850, sect: 'thienvuong', look: { ao: 2, vk: 3, nu: 1 } },
  { id: 'quan', ten: 'Tướng tuyển quân', viec: 'Chiến trường', man: 'war', x: 2160, sect: 'thienvuong', look: { ao: 3, vk: 4 } },
];
export function tran({ hero, bang = '', seed = 1, x = 480 }) {
  const T = DATA.farm.town, w = new World({ layout: T.layout, mapId: 'balang', seed }), W = w.layout.w, me = w.hero(hero.sect, { ...hero, x, team: 0, me: true, free: true, bang, locked: null }), rnd = rng(seed ^ 0x1f83d9ab);
  const m = { kind: 'tran', peace: true, state: 'fight', t: 0, time: 0, me, gan: null, result: null, npc: [] }; w.mode = m;
  for (const N of NPC) { const a = w.hero(N.sect, { name: N.ten, npc: N, look: N.look, x: N.x, free: true, face: 1, brain: null }); m.npc.push(a); }
  m.props = NPC.filter(n => n.vat).map(n => [n.x + n.vat[1], n.vat[0]]);
  const dao = () => { let t = rnd() * 3, x = null, v = .5; return (w, a) => { const c = a.cmd = { mx: 0 }; if ((t -= DT) <= 0) { t = 3 + rnd() * 8; if (rnd() < .38) x = null; else { for (let i = 0; i < 9; i++) { x = 110 + rnd() * (W - 220); if (!m.npc.some(n => Math.abs(n.x - x) < 95) && !w.actors.some(q => q !== a && q.gh && Math.abs(q.x - x) < 70)) break; } v = Math.abs(x - a.x) > 700 ? 1 : .5; } if (a.riding !== (v === 1) && a.ground && !a.mountT && !(a.cd.mount > 0)) c.mount = true; } if (x != null) { steer(w, a, x, w.groundAt(x), c, 16); c.mx *= v; c.jump = c.jump && a.blocked; if (Math.abs(x - a.x) < 20) x = null; } else if (Math.abs(me.x - a.x) < 90) a.face = me.x > a.x ? 1 : -1; }; };
  for (const b of chonBot(w, T.bot)) { const a = thaBot(w, b, { lv: 1 + Math.floor(rnd() * 29), x: 160 + rnd() * (W - 320), brain: dao() }); a.dao = a.brain; }
  const chat = m.chat = new Kenh(w, { me, bai: 'bãi luyện', quai: 'quái', boss: 'trùm', nen: () => 'tran' });
  m.update = () => {
    m.t += DT; m.time += DT; chat.update(); let g = null, d0 = 62; for (const a of m.npc) { a.cmd = {}; const d = Math.abs(a.x - me.x); if (d < 150) a.face = me.x > a.x ? 1 : -1; if (d < d0 && Math.abs(a.y - me.y) < 60) { d0 = d; g = a; } } m.gan = g;
    if (w.take(me, 'atk') && g) w.emit('npc', { a: g, N: g.npc });
    for (const a of w.actors) if (a.gh && !a.chaoR && Math.abs(a.x - me.x) < 80 && !chat.cho(a)) { a.chaoR = 1; if (rnd() < .55) chat.noi(a, bang && a.bang === bang ? 'cungbang' : 'chao'); }
  };
  return w;
}
