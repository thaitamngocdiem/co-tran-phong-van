# Cổ Trấn Phong Vân

Game kiếm hiệp pixel 2D nhìn ngang, chơi trên trình duyệt điện thoại (ưu tiên) và PC.

- **5 môn phái:** Thiên Vương (hệ Kim, họa kích), Đường Môn (hệ Mộc, ám khí và nỏ), Nga Mi (hệ Thủy, kiếm), Cái Bang (hệ Hỏa, bổng), Võ Đang (hệ Thổ, kiếm và chưởng). Thiên Vương và Võ Đang chọn được nam hoặc nữ. Mỗi phái có combo 3 đòn, 4 chiêu và đòn đánh trên ngựa. Ai cũng khởi đầu từ tân thủ.
- **5 vùng đất:** Ba Lăng Huyện, Phế Trấn, Thạch Động Thiên Phật, Cổ Tháp Ốc Đảo, Trường Bạch Sơn. Sân khấu 2.5D có ánh sáng thật: nắng, bóng mềm, phản chiếu, sương, lửa; dấu chân, cỏ rạp, đèn lồng đung đưa theo người và chiêu.
- **Công Thành Tống – Kim:** 6 đấu 6 kèm lính, 8 phút. Kim phá hai cổng rồi hạ soái kỳ, có xe húc; Tống giữ thành, có tháp canh.
- **Âm thanh:** nhạc riêng từng bản đồ, tiếng đòn riêng từng binh khí, giọng hô chiêu tiếng Việt nam và nữ. Nhạc, Tiếng đòn, Giọng nói bật tắt riêng trong Cài đặt. Cách thay giọng: [docs/giong-noi.md](docs/giong-noi.md).
- **Trấn Ba Lăng:** màn đầu chỉ có nút Bắt đầu, vào thẳng trấn. 12 người trong trấn mở túi đồ, nhiệm vụ, tỷ võ, chiến trường, bang hội; chạm vào ai là chạy tới người đó.
- **Bãi luyện:** sáu bãi cho cấp 1-30, bot luyện cùng, mời hai người vào đội, đủ cấp tự sang bãi kế, có công tắc PK.
- **Bang hội:** vào sáu bang có sẵn hoặc lập bang riêng với cờ, huy hiệu; chiêu mộ, phong chức, tuyên chiến, đánh chiếm Biện Kinh để thu thuế và giữ thành khi bị vây. 19 danh hiệu cộng nhẹ 1-3%.
- **Ngắm cảnh:** nút máy ảnh (phím V) ẩn hết nút và thanh máu, vẫn chạy nhảy được.
- **4 chế độ:** Đi ải (16 màn, 4 boss), Tháp thử thách vô tận, Tỷ võ với bot (1v1, 3v3, 3 độ khó), Chiến trường 5v5 tranh cờ.
- **Trang bị:** 6 ô, 5 bậc, 4 phẩm chất. Mọi món đều hiện trên người: mũ, áo, áo choàng hoặc phi phong thêu, giày, ngọc bội, vũ khí. Cường hóa tới +10, thay món mới thì cấp cường hóa đi theo.
- **Hành trình:** 17 nhiệm vụ chính, 3 nhiệm vụ mỗi ngày, chiêu mở dần ở cấp 1, 3, 5, 8, cây kỹ năng 16 lựa chọn mỗi phái.
- **Admin:** sửa số liệu, thả quái, chỉnh bản đồ, chỉnh bot ngay khi đang chơi.

## Chạy thử

```bash
npm start        # cần Node 20 trở lên, không phải cài gì thêm
```

Mở địa chỉ in ra. Không mở thẳng file `index.html` bằng cách bấm đúp, trình duyệt sẽ chặn.

## Đưa lên mạng

Bật **Settings → Pages → Source: GitHub Actions**. Khi repo công khai, mỗi lần đẩy lên nhánh `main` game tự kiểm tra rồi cập nhật. Khi repo riêng tư, chỉ phần kiểm tra chạy; tài khoản GitHub trả phí có thể đưa lên bằng tay ở **Actions → Đưa game lên GitHub Pages → Run workflow**. Có thể chép `index.html`, `style.css`, `manifest.webmanifest`, `src/`, `assets/` lên bất kỳ máy chủ tĩnh nào khác.

Trên iPhone: mở link bằng Safari, chọn Chia sẻ → Thêm vào MH chính để chơi toàn màn hình. Cầm dọc thì game tự xoay khung ngang.

## Điều khiển

