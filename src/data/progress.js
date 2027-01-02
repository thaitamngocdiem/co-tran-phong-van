// Số liệu hành trình: trang bị, cây kỹ năng, tháp, nhiệm vụ. Gộp vào BASE nên Admin sửa được hết.
const tier = (name, lv, pow, price, a, b, c, d, e) => ({ name, lv, pow, price, thienvuong: a, duongmon: b, ngami: c, caibang: d, vodang: e });
export const items = {
  // pow: phần trăm cộng thêm so với đồ tân thủ
  tiers: {
    t1: tier('Tân Thủ', 1, 0, 12, 'Thiết Mộc Kích', 'Thiết Tiêu Nỏ', 'Mộc Kiếm', 'Khô Mộc Bổng', 'Đào Mộc Kiếm'),
    t2: tier('Sơ Cấp', 5, 0.14, 40, 'Thanh Đồng Kích', 'Liễu Diệp Nỏ', 'Thanh Cương Kiếm', 'Hồ Lô Bổng', 'Thiết Kiếm'),
    t3: tier('Trung Cấp', 11, 0.3, 120, 'Hổ Nha Kích', 'Thấu Cốt Nỏ', 'Hàn Nguyệt Kiếm', 'Lang Nha Bổng', 'Tinh Cương Kiếm'),
    t4: tier('Cao Cấp', 18, 0.48, 300, 'Bá Vương Kích', 'Bạo Vũ Nỏ', 'Băng Phách Kiếm', 'Kim Long Bổng', 'Thất Tinh Kiếm'),
    t5: tier('Thần Binh', 25, 0.7, 800, 'Phương Thiên Họa Kích', 'Lê Hoa Thần Nỏ', 'Ỷ Thủy Thần Kiếm', 'Hỏa Long Đả Cẩu Bổng', 'Chân Vũ Kiếm'),
  },
  slots: { // mỗi ô cộng chỉ số nào: k1/v1, k2/v2 nhân theo bậc
    vukhi: { name: 'Vũ khí' }, ao: { name: 'Áo giáp', t1: 'Áo vải thô', t2: 'Áo da trâu', t3: 'Thiết giáp', t4: 'Huyền giáp', t5: 'Long lân giáp' },
    mu: { name: 'Mũ', t1: 'Khăn vải', t2: 'Mũ da', t3: 'Thiết khôi', t4: 'Huyền khôi', t5: 'Long quan' }, giay: { name: 'Giày', t1: 'Giày cỏ', t2: 'Ủng da', t3: 'Thiết ngoa', t4: 'Phong hành ngoa', t5: 'Đạp vân ngoa' }, ngoc: { name: 'Ngọc bội', t1: 'Đá cuội', t2: 'Thanh thạch bội', t3: 'Bạch ngọc bội', t4: 'Huyết ngọc bội', t5: 'Long phượng bội' },
    khoac: { name: 'Áo choàng', t1: 'Áo tơi cũ', t2: 'Áo choàng len', t3: 'Lam cẩm phi phong', t4: 'Huyết chiến phi phong', t5: 'Huyền kim phi phong', c1: 'Bạch hạc phi phong', c2: 'Thanh trúc phi phong', c3: 'Lam vân phi phong', c4: 'Huyết hổ phi phong', c5: 'Kim long phi phong' }, // c: hàng Quý và Hiếm là phi phong thêu
  },
  base: { muHp: 0.05, muDef: 0.04, giaySpeed: 0.015, giayEva: 0.01, ngocCrit: 0.02, ngocAtk: 0.03, khoacHp: 0.03, khoacEva: 0.006 }, // nhân với bậc (1-5)
  quality: { trang: { name: 'Thường', mul: 1, subs: 0, rate: 60, sell: 1 }, xanh: { name: 'Tốt', mul: 1.08, subs: 1, rate: 28, sell: 2 }, tim: { name: 'Quý', mul: 1.18, subs: 2, rate: 10, sell: 5 }, vang: { name: 'Hiếm', mul: 1.3, subs: 3, rate: 2, sell: 12 } },
  subs: { atk: 0.035, hp: 0.05, def: 0.06, crit: 0.015, acc: 0.03, eva: 0.012, speed: 0.02 }, // mức giữa, dao động ±40%
  drop: { mob: 0.05, stage: 0.75, boss: 1, bossExtra: 0.45, luckBoss: 2.2, godBoss: 0.14, bag: 60, respec: 400, horseMax: 10 },
};

