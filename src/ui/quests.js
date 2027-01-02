// Bảng nhiệm vụ chính và hằng ngày.
import { DATA } from '../data/registry.js';
import { save, char, store, gainExp } from '../core/save.js';
import { mainQuest, progress, mainDone, dailyDone, claimMain, claimDaily, rollDay } from '../core/quests.js';
import { fullName, qName } from '../core/inventory.js';
import { play } from '../core/audio.js';
import { show, back, esc, fmt, pic, questGo, toast, NAV, ACT, G } from './screens.js';
const gifts = q => `<span class="gift">${fmt(q.silver)} bạc, ${fmt(q.exp)} kinh nghiệm${q.gift ? `, ${q.gift === 'hom' ? 'một món ngẫu nhiên' : 'một ' + esc(DATA.items.slots[q.gift.slice(0, -1)]?.name.toLowerCase() || 'món đồ') + ' bậc ' + q.gift.slice(-1)}` : ''}</span>`, bar = (v, n) => `<div class="pb" role="progressbar" aria-valuenow="${v}" aria-valuemax="${n}"><i style="width:${Math.min(100, v / n * 100)}%"></i><span>${v}/${n}</span></div>`;
export function quests() {
  if (rollDay(save)) store(); const ai = G.trongAi(), q = mainQuest(save), all = Object.values(DATA.quests.main), i = save.quest.i, [go, txt] = q ? questGo(q) : [];
  show('quests', `<section class="scr veil"><header class="head">${back()}<h2>Nhiệm vụ</h2><span class="coin">${i}/${all.length}</span></header><div class="rule"></div><div class="body"><div class="cols qs"><div><h3>Hành trình</h3>${q ? `<article class="quest big"><b>${esc(q.name)}</b><p>${esc(q.info)}</p>${bar(progress(save, q.need, save.quest.n), q.need[2])}${gifts(q)}${mainDone(save) ? '<button class="btn go" data-a="qmain" data-focus>Nhận thưởng</button>' : ai ? '<em>Xong ải rồi làm tiếp</em>' : `<button class="btn" ${go}>${esc(txt)}</button>`}</article>` : '<article class="quest big"><b>Đã đi hết hành trình</b><p>Tháp thử thách và nhiệm vụ hằng ngày vẫn còn chờ.</p></article>'}<ol class="nexts">${all.slice(i + 1, i + 5).map(x => `<li><b>${esc(x.name)}</b> ${esc(x.info)}</li>`).join('')}</ol></div>
<div><h3>Hôm nay</h3>${save.quest.d.map(d => { const x = DATA.quests.daily[d.id]; return `<article class="quest ${d.c ? 'over' : ''}"><b>${esc(x.name)}</b><p>${esc(x.info)}</p>${bar(Math.min(d.n, x.need[2]), x.need[2])}${gifts(x)}${d.c ? '<em>Đã nhận</em>' : dailyDone(save, d) ? `<button class="btn go" data-a="qday" data-k="${d.id}">Nhận thưởng</button>` : ai ? '' : `<button class="btn" data-a="${x.go}">Đi làm</button>`}</article>`; }).join('')}<p class="keys">Ba việc mới mỗi ngày, tính theo ngày trên máy này.</p></div></div></div></section>`);
}
const paid = r => { if (!r) return; store(); play('up'); quests(); toast(`${r.name}: +${fmt(r.silver)} bạc, +${fmt(r.exp)} kinh nghiệm${r.item ? `, ${fullName(r.item)} (${qName(r.item)})${r.sold ? ' đổi thành bạc vì túi đầy' : ''}` : ''}${r.up ? `. Lên cấp ${char().lv}!` : ''}`, 3200); };
ACT.qmain = () => paid(claimMain(save, v => gainExp(v))); ACT.qday = k => paid(claimDaily(save, k, v => gainExp(v)));
NAV.quests = quests;
