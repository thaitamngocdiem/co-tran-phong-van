// Người trong trấn Ba Lăng: chỗ đứng, việc, lời thoại. Chỉ là dữ liệu.
// loi[0] là câu chào khi bạn tới gần; khoá giọng của từng câu là npc_<id>_<số thứ tự>. look.vk = 0: tay không.
// x: chỗ đứng; man: màn được mở; nut: chữ trên nút; vat: đồ vật dựng cạnh, lệch bao nhiêu so với người
export const NPC = [
  { id: 'phuxe', ten: 'Phu xe Lão Hứa', viec: 'Đi bãi luyện', nut: 'Lên xe đi bãi luyện', man: 'bai', x: 330, sect: 'caibang', look: { ao: 1, vk: 0, mu: 1, giay: 1 },
    loi: ['Lên xe không? Bãi nào ta cũng biết đường.', 'Mới vào nghề thì ra bờ ruộng thôi. Đừng nghe người ta rủ lên Trường Bạch sớm.', 'Ngựa nhà ta già rồi, nhưng chưa bỏ khách giữa đường bao giờ.', 'Ngoài bãi mà gặp người bang khác thì cứ nhìn màu tên. Đỏ là phải chạy.'] },
  { id: 'gacai', ten: 'Lính gác Trần Hổ', viec: 'Đi ải', nut: 'Ra cửa ải', man: 'stages', x: 710, sect: 'thienvuong', look: { ao: 1, vk: 1, mu: 3, giay: 3, ngoc: 1 }, vat: ['bang', 56],
    loi: ['Đứng lại. Qua khỏi cổng này là hết người cứu.', 'Mãng xà ở Phế Trấn chúi đầu trước khi lao. Thấy nó chúi thì nhảy.', 'Ải nào cũng có ba sao. Giữ máu và đánh nhanh thì lấy đủ.', 'Hôm qua có một người đi, sáng nay chưa thấy về.'] },
  { id: 'cao', ten: 'Thầy đồ Vạn Sự Thông', viec: 'Nhiệm vụ', nut: 'Xem việc cần làm', man: 'quests', x: 1090, sect: 'vodang', look: { ao: 1, vk: 0, mu: 2, ngoc: 2 }, vat: ['dinh', -84],
    loi: ['Ngồi xuống đã. Việc ở trấn này, ta ghi cả vào sổ.', 'Đường xa đi từng bước. Làm xong việc đang dở rồi hãy tính việc sau.', 'Mỗi sáng ta dán ba việc mới. Nhận thưởng trong ngày, để qua đêm là mất.'] },
  { id: 'su', ten: 'Sư phụ Tịnh Tâm', viec: 'Chiêu thức', nut: 'Xin chỉ dạy', man: 'char', x: 1470, sect: 'ngami', look: { ao: 2, vk: 3, mu: 5, ngoc: 3, khoac: 3 },
    loi: ['Tâm có tĩnh thì kiếm mới nhanh.', 'Điểm chiêu để dành không tự lớn lên. Dùng đi.', 'Mỗi ngã của cây kỹ năng chỉ chọn một. Chọn theo cách mình đánh, đừng chọn theo người khác.', 'Năm phái năm đường, đường nào cũng lên được đỉnh núi.'] },
  { id: 'ren', ten: 'Thợ rèn Thiết Chùy', viec: 'Túi đồ, cường hóa', nut: 'Mở túi đồ', man: 'bag', x: 1850, sect: 'caibang', look: { ao: 2, vk: 0, mu: 2, giay: 3, dai: 2, ngoc: 1 }, vat: ['gieng', -70],
    loi: ['Lửa đang đượm, có gì đưa đây ta nện cho.', 'Cường hóa không bao giờ hỏng. Hỏng là tại thợ, mà ta thì không hỏng.', 'Đồ mới mặc vào là nhận luôn số cộng của đồ cũ. Khỏi tiếc.'] },
  { id: 'may', ten: 'Thợ may Tú Nương', viec: 'Y phục', nut: 'Xem y phục', man: 'may', x: 2230, sect: 'vodang', look: { ao: 1, vk: 0, nu: 1, mu: 1, ngoc: 2 },
    loi: ['Áo này cũ quá rồi, để ta xem có bộ nào vừa không.', 'Người ta nhìn áo trước, nhìn kiếm sau.', 'Vải tốt nằm trong túi của quái dữ. Mang về đây ta may cho.'] },
  { id: 'bang', ten: 'Quản sự Ôn Nhu', viec: 'Bang hội', nut: 'Việc bang hội', man: 'bang', x: 2610, sect: 'vodang', look: { ao: 2, vk: 0, nu: 1, mu: 4, ngoc: 4, dai: 3, khoac: 2 }, vat: ['dinh', -84],
    loi: ['Một mình thì đi nhanh, có bang thì đi xa.', 'Sáu bang đều đang chiêu người. Chọn nơi hợp tính mà vào.', 'Chính phái và tà phái gặp nhau ngoài bãi là rút binh khí. Ta nhắc trước.', 'Muốn dựng cờ riêng thì phải có bạc, và có người chịu theo.'] },
  { id: 'suquan', ten: 'Sử quan Tư Mã Ký', viec: 'Danh hiệu, sử sách', nut: 'Mở sử sách', man: 'suquan', x: 2990, sect: 'vodang', look: { ao: 2, vk: 0, mu: 2, khoac: 3, ngoc: 3 }, vat: ['bang', 58],
    loi: ['Tên tuổi trong giang hồ, ta chép không sót một nét.', 'Danh hiệu không mua được. Làm xong việc thì ta mới hạ bút.', 'Trang của các hạ còn trắng nhiều lắm, đi mà viết tiếp.'] },
  { id: 'loi', ten: 'Chủ lôi đài Hồng Cô', viec: 'Tỷ võ', nut: 'Lên lôi đài', man: 'duel', x: 3370, sect: 'thienvuong', look: { ao: 2, vk: 3, nu: 1, mu: 5, giay: 4, ngoc: 4, khoac: 4 },
    loi: ['Lên đài thì để danh tiếng ở dưới, tay ai nấy đánh.', 'Ba hiệp hai thắng. Cấp cao cấp thấp lên đây đều như nhau.', 'Đối thủ vừa hết chiêu là lúc của mình. Nhìn kỹ đi.'] },
  { id: 'thap', ten: 'Thủ tháp Ẩn Nhất', viec: 'Tháp thử thách', nut: 'Vào tháp', man: 'tower', x: 3750, sect: 'duongmon', look: { ao: 1, vk: 0, mu: 2, khoac: 1, ngoc: 3 }, vat: ['dinh', -84],
    loi: ['Tháp này chưa ai thấy tầng cuối.', 'Cứ năm tầng có một kẻ giữ cửa. Nghỉ cho kỹ trước khi bước lên.', 'Mỗi tầng chọn một phúc lợi. Chọn sai thì càng lên càng nặng chân.'] },
  { id: 'quan', ten: 'Tướng tuyển quân Lý Cương', viec: 'Chiến trường', nut: 'Đầu quân', man: 'war', x: 4130, sect: 'thienvuong', look: { ao: 3, vk: 4, mu: 4, giay: 4, ngoc: 4, khoac: 4, dai: 4 },
    loi: ['Năm người một đội, ba lá cờ. Giữ được hai là thắng.', 'Đừng đuổi theo một người mà bỏ trống cờ. Trận nào thua cũng vì thế.', 'Ngã thì đứng dậy, sáu hơi thở là lại ra trận.'] },
  { id: 'sugia', ten: 'Sứ giả Biện Kinh', viec: 'Công thành', nut: 'Việc Biện Kinh', man: 'bienkinh', x: 4510, sect: 'vodang', look: { ao: 3, vk: 0, mu: 4, ngoc: 5, khoac: 5, dai: 3 }, vat: ['bang', 58],
    loi: ['Thành Biện Kinh lại sắp đổ máu. Các hạ đứng về phe nào?', 'Phá hai lần cổng rồi hạ soái kỳ. Nói thì dễ.', 'Xe húc không người hộ tống thì chỉ là đống củi.'] },
];
/** dân làng đi lại trong trấn, không mang binh khí; id là tên ảnh riêng npc_<id>, chưa có thì mượn hình phái */
export const DAN = [
  { id: 'batu', ten: 'Bác Tư bán trà', sect: 'caibang', look: { ao: 1, vk: 0, mu: 1, giay: 1 } }, { id: 'basen', ten: 'Chị Ba Sen', sect: 'vodang', look: { ao: 1, vk: 0, nu: 1, mu: 2, giay: 1 } }, { id: 'lam', ten: 'Thư sinh họ Lâm', sect: 'vodang', look: { ao: 1, vk: 0, mu: 2, ngoc: 2, giay: 2 } }, { id: 'cout', ten: 'Cô Út chèo đò', sect: 'ngami', look: { ao: 1, vk: 0, mu: 1, giay: 1 } },
  { id: 'namcui', ten: 'Chú Năm đốn củi', sect: 'caibang', look: { ao: 2, vk: 0, mu: 1, giay: 2, khoac: 1 } }, { id: 'bay', ten: 'Dì Bảy bán bánh', sect: 'ngami', look: { ao: 2, vk: 0, mu: 2, giay: 2 } }, { id: 'khach', ten: 'Khách buôn phương xa', sect: 'vodang', look: { ao: 2, vk: 0, mu: 3, khoac: 2, ngoc: 4, giay: 3, dai: 2 } }, { id: 'co', ten: 'Thằng Cò giữ ngựa', sect: 'caibang', look: { ao: 1, vk: 0, mu: 1, giay: 1 } },
];
export const DAN_NOI = ['Cá sông hôm nay tươi, ai mua thì ghé sớm.', 'Nghe nói ngoài Phế Trấn lại có người mất tích.', 'Mưa xong đường trơn, đi khéo kẻo té.', 'Bánh mới ra lò đây, còn nóng hổi.', 'Hoa đào năm nay nở sớm hơn mọi năm.', 'Mấy vị đeo kiếm đi chậm chậm giùm, trẻ con chạy đầy đường.', 'Đêm qua tháp lại sáng đèn, không biết ai đang leo.', 'Trà nguội rồi, để ta pha ấm khác.', 'Thợ rèn gõ từ gà gáy tới giờ chưa nghỉ.', 'Bên kia cầu có quán rượu ngon lắm.'];