// Cây kỹ năng: mỗi chiêu hai ngã rẽ (cấp chiêu 3 và 6), mỗi ngã chọn a hoặc b. x = nhân, p = cộng.
const o = (name, info, eff) => ({ name, info, eff });
export const talents = {
  thienvuong: {
    s1: [[o('Cuồng Phong', 'Sát thương +25%.', { x_mul: 1.25 }), o('Viễn Tảo', 'Tầm quét rộng thêm 30%.', { x_box: 1.3 })], [o('Liên Hoàn', 'Hồi chiêu nhanh hơn 25%.', { x_cd: .75 }), o('Chấn Địa', 'Khựng lâu thêm 60%, hất cao hơn.', { x_stun: 1.6, x_lift: 1.25 })]],
    s2: [[o('Trường Khu', 'Lao xa hơn 35%.', { x_dash: 1.35 }), o('Phá Giáp', 'Sát thương +30%.', { x_mul: 1.3 })], [o('Trọng Kích', 'Choáng lâu thêm 50%.', { x_statusT: 1.5 }), o('Thần Tốc', 'Hồi chiêu nhanh hơn 30%.', { x_cd: .7 })]],
    s3: [[o('Trường Nhãn', 'Kéo dài thêm 5 giây.', { p_buffT: 5 }), o('Sát Nhãn', 'Cộng thêm 15% công.', { p_buffAtk: .15 })], [o('Kim Thân', 'Cộng thêm 30% thủ.', { p_buffDef: .3 }), o('Tâm Nhãn', 'Hồi chiêu nhanh hơn 30%.', { x_cd: .7 })]],
    s4: [[o('Hấp Tinh', 'Lực hút mạnh gấp đôi.', { x_pull: 2 }), o('Bá Vương', 'Cú bổ cuối mạnh thêm 30%.', { x_slam: 1.3 })], [o('Vô Tận', 'Xoáy lâu thêm 0,4 giây.', { p_spin: .4, p_dur: .4 }), o('Tụ Khí', 'Cần ít nộ hơn 20 điểm.', { p_rage: -20 })]],
  },
  duongmon: {
    s1: [[o('Mật Vũ', 'Thêm 3 phi tiêu.', { p_shots: 3 }), o('Lợi Tiêu', 'Sát thương +25%.', { x_mul: 1.25 })], [o('Viễn Xạ', 'Bay xa hơn 40%.', { x_shotLife: 1.4 }), o('Liên Châu', 'Hồi chiêu nhanh hơn 25%.', { x_cd: .75 })]],
    s2: [[o('Đa Lê', 'Thêm 2 bẫy.', { p_traps: 2 }), o('Kịch Độc', 'Độc mạnh thêm 50%.', { x_dot: 1.5 })], [o('Trường Phục', 'Bẫy tồn tại lâu gấp đôi.', { x_trapLife: 2 }), o('Trói Chân', 'Làm chậm lâu gấp đôi.', { x_slowT: 2 })]],
    s3: [[o('Vô Ảnh', 'Ẩn thân thêm 1 giây.', { p_stealth: 1 }), o('Bạo Ảnh', 'Hình nhân nổ mạnh gấp đôi.', { x_decoyMul: 2 })], [o('Viễn Độn', 'Lùi xa hơn 50%.', { x_back: 1.5 }), o('Liên Ảnh', 'Hồi chiêu nhanh hơn 30%.', { x_cd: .7 })]],
    s4: [[o('Vạn Châm', 'Thêm 16 châm.', { p_needles: 16 }), o('Xuyên Cốt', 'Sát thương +25%.', { x_mul: 1.25 })], [o('Viễn Châm', 'Châm bay xa hơn 35%.', { x_shotLife: 1.35 }), o('Tụ Khí', 'Cần ít nộ hơn 20 điểm.', { p_rage: -20 })]],
  },
  ngami: {
    s1: [[o('Hàn Ý', 'Làm chậm lâu thêm 60%.', { x_statusT: 1.6 }), o('Kiếm Ý', 'Sát thương +25%.', { x_mul: 1.25 })], [o('Viễn Kiếm', 'Kiếm khí bay xa hơn 50%.', { x_shotLife: 1.5 }), o('Khoái Kiếm', 'Hồi chiêu nhanh hơn 30%.', { x_cd: .7 })]],
    s2: [[o('Bộ Bộ Sinh Liên', 'Sát thương +30%.', { x_mul: 1.3 }), o('Lăng Ba', 'Lướt xa hơn 30%.', { x_dash: 1.3 })], [o('Khinh Linh', 'Hồi chiêu nhanh hơn 30%.', { x_cd: .7 }), o('Đoạn Mạch', 'Khựng lâu thêm 60%.', { x_stun: 1.6 })]],
    s3: [[o('Từ Bi', 'Hồi thêm 8% máu.', { p_heal: .08 }), o('Hộ Thể', 'Khiên dày gấp rưỡi.', { x_shield: 1.5 })], [o('Phổ Độ', 'Tầm hồi cho đồng đội xa gấp rưỡi.', { x_radius: 1.5 }), o('Tịnh Tâm', 'Hồi chiêu nhanh hơn 30%.', { x_cd: .7 })]],
    s4: [[o('Kiếm Hải', 'Thêm 6 thanh kiếm.', { p_swords: 6 }), o('Băng Phong', 'Đóng băng lâu thêm 60%.', { x_statusT: 1.6 })], [o('Vạn Trượng', 'Phủ rộng hơn 35%.', { x_reach: 1.35 }), o('Tụ Khí', 'Cần ít nộ hơn 20 điểm.', { p_rage: -20 })]],
  },
  caibang: {
    s1: [[o('Cuồng Bổng', 'Sát thương +25%.', { x_mul: 1.25 }), o('Trường Bổng', 'Tầm đánh xa thêm 25%.', { x_box: 1.25 })], [o('Liên Hoàn', 'Hồi chiêu nhanh hơn 25%.', { x_cd: .75 }), o('Thiêu Đốt', 'Lửa cháy mạnh thêm 80%.', { x_dot: 1.8 })]],
    s2: [[o('Phi Long', 'Lao xa hơn 30%.', { x_dash: 1.3 }), o('Long Nộ', 'Sát thương +30%.', { x_mul: 1.3 })], [o('Hỏa Tốc', 'Hồi chiêu nhanh hơn 30%.', { x_cd: .7 }), o('Liệt Hỏa', 'Bỏng lâu thêm 60%.', { x_statusT: 1.6 })]],
    s3: [[o('Tửu Tiên', 'Say lâu thêm 3 giây.', { p_buffT: 3 }), o('Cuồng Tửu', 'Cộng thêm 12% công.', { p_buffAtk: .12 })], [o('Khát Máu', 'Hút thêm 4% máu.', { p_buffLeech: .04 }), o('Ngàn Chén', 'Hồi chiêu nhanh hơn 30%.', { x_cd: .7 })]],
    s4: [[o('Hỏa Hải', 'Thêm 4 cột lửa.', { p_fire: 4 }), o('Thiên Uy', 'Cú cắm bổng mạnh thêm 30%.', { x_slam: 1.3 })], [o('Bất Tận', 'Xoay lâu thêm 0,4 giây.', { p_spin: .4, p_dur: .4 }), o('Tụ Khí', 'Cần ít nộ hơn 20 điểm.', { p_rage: -20 })]],
  },
  vodang: {
    s1: [[o('Thuần Dương', 'Sát thương +25%.', { x_mul: 1.25 }), o('Viễn Kiếm', 'Kiếm khí bay xa hơn 45%.', { x_shotLife: 1.45 })], [o('Liên Miên', 'Hồi chiêu nhanh hơn 25%.', { x_cd: .75 }), o('Quy Nguyên', 'Mỗi lớp nội lực thêm 8% sát thương nữa.', { p_spend: .08 })]],
    s2: [[o('Thôi Sơn', 'Sát thương +30%, đẩy xa hơn.', { x_mul: 1.3, x_kb: 1.3 }), o('Dĩ Nhu', 'Giảm thêm 12% sát thương nhận vào.', { p_giam: .12 })], [o('Miên Chưởng', 'Hộ thể lâu thêm 2 giây.', { p_giamT: 2 }), o('Tá Lực', 'Hồi chiêu nhanh hơn 30%.', { x_cd: .7 })]],
    s3: [[o('Đại Trận', 'Vòng trận rộng thêm 30%.', { x_tran: 1.3 }), o('Định Thân', 'Choáng lâu thêm 35%.', { x_statusT: 1.35 })], [o('Tốc Trận', 'Vòng trận nổ nhanh hơn 30%.', { x_tranT: .7 }), o('Liên Trận', 'Hồi chiêu nhanh hơn 30%.', { x_cd: .7 })]],
    s4: [[o('Hỗn Nguyên', 'Lực hút mạnh gấp đôi.', { x_pull: 2 }), o('Lưỡng Cực', 'Đòn kết thúc mạnh thêm 30%.', { x_slam: 1.3 })], [o('Vô Tận', 'Kiếm trận lâu thêm 0,4 giây.', { p_spin: .4, p_dur: .4 }), o('Tụ Khí', 'Cần ít nộ hơn 20 điểm.', { p_rage: -20 })]],
  },
};

