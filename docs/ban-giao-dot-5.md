# Bàn giao đợt 5

Chơi tại https://thaitamngocdiem.github.io/co-tran-phong-van/ (tải lại trang nếu đang mở bản cũ). Bản lưu cũ dùng tiếp được.

## Cách thử nhanh

| Mục | Làm thế nào | Thấy gì |
|---|---|---|
| Màn vào game | Mở link | Chỉ có tên game và nút **Bắt đầu**, bấm là vào Ba Lăng Huyện |
| Chọn NPC để di chuyển | Chạm vào một người, hoặc nút ba gạch mở bản đồ trấn rồi chọn tên | Nhân vật tự chạy tới, người đó chào rồi mở đúng việc |
| Bảy cảnh 3 chiều | Đi ải: Phế Trấn, Thạch Động, Ốc Đảo, Trường Bạch Sơn. Chiến trường: Công Thành | Nắng, bóng, phản chiếu, sương, lửa; đi trên tuyết có dấu chân, đánh mạnh đất nứt |
| Hiệu ứng chiêu | Nhân vật, chọn phái, chạm biểu tượng chiêu; hoặc vào ải bấm chiêu | Trận pháp nằm trên mặt đất, lốc, lửa, sét phát sáng, không khí méo |
| Quái và boss mới | Đi ải bất kỳ | Đủ 12 quái và 4 boss bằng ảnh của bạn |
| Menu khi đi ải | Đang đánh ải, bấm nút ba gạch góc trên bên phải (Esc hoặc M trên máy tính) | Thấy tiến độ, ba sao còn hay mất, đồ vừa nhặt. Mở Túi đồ mặc được ngay món vừa nhặt, nâng chiêu, nhận thưởng nhiệm vụ, rồi đánh tiếp đúng chỗ |
| Ngoại trang theo trang bị | Thợ rèn hoặc Túi đồ, chọn món, xem ô mặc thử rồi bấm **Mặc** | Mũ, áo choàng, giày, ngọc bội hiện trên người. Hàng Quý và Hiếm: áo choàng thành cánh |
| Xem hết ngoại trang | Admin, thẻ Nhân vật, mục Xem nhanh ngoại hình | Nút thử từng bậc mũ, choàng, cánh, giày, ngọc, đai |
| Lập bang | Quản sự Ôn Nhu, **Lập bang** | Đặt tên, màu cờ, huy hiệu; chiêu mộ, phong chức, tuyên chiến |
| Làm chủ Biện Kinh | Sứ giả Biện Kinh, **Xuất quân** (cần bang và quỹ) | Thắng thì làm chủ, thu thuế mỗi ngày, vài ngày bị vây một lần |
| Giọng miền Nam | Nói chuyện với người trong trấn; vào trận ra chiêu; gặp boss | 24 vai, mỗi vai một giọng, nam và nữ khác nhau |
| Danh hiệu | Sử quan Tư Mã Ký | 19 danh hiệu, chọn một để đeo |
| Chất lượng hình | Tạm dừng, Cài đặt | Tự động, Cao, Vừa, Thấp, Nhẹ nhất |
| Đo máy | Admin (F2 hoặc chạm tên game 5 lần), thẻ Hệ thống, **Đo máy** | Bảng thời gian từng mức, chụp gửi lại cho tôi |

## Nền ba chiều

Mỗi điểm ảnh có độ sâu thật: [bang-chung/nen-3-chieu.webp](bang-chung/nen-3-chieu.webp). Máy quay đi ngang 120 điểm thì vật gần trôi nhiều, vật xa trôi ít, đo trên bốn bản đồ:

| Bản đồ | Mép đất trước | Nhân vật | Lớp giữa | Lớp xa |
|---|---|---|---|---|
| Ba Lăng | 129 | 120 | giếng 93 | nhà 61 |
| Phế Trấn | 133 | 120 | phế tích 62 | phố xa 47 |
| Trường Bạch | 129 | 120 | cây gần 95 | rừng xa 46 |
| Ốc Đảo | 131 | 120 | cây bờ hồ 91 | nhà xa 43 |

Chia mỗi cảnh thành 7 lớp, 28 lớp cả thảy: 23 lớp khớp phép phối cảnh trong khoảng 1 điểm, 5 lớp có quá ít điểm nhìn thấy để đo. Núi và trời là tranh ở vô cực; nhân vật vẫn là hình phẳng đứng trong cảnh.

## Độ nét, đo bằng số

Lấy ảnh gốc của bạn làm chuẩn, đưa về đúng cỡ hiện trên iPhone 15, rồi so hình cỡ cũ và hình đang dùng với ảnh gốc ([bang-chung/do-net.webp](bang-chung/do-net.webp)). 1 là y hệt ảnh gốc. Trung bình 13 quái và boss:

| | Cỡ cũ | Bây giờ |
|---|---|---|
| Giống ảnh gốc (SSIM) | 0,57 | 0,74 |
| Chi tiết nhỏ giữ được | 0,43 | 0,74 |

Cả 13 con đều tăng. Cảnh vẽ 540 hàng điểm thay vì 360, tức 2,25 lần số điểm. Đây là phép tính trên hình, không phải ảnh chụp từ máy thật.

## Kỹ thuật đồ họa đã dùng

Hình trích từng lớp của máy vẽ: [bang-chung/bang-chung-do-hoa.webp](bang-chung/bang-chung-do-hoa.webp). So độ nét trước và sau: [bang-chung/so-do-net.webp](bang-chung/so-do-net.webp).

| Bạn yêu cầu | Ở đâu trong mã |
|---|---|
| Procedural noise | `src/gl/vatlieu.js`: đất, đá, cỏ, gạch, gỗ, tuyết; `src/gl/glsl.js`: nhiễu cho nước, mây, sương |
| Normal map, roughness map | `vatlieu.js` cho mặt đất; `src/gl/hinh.js` tự sinh cho nhân vật, quái, vật cảnh, ngoại trang |
| Ambient occlusion | Khe đá, chân cỏ, gầm sàn (kênh thứ tư của lớp màu) |
| HDRI sky | `TROI` trong `glsl.js`: trời HDR riêng từng bản đồ, dùng cả để soi bóng kim loại và nước |
| Soft shadow | Lượt bóng đổ và `bongDo()` trong `src/gl/bong.js`: gần chân thì sắc, xa thì nhòe |
| Planar reflection | Lượt soi người và cảnh qua mặt nước, băng, nền đá bóng |
| Subsurface scattering | Da, lá, cánh hoa, tuyết (`SANG_FS`) |
| Particles | `src/gl/song.js`: hoa, tuyết, cát, tàn lửa, lá bụi; tia lửa chiêu ở `chieu.js` |
| Volumetric light | Tia nắng (`TIA_FS`), quầng sáng quanh đèn (`QUANG_FS`), cột sáng |
| Color grade | `PHIM_FS`: phơi sáng, nở sáng, tông màu từng bản đồ |

## Còn chờ bạn

Bạn chọn tự tạo ảnh và gửi sau. Chưa có ảnh thì game vẫn chạy đủ bằng hình hiện tại.

| Việc | Trạng thái |
|---|---|
| Ảnh trang bị | 38 trong 56 hình đã lấy từ ảnh AI của bạn: mũ nam đủ 5 bậc, vương miện, giày, áo choàng, đai, giáp chân, ngọc bội, vòng hào quang (cắt từ Tướng Quân, Tuyết Vương, Kim Cang, Cấm Vệ, Cung Thủ, Đao Khách, Thổ Phỉ, Bôn Lôi). Còn 18 hình tôi vẽ: 8 trâm hoa của nữ, 5 đôi cánh, 5 vạt vai. Gửi 5 tấm là thay được trâm và cánh |
| Ảnh người trong trấn | Không có hình tôi tự vẽ: lính gác, thủ tháp, thợ rèn dựng từ ảnh Cấm Vệ, Đao Khách, Thổ Phỉ đổi màu áo; chín người kia mặc hình các phái của bạn với mũ áo khác nhau. Gửi 3 tấm thì mỗi người có dáng riêng |
| Giọng miền Nam | Bạn đã duyệt 24 vai, 121 câu. Muốn đổi vai nào thì báo tên |
| Ba tranh nền | Không bắt buộc, cảnh hiện tại dựng từ tranh cũ |
| Độ mượt trên iPhone | Bạn báo chạy mượt (02/01/2027), giữ mức chất lượng Tự động |

## Số đo

- `npm test`: 85 bài. `npm run e2e`: 19 kịch bản.
- Cách vẽ nhẹ nhất: dưới 16 ms mỗi khung khi CPU chậm 4 lần, 5 đấu 5.
- Mức Vừa nhẹ hơn Cao khoảng 9%, mức Thấp nhẹ hơn khoảng 30% (đo bằng máy không có card đồ họa, chỉ để so tương đối). Trên iPhone của bạn: mượt, theo lời bạn báo.

## Chỗ chính trong mã

- `src/gl`: máy vẽ WebGL2. `src/render/scene3d.js`: cầu nối.
- `src/core/ngoai.js`, `src/render/ngoai.js`, `tools/neo.py`, `tools/ngoaitrang.mjs`: ngoại trang.
- `tools/nhapanh.py`: nhập ảnh. `tools/giongnam.py`: tạo giọng Nam. `tools/nhapgiong.py`: nhập giọng bạn gửi.
- `src/core/bang.js`, `src/core/danhhieu.js`, `src/data/thoai.js`: bang hội, danh hiệu, người trong trấn.
- `src/core/chatluong.js`, `src/admin/domay.js`: bốn mức chất lượng, đo máy.
