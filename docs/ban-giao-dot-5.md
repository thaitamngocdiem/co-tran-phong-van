# Bàn giao đợt 5

Chơi tại https://thaitamngocdiem.github.io/co-tran-phong-van/ (tải lại trang nếu đang mở bản cũ). Bản lưu cũ dùng tiếp được.

## Cách thử nhanh

| Mục | Làm thế nào | Thấy gì |
|---|---|---|
| Màn vào game | Mở link | Chỉ có tên game và nút **Bắt đầu**, bấm là vào Ba Lăng Huyện |
| Chọn NPC để di chuyển | Chạm vào một người, hoặc nút ba gạch mở bản đồ trấn rồi chọn tên | Nhân vật tự chạy tới, người đó chào rồi mở đúng việc |
| Bảy cảnh 3 chiều | Đi ải: Phế Trấn, Thạch Động, Ốc Đảo, Trường Bạch Sơn. Chiến trường: Công Thành | Nắng, bóng, phản chiếu, sương, lửa; đi trên tuyết có dấu chân, đánh mạnh đất nứt |
| Hiệu ứng chiêu | Nhân vật, chọn phái, chạm biểu tượng chiêu; hoặc vào ải bấm chiêu | Trận pháp nằm trên mặt đất, lốc, lửa, sét phát sáng, không khí méo |
| Quái và boss mới | Đi ải bất kỳ | 9 quái và 4 boss bằng ảnh của bạn; Tuyết Lang, Băng Tăng tạm nhuộm từ ảnh Ngân Lang, Thạch Tăng |
| Ngoại trang theo trang bị | Thợ rèn hoặc Túi đồ, chọn món, xem ô mặc thử rồi bấm **Mặc** | Mũ, áo choàng, giày, ngọc bội hiện trên người. Hàng Quý và Hiếm: áo choàng thành cánh |
| Xem hết ngoại trang | Admin, thẻ Nhân vật, mục Xem nhanh ngoại hình | Nút thử từng bậc mũ, choàng, cánh, giày, ngọc, đai |
| Lập bang | Quản sự Ôn Nhu, **Lập bang** | Đặt tên, màu cờ, huy hiệu; chiêu mộ, phong chức, tuyên chiến |
| Làm chủ Biện Kinh | Sứ giả Biện Kinh, **Xuất quân** (cần bang và quỹ) | Thắng thì làm chủ, thu thuế mỗi ngày, vài ngày bị vây một lần |
| Danh hiệu | Sử quan Tư Mã Ký | 19 danh hiệu, chọn một để đeo |
| Chất lượng hình | Tạm dừng, Cài đặt | Tự động, Cao, Vừa, Thấp, Nhẹ nhất |
| Đo máy | Admin (F2 hoặc chạm tên game 5 lần), thẻ Hệ thống, **Đo máy** | Bảng thời gian từng mức, chụp gửi lại cho tôi |

## Còn chờ bạn

| Việc | Trạng thái |
|---|---|
| Ảnh quái | Còn Mãng Xà (đang dùng hình cũ), Tuyết Lang và Băng Tăng (đang nhuộm tạm). Câu lệnh ở `docs/cau-lenh-anh.md`, mục 4 |
| Ảnh trang bị | Cả 5 tấm. Đang dùng hình tạm tôi vẽ, có ảnh là thay, không phải sửa mã |
| Ảnh người trong trấn | Cả 3 tấm. Đang mượn hình các phái, mặc đồ khác nhau |
| Giọng miền Nam | 24 file theo `docs/thu-giong.md`. Đang dùng giọng cũ (chỉ phi thương mại) |
| Ba tranh nền | Không bắt buộc, cảnh hiện tại dựng từ tranh cũ |
| Độ mượt trên iPhone | Bấm Đo máy rồi gửi ảnh chụp |

## Số đo

- `npm test`: 85 bài. `npm run e2e`: 18 kịch bản.
- Cách vẽ nhẹ nhất: dưới 16 ms mỗi khung khi CPU chậm 4 lần, 5 đấu 5.
- Mức Vừa nhẹ hơn Cao khoảng 9%, mức Thấp nhẹ hơn khoảng 30% (đo bằng máy không có card đồ họa, chỉ để so tương đối). Tốc độ thật trên iPhone tôi không đo được ở đây.

## Chỗ chính trong mã

- `src/gl`: máy vẽ WebGL2. `src/render/scene3d.js`: cầu nối.
- `src/core/ngoai.js`, `src/render/ngoai.js`, `tools/neo.py`, `tools/ngoaitrang.mjs`: ngoại trang.
- `tools/nhapanh.py`: nhập ảnh. `tools/nhapgiong.py`: nhập giọng.
- `src/core/bang.js`, `src/core/danhhieu.js`, `src/data/thoai.js`: bang hội, danh hiệu, người trong trấn.
- `src/core/chatluong.js`, `src/admin/domay.js`: bốn mức chất lượng, đo máy.