export const tower = {
  unlock: 6, startLv: 5, perFloor: 0.95, tough: 0.06, heal: 0.25, mobs: 3, mobsPer: 0.28, mobsMax: 9, bossHp: 0.42, silver: 30, exp: 46, milestone: 220,
  perks: {
    cong: { name: 'Sát Khí', info: 'Công +15%', stat: 'atk', pct: 0.15 }, mau: { name: 'Trường Sinh', info: 'Máu tối đa +20%', stat: 'hp', pct: 0.2 }, thu: { name: 'Thiết Bì', info: 'Thủ +30%', stat: 'def', pct: 0.3 }, chi: { name: 'Tử Huyệt', info: 'Chí mạng +8%', stat: 'crit', flat: 0.08 },
    chay: { name: 'Khinh Công', info: 'Tốc độ +12%', stat: 'speed', pct: 0.12 }, hut: { name: 'Hút Huyết', info: 'Hồi 3% sát thương gây ra', stat: 'leech', flat: 0.03 }, hoi: { name: 'Tĩnh Tâm', info: 'Hồi chiêu nhanh hơn 12%', stat: 'cdr', flat: 0.12 }, no: { name: 'Chiến Ý', info: 'Nhận nộ nhiều hơn 25%', stat: 'rage', flat: 0.25 },
  },
};

