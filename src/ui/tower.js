// Màn tháp: chọn nơi bắt đầu, và màn chọn phúc lợi giữa hai tầng.
import { DATA } from '../data/registry.js';
import { save, char } from '../core/save.js';
import { checkpoint, offer, headstart, floorLv } from '../modes/tower.js';
import { fullName, qName } from '../core/inventory.js';
import { show, back, esc, fmt, pic, S, NAV, ACT, G } from './screens.js';
let run = null;
const perks = L => { const n = {}; for (const k of L) n[k] = (n[k] || 0) + 1; return Object.entries(n).map(([k, c]) => `${esc(DATA.tower.perks[k]?.name || k)}${c > 1 ? ' x' + c : ''}`).join(', '); };
export function tower() {
  const T = DATA.tower, b = save.tower.best, cp = checkpoint(b), c = char(), m5 = Math.floor(b / 5) * 5 + 5, where = f => `Quái cấp ${floorLv(f)}`;
  show('tower', `<section class="scr veil"><header class="head">${back()}<h2>Tháp thử thách</h2><span class="coin">${b ? `Cao nhất: tầng ${b}` : 'Chưa leo lần nào'}</span></header><div class="rule"></div><div class="body"><div class="cols tw"><div class="floors" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => { const f = Math.floor(b / 10) * 10 + 10 - i; return `<i class="${f <= b ? 'y' : ''} ${f % 5 ? '' : 'b'}"><span>${f}</span>${f % 5 ? '' : 'Boss'}</i>`; }).join('')}</div>
<div class="pick"><div class="opts"><button class="btn go big" data-a="climb" data-k="${cp}" data-focus>${cp > 1 ? `Leo tiếp từ tầng ${cp}` : 'Bắt đầu leo'}<small>${where(cp)}${cp > 1 ? `, được bù ${Math.floor((cp - 1) / 5) * 2} phúc lợi` : ''}</small></button>${cp > 1 ? `<button class="btn big" data-a="climb" data-k="1">Leo lại từ tầng 1<small>${where(1)}</small></button>` : ''}</div>
<ul class="rules"><li>Mỗi tầng một võ đài, cứ 5 tầng gặp một boss.</li><li>Qua tầng hồi ${Math.round(T.heal * 100)}% máu và chọn 1 trong 3 phúc lợi, giữ tới hết lượt leo.</li><li>Ngã xuống thì lượt leo kết thúc, đồ nhặt được vẫn giữ.</li><li>Lần đầu qua tầng ${m5}: ${fmt(T.milestone * m5 / 5)} bạc và một món tốt${m5 >= 25 ? ' bậc Thần Binh' : ''}.</li></ul><p class="keys">${esc(DATA.sects[save.sect].name)} cấp ${c.lv}. Cấp, trang bị và cây kỹ năng đều được tính.</p></div></div></div></section>`);
}
/** giữa hai tầng */
export function between(r, bagInfo, w) {
  const m = w.mode, N = r.next; run = { floor: m.floor + 1, carry: { ...N, sum: bagInfo.sum }, offer: offer() };
  show('between', `<section class="scr veil"><div class="box wide res"><h2>Qua tầng ${m.floor}</h2>${(bagInfo.news || []).map(n => `<p class="news">${esc(n)}</p>`).join('')}${bagInfo.loot?.length ? `<div class="loot">${bagInfo.loot.map(q => `<figure>${pic(q.it)}<figcaption class="t-${q.it.q}">${esc(fullName(q.it))}<small>${q.sold ? `Túi đầy, đổi ${fmt(q.sold)} bạc` : esc(qName(q.it))}</small></figcaption></figure>`).join('')}</div>` : ''}<p>Máu hồi lên ${Math.round(N.hp * 100)}%. Chọn một phúc lợi cho tầng ${m.floor + 1}${(m.floor + 1) % 5 ? '' : ', tầng có boss'}:</p>
<div class="perks">${run.offer.map((k, i) => { const p = DATA.tower.perks[k]; return `<button data-a="perk" data-k="${k}" ${i ? '' : 'data-focus'}><b>${esc(p.name)}</b><span>${esc(p.info)}</span></button>`; }).join('')}</div>${N.perks.length ? `<p class="keys">Đang có: ${perks(N.perks)}</p>` : ''}<div class="acts"><button class="btn" data-a="quit">Dừng leo, về sảnh</button></div></div></section>`);
}
ACT.climb = k => G.play({ kind: 'tower', floor: +k, carry: { perks: headstart(+k) } });
ACT.perk = k => { if (!run || !run.offer.includes(k)) return; const r = run; run = null; r.carry.perks = [...r.carry.perks, k]; G.play({ kind: 'tower', floor: r.floor, carry: r.carry }); };
NAV.tower = tower;
