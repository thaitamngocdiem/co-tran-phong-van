// Màn bãi luyện, bang phái, lời hỏi sang bãi, và bảng tổng kết khi rời bãi.
import { DATA } from '../data/registry.js';
import { save, char, store } from '../core/save.js';
import { BANG, PHE, NOI, BOTS, pheOf } from '../data/giangho.js';
import { baiCho, baiKey } from '../modes/farm.js';
import { fullName, qName } from '../core/inventory.js';
import { src } from '../core/assets.js';
import { show, hide, back, esc, fmt, pic, toast, NAV, ACT, G } from './screens.js';
const mode = () => G.inGame ? G.world.mode : null, trongBai = () => mode()?.kind === 'farm' ? mode() : null, $ = id => document.getElementById(id);
const bt = (a, k, t, on = false, dis = false) => `<button class="btn ${on ? 'on' : ''}" data-a="${a}" data-k="${esc(k)}" ${dis ? 'disabled' : ''}>${t}</button>`;
/** chọn bãi, mời bot, các nút bật tắt */
export function bai() {
  const m = trongBai(), lv = char().lv, cur = m?.bai || '', goi = m ? cur : baiKey(save.farm.bai || baiCho(lv)), bots = m ? G.world.actors.filter(a => a.gh && !a.dead) : [], them = [...m?.doi || [], ...bots.filter(a => !m.doi.includes(a)).sort((a, b) => Math.abs(a.x - m.me.x) - Math.abs(b.x - m.me.x))];
  show('bai', `<section class="scr veil"><header class="head">${back(m ? 'resume' : 'home')}<h2>Bãi luyện</h2><span class="coin">Cấp ${lv}</span></header><div class="rule"></div><div class="body"><div class="cols bai"><div><div class="zones">${Object.entries(DATA.farm.zones).map(([k, z]) => { const mo = lv >= z.lv || G.cheat.unlock; return `<button class="zone ${k === cur ? 'on' : ''} ${k === goi && !m ? 'goi' : ''}" data-a="vaobai" data-k="${k}" ${mo && k !== cur ? '' : 'disabled'} style="background-image:linear-gradient(#140806a0,#140806c8),url(${src[DATA.maps[z.map].far]})"><b>${esc(z.name)}</b><small>${k === cur ? 'Đang ở đây' : mo ? `Quái cấp ${z.lv}-${z.den}` : `Mở ở cấp ${z.lv}`}</small></button>`; }).join('')}</div><p class="keys">Quái hồi liên tục, trùm bãi ra ${Math.round(DATA.farm.boss / 60)} phút một lần. Kinh nghiệm, bạc và đồ cất ngay. Ngã xuống không mất gì.</p></div>
<div class="set"><label class="sw"><input type="checkbox" id="bai-tu" data-bai="tuDong" ${save.farm.tuDong ? 'checked' : ''}><span>Đủ cấp thì tự sang bãi kế<small>Hỏi trước ${DATA.farm.cho} giây</small></span></label><label class="sw"><input type="checkbox" id="bai-pk" data-bai="pk" ${save.farm.pk ? 'checked' : ''}><span>Cho PK ngoài bãi<small>${pheOf(save.bang) === 'ta' ? 'Chính phái và trung lập sẽ đánh bạn' : 'Người của tà phái sẽ đánh bạn'}</small></span></label>
${m ? `<h3>Đội của bạn (${m.doi.length}/${DATA.farm.moiMax})</h3><div class="roster">${them.map(a => { const o = m.doi.includes(a); return `<div><span><b style="color:${BANG[a.bang]?.mau}">${esc(a.name)}</b><small>${esc(DATA.sects[a.sect].name)}, cấp ${a.lv}, ${esc(BANG[a.bang]?.ten || 'không bang')}</small></span>${a.team ? '<em>Đối đầu</em>' : bt(o ? 'thabot' : 'moibot', a.uid, o ? 'Rời đội' : 'Mời', o, !o && m.doi.length >= DATA.farm.moiMax)}</div>`; }).join('') || '<p class="keys">Chưa có ai quanh đây.</p>'}</div>` : '<p class="keys">Vào bãi rồi mời tối đa hai người đi cùng. Bấm bãi muốn vào ở bên trái.</p>'}</div></div></div></section>`);
}
/** sáu bang: xem, vào, rời */
export function bangScreen() {
  const c = save.bang; show('bang', `<section class="scr veil"><header class="head">${back()}<h2>Bang phái</h2><span class="coin">${c ? esc(BANG[c].ten) : 'Chưa vào bang nào'}</span></header><div class="rule"></div><div class="body"><div class="guilds">${Object.entries(BANG).map(([k, g]) => `<article class="guild ${k === c ? 'on' : ''}" style="--c:${g.mau}"><h3>${esc(g.ten)}</h3><small>${PHE[g.phe]}</small><p>${esc(g.loi)}</p><p class="keys">${BOTS.filter(b => b.bang === k).map(b => esc(b.ten)).join(', ')}</p>${k === c ? bt('roibang', k, 'Rời bang') : bt('vaobang', k, c ? 'Chuyển sang' : 'Gia nhập')}</article>`).join('')}</div><p class="keys" style="margin-top:10px">Tên bang hiện trên đầu bạn, người cùng bang sẽ chào và trò chuyện. Khi bật PK ngoài bãi, tà phái đối đầu với chính phái và người trung lập.</p></div></section>`);
}
/** câu nói nhanh */
export function noi() { const m = mode(); if (!m?.chat) return; show('noi', `<section class="scr veil"><div class="box"><h2>Nói gì đó</h2><div class="says">${NOI.map(([s], i) => bt('noicau', i, esc(s))).join('')}</div><div class="acts"><button class="btn" data-a="resume">Thôi</button></div></div></section>`); }
ACT.noi = noi; ACT.noicau = k => { const [s, l] = NOI[+k], c = G.world.mode.chat; G.resume(); c.toi(s, l); };
ACT.vaobai = k => { if (!(k in DATA.farm.zones)) return; G.vaoBai(k); };
ACT.moibot = k => { const m = trongBai(), a = G.world.actors.find(q => q.uid === +k); if (m && a && m.moi(a)) toast(`${a.name} vào đội.`); bai(); };
ACT.thabot = k => { const m = trongBai(), a = G.world.actors.find(q => q.uid === +k); if (m && a && m.tha(a)) toast(`${a.name} rời đội.`); bai(); };
ACT.vaobang = k => { if (!(k in BANG)) return; save.bang = k; store(); G.refreshMe?.(); toast(`Bạn đã gia nhập ${BANG[k].ten}.`); bangScreen(); };
ACT.roibang = () => { toast(`Bạn đã rời ${BANG[save.bang]?.ten}.`); save.bang = ''; store(); G.refreshMe?.(); bangScreen(); };
document.getElementById('ui').addEventListener('change', e => { const k = e.target.dataset?.bai; if (!k) return; save.farm[k] = e.target.checked; store(); const m = trongBai(); if (m) { if (k === 'pk') { m.setPk(save.farm.pk); bai(); } else m.tuDong = save.farm.tuDong; } });
/* ---- lời hỏi sang bãi kế: nổi trên màn chơi, không dừng trận ---- */
export function hoiBai(N) { document.querySelector('.hoi')?.remove(); const d = document.createElement('div'); d.className = 'hoi'; d.role = 'status'; d.innerHTML = `<span>Đủ cấp sang <b>${esc(N.name)}</b><small>Tự đi sau <i id="hoi-t">${DATA.farm.cho}</i> giây</small></span>${bt('olai', '', 'Ở lại')}<button class="btn go" data-a="dingay">Đi ngay</button>`; $('ui').append(d); }
export function demBai(t) { const e = $('hoi-t'); if (e) { const s = String(Math.ceil(t)); if (e.textContent !== s) e.textContent = s; } if (!(t > 0)) document.querySelector('.hoi')?.remove(); }
ACT.olai = () => { trongBai()?.oLai(); demBai(0); toast('Ở lại bãi này. Muốn đổi thì mở Bãi luyện.'); }; ACT.dingay = () => { const m = trongBai(); if (m?.ask > 0) m.ask = .01; demBai(0); };
/** tổng kết khi rời bãi */
export function roiBai(m, noi = 'Về sảnh') {
  const s = m.sum, L = s.loot.slice(-10), ph = Math.max(1, Math.round(m.tong / 60)); show('result', `<section class="scr veil"><div class="box wide res"><h2>Rời bãi luyện</h2><p class="keys">${esc(m.B.name)}, ${ph} phút. Mọi thứ đã cất vào túi.</p><div class="kv"><div><b>+${fmt(s.exp)}</b>kinh nghiệm</div><div><b>+${fmt(s.silver)}</b>bạc</div><div><b>${fmt(s.mobs)}</b>quái hạ</div>${s.bossN ? `<div><b>${s.bossN}</b>trùm hạ</div>` : ''}${s.up ? `<div><b style="color:var(--green)">Cấp ${char(m.me.sect).lv}</b>lên ${s.up} cấp</div>` : ''}</div>${(s.news || []).map(n => `<p class="news">${esc(n)}</p>`).join('')}${L.length ? `<div class="loot">${L.map(q => `<figure>${pic(q.it)}<figcaption class="t-${q.it.q}">${esc(fullName(q.it))}<small>${q.sold ? `Túi đầy, đổi ${fmt(q.sold)} bạc` : esc(qName(q.it))}</small></figcaption></figure>`).join('')}</div>${s.loot.length > L.length ? `<p class="keys">và ${s.loot.length - L.length} món nữa trong túi</p>` : ''}` : ''}<div class="acts"><button class="btn go" data-a="again" data-focus>Luyện tiếp</button><button class="btn" data-a="bag">Túi đồ</button><button class="btn" data-a="quit">${noi}</button></div></div></section>`);
}
Object.assign(NAV, { bai, bang: bangScreen });