| | Điện thoại | PC |
|---|---|---|
| Chạy | Kéo nửa trái màn hình | A D hoặc phím mũi tên |
| Nhảy, khinh công | Nút mũi tên lên, bấm lần hai trên không | Space, bấm hai lần |
| Xuống sàn gỗ | Kéo cần xuống | S |
| Đánh | Nút lớn (giữ để đánh liên tục) | J hoặc chuột trái |
| Chiêu 1, 2, 3 | Ba nút quanh nút lớn | U I O |
| Tuyệt kỹ (đầy nộ) | Nút trên cùng | P |
| Lướt né | Nút hai mũi tên ngang | L hoặc Shift |
| Lên, xuống ngựa | Nút đầu ngựa | H |
| Đánh trên ngựa | Nút lớn | J hoặc chuột trái |
| Tự đánh | Nút Auto | T |
| Ngắm cảnh | Nút máy ảnh | V |
| Bãi luyện, mời đội (trong trấn, ngoài bãi) | Nút ba gạch | M |
| Nói nhanh | Nút bong bóng | N |

Trên ngựa: tầm đánh rộng hơn, sát thương 80%, đòn nhẹ không hất ngã. Dùng chiêu hoặc lướt thì xuống ngựa. Trúng đòn nặng hay bị choáng thì ngã ngựa, 4 giây sau mới lên lại được.

Tỷ võ và chiến trường dùng chỉ số ngang nhau: không tính cấp, trang bị, cây kỹ năng.

## Thêm ảnh quái, boss, người trong trấn, trang bị

Câu lệnh tạo ảnh ở [docs/cau-lenh-anh.md](docs/cau-lenh-anh.md), giọng đọc ở [docs/thu-giong.md](docs/thu-giong.md). Ảnh đặt đúng tên rồi chạy:

```bash
python3 -B tools/nhapanh.py mangxa.png mu-nam.png --thu   # xem trước ở .shots/nhap, báo ô hỏng
python3 -B tools/nhapanh.py mangxa.png mu-nam.png         # đưa vào game
```

## Thay ảnh nhân vật và vũ khí

Ảnh gốc nằm ở `tools/sheets-goc` (không đưa lên trang game). Bỏ ảnh mới vào đúng tên rồi chạy `npm run sheets` (cần Python với Pillow và numpy):

| Ảnh | Tên file |
|---|---|
| Năm vũ khí của một phái | `vukhi_<phái>.png` |
| Sheet đi bộ, sheet cưỡi ngựa | `<phái>.png`, `ride_<phái>.png` (đổi bố cục thì khai báo lại `ROWS`, `LINE` trong `tools/`) |

Câu lệnh tạo ảnh: `docs/cau-lenh-nano-banana.md`. Xem nhanh kết quả: `python3 tools/sheetboard.py .shots/bang.png`.

## Admin

Chạm 5 lần vào tên game ở màn hình đầu, hoặc F2 trên PC. Lần đầu bạn tự đặt mã PIN cho máy đó. Thẻ **Hệ thống** có nút **Đo máy** để xem máy chạy được mức chất lượng nào.

Thay đổi chỉ nằm trên máy bạn. Muốn mọi người chơi đều thấy: **Hệ thống → Chép**, dán vào `src/data/overrides.json`, đẩy lên `main`.

PIN chỉ ngăn người tò mò. Game không có máy chủ nên người biết code vẫn mở được bảng này, nhưng chỉ sửa được game trên máy của họ.

## Cho người sửa code

```
src/data     số liệu gốc, registry (gốc + ghi đè)
src/combat   mô phỏng trận đấu, không phụ thuộc trình duyệt
src/ai       quái, boss, bot
src/core     lưu, túi đồ, nhiệm vụ, tải hình, phím bấm
src/modes    đi ải, tháp, tỷ võ, chiến trường, hướng dẫn
src/render   gom cảnh, người, hiệu ứng; cách vẽ Canvas cho máy yếu
src/gl       máy vẽ WebGL2: ánh sáng, chất liệu, chiêu, thời tiết
src/ui       HUD và menu        src/admin   bảng Admin
tools/bake   xưởng dựng quái và hiệu ứng (three.js)    tools/*.py  nhân vật, vũ khí, nền và mặt đất
```

```bash
npm test                        # test logic
npm install && npm run e2e      # chơi thử bằng thao tác thật, cần Playwright
node tests/balance.mjs 200      # cân bằng phái
node tests/progress.mjs ngami   # Auto đi từ tân thủ tới boss cuối rồi leo tháp
npm run bake mangxa             # dựng lại quái
python3 tools/canh.py balang    # tách lớp tranh cảnh trong tools/bg-goc
npm run sheets                  # dựng lại nhân vật từ sheet gốc
npm run bake fx_caibang         # dựng lại hiệu ứng chiêu của một phái (fx = đòn cơ bản, trạng thái)
python3 tools/fxview.py fx_caibang .shots/fx.png   # xem từng khung hiệu ứng
```

`.claude/skills` chép từ [awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) (Apache-2.0, bản `1963ef1`), chỉ dùng khi phát triển. Nguồn gốc hình và chữ ghi ở `assets/asset-manifest.json`.