// Nhiệm vụ. need: [loại, mục tiêu, số lượng]; go: nút bấm đưa tới đâu
const q = (name, info, need, silver, exp, gift, go) => ({ name, info, need, silver, exp, gift: gift || '', go });
export const quests = {
  main: {
    m01: q('Bước chân đầu tiên', 'Vượt ải Cổng làng hoang.', ['stage', 'town1', 1], 60, 60, 'mu1', 'stages'),
    m02: q('Mặc cho ra dáng', 'Mặc một món đồ trong Túi đồ.', ['equip', '', 1], 50, 40, '', 'bag'),
    m03: q('Mài sắc chiêu thức', 'Nâng một chiêu lên cấp 2.', ['skill', '', 2], 60, 60, '', 'char'),
    m04: q('Phố đổ nát', 'Vượt ải Phố đổ nát.', ['stage', 'town2', 1], 90, 120, 'giay1', 'stages'),
    m05: q('Lò rèn đỏ lửa', 'Cường hóa một món đồ lên +2.', ['plus', '', 2], 120, 80, '', 'bag'),
    m06: q('Tháp canh gãy', 'Vượt ải Tháp canh gãy.', ['stage', 'town3', 1], 130, 220, 'vukhi2', 'stages'),
    m07: q('Chúa tể đống hoang tàn', 'Hạ Cửu U Mãng Vương.', ['stage', 'townB', 1], 220, 360, 'ao2', 'stages'),
    m08: q('Thử sức trên võ đài', 'Thắng một trận tỷ võ.', ['duel', '', 1], 200, 300, '', 'duel'),
    m09: q('Ngã rẽ', 'Chọn một ngã rẽ trong cây kỹ năng.', ['talent', '', 1], 150, 260, '', 'char'),
    m10: q('Leo tháp', 'Lên tới tầng 5 của Tháp thử thách.', ['tower', '', 5], 260, 480, 'ngoc2', 'tower'),
    m11: q('Nghìn hốc thờ', 'Vượt ải Nghìn hốc thờ.', ['stage', 'cave3', 1], 300, 700, 'vukhi3', 'stages'),
    m12: q('Kim Cang Hộ Pháp', 'Hạ Kim Cang Hộ Pháp trong đại điện.', ['stage', 'caveB', 1], 420, 1100, 'ao3', 'stages'),
    m13: q('Cờ bay trên chiến địa', 'Đánh một trận chiến trường.', ['war', '', 1], 320, 900, '', 'war'),
    m14: q('Chân cổ tháp', 'Vượt ải Chân cổ tháp.', ['stage', 'oasis3', 1], 520, 1600, 'vukhi4', 'stages'),
    m15: q('Người lính cuối cùng', 'Hạ Trấn Sa Tướng Quân.', ['stage', 'oasisB', 1], 1000, 3000, 'vukhi5', 'stages'),
    m16: q('Lên núi tuyết', 'Vượt ải Cầu treo băng giá ở Trường Bạch Sơn.', ['stage', 'tb2', 1], 900, 3200, 'ao5', 'stages'),
    m17: q('Đỉnh Trường Bạch', 'Hạ Tuyết Sơn Ma Tướng.', ['stage', 'tbB', 1], 1600, 5200, 'ngoc5', 'stages'),
  },
  daily: {
    d1: q('Dẹp loạn', 'Hạ 40 quái.', ['mob', '', 40], 120, 160, 'hom', 'stages'), d2: q('Xông pha', 'Vượt 3 ải bất kỳ.', ['clear', '', 3], 130, 180, 'hom', 'stages'), d3: q('So tài', 'Thắng 1 trận tỷ võ.', ['duel', '', 1], 140, 160, 'hom', 'duel'), d4: q('Tòng quân', 'Đánh 1 trận chiến trường.', ['war', '', 1], 160, 200, 'hom', 'war'),
    d5: q('Leo tháp', 'Qua 5 tầng tháp.', ['floor', '', 5], 160, 220, 'hom', 'tower'), d6: q('Săn đầu đảng', 'Hạ 1 boss.', ['boss', '', 1], 170, 240, 'hom', 'stages'), d7: q('Rèn binh khí', 'Cường hóa đồ 2 lần.', ['forge', '', 2], 120, 120, 'hom', 'bag'), d8: q('Dọn túi', 'Bán 4 món đồ.', ['sell', '', 4], 90, 90, 'hom', 'bag'),
  },
};
