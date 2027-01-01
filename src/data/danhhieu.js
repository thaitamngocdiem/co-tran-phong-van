// Danh hiệu: điều kiện đọc từ bản lưu, mỗi cái cộng nhẹ một chỉ số ở mọi chế độ. bac: dong, bac, vang, ngoc (độ quý, quyết định khung chữ).
// can: [loại, mốc]. Xem giaTri() trong src/core/danhhieu.js
const d = (ten, bac, can, moc, dk, stat, kind, v) => ({ ten, bac, can, moc, dk, cong: [stat, kind, v] });
export const DANH = {
  nhapmon: d('Tân Thủ Giang Hồ', 'dong', 'nhapmon', 1, 'Học xong phần nhập môn', 'hp', 'pct', .01),
  vuotai: d('Vượt Ải Nhân', 'dong', 'ai', 4, 'Vượt 4 ải', 'atk', 'pct', .01),
  tramyeu: d('Trảm Yêu Giả', 'dong', 'mob', 500, 'Hạ 500 quái', 'def', 'pct', .01),
  leothap: d('Leo Tháp Khách', 'dong', 'thap', 10, 'Lên tầng 10 của tháp', 'eva', 'flat', .01),
  bachchien: d('Bách Chiến', 'dong', 'duel', 10, 'Thắng 10 trận tỷ võ', 'crit', 'flat', .01),
  hantuong: d('Hãn Tướng', 'dong', 'war', 10, 'Thắng 10 trận chiến trường', 'hp', 'pct', .01),
  phuho: d('Phú Hộ Ba Lăng', 'bac', 'bac', 50000, 'Có trong tay 50.000 bạc', 'speed', 'pct', .01),
  diettrum: d('Diệt Trùm', 'bac', 'boss', 30, 'Hạ 30 trùm', 'atk', 'pct', .02),
  loidai: d('Lôi Đài Vương', 'bac', 'duel', 50, 'Thắng 50 trận tỷ võ', 'crit', 'flat', .02),
  danhtuong: d('Danh Tướng', 'bac', 'war', 40, 'Thắng 40 trận chiến trường', 'def', 'pct', .02),
  phathanh: d('Phá Thành Tướng', 'bac', 'thanh', 5, 'Thắng 5 trận công thành', 'hp', 'pct', .02),
  bangchu: d('Nhất Bang Chi Chủ', 'bac', 'bang', 1, 'Tự lập bang hội', 'def', 'pct', .02),
  dangphong: d('Đăng Phong', 'vang', 'thap', 30, 'Lên tầng 30 của tháp', 'eva', 'flat', .02),
  toansao: d('Thập Toàn Thập Mỹ', 'vang', 'sao', 1, 'Đủ ba sao ở mọi ải', 'atk', 'pct', .03),
  thanbinh: d('Thần Binh Chủ', 'vang', 'thanbinh', 1, 'Cầm vũ khí bậc 5', 'atk', 'pct', .02),
  tuyetvuong: d('Chủ Nhân Trường Bạch', 'vang', 'tuyet', 1, 'Hạ boss đỉnh Trường Bạch', 'speed', 'pct', .02),
  minhchu: d('Võ Lâm Minh Chủ', 'ngoc', 'nhat', 1, 'Bang của bạn đứng đầu bảng điểm chiến', 'def', 'pct', .03),
  tongsu: d('Ngũ Phái Tông Sư', 'ngoc', 'nguphai', 5, 'Cả năm phái đạt cấp 10', 'crit', 'flat', .03),
  thanhchu: d('Thành Chủ Biện Kinh', 'ngoc', 'thanhchu', 1, 'Đang làm chủ Biện Kinh', 'hp', 'pct', .03),
};
export const BAC = { dong: 'Đồng', bac: 'Bạc', vang: 'Vàng', ngoc: 'Ngọc' };
