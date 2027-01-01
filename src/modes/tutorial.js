// Màn hướng dẫn: bảy bước, làm xong bước nào qua bước đó. HUD đọc m.hint và làm sáng nút m.btn.
import { World, DT } from '../combat/world.js';
const layout = { w: 2000, ground: [[0, 560, 0], [560, 590, -16], [590, 860, -32], [860, 890, -16], [890, 2000, 0]], plats: [[640, -116, 170]] };
export function tutorial({ hero, seed = 1 }) {
  const w = new World({ layout, mapId: 'town', seed }), me = w.hero(hero.sect, { ...hero, x: 90, team: 0, me: true }), m = { kind: 'tutorial', state: 'go', i: -1, t: 0, me, exp: 0, silver: 0, mobs: 0, bossN: 0, loot: [], result: null, flags: [] }; w.mode = m; let foes = [];
  const call = n => { foes = []; for (let i = 0; i < n; i++) { const b = w.spawn('mangxa', 1, Math.min(layout.w - 60, me.x + 150 + i * 46), 1); b.hpMul = .5; b.power = .35; b.hp = b.maxHp *= .5; b.angry = true; foes.push(b); w.emit('spawn', { x: b.x, y: b.y }); } };
  const S = [
    { touch: 'Kéo cần bên trái để chạy sang phải', key: 'Giữ D để chạy sang phải', btn: 'stick', ok: () => me.x > 250 },
    { touch: 'Chạm nút mũi tên lên để nhảy, chạm hai lần để khinh công', key: 'Nhấn Space để nhảy, nhấn hai lần để khinh công', btn: 'jump', ok: () => me.jumps > 0 && m.t > .2 },
    { touch: 'Có Mãng Xà! Giữ nút lớn để đánh liên hoàn', key: 'Có Mãng Xà! Giữ J để đánh liên hoàn', btn: 'atk', go: () => call(1), ok: () => foes.every(b => b.dead) },
    { touch: 'Chạm nút lướt để né đòn', key: 'Nhấn L để lướt né đòn', btn: 'dash', ok: () => me.act?.k === 'dash' },
    { touch: 'Hai con nữa. Dùng chiêu thứ nhất, nút cạnh nút đánh', key: 'Hai con nữa. Nhấn U để dùng chiêu thứ nhất', btn: 's1', go: () => { me.cd.s1 = 0; call(2); }, ok: () => m.used && foes.every(b => b.dead) },
    { touch: 'Chạm nút ngựa để lên ngựa', key: 'Nhấn H để lên ngựa', btn: 'mount', go: () => { me.cd.mount = 0; }, ok: () => me.riding },
    { touch: 'Phi ngựa ra cổng bên phải. Trên ngựa vẫn đánh thường được', key: 'Phi ngựa ra cổng bên phải. Trên ngựa vẫn đánh thường được', btn: '', ok: () => me.x > layout.w - 120 },
  ];
  const next = () => { m.i++; m.t = 0; const s = S[m.i]; if (!s) { m.state = 'win'; m.result = { win: true }; w.emit('win', m.result); return; } m.hint = s; m.btn = s.btn; s.go?.(); w.emit('step', { i: m.i, n: S.length }); };
  m.total = S.length; m.win = () => { m.i = S.length; next(); }; m.lose = m.win;
  m.update = () => { if (m.state === 'win') return; m.t += DT; if (me.act?.k === 's1' && m.i === 4) m.used = true; if (me.hp < me.maxHp * .5) me.hp = me.maxHp * .5; if (m.i < 0 ? m.t > .8 : S[m.i].ok() && m.t > .35) next(); };
  m.onKill = (_, t) => { if (t.team) { m.exp += 12; w.emit('exp', { x: t.x, y: t.y - t.h, v: 12 }); } }; m.onPick = () => {};
  return w;
}
