// Số liệu gốc của game. Đọc qua registry.js (có lớp ghi đè của Admin), đừng import thẳng file này.
// Khoảng cách: pixel ảo (màn hình cao 360). Thời gian: giây. Tỉ lệ: 1 = 100%.

import { items, talents, tower, quests } from './progress.js';
import { bang } from './bang.js';

export const ELEMENTS = {
  kim: { name: 'Kim', color: '#ffe14d', beats: 'moc' }, moc: { name: 'Mộc', color: '#6fdc7a', beats: 'tho' },
  tho: { name: 'Thổ', color: '#d9cdb6', beats: 'thuy' }, thuy: { name: 'Thủy', color: '#5fb8ff', beats: 'hoa' }, hoa: { name: 'Hỏa', color: '#ff6a3a', beats: 'kim' },
};

const rules = {
  gravity: 1400, fallMul: 1.45, maxFall: 640, jumpV: 560, jump2V: 500, jumpCut: 0.45, coyote: 0.1, buffer: 0.15, accel: 1900, airControl: 0.65,
  dashSpeed: 470, dashTime: 0.22, dashCd: 1.1, dashInv: 0.2, rideMul: 1.9, mountTime: 0.35, rideAtk: 0.8, rideReach: 1.35, rideFall: 4, openS2: 3, openS3: 5, openS4: 8,
  defK: 220, variance: 0.1, elemBonus: 0.25, pvpDamage: 0.62, pvpHp: 1.6, critCap: 0.8,
  rageHit: 4, rageHurt: 3, rageKill: 8, stunGuard: 2.6, drWin: 15, dr2: 0.6, dr3: 0.35, bossJolt: 0.8, comboWindow: 0.45,
  levelGrow: 0.07, mobGrow: 0.03, mobAtk: 0.022, skillGrow: 0.06, gearGrow: 0.05, horseGrow: 0.04, expBase: 120, expPow: 1.3, cloneMul: 0.08, cloneFoe: 0.18, cloneMax: 3, cloneXa: 12, cloneTre: 0.05, gearCost: 130, gearPow: 1.55, dropPotion: 0.12, potion: 0.18,
};

