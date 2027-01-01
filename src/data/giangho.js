// Giang hồ: sáu bang, 36 bot có tên tuổi, 18 người tự do để chiêu mộ, và câu nói theo tính cách. Chỉ là dữ liệu, không đụng DOM.
export const PHE = { chinh: 'Chính phái', ta: 'Tà phái', trung: 'Trung lập' };
// cap, diem: cấp bang và điểm chiến lúc bắt đầu; hieu: huy hiệu. Bang do người chơi lập nằm ở khoá 'nha', xem datNha()
export const BANG = {
  chinhkhi: { ten: 'Chính Khí Minh', phe: 'chinh', mau: '#8fc4ff', hieu: 'kiem', cap: 2.6, diem: 14, loi: 'Thấy chuyện bất bình thì ra tay, không hỏi công.' },
  bachvan: { ten: 'Bạch Vân Các', phe: 'chinh', mau: '#d6ecff', hieu: 'may', cap: 1.9, diem: 9, loi: 'Luyện kiếm trước khi luyện danh.' },
  huyetanh: { ten: 'Huyết Ảnh Giáo', phe: 'ta', mau: '#ff8a7a', hieu: 'lua', cap: 3.8, diem: 24, loi: 'Kẻ mạnh đặt luật, kẻ yếu học luật.' },
  uminh: { ten: 'U Minh Cung', phe: 'ta', mau: '#d0a0f0', hieu: 'trang', cap: 3.2, diem: 18, loi: 'Đêm là nhà, bóng là bạn.' },
  tieudao: { ten: 'Tiêu Dao Hội', phe: 'trung', mau: '#a8e6b0', hieu: 'nui', cap: 1.2, diem: 4, loi: 'Rượu ngon, đường dài, không ai quản ai.' },
  kimtien: { ten: 'Kim Tiền Bang', phe: 'trung', mau: '#f3d58a', hieu: 'an', cap: 2.2, diem: 11, loi: 'Việc gì cũng có giá, giá nào cũng bàn được.' },
};
// tinh: nhiet (nhiệt tình), lanh (ít lời), hai (hài hước), ngao (kiêu ngạo), hien (hiền hòa), tham (mê bạc)
const b = (ten, phai, bang, tinh, nu) => ({ ten, phai, bang, tinh, ...(nu ? { nu: 1 } : null) });
export const BOTS = [
  b('Lục Tiểu Đao', 'thienvuong', 'chinhkhi', 'nhiet'), b('Cố Trường Sinh', 'vodang', 'chinhkhi', 'hien'), b('Lãnh Nguyệt', 'ngami', 'chinhkhi', 'lanh'), b('Triệu Thiết Sơn', 'caibang', 'chinhkhi', 'hai'),
  b('Mộ Dung Yên', 'vodang', 'bachvan', 'ngao', 1), b('Bạch Lạc Mai', 'ngami', 'bachvan', 'hien'), b('Tạ Vô Ưu', 'vodang', 'bachvan', 'nhiet'), b('Yến Thập Tam', 'duongmon', 'bachvan', 'lanh'),
  b('Độc Cô Hành', 'thienvuong', 'huyetanh', 'ngao'), b('Huyết Y Hầu', 'duongmon', 'huyetanh', 'lanh'), b('Đồ Cửu Lang', 'caibang', 'huyetanh', 'hai'), b('Lệ Hàn Sương', 'thienvuong', 'huyetanh', 'nhiet', 1),
  b('Quỷ Ảnh Tử', 'duongmon', 'uminh', 'hai'), b('Dạ Vô Thanh', 'vodang', 'uminh', 'lanh'), b('U Lan Khách', 'ngami', 'uminh', 'ngao'), b('Cốt Lão Tam', 'caibang', 'uminh', 'tham'),
  b('Tiêu Dao Khách', 'caibang', 'tieudao', 'hai'), b('Hàn Phong', 'thienvuong', 'tieudao', 'hien'), b('Thẩm Băng', 'vodang', 'tieudao', 'nhiet', 1), b('Trúc Diệp Thanh', 'duongmon', 'tieudao', 'hien'),
  b('Đoàn Phi Vũ', 'duongmon', 'kimtien', 'tham'), b('Kim Bất Hoán', 'caibang', 'kimtien', 'tham'), b('Tiền Tam Nương', 'thienvuong', 'kimtien', 'nhiet', 1), b('Ngân Linh', 'ngami', 'kimtien', 'hai'),
  b('Tần Mặc', 'duongmon', 'chinhkhi', 'lanh'), b('Liễu Như Sương', 'vodang', 'chinhkhi', 'nhiet', 1), b('Thạch Phá Quân', 'thienvuong', 'bachvan', 'hien'), b('Tửu Kiếm Ông', 'caibang', 'bachvan', 'hai'),
  b('Hồng Y Nữ', 'ngami', 'huyetanh', 'ngao'), b('Đoạn Trường Khách', 'vodang', 'huyetanh', 'lanh'), b('Cuồng Đồ', 'thienvuong', 'uminh', 'nhiet'), b('Mạnh Bà Bà', 'vodang', 'uminh', 'hai', 1),
  b('Thủy Tiên', 'ngami', 'tieudao', 'hien'), b('Lão Túy', 'caibang', 'tieudao', 'hai'), b('Chu Toán Bàn', 'vodang', 'kimtien', 'tham'), b('Ngọc Diện Hồ', 'duongmon', 'kimtien', 'ngao'),
];
// người tự do: tai 2-5 là tài năng, quyết định phí chiêu mộ và cấp bang cần có
const f = (ten, phai, tai, tinh, nu) => ({ ten, phai, bang: '', tinh, tai, ...(nu ? { nu: 1 } : null) });
export const TU_DO = [
  f('Lý Đại Ngưu', 'thienvuong', 2, 'nhiet'), f('Tiểu Thất', 'caibang', 2, 'hai'), f('A Lan', 'ngami', 2, 'hien'), f('Trần Nhị', 'duongmon', 2, 'tham'), f('Vương Mộc', 'vodang', 2, 'hien'), f('Hạnh Nhi', 'vodang', 2, 'nhiet', 1),
  f('Giang Tiểu Ngư', 'duongmon', 3, 'hai'), f('Phong Lão Lục', 'caibang', 3, 'ngao'), f('Đinh Bằng', 'vodang', 3, 'lanh'), f('Tô Mi', 'ngami', 3, 'nhiet'), f('Thiết Diện', 'thienvuong', 3, 'lanh'), f('Hoa Mộc Vân', 'thienvuong', 3, 'hien', 1),
  f('Diệp Cô Thành', 'vodang', 4, 'ngao'), f('Nam Cung Linh', 'duongmon', 4, 'lanh'), f('Cửu Chỉ Thần Cái', 'caibang', 4, 'hai'), f('Bạch Phượng', 'ngami', 4, 'hien'), f('Tây Môn Vô Hối', 'thienvuong', 5, 'lanh'), f('Tuyết Thiên Tầm', 'vodang', 5, 'ngao', 1),
];
/** đăng ký bang của người chơi vào BANG để tên, màu hiện đúng khắp game; không liệt kê chung với sáu bang kia */
export function datNha(bh) { delete BANG.nha; if (bh) Object.defineProperty(BANG, 'nha', { value: { ten: bh.ten, phe: 'trung', mau: bh.mau, hieu: bh.hieu, loi: '' }, enumerable: false, configurable: true }); }
/** phe của người chơi theo bang; chưa vào bang nào thì coi là trung lập */
export const pheOf = bang => BANG[bang]?.phe || 'trung';
/** hai phe có gây hấn nhau khi bật PK ngoài bãi không: chỉ chính và tà, người trung lập bị tà phái quấy */
export const thu = (a, c) => a !== c && (a === 'ta' || c === 'ta');
// {ten} người chơi, {quai} quái của bãi, {boss} trùm bãi, {bai} tên bãi
export const CAU = {
  farm: { chung: ['Bãi này hôm nay đông quái ghê.', 'Ai lên cấp chưa, sang bãi kế đi.', '{quai} ở đây dai thật.', 'Uống bình máu cái đã.'],
    nhiet: ['Ai thiếu người không? Cho ta vào với!', 'Cố lên mọi người, sắp đủ cấp rồi!', 'Bên kia còn cả đàn {quai}, qua luôn nhé!'], lanh: ['Đừng giành quái của ta.', 'Đánh ít lời thôi.', 'Còn mười con nữa là đủ.'],
    hai: ['Con {quai} này nhìn giống chưởng quầy quán trọ quá.', 'Đánh từ sáng, tay mỏi mà bạc vẫn xẹp.', 'Ai có bánh bao cho xin nửa cái.'], ngao: ['{quai} mà cũng đòi cản đường ta.', 'Một chiêu, ba con. Nhìn kỹ nhé.', 'Bãi này dễ quá, hơi buồn ngủ.'],
    hien: ['Mọi người nhớ giữ máu nhé.', 'Ai mệt thì nghỉ, ta trông quái cho.', 'Gió ở {bai} mát thật.'], tham: ['Bạc rơi đừng ai nhặt hộ nhé.', 'Mười con {quai} bằng một bình rượu.', 'Ai bán đồ bậc ba không, giá mềm thôi.'] },
  rudoi: { chung: ['Lập đội không {ten}? Đánh chung nhanh hơn.', 'Còn thiếu một người, ai vào không?'], nhiet: ['{ten} ơi, vào đội với ta đi!'], ngao: ['{ten}, theo ta thì khỏi lo ngã.'], tham: ['Vào đội thì chia bạc sòng phẳng nhé {ten}.'] },
  boss: { chung: ['{boss} ra rồi, mau tới!', 'Cả bãi dồn vào {boss} đi!'], nhiet: ['{boss} kìa! Xông lên!'], lanh: ['{boss}. Tránh vòng đỏ.'], hai: ['{boss} dậy rồi, ai đánh thức thế?'], ngao: ['{boss} để ta, các vị xem thôi.'], hien: ['{boss} ra, ai yếu máu lùi lại nhé.'], tham: ['{boss} rơi đồ ngon lắm, nhanh chân!'] },
  bossxong: { chung: ['Xong {boss}! Nhặt đồ đi mọi người.', 'Hạ được {boss} rồi, khá lắm.'], ngao: ['{boss} cũng chỉ tới thế.'], hai: ['{boss} nằm im rồi, đừng ai chọc nữa.'], tham: ['Đồ của {boss} đâu, ta thấy trước!'] },
  treu: { chung: ['Bãi này của bọn ta. {ten} tìm chỗ khác đi.', 'Đường này phải nộp bạc mới qua.'], ngao: ['{ten}? Chưa nghe danh bao giờ.', 'Rút kiếm đi, ta nhường ba chiêu.'], lanh: ['Đi chỗ khác.'], hai: ['{ten} ơi, máu còn nhiều không, cho xin ít.'], nhiet: ['{ten}, so tài một trận!'], tham: ['Để túi bạc lại, người thì đi được.'] },
  dap: { chung: ['Tà phái lại gây sự kìa.', 'Ai đánh người của ta, ta không bỏ qua.'], hien: ['Cùng luyện công cả, nhường nhau chút đi.'], nhiet: ['Để ta giúp {ten}!'], lanh: ['Ồn ào.'] },
  nga: { chung: ['Trúng đòn rồi, lát ta quay lại.', 'Sơ ý quá.'], hai: ['Ta nằm nghỉ thôi, không phải ngã đâu.'], ngao: ['Lần này không tính!'], tham: ['Khoan đã, bạc của ta!'] },
  mung: { chung: ['Chúc mừng {ten} lên cấp!', '{ten} tiến bộ nhanh thật.'], lanh: ['Khá.'], ngao: ['{ten} lên cấp à? Còn kém ta.'], hai: ['{ten} lên cấp, tối nay khao rượu nhé!'], tham: ['Lên cấp rồi, {ten} cho vay ít bạc đi.'] },
  cuu: { chung: ['{ten} cẩn thận, máu sắp cạn!', 'Lùi lại đi {ten}, để ta cản.'] },
  nhan: { chung: ['Được, đi cùng {ten}.'], nhiet: ['Đi chứ! Đợi mãi mới có người rủ.'], lanh: ['Ừ.'], hai: ['Đi, nhưng {ten} lo bánh bao nhé.'], ngao: ['Có ta thì {ten} yên tâm.'], hien: ['Vâng, ta sẽ để mắt tới {ten}.'], tham: ['Được, bạc rơi chia đôi.'] },
  roi: { chung: ['Hẹn gặp lại {ten}.', 'Ta đi đường ta nhé.'], lanh: ['Ừ, đi đi.'], hai: ['Chưa gì đã đuổi ta rồi.'] },
  tran: { chung: ['Hôm nay trấn đông vui thật.', 'Ai đi luyện công không?', 'Cánh đào rụng đầy cầu rồi.', 'Lôi đài chiều nay có trận hay.'],
    nhiet: ['Có ai lên Trường Bạch Sơn không, ta đi cùng!', 'Chiến trường đang thiếu người đấy!'], lanh: ['Trấn ồn quá.', 'Ta chờ người.'], hai: ['Thợ rèn lại nung cháy râu rồi.', 'Ai thấy con ngựa của ta đâu không?'], ngao: ['Lôi đài không ai đáng để ta rút binh khí.', 'Tránh đường chút nào.'],
    hien: ['Nước sông hôm nay trong quá.', 'Các vị uống trà không?'], tham: ['Thu mua ngọc bậc hai, giá cao!', 'Bán giày cũ, còn tốt chán.'] },
  chao: { chung: ['Chào {ten}.', '{ten} mới về trấn à?'], nhiet: ['A, {ten}! Lâu quá không gặp!'], lanh: ['{ten}.'], hai: ['{ten} đấy à, nợ ta chầu rượu nhớ không?'], ngao: ['{ten} cũng ở đây sao.'], hien: ['Chào {ten}, đi đường bình an nhé.'], tham: ['{ten}, có gì bán không?'] },
  cungbang: { chung: ['Người nhà cả, {ten} cần gì cứ nói.', 'Bang ta có {ten} là yên tâm.'] },
  ok: { chung: ['Được đấy.', 'Ta đi với.', 'Tính ta một suất.'], lanh: ['Ừ.'], ngao: ['Để ta dẫn đường.'], tham: ['Có bạc thì đi.'] },
  cam: { chung: ['Không có gì.', 'Chuyện nhỏ thôi.'], lanh: ['Khỏi.'], tham: ['Cảm ơn suông à?'] },
};
/** câu người chơi bấm để nói và loại câu đáp lại */
export const NOI = [['Chào các vị!', 'chao'], ['Ai luyện công cùng không?', 'ok'], ['Đánh trùm đi mọi người!', 'ok'], ['Cảm ơn nhé!', 'cam'], ['Lùi lại hồi máu đã.', 'ok'], ['So tài một trận không?', 'ok']];
