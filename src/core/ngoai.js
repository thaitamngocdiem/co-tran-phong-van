// Ngoại trang nhìn thấy trên người theo món đồ đang mặc. Thuần logic: món đồ -> tên hình trong ngoaitrang.json. Cách vẽ ở src/render/ngoai.js.
/** mỗi phái đội kiểu mũ nào ở từng bậc: hàng 1 hoặc 2 trong bảng hình */
const KIEU = { thienvuong: [1, 1, 2, 1, 1], duongmon: [1, 1, 1, 2, 2], caibang: [2, 1, 1, 2, 2], vodang: [1, 2, 1, 2, 1], thienvuong_nu: [1, 2, 2, 1, 2], ngami: [1, 1, 1, 2, 1], vodang_nu: [2, 1, 2, 1, 2] };
/** hàng Quý và Hiếm: áo choàng thành phi phong thêu lớn có cổ lông, giày thêm giáp chân, ngọc bội thêm đai */
export const quy = q => q === 'tim' || q === 'vang';
export const muCua = (sect, nu, t) => { const k = nu && KIEU[sect + '_nu'] ? sect + '_nu' : sect; return `mu_${k.endsWith('_nu') || sect === 'ngami' ? 'nu' : 'nam'}_${(KIEU[k] || KIEU.thienvuong)[t - 1]}_${t}`; };
/** phần ngoại trang trong look: bậc từng món, 0 là không có */
export const ngoaiLook = eq => { const o = {}; for (const [s, k, r] of [['mu', 'mu'], ['giay', 'giay', 'ong'], ['ngoc', 'ngoc', 'dai'], ['khoac', 'khoac', 'theu']]) { const it = eq[s]; if (!it) continue; o[k] = it.t; if (r && quy(it.q)) o[r] = it.t; } return o; };
/** bot mặc gì cho đúng vẻ bậc t; chỉ là hình, không cộng chỉ số */
export const ngoaiBot = (t, rnd) => { const co = k => rnd() < k, q = co(.35), o = {}; if (co(.85)) o.mu = t; if (co(.9)) { o.giay = t; if (q) o.ong = t; } if (co(.8)) { o.ngoc = t; if (q) o.dai = t; } if (co(t > 1 ? .75 : .3)) { o.khoac = t; if (q && t > 2) o.theu = t; } return o; };
/** hình lớn của món đồ trong túi; null là áo giáp, vũ khí (có bảng hình riêng) */
export const oHinh = (it, sect, nu) => it.s === 'mu' ? muCua(sect, nu, it.t) : it.s === 'giay' ? (quy(it.q) ? 'giayq_' : 'giay_') + it.t : it.s === 'ngoc' ? (quy(it.q) ? 'ngocq_' : 'ngoc_') + it.t : it.s === 'khoac' ? (quy(it.q) ? 'choangq_' : 'choang_') + it.t : null;