// Chiêu: box = [sau, dưới, trước, trên] tính từ chân; hits = thời điểm gây sát thương
const sects = {
  thienvuong: {
    name: 'Thiên Vương', elem: 'kim', weapon: 'Phương thiên họa kích', style: 'Cận chiến, trâu bò, khống chế', desc: 'Đòn rộng và nặng. Lao thẳng vào đám đông, choáng rồi quét sạch.',
    hp: 6200, atk: 470, def: 90, crit: 0.14, critDmg: 1.85, acc: 0.92, eva: 0.04, speed: 158, wardPk: 0.08, ngua: 1.19, noThuong: 0.68,
    moves: {
      a1: { name: 'Trảm', mul: 0.6, dur: 0.3, hits: [0.11], box: [12, -4, 98, 84], kb: 34, lift: 0, stun: 0.24, stunPk: 0.08, fx: 'chem', step: 8, clone: 3, lien: 0.07 },
      a2: { name: 'Đâm', mul: 0.66, dur: 0.3, hits: [0.1], box: [0, 6, 126, 58], kb: 44, lift: 0, stun: 0.24, stunPk: 0.08, fx: 'dam', step: 10, clone: 3, lien: 0.07 },
      a3: { name: 'Hồi Trảm', mul: 0.7, dur: 0.3, hits: [0.1], box: [12, -4, 104, 100], kb: 34, lift: 0, stun: 0.24, stunPk: 0.08, fx: 'hoi', tuthe: 'a1.3 a1.1 a3.0 a3.0 a3.0', step: 8, clone: 3, lien: 0.07 },
      a4: { name: 'Toàn Phong', mul: 0.5, dur: 0.44, hits: [0.1, 0.22], box: [92, -6, 106, 82], kb: 24, lift: 0, stun: 0.24, stunPk: 0.18, fx: 'quay', tuthe: 's1.0 s1.1 s1.2 s1.3 s1.4', step: 8, clone: 3, lien: 0.07 },
      a5: { name: 'Bổ', mul: 1.5, dur: 0.5, hits: [0.24], box: [16, -8, 122, 104], kb: 200, lift: 250, stun: 0.42, stunPk: 0.36, fx: 'chem', tuthe: 'a3', step: 10, heavy: 1, clone: 3 },
      s1: { name: 'Hoành Tảo', info: 'Xoay kích quét cả hai phía, đòn cuối hất tung.', cd: 6, mul: 0.8, dur: 0.62, hits: [0.12, 0.27, 0.44], box: [98, -6, 98, 74], kb: 120, lift: 330, stun: 0.42, fx: 'xoay', armor: 1 },
      s2: { name: 'Phá Trận', info: 'Lao xuyên hàng địch, gây choáng.', cd: 8, mul: 1.9, dur: 0.42, dash: 590, box: [6, 0, 70, 66], kb: 60, lift: 90, stun: 0.3, status: 'choang', statusT: 1.1, fx: 'dam', armor: 1 },
      s3: { name: 'Thiên Nhãn', info: 'Mở thiên nhãn: tăng chính xác, phòng thủ và công.', cd: 18, dur: 0.5, buffT: 8, buffAcc: 0.4, buffDef: 0.3, buffAtk: 0.15 },
      s4: { name: 'Long Quyển Kích', info: 'Tuyệt kỹ. Xoáy hút địch rồi bổ xuống long trời.', rage: 100, mul: 0.55, dur: 1.5, spin: 1.0, tick: 0.13, slam: 2.8, box: [118, -10, 118, 110], kb: 260, lift: 420, stun: 0.6, armor: 1, pull: 130 },
    },
  },
  duongmon: {
    name: 'Đường Môn', elem: 'moc', weapon: 'Ám khí và nỏ', style: 'Tầm xa, độc, đặt bẫy', desc: 'Giữ khoảng cách, rải độc và biến mất trước khi bị chạm tới.',
    hp: 5900, atk: 460, def: 70, crit: 0.2, critDmg: 1.95, acc: 0.96, eva: 0.08, speed: 172,
    moves: {
      a1: { name: 'Phi tiêu', mul: 0.66, dur: 0.32, hits: [0.12], shots: 1, shotV: 520, shotLife: 0.62, kb: 30, stun: 0.18, step: 0 },
      a2: { name: 'Song tiêu', mul: 0.36, dur: 0.36, hits: [0.1, 0.2], shots: 1, shotV: 590, shotLife: 0.58, kb: 24, stun: 0.16, step: 0 },
      a3: { name: 'Tam tiêu', mul: 0.5, dur: 0.46, hits: [0.26], shots: 3, spread: 0.16, shotV: 520, shotLife: 0.62, kb: 90, lift: 60, stun: 0.26, step: 0 },
      s1: { name: 'Mãn Thiên Hoa Vũ', info: 'Tung quạt phi tiêu phủ kín phía trước.', cd: 6, mul: 0.62, dur: 0.46, hits: [0.18], shots: 7, spread: 0.85, shotV: 500, shotLife: 0.55, kb: 110, lift: 120, stun: 0.3 },
      s2: { name: 'Độc Tật Lê', info: 'Rải ba bẫy độc. Ai giẫm phải trúng độc và chậm lại.', cd: 9, mul: 0.9, dur: 0.36, traps: 3, trapLife: 9, stun: 0.25, status: 'doc', statusT: 4, dot: 0.2, slowT: 2.4 },
      s3: { name: 'Ảnh Độn', info: 'Ẩn thân lùi lại, để hình nhân đánh lạc hướng. Đòn kế tiếp chắc chắn chí mạng.', cd: 12, dur: 0.2, stealth: 1.7, back: 170, decoyT: 1.8, decoyMul: 1.4 },
      s4: { name: 'Bạo Vũ Lê Hoa', info: 'Tuyệt kỹ. Bay lên trút mưa châm về mọi phía.', rage: 100, mul: 0.33, dur: 1.35, needles: 46, shotV: 460, shotLife: 0.62, kb: 20, stun: 0.16, armor: 1 },
    },
  },
  ngami: {
    name: 'Nga Mi', elem: 'thuy', weapon: 'Trường kiếm', style: 'Cơ động, làm chậm, hồi máu', desc: 'Kiếm nhanh và nhẹ. Vung kiếm gạt được ám khí, tự hồi phục và đóng băng kẻ địch.',
    hp: 5100, atk: 430, def: 65, crit: 0.16, critDmg: 1.8, acc: 0.95, eva: 0.1, speed: 180, parry: 0.45, ward: 0.1,
    moves: {
      a1: { name: 'Điểm kiếm', mul: 0.79, dur: 0.3, hits: [0.1], box: [8, -2, 80, 76], kb: 46, stun: 0.22, fx: 'chem', step: 8 },
      a2: { name: 'Hồi kiếm', mul: 0.83, dur: 0.3, hits: [0.1], box: [20, -2, 82, 88], kb: 56, stun: 0.22, fx: 'chem', step: 8 },
      a3: { name: 'Xuyên vân', mul: 1.5, dur: 0.44, hits: [0.18], box: [0, 6, 118, 58], kb: 170, lift: 140, stun: 0.36, fx: 'dam', step: 10, heavy: 1 },
      s1: { name: 'Băng Phách Kiếm', info: 'Phóng kiếm khí xuyên mục tiêu, làm chậm.', cd: 5, mul: 1.55, dur: 0.44, hits: [0.22], wave: 1, shotV: 430, shotLife: 0.8, kb: 90, lift: 70, stun: 0.3, status: 'cham', statusT: 2.6 },
      s2: { name: 'Liên Hoa Bộ', info: 'Lướt xuyên qua địch rồi vòng lại chém lần nữa, không thể bị đánh trúng.', cd: 7, mul: 1.1, dur: 0.48, dash: 780, box: [10, -4, 60, 76], kb: 30, lift: 60, stun: 0.34, inv: 1, back: 1, fx: 'dam' },
      s3: { name: 'Phật Quang Phổ Chiếu', info: 'Hồi máu, giải độc và tạo khiên. Đồng đội đứng gần được hồi một nửa.', cd: 16, dur: 0.55, heal: 0.16, shield: 0.14, shieldT: 6, radius: 170 },
      s4: { name: 'Vạn Kiếm Quy Tông', info: 'Tuyệt kỹ. Mưa kiếm trút xuống phía trước rồi đóng băng.', rage: 100, mul: 0.62, dur: 1.25, swords: 16, reach: 270, kb: 20, stun: 0.24, status: 'bang', statusT: 1.3, armor: 1 },
    },
  },
  caibang: {
    name: 'Cái Bang', elem: 'hoa', weapon: 'Bổng', style: 'Áp sát, liên hoàn, đốt lửa', desc: 'Bổng nhanh và dồn dập. Càng đánh trúng địch càng bốc cháy, ngụm rượu vào là không biết lùi.',
    hp: 5800, atk: 450, def: 80, crit: 0.15, critDmg: 1.8, acc: 0.94, eva: 0.07, speed: 174, burn: 0.12,
    moves: {
      a1: { name: 'Quét bổng', mul: 0.7, dur: 0.3, hits: [0.1], box: [10, -2, 90, 78], kb: 36, stun: 0.22, status: 'bong', statusT: 2.5, dot: 0.028, stack: 5, fx: 'chem', step: 8 },
      a2: { name: 'Đâm bổng', mul: 0.76, dur: 0.3, hits: [0.1], box: [0, 6, 112, 58], kb: 46, stun: 0.22, status: 'bong', statusT: 2.5, dot: 0.028, stack: 5, fx: 'dam', step: 10 },
      a3: { name: 'Bổ bổng', mul: 1.36, dur: 0.44, hits: [0.2], box: [12, -6, 112, 96], kb: 170, lift: 170, stun: 0.36, status: 'bong', statusT: 3, dot: 0.028, stack: 5, fx: 'chem', step: 10, heavy: 1 },
      s1: { name: 'Đả Cẩu Bổng', info: 'Năm nhát bổng liên hoàn, nhát cuối hất văng. Mỗi nhát chồng thêm lửa.', cd: 6, mul: 0.5, dur: 0.74, hits: [0.1, 0.22, 0.34, 0.46, 0.6], box: [8, -4, 104, 84], kb: 170, lift: 190, stun: 0.34, status: 'bong', statusT: 3, dot: 0.028, stack: 5, fx: 'bong', step: 64, armor: 1 },
      s2: { name: 'Hỏa Long Xuất Động', info: 'Hóa rồng lửa lao xuyên hàng địch, gây bỏng nặng.', cd: 8, mul: 1.6, dur: 0.44, dash: 620, box: [6, 0, 72, 68], kb: 60, lift: 110, stun: 0.36, status: 'bong', statusT: 4, dot: 0.1, fx: 'rong', armor: 1 },
      s3: { name: 'Túy Tửu', info: 'Uống cạn bầu rượu: nhanh hơn, mạnh hơn và hút máu theo đòn đánh.', cd: 16, dur: 0.56, buffT: 7, buffAtk: 0.14, buffSpeed: 0.2, buffLeech: 0.05 },
      s4: { name: 'Thiên Hạ Vô Cẩu', info: 'Tuyệt kỹ. Múa bổng thành lốc lửa rồi cắm xuống đất, lửa bùng lan ra hai bên.', rage: 100, mul: 0.5, dur: 1.5, spin: 1.0, tick: 0.13, slam: 2.1, box: [112, -10, 112, 110], kb: 230, lift: 380, stun: 0.55, armor: 1, pull: 100, fire: 6, fireMul: 0.45 },
    },
  },
  vodang: {
    name: 'Võ Đang', elem: 'tho', weapon: 'Kiếm', style: 'Kiếm khí, hộ thể, choáng cả đám', desc: 'Tích nội lực qua từng kiếm, lấy nhu thắng cương. Một vòng bát quái là cả đám đứng hình.',
    hp: 6050, atk: 468, def: 88, crit: 0.14, critDmg: 1.8, acc: 0.95, eva: 0.07, speed: 168, ward: 0.3, noiMax: 5,
    moves: {
      a1: { name: 'Khởi thế', mul: 0.74, dur: 0.32, hits: [0.11], box: [10, -2, 84, 80], kb: 48, stun: 0.22, fx: 'chem', step: 8, gain: 1 },
      a2: { name: 'Bình thứ', mul: 0.82, dur: 0.32, hits: [0.11], box: [0, 6, 112, 58], kb: 60, stun: 0.22, fx: 'dam', step: 10, gain: 1 },
      a3: { name: 'Trảm phong', mul: 1.36, dur: 0.48, hits: [0.22], box: [14, -6, 106, 96], kb: 170, lift: 150, stun: 0.36, fx: 'chem', step: 10, heavy: 1, gain: 1 },
      s1: { name: 'Vô Cực Kiếm', info: 'Ba nhịp kiếm khí xuyên đám đông, nhịp sau mạnh hơn nhịp trước. Tiêu nội lực, mỗi lớp thêm 12% sát thương.', cd: 6, mul: 0.52, dur: 0.78, hits: [0.12, 0.32, 0.54], wave: 1, ramp: 0.35, spend: 0.12, shotV: 440, shotLife: 0.52, kb: 70, lift: 60, stun: 0.3 },
      s2: { name: 'Thái Cực Quyền', info: 'Chưởng đẩy bật kẻ địch, tích ba nội lực, giảm 30% sát thương nhận vào trong 4 giây.', cd: 9, mul: 1.25, dur: 0.46, hits: [0.16], box: [10, -2, 104, 84], kb: 360, lift: 120, stun: 0.38, fx: 'chuong', armor: 1, gain: 3, giam: 0.3, giamT: 4 },
      s3: { name: 'Bát Quái Trận', info: 'Vẽ vòng trận dưới chân. Sau 0,6 giây, mọi kẻ địch trong vòng bị choáng. Choáng liên tiếp thì yếu dần.', cd: 13, mul: 0.9, dur: 0.56, tran: 150, tranT: 0.6, stun: 0.3, kb: 30, status: 'choang', statusT: 1.2, armor: 1 },
      s4: { name: 'Lưỡng Nghi Kiếm Trận', info: 'Tuyệt kỹ. Thái cực đồ hút địch, kiếm khí trút xuống, kết thúc bằng sóng choáng.', rage: 100, mul: 0.5, dur: 1.5, spin: 1.0, tick: 0.14, slam: 2.1, box: [124, -10, 124, 116], kb: 200, lift: 260, stun: 0.5, armor: 1, pull: 150, status: 'choang', statusT: 1.2 },
    },
  },
};

