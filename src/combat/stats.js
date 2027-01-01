// Chỉ số: gốc (đọc sống từ DATA) + lớp cộng thêm gỡ theo nguồn
import { DATA } from '../data/registry.js';
const R = () => DATA.rules;
export const defOf = a => a.kind === 'hero' || a.kind === 'decoy' ? DATA.sects[a.sect] : a.kind === 'boss' ? DATA.bosses[a.id] : a.kind === 'congtrinh' ? DATA.siege.ct[a.id] : DATA.monsters[a.id];
export const grow = lv => 1 + R().levelGrow * (lv - 1);
export function base(a, k) {
  const d = defOf(a), g = a.gear || {}, r = R(), foe = a.kind === 'mob' || a.kind === 'boss' ? a.lv - 1 : 0; // quái mạnh dần thêm để theo kịp trang bị người chơi
  switch (k) {
    case 'hp': return d.hp * grow(a.lv) * (1 + r.mobGrow * foe) * (1 + r.gearGrow * (g.armor || 0)) * (a.pvp ? r.pvpHp : 1) * (a.hpMul || 1);
    case 'atk': return d.atk * grow(a.lv) * (1 + r.mobAtk * foe) * (1 + r.gearGrow * (g.weapon || 0)) * (a.power || 1);
    case 'def': return d.def * (1 + r.gearGrow * (g.armor || 0)) * (1 + (a.lv - 1) * .02);
    case 'crit': return d.crit ?? .05; case 'critDmg': return d.critDmg ?? 1.6; case 'acc': return d.acc ?? .92; case 'eva': return d.eva ?? .02;
    case 'speed': return d.speed * (a.riding ? r.rideMul * (1 + r.horseGrow * (g.horse || 0)) : 1);
  }
  return 0;
}
const LIM = { crit: () => [0, R().critCap], eva: () => [0, .9], speed: () => [0, 1500] };
export function stat(a, k) {
  let flat = 0, pct = 0; for (const m of a.mods) if (m.stat === k) { if (m.flat) flat += m.flat; if (m.pct) pct += m.pct; }
  let v = (base(a, k) + flat) * (1 + pct); if (k === 'speed' && a.st.cham > 0) v *= .55; if (k === 'speed' && a.speedMul) v *= a.speedMul;
  const l = LIM[k]; if (l) { const [x, y] = l(); v = Math.min(y, Math.max(x, v)); } return v;
}
/** tổng cộng thẳng của chỉ số không có gốc: hút máu, giảm hồi chiêu, thêm nộ */
export function bonus(a, k) { let v = 0; for (const m of a.mods) if (m.stat === k && m.flat) v += m.flat; return v; }
export function addMod(a, src, stat, kind, value, until) { a.mods.push({ src, stat, [kind]: value, until }); }
export function dropMods(a, src) { a.mods = a.mods.filter(m => m.src !== src); }
// công × K/(K+thủ)
export const mitigate = def => { const k = R().defK; return k / (k + Math.max(0, def)); };
export function rollDamage({ atk, mul, def, crit, critDmg, elem = 1, scale = 1, rnd }) {
  const c = rnd() < crit, v = 1 + (rnd() * 2 - 1) * R().variance; return { crit: c, dmg: Math.max(1, Math.round(atk * mul * mitigate(def) * v * (c ? critDmg : 1) * elem * scale)) };
}
export const expNeed = lv => Math.round(R().expBase * lv ** R().expPow);
export const gearCost = lv => Math.round(R().gearCost * (lv + 1) ** R().gearPow);
