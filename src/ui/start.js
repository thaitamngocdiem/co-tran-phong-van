// Nhập môn: đặt tên, xem các phái múa chiêu, chọn phái.
import { DATA, ELEMENTS } from '../data/registry.js';
import { save, char, store } from '../core/save.js';
import { needLook } from '../core/assets.js';
import { NU } from '../core/inventory.js';
import { show, esc, toast, sexOpts, NAV, ACT, G } from './screens.js';
let pickS = 'thienvuong', name = '', nu = false;
export function start() {
  for (const s in DATA.sects) needLook(s, { ao: 1, vk: 1, ...(nu && NU.has(s) ? { nu: 1 } : null) }, false);
  show('start', `<section class="scr veil start"><header class="head"><h2>Bái sư nhập môn</h2>${NU.has(pickS) ? sexOpts('stsex', nu) : ''}<label class="nm">Tên <input type="text" id="st-name" maxlength="16" placeholder="Đại Hiệp" autocomplete="off" value="${esc(name)}"></label></header><div class="rule"></div><div class="body"><div class="trio" role="radiogroup" aria-label="Chọn môn phái">${Object.entries(DATA.sects).map(([k, s]) => `<button class="card ${k === pickS ? 'on' : ''}" role="radio" aria-checked="${k === pickS}" data-a="stpick" data-k="${k}"><canvas data-hero="${k}" data-look="1:1${nu && NU.has(k) ? ':nu' : ''}" data-auto></canvas><b>${esc(s.name)}</b><small>Hệ ${ELEMENTS[s.elem].name}. ${esc(s.style)}</small><span>${esc(s.desc)}</span></button>`).join('')}</div></div><footer class="foot"><span>Ai cũng bắt đầu từ tân thủ với áo vải và binh khí thô. Sau này đổi phái lúc nào cũng được.</span><button class="btn go" data-a="stgo" data-focus>Theo phái ${esc(DATA.sects[pickS].name)}</button></footer></section>`);
}
const keep = () => { name = document.getElementById('st-name')?.value.replace(/[<>\u0000-\u001f]/g, '').slice(0, 16).trim() || ''; };
ACT.stpick = k => { keep(); pickS = k; start(); };
ACT.stsex = k => { keep(); nu = k === 'nu'; start(); };
ACT.stgo = () => { keep(); save.name = name || 'Đại Hiệp'; save.sect = pickS; char().nu = nu && NU.has(pickS); store(); G.play({ kind: 'tutorial' }); };
ACT.skiptut = () => { G.endTutorial(true); };
export function welcome(skipped) { G.xTran = 940; G.veTran(); setTimeout(() => toast(skipped ? 'Đã bỏ qua hướng dẫn. Phím và nút xem trong Cài đặt.' : 'Tới gặp Thầy đồ Vạn Sự Thông để nhận việc đầu tiên.', 4200), 2600); }
NAV.start = start;
