// Túi đồ: mặc, tháo, so sánh, cường hóa, khóa, bán. Chiến mã nâng cấp cũng ở đây.
import { DATA } from '../data/registry.js';
import { save, char, store } from '../core/save.js';
import { stat, gearCost } from '../combat/stats.js';
import { SLOTS, STAT, MAXPLUS, mods, fullName, qName, tName, needLv, equip, takeOff, sell, sellJunk, sellPrice, forge, forgeCost, best, score, swapScore, look } from '../core/inventory.js';
import { track } from '../core/quests.js';
import { needLook } from '../core/assets.js';
import { play } from '../core/audio.js';
import { show, back, esc, fmt, pic, heroOf, statGrid, toast, S, NAV, ACT, G } from './screens.js';
let may = false; /* mở từ thợ may: tập trung vào y phục */ const st = S.sel.bag = { f: 'all', u: null }, sName = s => DATA.items.slots[s].name, pct = v => `${v > 0 ? '+' : ''}${(v * 100).toFixed(v * 100 % 1 ? 1 : 0).replace('.', ',')}%`;
const find = u => { const c = char(); for (const s of SLOTS) if (c.eq[s]?.u === u) return { it: c.eq[s], on: true }; const it = save.bag.find(x => x.u === u); return it ? { it, on: false } : null; };
function compare(it) { // chênh lệch thật của cả bộ khi thay món này vào
  const c = char(), cur = c.eq[it.s], a = heroOf(save.sect), b = heroOf(save.sect, { ...c.eq, [it.s]: cur && cur.p > it.p ? { ...it, p: cur.p } : it }); return ['hp', 'atk', 'def', 'crit', 'eva', 'acc', 'speed'].map(k => [k, stat(b, k) - stat(a, k)]).filter(([k, d]) => Math.abs(d) > (['crit', 'eva', 'acc'].includes(k) ? .0004 : .4)).map(([k, d]) => `<li class="${d > 0 ? 'up' : 'dn'}">${d > 0 ? '▲' : '▼'} ${STAT[k]} ${['crit', 'eva', 'acc'].includes(k) ? pct(d) : (d > 0 ? '+' : '') + fmt(d)}</li>`).join('');
}
function detail() {
  const q = st.u && find(st.u), c = char(); if (!q) return `<div class="det"><canvas data-hero="${save.sect}" class="mini"></canvas>${statGrid(heroOf(save.sect))}<p class="keys">Chạm một món để xem chi tiết. Tỷ võ và chiến trường không tính trang bị.</p></div>`;
  const { it, on } = q, wrong = it.s === 'vukhi' && it.c !== save.sect, low = c.lv < needLv(it), cost = forgeCost(it), M = mods(it), pl = DATA.rules.gearGrow * it.p;
  return `<div class="det"><div class="dh">${pic(it)}<div><b class="t-${it.q}">${esc(fullName(it))}</b><small>${esc(qName(it))}, bậc ${it.t} ${esc(tName(it))}</small><small class="${low || wrong ? 'bad' : ''}">${it.s === 'vukhi' ? 'Phái ' + esc(DATA.sects[it.c].name) + ', ' : ''}cần cấp ${needLv(it)}</small></div></div>
<div class="xem"><div><ul class="ml">${M.map(([k, kind, v], i) => `<li ${i >= M.length - it.b.length ? 'class="sub"' : ''}>${STAT[k]} ${pct(v)}</li>`).join('')}${pl && (it.s === 'vukhi' || it.s === 'ao') ? `<li>Cường hóa: ${it.s === 'vukhi' ? 'Công' : 'Máu, Thủ'} ${pct(pl)}</li>` : ''}${!M.length && !pl ? '<li class="sub">Đồ nhập môn, chưa có chỉ số thêm</li>' : ''}</ul>
${on ? '<p class="keys">Đang mặc.</p>' : wrong ? '' : `<ul class="ml cmp">${compare(it) || '<li>Ngang với món đang mặc</li>'}${c.eq[it.s]?.p > it.p ? `<li class="sub">Cường hóa +${c.eq[it.s].p} chuyển sang món này</li>` : ''}</ul>`}</div>${wrong ? '' : `<canvas data-hero="${save.sect}" ${on ? '' : `data-thu="${esc(it.u)}"`} role="img" aria-label="${on ? 'Đang mặc' : 'Mặc thử'}"></canvas>`}</div>
<div class="g2">${on ? (it.s === 'vukhi' || it.s === 'ao' ? '' : '<button class="btn" data-a="off">Tháo</button>') : `<button class="btn go" data-a="wear" ${low || wrong ? 'disabled' : ''}>Mặc</button>`}<button class="btn" data-a="forge" ${it.p < MAXPLUS && save.silver >= cost ? '' : 'disabled'}>${it.p < MAXPLUS ? `Cường hóa<small>${fmt(cost)} bạc</small>` : 'Đã +10'}</button>${on ? '' : `<button class="btn" data-a="lock">${it.k ? 'Mở khóa' : 'Khóa'}</button><button class="btn" data-a="sell" ${it.k ? 'disabled' : ''}>Bán<small>${fmt(sellPrice(it))} bạc</small></button>`}</div></div>`;
}
export function bag() {
  const c = char(), id = save.sect, L = save.bag.filter(x => st.f === 'all' || x.s === st.f).sort((a, b) => SLOTS.indexOf(a.s) - SLOTS.indexOf(b.s) || (b.c === id) - (a.c === id) || score(b) - score(a)), hc = gearCost(c.horse), hm = DATA.items.drop.horseMax; if (st.u && !find(st.u)) st.u = null;
  const better = x => (x.s !== 'vukhi' || x.c === id) && c.lv >= needLv(x) && swapScore(x, c.eq[x.s]) > score(c.eq[x.s]);
  show('bag', `<section class="scr veil"><header class="head">${back()}<h2>${may ? 'Y phục' : 'Túi đồ'}</h2><span class="coin">${fmt(save.silver)} bạc</span></header><div class="rule"></div><div class="body split"><div class="cols bag">
<div class="eqs" data-keep>${SLOTS.map(s => { const it = c.eq[s]; return it ? `<button class="eq ${st.u === it.u ? 'on' : ''}" data-a="pick" data-k="${it.u}">${pic(it)}<span><b class="t-${it.q}">${esc(fullName(it))}</b><small>${esc(sName(s))}, ${esc(qName(it))}</small></span></button>` : `<div class="eq none"><i></i><span><b>${esc(sName(s))}</b><small>Chưa có</small></span></div>`; }).join('')}<button class="eq" data-a="horse" ${c.horse < hm && save.silver >= hc ? '' : 'disabled'}><i class="hr">${c.horse}</i><span><b>Chiến mã</b><small>${c.horse < hm ? `Nâng, ${fmt(hc)} bạc` : 'Cấp tối đa'}</small></span></button></div>
<div class="mid"><div class="tabs">${[['all', 'Tất cả'], ['vukhi', 'Vũ khí'], ['ao', 'Áo'], ['mu', 'Mũ'], ['giay', 'Giày'], ['ngoc', 'Ngọc'], ['khoac', 'Choàng']].map(([k, n]) => `<button class="btn ${st.f === k ? 'on' : ''}" data-a="bagf" data-k="${k}">${esc(n)}</button>`).join('')}</div><div class="grid" data-keep>${L.map(x => `<button class="cell ${st.u === x.u ? 'on' : ''}" data-a="pick" data-k="${x.u}">${pic(x)}<small>${x.p ? '+' + x.p : 'Bậc ' + x.t}</small>${x.k ? '<u>Khóa</u>' : better(x) ? '<u class="up">▲</u>' : ''}</button>`).join('') || '<p class="keys" style="grid-column:1/-1">Chưa có món nào ở mục này. Hạ quái, vượt ải và đánh boss để nhặt đồ.</p>'}</div><div class="foot"><span>${save.bag.length}/${DATA.items.drop.bag} ô</span><button class="btn" data-a="junk">Bán hết đồ thường</button><button class="btn go" data-a="best">Mặc đồ tốt nhất</button></div></div>
<div data-keep>${detail()}</div></div></div></section>`);
}
const ok = (s = 'up') => { store(); play(s); needLook(save.sect, look(char())); G.refreshMe(); /* người đứng phía sau đổi hình ngay */ bag(); };
Object.assign(ACT, {
  pick: k => { st.u = st.u === k ? null : k; bag(); }, bagf: k => { st.f = k; bag(); },
  wear: () => { const e = equip(save, save.sect, st.u); if (e) return toast(e); track(save, 'equip'); st.u = null; ok(); },
  off: () => { const q = find(st.u), e = takeOff(save, save.sect, q.it.s); if (e) return toast(e); ok('tap'); },
  forge: () => { const e = forge(save, find(st.u).it); if (e) return toast(e); track(save, 'forge'); ok(); },
  lock: () => { const it = find(st.u).it; if (it.k) delete it.k; else it.k = 1; ok('tap'); },
  sell: () => { const it = find(st.u).it; if (it.q !== 'trang' && S.sure !== it.u) { S.sure = it.u; return toast(`Bấm Bán lần nữa để bán ${fullName(it)}.`); } const v = sell(save, it.u); if (v) { track(save, 'sell'); toast(`Bán được ${fmt(v)} bạc.`); } ok('coin'); },
  junk: () => { const r = sellJunk(save); if (r.n) track(save, 'sell', r.n); toast(r.n ? `Bán ${r.n} món, được ${fmt(r.v)} bạc.` : 'Không có đồ thường nào để bán. Đồ đã khóa hoặc cường hóa được giữ lại.'); ok(r.n ? 'coin' : 'tap'); },
  best: () => { const n = best(save, save.sect); if (n) track(save, 'equip'); toast(n ? `Đã thay ${n} món.` : 'Đang mặc đồ tốt nhất rồi.'); ok(n ? 'up' : 'tap'); },
  horse: () => { const c = char(), h = gearCost(c.horse); if (save.silver >= h && c.horse < DATA.items.drop.horseMax) { save.silver -= h; c.horse++; ok(); } },
});
NAV.bag = () => { may = false; if (st.f === 'ao' && !st.u) st.f = 'all'; bag(); }; NAV.may = () => { may = true; st.f = 'ao'; st.u = char().eq.ao?.u || null; bag(); };
