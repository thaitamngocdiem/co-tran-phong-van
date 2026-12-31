# Cổ Trấn Phong Vân

Game kiếm hiệp pixel 2D nhìn ngang, chơi trên trình duyệt điện thoại (ưu tiên) và PC.

- **3 môn phái:** Thiên Vương (họa kích), Đường Môn (ám khí), Nga Mi (kiếm). Mỗi phái có combo 3 đòn và 4 chiêu.
- **3 vùng đất:** Phế Trấn, Thạch Động Thiên Phật, Cổ Tháp Ốc Đảo.
- **3 chế độ:** Đi ải (12 màn, 3 boss), Tỷ võ với bot (1v1, 3v3, 3 độ khó), Chiến trường 5v5 tranh cờ.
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
| Tự đánh | Nút Auto | T |

## Admin

Chạm 5 lần vào tên game ở màn hình đầu, hoặc F2 trên PC. Lần đầu bạn tự đặt mã PIN cho máy đó.

Thay đổi chỉ nằm trên máy bạn. Muốn mọi người chơi đều thấy: **Hệ thống → Chép**, dán vào `src/data/overrides.json`, đẩy lên `main`.

PIN chỉ ngăn người tò mò. Game không có máy chủ nên người biết code vẫn mở được bảng này, nhưng chỉ sửa được game trên máy của họ.

## Cho người sửa code

```
src/data     số liệu gốc, registry (gốc + ghi đè)
src/combat   mô phỏng trận đấu, không phụ thuộc trình duyệt
src/ai       quái, boss, bot
src/modes    đi ải, tỷ võ, chiến trường
src/render   vẽ cảnh và hiệu ứng
src/ui       HUD và menu        src/admin   bảng Admin
tools/bake   xưởng dựng sprite  tools/*.py  xử lý nền và mặt đất
```

```bash
npm test                        # test logic
npm install && npm run e2e      # chơi thử bằng thao tác thật, cần Playwright
node tests/balance.mjs 200      # cân bằng phái
node tests/progress.mjs ngami   # Auto chơi cả 12 màn
npm run bake thienvuong         # dựng lại sprite
```

`.claude/skills` chép từ [awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) (Apache-2.0, bản `1963ef1`), chỉ dùng khi phát triển. Nguồn gốc hình và chữ ghi ở `assets/asset-manifest.json`.
