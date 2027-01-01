// Khung màn hình: 360px ảo theo chiều cao, tự xoay 90° khi điện thoại cầm dọc.
export const VH = 360;
export const view = { VW: 640, w: 0, h: 0, rot: false, dpr: 1, k: 1, safe: { l: 0, r: 0, t: 0, b: 0 }, touch: false, muc: 0, gon: false };
const app = document.getElementById('app'), world = document.getElementById('world'), over = document.getElementById('over'), probe = document.getElementById('probe');
export const wctx = world.getContext('2d', { alpha: false }), octx = over.getContext('2d');
/* HUD nằm trên lớp riêng: gần như đứng yên nên vẽ thưa, khỏi vẽ lại mỗi khung cùng chữ nổi */
const hud = document.createElement('canvas'); hud.id = 'hud'; hud.setAttribute('aria-hidden', 'true'); over.after(hud); export const hctx = hud.getContext('2d');
/** các lớp canvas xếp chồng; máy vẽ WebGL thêm lớp của nó vào đây */
export const lop = [world, over, hud]; export function themLop(c) { c.setAttribute('aria-hidden', 'true'); world.after(c); lop.push(c); resize(); return c; } export const anThe = on => { world.style.visibility = on ? 'hidden' : ''; };
const subs = []; export const onResize = f => subs.push(f);
view.touch = matchMedia('(pointer: coarse)').matches || new URLSearchParams(location.search).has('touch');
export function resize() {
  const iw = innerWidth, ih = innerHeight, rot = view.touch && ih > iw; view.rot = rot; let w = rot ? ih : iw, h = rot ? iw : ih;
  const cs = getComputedStyle(probe), s = { t: parseFloat(cs.paddingTop) || 0, r: parseFloat(cs.paddingRight) || 0, b: parseFloat(cs.paddingBottom) || 0, l: parseFloat(cs.paddingLeft) || 0 };
  view.safe = rot ? { l: s.t, r: s.b, t: s.r, b: s.l } : s;
  const asp = Math.max(1.4, Math.min(2.35, w / h)), hh = Math.min(h, w / asp); view.w = w; view.h = h; view.VW = Math.round(VH * asp); view.k = hh / VH; view.top = (h - hh) / 2; view.left = (w - view.VW * view.k) / 2;
  Object.assign(app.style, { width: w + 'px', height: h + 'px', transform: rot ? `translateX(${iw}px) rotate(90deg)` : 'none' }); app.classList.toggle('touch', view.touch); app.classList.toggle('short', h < 480); app.style.setProperty('--z', (h < 372 || w < 790 ? Math.max(.84, Math.min(1, h / 372, w / 790)) : Math.max(1, Math.min(1.6, h / 600, w / 1000))).toFixed(3));
  for (const [k, v] of Object.entries(view.safe)) app.style.setProperty('--s' + k, v + 'px');
  world.width = view.VW; world.height = VH; const cw = view.VW * view.k;
  for (const c of lop) Object.assign(c.style, { width: cw + 'px', height: hh + 'px', left: view.left + 'px', top: view.top + 'px' });
  net(); wctx.imageSmoothingEnabled = false; subs.forEach(f => f());
}
/** độ nét lớp chữ và mức tối giản theo cài đặt và theo sức máy (muc 0, 1, 2); không đụng tới bố cục */
export function net() { view.gon = !!view.lowres || view.muc >= 2; view.dpr = Math.min(devicePixelRatio || 1, view.lowres ? 1 : [2, 1.25, 1][view.muc] || 1); for (const c of lop.slice(1)) { c.width = Math.round(view.VW * view.k * view.dpr); c.height = Math.round(VH * view.k * view.dpr); } view.s = view.k * view.dpr; }
// toạ độ màn hình -> toạ độ trong khung game (CSS px tính từ mép canvas)
export function toView(cx, cy) { let x = cx, y = cy; if (view.rot) { x = cy; y = innerWidth - cx; } return { x: x - view.left, y: y - view.top }; }
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 120));
