// Mỗi bản đồ: trời, nắng, sương, bảng màu phim, chất liệu mặt đất, hạt, đèn lửa và cách bày cảnh ở các độ sâu. Chỉ là số liệu.
// song, truoc: duc (0..0,9) là nước đục màu, bớt soi trời. chat: 6 lớp [mặt đường, lề, cỏ hoặc tuyết hoặc cát, kè trước, gỗ, dự phòng]. vien: lớp 2 rủ xuống kè. phan: mặt nền soi bóng. tuyet: lớp 2 lấp lánh.
// den[vật]: [[lệch x, cao, bán kính, màu, sức, cỡ lửa (0 là không có lửa), có khói]] theo điểm của tranh. bay: [bước, độ sâu, các vật, cỡ (một số, khoảng, hoặc bảng riêng từng vật)]. Ô cuối của den là cỡ khói. dau: có dấu chân. cao: vật treo, cách đất bao nhiêu. anh: dùng chung hình với bản đồ khác. sangSau: ánh sáng ở cuối ải, đổi dần từ sang. bui: thứ tung dưới chân.
import { rng } from '../combat/world.js';
export const ZT = -112, ZS = 168; // mép trước và mép sau của mặt đường
const LUA = [1, .42, .14], NEN = [1, .62, .30], go = (a, b, c, d) => ({ k: 'go', mau: [a, b, c, d], do: 7 }), lo = (k, d, ...mau) => ({ k, mau, do: d }), lop = (ti, day, lia, m = [1, 1, 1]) => ({ ti, day, lia, m });
export const BAN = {
  balang: {
    troi: { cao: [.20, .50, .90], thap: [1.06, .94, .74], dat: [.42, .46, .34], nang: [2.3, 1.75, 1.05], mayS: [1.18, 1.06, .9], mayT: [.66, .66, .80], may: [.50, .5, .012, .9992] },
    huong: [-.62, .50, -.60], sang: { dinh: [.50, .62, .76], chan: [.68, .64, .50], dat: [.32, .34, .20], khoa: .64, nang: [1.34, 1.02, .60] },
    suong: [.86, .88, .76, .0002], tia: .5, quang: .36, phoi: 1.02, mau: { nang: [1.045, 1.005, .94], toi: [-.004, .002, .014], tuong: 1.13, bao: 1.3 },
    chat: [lo('latda', 9, '#786e5c', '#a3967a', '#5e6c40', '#556636'), lo('dat', 5, '#8a6c46', '#b3925f', '#9a8a70', '#6d5836'), lo('co', 5, '#47702a', '#67903a', '#98b84e', '#829040'), lo('kedo', 11, '#6f6757', '#9d9379', '#4a4234', '#5f7a3c'), go('#5c4029', '#8a6542', '#3a2517', '#6e5236'), lo('dat', 5, '#6a5a3a', '#8e7c50', '#7a8a50', '#5a4a30')],
    duong: { rong: 64, vung: .63 }, vien: 1, co: { day: 1.7, cao: [4, 12], mau: [[.25, .44, .13], [.58, .76, .26]], hoa: [[1., .62, .78], [1., .88, .38], [.86, .78, 1.]], tile: .17 }, song: { z0: ZS, z1: 404, y: 15, sau: [.05, .24, .28], nong: [.24, .54, .48], thuyen: 1, sen: 1 }, truoc: { y: 19 }, bo: -4,
    xa: lop(.56, 158, .07, [1.05, 1.04, .98]), hat: { n: 90, kieu: 0, gio: [-26, 20, 14, 4], mau: [[1, .78, .88], [.98, .52, .72]], gain: [1.15, 1.05, .98] }, long: { buoc: 430, z: 56 }, bui: [0, [[.96, .55, .70], [.62, .78, .28], [.98, .78, .84]]],
    den: { nhatranh: [[-9, 87, 110, LUA, .4], [-60, 40, 110, LUA, .4]], nhangoi: [[3, 66, 110, LUA, .4]] },
    bay: [[[330, 560], [440, 520], ['nhatranh', 'nhangoi', 'nhatranh', 'dinh', 'nhangoi'], 1.3, 500], [[170, 330], [420, 560], ['lieu', 'lieu2', 'dao', 'dao2', 'truc'], [1.15, 1.4], 500], [[110, 220], [640, 900], ['lieu', 'truc', 'lieu2', 'dao', 'truc'], [1.35, 1.7], 900], [[560, 980], [128, 150], ['dao2', 'bang', 'lieu2', 'gieng'], .98, 200], [[1100, 1700], [392, 402], ['guong'], 1.15, -200], [[1300, 1900], [300, 330], ['cau'], 1.35, -500]],
  },
  town: { // Phế Trấn: hoàng hôn cam
    troi: { cao: [.16, .20, .46], thap: [1.06, .66, .44], dat: [.34, .25, .22], nang: [2.5, 1.2, .46], mayS: [1.16, .62, .42], mayT: [.34, .28, .44], may: [.60, .42, .014, .9986] },
    huong: [-.40, .17, -.90], sang: { dinh: [.42, .44, .66], chan: [.58, .50, .54], dat: [.34, .25, .20], khoa: .66, nang: [1.30, .78, .46] },
    suong: [.62, .40, .34, .0002], tia: .26, quang: .4, phoi: 1.02, mau: { nang: [1.03, .995, .96], toi: [.0, -.002, .026], tuong: 1.16, bao: 1.2 },
    chat: [lo('latda', 9, '#6e5f52', '#9c8871', '#4e4032', '#6a5a3a'), lo('dat', 6, '#7c5b3e', '#a68058', '#8f7a64', '#5e4630'), lo('dat', 5, '#6e5438', '#93724a', '#a88a5a', '#584228'), lo('kedo', 11, '#665a4e', '#8f7f6c', '#3c322a', '#6a6440'), go('#54392a', '#7c5a40', '#2e1e14', '#5e4632'), lo('dat', 6, '#5c4634', '#7e6248', '#8a745a', '#48362a')],
    duong: { rong: 58, vung: .72 }, vien: .55, co: { day: .7, cao: [5, 15], mau: [[.38, .30, .14], [.80, .62, .28]], hoa: [[.9, .5, .2], [.95, .75, .35], [.8, .4, .25]], tile: .05 }, truoc: { y: 30, dat: 5 },
    xa: lop(.46, 158, .08, [1.25, .98, .86]), hat: { n: 90, kieu: 1, gio: [-16, -3, 16, 3], mau: [[1, .72, .38], [1, .86, .58]], gain: [1.9, 1.5, 1.1] }, long: { buoc: 760, z: 56 }, bui: [1, [[.78, .58, .40], [.66, .48, .34], [.86, .68, .48]]], dau: 1,
    den: { nha: [[70, 352, 1, LUA, 0, 0, 48]] }, cot: [420, [1.5, .78, .32], .16],
    bay: [[[470, 680], [440, 520], ['nha', 'cong', 'quan', 'thap'], { nha: .82, cong: .66, quan: .84, thap: .86 }, 500], [[300, 560], [230, 400], ['cay', 'da1', 'cay2', 'rao', 'vaccheo', 'da2'], { cay: .95, cay2: .95, rao: .74, da1: .8, da2: .9, vaccheo: .8 }, 500], [[330, 560], [720, 980], ['thanh', 'nha', 'thap', 'cay2', 'quan'], { thanh: 1.25, quan: 1.1, nha: 1.05, thap: 1.1, cay2: 1.5 }, 900], [[420, 820], [122, 150], ['gieng', 'thung', 'rao', 'lu', 'da1', 'cay2'], { gieng: .58, thung: .62, rao: .56, lu: .56, da1: .6, cay2: .62 }, 200]],
  },
  cave: { // Thạch Động Thiên Phật: từ cửa hang rợp nắng đi sâu vào đại điện, sáng nhờ nến
    troi: { cao: [.05, .05, .08], thap: [.34, .28, .26], dat: [.10, .07, .05], nang: [.3, .26, .2], mayS: [0, 0, 0], mayT: [0, 0, 0], may: [0, 1, 0, 1.1] },
    huong: [.46, .62, -.62], sang: { dinh: [.44, .44, .54], chan: [.58, .50, .44], dat: [.36, .27, .18], khoa: .58, nang: [1.24, .98, .66] }, sangSau: { dinh: [.28, .27, .40], chan: [.42, .35, .37], dat: [.31, .20, .13], khoa: .5, nang: [.72, .58, .48] },
    suong: [.20, .15, .13, .0004], tia: 0, quang: .55, phoi: 1.12, mau: { nang: [1.05, 1., .94], toi: [.004, .0, .018], tuong: 1.1, bao: 1.28 },
    chat: [lo('gach', 5, '#8a745a', '#b49a78', '#3a2c20', '#8c7a4e'), lo('da', 7, '#6c5846', '#94795e', '#b09474', '#463628'), lo('da', 8, '#5e4c3e', '#826a54', '#a08468', '#3c2e24'), lo('kedo', 11, '#665444', '#8c745c', '#2a2018', '#5e6448'), go('#5f4229', '#8a643e', '#33200f', '#6a4c30'), lo('da', 8, '#4a3c30', '#6a5644', '#86705a', '#32261c')],
    duong: { rong: 84, vung: .56 }, vien: .2, phan: .3, truoc: { y: 22, sau: [.01, .05, .06], nong: [.04, .15, .15] }, tuong: { z: 262, ti: .6, kieu: 'hang', den: [[1229, 630, 120, NEN, .3, 0], [1390, 628, 120, NEN, .35, 0], [1528, 588, 150, NEN, .5, 9], [1727, 598, 130, NEN, .5, 8], [1799, 588, 150, NEN, .5, 9], [1620, 630, 150, NEN, .4, 0], [1900, 652, 110, NEN, .3, 0], [1765, 720, 120, NEN, .3, 0]] },
    hat: { n: 70, kieu: 1, gio: [-4, -7, 18, 2.6], mau: [[1, .74, .34], [1, .9, .62]], gain: [2.4, 1.9, 1.3] }, long: { buoc: 720, z: 70 }, bui: [1, [[.62, .52, .42], [.52, .43, .35], [.70, .58, .46]]],
    den: { bannen: [[0, 62, 130, NEN, .5, 0]], nenthap: [[0, 46, 110, NEN, .42, 0]], chandeo: [[0, 104, 170, NEN, .72, 12]], luhuong: [[0, 62, 1, LUA, 0, 0, 16]] }, cao: { phuon: 150 },
    bay: [[[420, 620], [196, 226], ['cot'], .9, 300], [[330, 620], [150, 200], ['phuon'], .62, 300], [[300, 520], [120, 160], ['lancan', 'nenthap', 'luhuong', 'bannen', 'lancan2'], { lancan: .62, lancan2: .5, nenthap: .62, luhuong: .66, bannen: .62 }, 200], [[460, 720], [84, 104], ['chandeo'], .62, 200]],
  },
  hall: { anh: 'cave', // đại điện nghìn nến
    troi: { cao: [.05, .03, .03], thap: [.34, .18, .12], dat: [.12, .06, .04], nang: [.3, .18, .1], mayS: [0, 0, 0], mayT: [0, 0, 0], may: [0, 1, 0, 1.1] },
    huong: [-.46, .62, -.62], sang: { dinh: [.27, .24, .36], chan: [.40, .32, .36], dat: [.32, .19, .13], khoa: .56, nang: [.86, .52, .32] },
    suong: [.20, .09, .06, .0005], tia: 0, quang: .8, phoi: 1.12, mau: { nang: [1.07, .99, .92], toi: [.008, -.002, .012], tuong: 1.12, bao: 1.3 },
    chat: [lo('gach', 5, '#5a3a2c', '#865a40', '#1c100a', '#b08a4a'), lo('gach', 5, '#5a3a2c', '#865a40', '#1c100a', '#b08a4a'), lo('gach', 5, '#5a3a2c', '#865a40', '#1c100a', '#b08a4a'), lo('kedo', 10, '#4e3830', '#705246', '#1e130e', '#5a4632'), go('#5a3220', '#864e30', '#2a140c', '#6a4028'), lo('da', 7, '#3a2822', '#543c32', '#6e5040', '#241814')],
    duong: { rong: 400, vung: 2 }, vien: 0, phan: .62, truoc: { y: 30, dat: 0 }, tuong: { z: 262, ti: .5, kieu: 'dien', den: [[1229, 630, 120, NEN, .3, 0], [1390, 628, 120, NEN, .35, 0], [1528, 588, 150, NEN, .6, 10], [1727, 598, 130, NEN, .5, 9], [1799, 588, 150, NEN, .6, 10], [1620, 630, 150, NEN, .5, 0], [1900, 652, 110, NEN, .4, 0], [1765, 720, 120, NEN, .4, 0]] },
    hat: { n: 80, kieu: 1, gio: [-3, -14, 14, 2.6], mau: [[1, .52, .18], [1, .76, .36]], gain: [3., 1.9, 1.] }, bui: [1, [[.5, .36, .28], [.42, .3, .24], [.58, .42, .32]]],
    den: { bannen: [[0, 62, 140, NEN, .6, 0]], nenthap: [[0, 46, 120, NEN, .5, 0]], chandeo: [[0, 104, 180, NEN, .85, 13]], luhuong: [[0, 62, 1, LUA, 0, 0, 20]] }, cao: { phuon: 156 }, cot: [520, [.9, .5, .28], .26],
    bay: [[[330, 400], [150, 190], ['phuon'], .66, 300], [[250, 360], [104, 140], ['bannen', 'chandeo', 'luhuong', 'nenthap', 'chandeo'], { bannen: .62, nenthap: .62, luhuong: .74, chandeo: .66 }, 200]],
  },
  oasis: { // Ốc Đảo: trưa nắng, hồ xanh ngọc
    troi: { cao: [.20, .48, .90], thap: [1.14, .89, .68], dat: [.62, .48, .30], nang: [2.9, 2.2, 1.25], mayS: [1.24, 1.06, .88], mayT: [.96, .74, .68], may: [.36, .4, .01, .9990] },
    huong: [.52, .62, -.58], sang: { dinh: [.40, .54, .80], chan: [.60, .56, .52], dat: [.42, .33, .22], khoa: .54, nang: [1.18, .96, .66] },
    suong: [.86, .78, .64, .00016], tia: .3, quang: .3, phoi: .92, mau: { nang: [1.02, 1.0, .97], toi: [-.004, .002, .022], tuong: 1.15, bao: 1.26 },
    chat: [lo('latda', 8, '#a8875a', '#cdae78', '#9a7644', '#b8945c'), lo('cat', 5, '#a87e4c', '#ccA672', '#bc945c', '#96703e'), lo('cat', 6, '#b48a54', '#dcb880', '#c8a068', '#a07a44'), lo('kedo', 10, '#a07c50', '#c8a470', '#6e5030', '#a88a54'), go('#6a482c', '#9a6e44', '#402818', '#7c5836'), lo('cat', 5, '#b88a48', '#d8b06c', '#c89c5a', '#a07840')],
    duong: { rong: -2, vung: .9 }, vien: .8, co: { day: .5, cao: [6, 18], mau: [[.22, .38, .14], [.58, .72, .30]], hoa: [[1, .44, .3], [1, .8, .3], [1, .6, .7]], tile: .07 }, song: { z0: ZS, z1: 740, y: 12, duc: .74, sau: [.0, .46, .50], nong: [.10, .80, .74] }, truoc: { y: 26, dat: 5 }, bo: -5,
    xa: lop(.30, 152, .06, [1.1, 1.02, .9]), hat: { n: 46, kieu: 2, gio: [-120, 4, 10, 4], mau: [[1, .86, .58], [1, .94, .74]], gain: [1.2, 1.1, .9] }, long: { buoc: 560, z: 58 }, bui: [1, [[.90, .72, .44], [.82, .64, .38], [.96, .80, .54]]], dau: 1, nhoe: 1,
    den: { denda: [[0, 102, 120, [1, .66, .30], .55]], leudo: [[-40, 150, 130, LUA, .4]] },
    bay: [[[640, 900], [800, 880], ['leudo', 'congdat', 'leuxanh', 'leunho'], { leudo: 1.06, congdat: 1.5, leuxanh: 1.3, leunho: 1.5 }, 900], [[260, 480], [764, 980], ['co', 'co2', 'co3', 'bui'], { co: 1.34, co2: 1.5, co3: 1.7, bui: 1.5 }, 1100], [[1500, 2200], [940, 1060], ['baothap'], 1.5, 300], [[230, 430], [748, 758], ['lau', 'lau2', 'da', 'bui'], { lau: 1.25, lau2: 1.25, da: 1.2, bui: 1.2 }, 900], [[300, 560], [150, 163], ['lau', 'da', 'caugo', 'lau2', 'bui'], { lau: .56, lau2: .5, da: .5, caugo: .5, bui: .56 }, 200], [[520, 980], [112, 134], ['co2', 'denda', 'mang', 'lu', 'ro', 'co'], { co2: .6, denda: .5, mang: .5, lu: .52, ro: .5, co: .5 }, 200]],
  },
  truongbach: { // Trường Bạch Sơn: rạng đông, cực quang
    troi: { cao: [.05, .12, .42], thap: [.66, .58, .86], dat: [.44, .52, .74], nang: [1.2, .74, .74], mayS: [.66, .54, .80], mayT: [.22, .28, .58], may: [.40, .5, .012, .9991] },
    huong: [-.56, .34, -.74], sang: { dinh: [.26, .40, .80], chan: [.38, .44, .74], dat: [.30, .38, .62], khoa: .62, nang: [.74, .60, .70] },
    suong: [.42, .48, .80, .0003], tia: .16, quang: .6, phoi: .96, mau: { nang: [1.03, 1., .99], toi: [-.006, .0, .026], tuong: 1.15, bao: 1.24 }, cuc: 1.5,
    chat: [lo('latda', 7, '#66707e', '#98a6b6', '#c8d6e6', '#dfe9f4'), lo('tuyet', 6, '#8fa6c4', '#b9cbe0', '#dfe9f6', '#8399b6'), lo('tuyet', 7, '#9db2ce', '#cbd9ea', '#e6eef8', '#8ea4c2'), lo('kedo', 11, '#58626e', '#8492a2', '#2e3742', '#c8d8e8'), go('#56423a', '#806858', '#2e221e', '#62504a'), lo('tuyet', 6, '#8fa6c4', '#b9cbe0', '#dfe9f6', '#8399b6')],
    duong: { rong: -6, vung: .8 }, vien: 1, tuyet: 1, song: { z0: ZS, z1: 620, y: 13, bang: 1, sau: [.10, .30, .46], nong: [.44, .72, .86] }, truoc: { y: 22, sau: [.06, .24, .38], nong: [.36, .66, .82], bang: 1 }, bo: -5,
    xa: lop(.62, 160, .07, [.52, .60, .96]), hat: { n: 240, kieu: 1, gio: [-30, 34, 16, 3.4], mau: [[1, 1, 1], [.86, .94, 1]], gain: [1.1, 1.14, 1.24] }, bui: [2, [[.92, .96, 1], [.82, .90, 1], [1, 1, 1]]], dau: 1,
    den: { lolua: [[0, 50, 190, LUA, .8, 20]], thapcanh: [[0, 74, 120, LUA, .4]] },
    bay: [[[260, 600], [650, 800], ['thong'], [1.3, 1.8], 900], [[200, 520], [860, 1250], ['thong'], [1.7, 2.4], 1200], [[800, 1400], [650, 720], ['thapcanh'], 1.9, 200], [[520, 900], [118, 150], ['coc', 'thong', 'coc'], .92, 200], [[430, 760], [92, 124], ['lolua'], .82, 100]],
  },
  congthanh: { // Biện Kinh khói lửa
    troi: { cao: [.14, .13, .20], thap: [.86, .44, .30], dat: [.26, .19, .17], nang: [1.6, .66, .28], mayS: [.80, .40, .28], mayT: [.16, .14, .20], may: [.80, .36, .02, .9990] },
    huong: [-.52, .22, -.82], sang: { dinh: [.34, .37, .56], chan: [.48, .43, .48], dat: [.34, .23, .17], khoa: .64, nang: [1.10, .64, .42] },
    suong: [.36, .24, .22, .00026], tia: .18, quang: .6, phoi: 1.06, mau: { nang: [1.03, .99, .96], toi: [.0, -.002, .022], tuong: 1.17, bao: 1.2 },
    chat: [lo('latda', 9, '#5a5048', '#82746a', '#3c3028', '#5c4c36'), lo('dat', 6, '#5e4836', '#82664a', '#786858', '#443224'), lo('dat', 6, '#54422e', '#74603e', '#86704a', '#3e3022'), lo('kedo', 11, '#57504a', '#7c7268', '#2c2622', '#5c5a3e'), go('#4e3626', '#74543a', '#281a10', '#584030'), lo('dat', 6, '#46362a', '#64503c', '#6e5e4c', '#34281e')],
    duong: { rong: 62, vung: .68 }, vien: .5, co: { day: .5, cao: [4, 11], mau: [[.26, .22, .11], [.56, .48, .22]], hoa: [[.5, .3, .2], [.5, .4, .2], [.4, .3, .2]], tile: 0 }, truoc: { y: 26, dat: 5 },
    xa: lop(.60, 160, .08, [1.0, .88, .86]), hat: { n: 130, kieu: 1, gio: [-22, -26, 22, 3], mau: [[1, .42, .1], [1, .7, .26]], gain: [3.4, 1.9, .9] }, bui: [1, [[.46, .36, .28], [.38, .30, .24], [.54, .44, .34]]],
    den: { lolua: [[0, 38, 210, LUA, 1.1, 18, 1]], thapgo: [[10, 150, 130, LUA, .5, 14, 1]] },
    bay: [[[520, 900], [430, 560], ['thapgo', 'nemda', 'thapgo'], 1.25, 400], [[700, 1200], [300, 390], ['nemda', 'xehuc'], 1.05, 300], [[380, 660], [96, 130], ['lolua'], .95, 100]],
  },
};
const GIUA = 1760; // hoành độ tâm tượng Phật lớn trong tranh hang
/** vách hang xếp theo tranh, tờ tranh gập qua gập lại nên chỗ nối liền nét. 'hang': mở đầu ở cửa hang, qua vách nghìn Phật, kết ở đại điện; 'dien': tượng Phật lớn ở giữa sân.
 *  Trả về { doan: [[từ, tới, trái, phải]] (từ > tới là lật gương; trái, phải theo game), moc: [chỗ cần cột che mối] } */
