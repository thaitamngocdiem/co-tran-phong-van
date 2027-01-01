// Mỗi bản đồ: trời, nắng, sương, bảng màu phim, chất liệu mặt đất và cách bày cảnh ở các độ sâu. Chỉ là số liệu.
import { rng } from '../combat/world.js';
export const ZT = -112, ZS = 168; // mép trước và mép sau của mặt đường
export const BAN = {
  balang: {
    troi: { cao: [.24, .50, .82], thap: [1.0, .92, .78], dat: [.42, .46, .34], nang: [1.9, 1.5, .98], mayS: [1.12, 1.02, .9], mayT: [.62, .66, .74], may: [.52, .5, .012, .9992] },
    huong: [-.62, .50, -.60], sang: { dinh: [.50, .60, .70], chan: [.66, .62, .50], dat: [.30, .32, .20], khoa: .62, nang: [1.10, .88, .58] },
    suong: [.82, .87, .80, .00024], sol: 46, tia: .34, quang: .3, phoi: 1., mau: { nang: [1.03, 1.005, .96], toi: [-.004, .002, .012], tuong: 1.1, bao: 1.12 },
    chat: [ { k: 'latda', mau: ['#786e5c', '#a3967a', '#5e6c40', '#556636'], do: 9 }, { k: 'dat', mau: ['#8a6c46', '#b3925f', '#9a8a70', '#6d5836'], do: 5 }, { k: 'co', mau: ['#47662c', '#64843a', '#8ea54e', '#7c8442'], do: 5 }, { k: 'kedo', mau: ['#6f6757', '#9d9379', '#4a4234', '#5f7a3c'], do: 11 }, { k: 'go', mau: ['#5c4029', '#8a6542', '#3a2517', '#6e5236'], do: 7 }, { k: 'dat', mau: ['#6a5a3a', '#8e7c50', '#7a8a50', '#5a4a30'], do: 5 } ],
    duong: { rong: 64, co: 1, vung: .63 }, co: { day: 1.6, cao: [4, 12], mau: [[.27, .40, .15], [.55, .66, .27]], hoa: [[1., .74, .84], [1., .93, .6], [.98, .98, 1.]], tile: .1 }, song: { z0: ZS, z1: 404, y: 15, sau: [.07, .22, .25], nong: [.26, .48, .44], sen: 1 }, truoc: { y: 19 }, bo: -4,
    xa: { ti: .56, day: 158, lia: .07 }, hat: 'hoa',
  },
};
/** bày vật: cùng hạt giống thì cùng cảnh. Trả về [{ k, x, z, ti, lat, dd }] : dd = độ đung đưa */
export function bay(key, W, hat = 5) {
  const r = rng(hat * 977 + W), L = []; const rai = (a, b, buoc, z, K, ti, dd = 0) => { let last = ''; for (let x = a + r() * buoc[0]; x < b;) { let k; do { k = K[Math.floor(r() * K.length)]; } while (K.length > 1 && k === last); last = k; L.push({ k, x, z: z[0] + r() * (z[1] - z[0]), ti: (Array.isArray(ti) ? ti[0] + r() * (ti[1] - ti[0]) : ti), lat: r() < .5, dd: ['lieu', 'lieu2', 'dao', 'dao2', 'truc'].includes(k) ? 1 : 0 }); x += buoc[0] + r() * (buoc[1] - buoc[0]); } };
  if (key === 'balang') {
    rai(-500, W + 500, [330, 560], [440, 520], ['nhatranh', 'nhangoi', 'nhatranh', 'dinh', 'nhangoi'], 1.3); rai(-500, W + 500, [170, 330], [420, 560], ['lieu', 'lieu2', 'dao', 'dao2', 'truc'], [1.15, 1.4], 1); rai(-900, W + 900, [110, 220], [640, 900], ['lieu', 'truc', 'lieu2', 'dao', 'truc'], [1.35, 1.7], 1); rai(-200, W + 200, [560, 980], [128, 150], ['dao2', 'bang', 'lieu2', 'gieng'], .98); rai(200, W, [1100, 1700], [392, 402], ['guong'], 1.15); rai(500, W, [1300, 1900], [300, 330], ['cau'], 1.35);
  }
  return L.sort((a, b) => b.z - a.z);
}