// Quái. type: melee | ranged | leap | rush
const monsters = {
  mangxa: { name: 'Mãng Xà', elem: 'kim', sprite: 'mangxa', type: 'melee', hp: 1750, atk: 250, def: 40, speed: 62, sight: 260, range: 58, wind: 0.42, rest: 1.1, w: 34, h: 58, mul: 1, kb: 120, exp: 34, silver: 9, weight: 1 },
  bocap: { name: 'Bọ Cạp', elem: 'moc', sprite: 'bocap', type: 'melee', hp: 1450, atk: 210, def: 80, speed: 84, sight: 240, range: 52, wind: 0.36, rest: 1.2, w: 50, h: 34, mul: 0.9, kb: 80, status: 'doc', statusT: 3, exp: 32, silver: 8, weight: 1.2 },
  thophi: { name: 'Thổ Phỉ', elem: 'tho', sprite: 'thophi', type: 'melee', hp: 1900, atk: 270, def: 45, speed: 98, sight: 300, range: 54, wind: 0.34, rest: 1.0, w: 26, h: 62, mul: 1, kb: 130, exp: 38, silver: 14, weight: 1 },
  nganlang: { name: 'Ngân Lang', elem: 'thuy', sprite: 'nganlang', type: 'leap', hp: 1500, atk: 280, def: 35, speed: 150, sight: 340, range: 130, wind: 0.4, rest: 1.3, w: 46, h: 40, mul: 1.05, kb: 140, exp: 40, silver: 8, weight: 0.8 },
  thachtang: { name: 'Thạch Tăng', elem: 'tho', sprite: 'thachtang', type: 'melee', hp: 3300, atk: 330, def: 130, speed: 60, sight: 260, range: 82, wind: 0.6, rest: 1.3, w: 32, h: 72, mul: 1.25, kb: 220, exp: 58, silver: 16, weight: 2.4 },
  bonloi: { name: 'Bôn Lôi', elem: 'hoa', sprite: 'bonloi', type: 'rush', hp: 2000, atk: 300, def: 50, speed: 122, sight: 330, range: 150, wind: 0.45, rest: 1.3, w: 28, h: 64, mul: 1.1, kb: 160, status: 'bong', statusT: 3, exp: 50, silver: 13, weight: 1 },
  camve: { name: 'Cấm Vệ Quân', elem: 'tho', sprite: 'camve', type: 'melee', hp: 2700, atk: 310, def: 110, speed: 84, sight: 290, range: 86, wind: 0.44, rest: 1.05, w: 28, h: 66, mul: 1.05, kb: 150, exp: 54, silver: 17, weight: 1.5 },
  cungthu: { name: 'Cung Thủ', elem: 'moc', sprite: 'cungthu', type: 'ranged', hp: 1500, atk: 290, def: 30, speed: 92, sight: 390, range: 290, wind: 0.6, rest: 1.4, w: 26, h: 62, mul: 1, kb: 60, shotV: 390, exp: 52, silver: 15, weight: 0.9 },
  daokhach: { name: 'Đao Khách', elem: 'thuy', sprite: 'daokhach', type: 'rush', hp: 2300, atk: 340, def: 60, speed: 128, sight: 340, range: 140, wind: 0.36, rest: 1.05, w: 26, h: 64, mul: 1.1, kb: 150, exp: 62, silver: 19, weight: 1 },
  tuyetlang: { name: 'Tuyết Lang', elem: 'thuy', sprite: 'tuyetlang', type: 'leap', hp: 1950, atk: 320, def: 50, speed: 164, sight: 360, range: 138, wind: 0.36, rest: 1.15, w: 46, h: 40, mul: 1.05, kb: 150, status: 'cham', statusT: 1.6, exp: 66, silver: 17, weight: 0.9 },
  bangtang: { name: 'Băng Tăng', elem: 'thuy', sprite: 'bangtang', type: 'melee', hp: 4100, atk: 370, def: 160, speed: 62, sight: 280, range: 86, wind: 0.6, rest: 1.25, w: 32, h: 72, mul: 1.3, kb: 240, status: 'cham', statusT: 2, exp: 92, silver: 25, weight: 2.6 },
  tuyetkhach: { name: 'Tuyết Sơn Khách', elem: 'kim', sprite: 'tuyetkhach', type: 'rush', hp: 2700, atk: 375, def: 78, speed: 136, sight: 360, range: 150, wind: 0.34, rest: 1, w: 26, h: 64, mul: 1.12, kb: 160, exp: 80, silver: 23, weight: 1.1 },
};
// Boss: danh sách chiêu, đòn nào cũng có thời gian báo trước (wind)
const bosses = {
  mangvuong: { name: 'Cửu U Mãng Vương', title: 'Chúa tể đống hoang tàn', elem: 'moc', sprite: 'mangvuong', hp: 38000, atk: 330, def: 90, speed: 74, w: 74, h: 116, weight: 9, exp: 700, silver: 260, rage2: 1.25,
    skills: { can: { name: 'Mãnh giảo', type: 'strike', wind: 0.55, mul: 1.3, reach: 126, h: 100, kb: 240, cd: 1.6 }, phun: { name: 'Độc vụ', type: 'volley', wind: 0.7, mul: 0.6, n: 5, spread: 0.7, shotV: 260, status: 'doc', cd: 5 }, lao: { name: 'Địa long', type: 'charge', wind: 0.75, mul: 1.3, speed: 430, time: 0.7, kb: 280, cd: 7 }, goi: { name: 'Triệu xà', type: 'summon', wind: 0.8, who: 'mangxa', n: 2, cd: 16, phase: 2 } } },
  kimcang: { name: 'Kim Cang Hộ Pháp', title: 'Trấn giữ đại điện nghìn nến', elem: 'hoa', sprite: 'kimcang', hp: 50000, atk: 310, def: 130, speed: 78, w: 60, h: 122, weight: 9, exp: 1100, silver: 420, rage2: 1.25,
    skills: { quet: { name: 'Hàng ma trượng', type: 'strike', wind: 0.55, mul: 1.25, reach: 130, h: 110, kb: 240, cd: 1.5 }, nhay: { name: 'Kim cang giáng', type: 'leap', wind: 0.8, mul: 1.6, radius: 110, kb: 260, cd: 6 }, hoa: { name: 'Nghiệp hỏa', type: 'rain', wind: 0.9, mul: 1.0, n: 5, radius: 34, status: 'bong', cd: 8 }, lao: { name: 'Thuẫn xung', type: 'charge', wind: 0.6, mul: 1.2, speed: 400, time: 0.6, kb: 300, cd: 7, phase: 2 } } },
  tuongquan: { name: 'Trấn Sa Tướng Quân', title: 'Người lính cuối cùng của cổ thành', elem: 'kim', sprite: 'tuongquan', hp: 64000, atk: 340, def: 150, speed: 96, w: 52, h: 118, weight: 9, exp: 1600, silver: 650, rage2: 1.3,
    skills: { chem: { name: 'Trảm mã', type: 'strike', wind: 0.45, mul: 1.2, reach: 140, h: 116, kb: 230, cd: 1.3 }, lao: { name: 'Nhất tuyến thiên', type: 'charge', wind: 0.55, mul: 1.4, speed: 540, time: 0.55, kb: 280, cd: 5 }, nhay: { name: 'Lạc nhạn', type: 'leap', wind: 0.7, mul: 1.6, radius: 105, kb: 260, cd: 7 }, goi: { name: 'Điểm binh', type: 'summon', wind: 0.8, who: 'camve', n: 2, cd: 18, phase: 2 }, sa: { name: 'Sa bạo', type: 'rain', wind: 0.85, mul: 0.9, n: 6, radius: 32, status: 'cham', cd: 9, phase: 2 } } },
  tuyetvuong: { name: 'Tuyết Sơn Ma Tướng', title: 'Kẻ giữ đỉnh Trường Bạch', elem: 'thuy', sprite: 'tuyetvuong', hp: 76000, atk: 360, def: 165, speed: 98, w: 52, h: 118, weight: 9, exp: 2300, silver: 900, rage2: 1.3,
    skills: { chem: { name: 'Hàn phong trảm', type: 'strike', wind: 0.45, mul: 1.2, reach: 142, h: 116, kb: 240, cd: 1.3 }, lao: { name: 'Tuyết băng', type: 'charge', wind: 0.55, mul: 1.35, speed: 550, time: 0.55, kb: 290, cd: 5 }, bang: { name: 'Băng trùy', type: 'rain', wind: 0.85, mul: 0.95, n: 6, radius: 34, status: 'cham', cd: 7 }, nhay: { name: 'Sơn băng', type: 'leap', wind: 0.7, mul: 1.65, radius: 112, kb: 270, cd: 8 }, goi: { name: 'Gọi bầy sói', type: 'summon', wind: 0.8, who: 'tuyetlang', n: 2, cd: 18, phase: 2 } } },
};