export function vachHang(T, W, k = 1.546, VW = 860) {
  const S = W + VW * (k - 1), t = T.ti, P = [[1170, 640], [640, 1170]], H = [[1170, 1490], [1490, 1170]], L = [], moc = [], dai = q => Math.abs(q[1] - q[0]) * t; let x0;
  if (T.kieu === 'dien') { const Q = [[1170, 1965]]; x0 = W / 2 - (GIUA - 1170) * t; let x = x0 + 795 * t; moc.push(x); for (let i = 0; x < (W + S) / 2 + 200; i++) { const q = i & 1 ? [1170, 1482] : [1482, 1170]; Q.push(q); x += dai(q); } for (let i = 0; x0 > (W - S) / 2 - 200; i++) { const q = i & 1 ? [1170, 1490] : [1490, 1170]; Q.unshift(q); x0 -= dai(q); } L.push(...Q); }
  else { let n = [0, 0], b = -1; for (let p = 0; p < 40; p++) for (let h = 0; h <= Math.max(1, (p + 1) >> 1); h++) { const d = (1965 + p * 1060 + h * 640) * t; if (d <= S + 50 && d + h * 30 > b) { b = d + h * 30; n = [p, h]; } } L.push([0, 1170]); let [p, h] = n; for (let i = 0; p + h > 0; i++) if (h && (i % 3 === 1 || !p)) { h--; L.push(...H); } else { p--; L.push(...P); } L.push([1170, 1965]); const le = (S - W) / 2 + 24; x0 = -le; let x = x0 + L.reduce((s, q) => s + dai(q), 0); moc.push(x); for (let i = 0; x < W + le + 200; i++) { const q = i & 1 ? [1170, 1482] : [1482, 1170]; L.push(q); x += dai(q); } L.unshift([300, 0]); x0 -= 300 * t; } /* chỗ thừa cuối ải nối tiếp bằng hành lang, không soi gương tượng lớn */
  let x = x0; return { doan: L.map(q => [q[0], q[1], x, x += dai(q)]), moc };
}
/** bày vật: cùng hạt giống thì cùng cảnh. Trả về [{ k, x, z, ti, lat, dd }], xa trước gần sau; dd = độ đung đưa */
export function bay(key, W, hat = 5) {
  const r = rng(hat * 977 + W), L = [], CAY = ['lieu', 'lieu2', 'dao', 'dao2', 'truc', 'co', 'co2', 'co3', 'lau', 'lau2', 'bui'];
  for (const [buoc, z, K, ti, le] of BAN[key].bay) { let cu = ''; for (let x = -le + r() * buoc[0]; x < W + le;) { let k; do { k = K[Math.floor(r() * K.length)]; } while (K.length > 1 && new Set(K).size > 1 && k === cu); cu = k; L.push({ k, x, z: z[0] + r() * (z[1] - z[0]), ti: Array.isArray(ti) ? ti[0] + r() * (ti[1] - ti[0]) : ti[k] || ti, lat: r() < .5, dd: CAY.includes(k) ? 1 : k === 'thong' ? .25 : k.startsWith('phuon') ? .5 : 0, rung: 0, ...(BAN[key].cao?.[k] ? { cao: BAN[key].cao[k] } : null) }); x += buoc[0] + r() * (buoc[1] - buoc[0]); } }
  const T = BAN[key].tuong; if (T) { const V = vachHang(T, W); const q = V.doan.find(q => q[0] === 1170 && q[1] > 1760), pt = q[2] + (GIUA - 1170) * T.ti; for (let i = L.length - 1; i >= 0; i--) if (/^(cot|phuon)$/.test(L[i].k) && (T.kieu === 'hang' && L[i].x < 360 || Math.abs(L[i].x - pt) < 190)) L.splice(i, 1); /* để trống trước miệng hang và trước tượng Phật lớn */ for (const x of V.moc) L.push({ k: 'cot', x, z: T.z - 10, ti: T.ti * 1.37, lat: false, dd: 0, rung: 0 }); const c = V.doan.find(q => q[0] === 0 && q[1] > q[0]); if (c && T.kieu === 'hang') { const k1 = (480 + T.z) / 480, k2 = 900 / 480, t = T.ti * k2 / k1, c0 = 330, e = -186; L.push({ k: 'ngoai', x: c0 + (c[2] + 360 * T.ti - c0) * k2 / k1, y: e + ((460 - 742) * T.ti - e) * k2 / k1, z: 420, ti: t / .8, lat: false, dd: 0, rung: 0, phat: .42, ngoai: 1 }); } } /* cảnh ngoài miệng hang đặt sâu hơn vách, khớp mép khi đứng đầu ải */
  return L.sort((a, b) => b.z - a.z);
}