const ai = {
  tanthu: { name: 'Tân Thủ', react: 0.42, think: 0.2, aggro: 0.55, dodge: 0.12, combo: 0.5, skill: 0.45, power: 0.9 },
  caothu: { name: 'Cao Thủ', react: 0.24, think: 0.13, aggro: 0.75, dodge: 0.42, combo: 0.82, skill: 0.78, power: 1 },
  tongsu: { name: 'Tông Sư', react: 0.13, think: 0.1, aggro: 0.9, dodge: 0.74, combo: 1, skill: 1, power: 1.08 },
};

/* ---------- Bản đồ ---------- */
function mulberry(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// ground: [x0, x1, y] nối liền nhau, y âm là cao lên. plats: [x, y, rộng]
function layout(seed, w, o = {}) {
  const r = mulberry(seed), ground = [], plats = []; let x = 0, y = 0; const flat = (n) => { ground.push([x, x + n, y]); x += n; };
  flat(o.start || 380);
  while (x < w - (o.end || 420)) {
    if (!o.flat && r() < 0.5) { const up = y >= 0 ? true : y <= -64 ? false : r() < 0.5, n = 2 + Math.floor(r() * 3); for (let i = 0; i < n; i++) { y += up ? -16 : 16; if (y > 0) { y = 0; break; } flat(22); } }
    const L = 240 + Math.floor(r() * 5) * 40, x0 = x, y0 = y; flat(L);
    if (r() < 0.78) { const pw = 128 + Math.floor(r() * 3) * 32, px = x0 + 30 + Math.floor(r() * Math.max(1, L - pw - 30)); plats.push([px, y0 - 84, pw]); if (r() < 0.55) plats.push([px + (r() < 0.5 ? -60 : 70), y0 - 164, 128 + Math.floor(r() * 2) * 32]); }
  }
  flat(Math.max(200, w - x)); return { w: x, ground, plats };
}
const arena = (plats, w = 1060) => ({ w, ground: [[0, w, 0]], plats });
const maps = {
  town: { name: 'Phế Trấn', far: 'town_canh', mid: 'town_vat', tile: 'town', light: '#6b5a50', dust: '#c9b79a', duel: arena([[180, -84, 160], [720, -84, 160], [450, -160, 160]]) },
  cave: { name: 'Thạch Động Thiên Phật', far: 'cave_canh', mid: 'cave_vat', tile: 'cave', light: '#4a342b', dust: '#ff9a4a', duel: arena([[140, -84, 128], [792, -84, 128], [370, -112, 128], [562, -112, 128]]) },
  oasis: { name: 'Cổ Tháp Ốc Đảo', far: 'oasis_canh', mid: 'oasis_vat', tile: 'oasis', light: '#c9a878', dust: '#f0dcb0', duel: arena([[430, -88, 200], [200, -164, 128], [732, -164, 128]]) },
  balang: { name: 'Ba Lăng Huyện', far: 'balang_canh', mid: 'balang_vat', tile: 'balang', light: '#b8c89a', dust: '#ffd0e0', duel: arena([[170, -84, 160], [730, -84, 160], [450, -156, 160]]) },
  truongbach: { name: 'Trường Bạch Sơn', far: 'truongbach_canh', mid: 'truongbach_vat', tile: 'truongbach', light: '#b0c4d4', dust: '#ffffff', duel: arena([[120, -84, 160], [450, -92, 160], [780, -84, 160], [290, -164, 128], [642, -164, 128]]) },
  congthanh: { name: 'Biện Kinh', far: 'congthanh_canh', mid: 'congthanh_vat', tile: 'congthanh', light: '#6a5a4c', dust: '#ffb070', rieng: 'congthanh', duel: arena([[180, -84, 160], [720, -84, 160]]) },
};
const stage = (id, map, name, lv, w, seed, waves, boss) => ({ id, map, name, lv, boss: boss || '', layout: boss ? arena([[150, -88, 128], [820, -88, 128]], 1100) : layout(seed, w), waves });
const S = (x, ...list) => ({ x, list });
const stages = {
  town1: stage('town1', 'town', 'Cổng làng hoang', 1, 2300, 11, [S(420, ['mangxa', 2]), S(920, ['mangxa', 2], ['bocap', 1]), S(1480, ['thophi', 2], ['mangxa', 1])]),
  town2: stage('town2', 'town', 'Phố đổ nát', 3, 2700, 22, [S(420, ['bocap', 3]), S(960, ['thophi', 2], ['bocap', 1]), S(1500, ['mangxa', 3], ['thophi', 1]), S(2020, ['thophi', 3], ['bocap', 1])]),
  town3: stage('town3', 'town', 'Tháp canh gãy', 5, 2900, 37, [S(420, ['thophi', 3]), S(980, ['mangxa', 2], ['bocap', 2]), S(1560, ['thophi', 3], ['mangxa', 2]), S(2160, ['bocap', 3], ['thophi', 2])]),
  townB: stage('townB', 'town', 'Ổ mãng xà', 7, 1100, 0, [], 'mangvuong'),
  cave1: stage('cave1', 'cave', 'Cửa động', 8, 2600, 41, [S(420, ['nganlang', 3]), S(960, ['thachtang', 1], ['nganlang', 2]), S(1540, ['bonloi', 2], ['nganlang', 1])]),
  cave2: stage('cave2', 'cave', 'Hành lang bích họa', 10, 2900, 53, [S(420, ['bonloi', 3]), S(980, ['thachtang', 2], ['bonloi', 1]), S(1560, ['nganlang', 4]), S(2120, ['thachtang', 2], ['bonloi', 2])]),
  cave3: stage('cave3', 'cave', 'Nghìn hốc thờ', 12, 3000, 67, [S(420, ['thachtang', 2], ['nganlang', 2]), S(1000, ['bonloi', 3], ['nganlang', 1]), S(1620, ['thachtang', 3]), S(2260, ['bonloi', 3], ['thachtang', 2])]),
  caveB: stage('caveB', 'cave', 'Đại điện nghìn nến', 14, 1100, 0, [], 'kimcang'),
  oasis1: stage('oasis1', 'oasis', 'Đường cát', 15, 2700, 71, [S(420, ['camve', 2], ['cungthu', 1]), S(980, ['daokhach', 2], ['cungthu', 1]), S(1600, ['camve', 2], ['daokhach', 2])]),
  oasis2: stage('oasis2', 'oasis', 'Quán trọ ven hồ', 17, 3000, 83, [S(420, ['daokhach', 3]), S(980, ['camve', 3], ['cungthu', 1]), S(1600, ['cungthu', 3], ['camve', 1]), S(2240, ['daokhach', 3], ['cungthu', 2])]),
  oasis3: stage('oasis3', 'oasis', 'Chân cổ tháp', 19, 3100, 97, [S(420, ['camve', 3], ['cungthu', 1]), S(1020, ['daokhach', 3], ['camve', 1]), S(1680, ['camve', 3], ['cungthu', 2]), S(2340, ['daokhach', 4], ['cungthu', 2])]),
  oasisB: stage('oasisB', 'oasis', 'Điểm tướng đài', 21, 1100, 0, [], 'tuongquan'),
  tb1: stage('tb1', 'truongbach', 'Chân núi tuyết', 23, 2800, 113, [S(420, ['tuyetlang', 3]), S(980, ['tuyetkhach', 2], ['tuyetlang', 1]), S(1620, ['tuyetlang', 3], ['tuyetkhach', 1])]),
  tb2: stage('tb2', 'truongbach', 'Cầu treo băng giá', 25, 3000, 127, [S(420, ['bangtang', 1], ['tuyetlang', 2]), S(1000, ['tuyetkhach', 3]), S(1620, ['bangtang', 2], ['cungthu', 1]), S(2260, ['tuyetlang', 3], ['tuyetkhach', 2])]),
  tb3: stage('tb3', 'truongbach', 'Trại tiền tiêu', 27, 3100, 139, [S(420, ['tuyetkhach', 3], ['cungthu', 1]), S(1020, ['bangtang', 2], ['tuyetkhach', 1]), S(1680, ['tuyetlang', 4], ['bangtang', 1]), S(2340, ['tuyetkhach', 3], ['bangtang', 2])]),
  tbB: stage('tbB', 'truongbach', 'Đỉnh Trường Bạch', 29, 1100, 0, [], 'tuyetvuong'),
};
const war = { points: 1000, time: 300, capTime: 3, capRadius: 74, tick: 5, killPoints: 15, respawn: 6, flags: [[900, 'Tây Kỳ'], [1700, 'Trung Kỳ'], [2500, 'Đông Kỳ']], teamA: 'Bắc Quân', teamB: 'Nam Quân',
  layouts: { town: layout(131, 3400, { start: 520, end: 560 }), cave: layout(151, 3400, { start: 520, end: 560 }), oasis: layout(173, 3400, { start: 520, end: 560 }), balang: layout(191, 3400, { start: 520, end: 560 }), truongbach: layout(211, 3400, { start: 520, end: 560 }) } };

// Bãi luyện và trấn: waves chỉ dùng mục đầu làm tỉ lệ các loại quái trong đàn
const bai = (name, map, lv, den, seed, boss, ...list) => ({ name, map, lv, den, boss, layout: layout(seed, 2600), waves: [S(300, ...list)] });
const farm = { dan: 11, hoi: 3.5, thuong: 0.75, boss: 200, bossHp: 0.35, bossSuc: 0.8, bot: 4, suc: 0.7, moiMax: 2, cho: 5, respawn: 4, hoiMau: 0.03, luu: 30, chatBot: 25, chatKenh: 6,
  zones: {
    b1: bai('Bờ ruộng Ba Lăng', 'balang', 1, 5, 223, 'mangvuong', ['mangxa', 3], ['bocap', 2], ['thophi', 1]),
    b2: bai('Ngoại ô Phế Trấn', 'town', 5, 10, 227, 'mangvuong', ['thophi', 3], ['bocap', 1], ['mangxa', 2]),
    b3: bai('Hang nến Thiên Phật', 'cave', 10, 15, 229, 'kimcang', ['nganlang', 3], ['bonloi', 2], ['thachtang', 1]),
    b4: bai('Cồn cát Ốc Đảo', 'oasis', 15, 20, 233, 'tuongquan', ['daokhach', 2], ['camve', 2], ['cungthu', 1]),
    b5: bai('Sườn tuyết Trường Bạch', 'truongbach', 20, 25, 239, 'tuyetvuong', ['tuyetlang', 3], ['tuyetkhach', 2]),
    b6: bai('Khe băng Trường Bạch', 'truongbach', 25, 30, 241, 'tuyetvuong', ['bangtang', 2], ['tuyetkhach', 2], ['tuyetlang', 2]),
  },
  town: { bot: 6, lang: 8, layout: { w: 4920, ground: [[0, 520, 0], [520, 1280, -16], [1280, 2040, -32], [2040, 2420, -16], [2420, 3180, 0], [3180, 3560, -16], [3560, 4320, -32], [4320, 4700, -16], [4700, 4920, 0]], plats: [[860, -104, 160], [1600, -120, 160], [1790, -196, 128], [2360, -100, 160], [3120, -104, 160], [3520, -120, 160], [4240, -120, 160]] } } };
// Công Thành Tống – Kim: nhaA/nhaB là chỗ hồi sinh của Kim, Tống theo từng chặng (chưa vỡ cổng, vỡ cổng ngoài, vỡ cổng trong)
const siege = { time: 480, nguoi: 6, respawn: 6, teamA: 'Kim', teamB: 'Tống', linhMax: 8, linhDot: 2, linhNhip: 12, linhHp: 0.55, linhAtk: 0.8, thapNhip: 1.5, thapTam: 430, xeDau: 14, xeCach: 42, xeNhip: 2.4, xeDam: 0.035, diemHa: 20, diemPha: 100, diemGiu: 0.3,
  nhaA1: 150, nhaA2: 1380, nhaA3: 2420, nhaB1: 2250, nhaB2: 3200, nhaB3: 3960,
  ct: {
    cong1: { name: 'Cổng ngoài', hp: 44000, atk: 0, def: 120, speed: 0, w: 46, h: 104, x: 1760 },
    cong2: { name: 'Cổng trong', hp: 47000, atk: 0, def: 140, speed: 0, w: 66, h: 118, x: 2800 },
    soaiky: { name: 'Soái kỳ', hp: 32000, atk: 0, def: 100, speed: 0, w: 40, h: 120, x: 3720 },
    thap1: { name: 'Tháp canh ngoài', hp: 42000, atk: 560, def: 100, speed: 0, w: 92, h: 150, x: 1540 },
    thap2: { name: 'Tháp canh trong', hp: 42000, atk: 600, def: 100, speed: 0, w: 92, h: 150, x: 2560 },
    xe: { name: 'Xe húc cổng', hp: 20000, atk: 0, def: 60, speed: 40, w: 150, h: 84, x: 60 } },
  layout: { w: 4200, ground: [[0, 620, 0], [620, 700, -16], [700, 1180, -32], [1180, 1260, -16], [1260, 1900, 0], [1900, 1980, -16], [1980, 2640, -32], [2640, 2900, -32], [2900, 2980, -48], [2980, 3500, -64], [3500, 3560, -80], [3560, 4200, -96]],
    plats: [[300, -88, 160], [880, -116, 160], [1060, -196, 128], [1330, -88, 128], [1860, -96, 128], [2080, -124, 160], [2300, -204, 128], [2440, -120, 96], [3040, -152, 160], [3250, -232, 128], [3880, -184, 160]] } };
export const BASE = { rules, sects, monsters, bosses, ai, maps, stages, war, items, talents, tower, quests, farm, siege, bang };
