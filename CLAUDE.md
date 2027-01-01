# Cổ Trấn Phong Vân

For any game-development task, load the `router` skill first and follow the skill it points to.

- Game web thuần: ES modules, không bước build, không thư viện lúc chạy. Vẽ bằng WebGL2 tự viết (`src/gl`), lui về Canvas 2D (`src/render`) khi máy không hỗ trợ, mất GPU, hoặc bản đồ chưa có trong `BAN` (`src/gl/bando.js`). Ép cách vẽ: `?ve=cu`, `?ve=moi`; kiểm thử mặc định chạy `?ve=cu`. `npm start` rồi mở địa chỉ in ra.
- Mọi chữ người chơi thấy đều bằng tiếng Việt có dấu.
- `src/combat`, `src/ai`, `src/modes`, `src/data` không được đụng tới DOM: test và cân bằng chạy thẳng trong node.
- Số liệu gốc ở `src/data/base.js` và `src/data/progress.js` (trang bị, cây kỹ năng, tháp, nhiệm vụ), đọc qua `src/data/registry.js`. Thêm trường số mới thì thêm nhãn và khoảng vào `FIELD` để bảng Admin tự có ô nhập; `npm test` báo nếu thiếu.
- Hình ảnh trong `assets/sprites` và `assets/tiles` là file sinh ra. Quái: sửa `tools/bake/*.js` rồi `npm run bake <tên>`. Nhân vật: `tools/sheets.py` cắt từ `tools/sheets-goc`, chạy `npm run sheets` (Võ Đang nam, nữ và Thiên Vương nữ có bảng số đo ở `tools/nhanvat.py`). Mặt đất: `tools/tiles.py`. Tranh cảnh lớn: `tools/canh.py` tách `tools/bg-goc/*.png` thành trời, toàn cảnh, vật gần (`.webp`).
- Máy vẽ WebGL: `src/render/scene3d.js` gom người, đèn, hiệu ứng từ Scene; `src/gl/ve.js` chạy các lượt (bóng, trời, khối hình, phản chiếu, ánh sáng, nở sáng, phim); shader ở `src/gl/bong.js`; chất liệu đất sinh bằng nhiễu ở `vatlieu.js`. Mặt phẳng z = 0 trùng khít toạ độ luật chơi, đừng đổi. Hình nét ở `assets/hd`: nhân vật `HD=1.5 python3 tools/sheets.py`, quái `HD=1.5 HD_OUT=<tạm> node tools/bake/run.mjs` rồi `tools/hd.py <tạm>`, vật cảnh `tools/vat3d.py`. Normal và độ nhám của hình tự sinh trên GPU lúc tải.
- Cảnh động (mây, tuyết, khói, guồng nước) ở `src/render/canh.js`, toạ độ theo tranh gốc. Bản đồ mới: thêm vào `maps`, `LOOK` (terrain.js), `CANH`, và bí danh trong `mapKey()`. Ảnh nền thiếu thì `loadBg()` tự thử tên khác rồi vẽ nền màu.
- Công Thành (`src/modes/congthanh.js`): phe 0 là Kim, phe 1 là Tống, người chơi có thể ở phe 1 nên đừng giả định "phe ta = 0". Cổng, tháp, xe húc, soái kỳ là `kind: 'congtrinh'` (không hất, không choáng), cổng chặn qua `w.chan` trong `clampX()`; hình ở `src/render/thanh.js`. Đổi số liệu thì cho bot đánh 200 trận, mỗi phe giữ 40-60%.
- Âm thanh: `src/core/audio.js` tổng hợp nhạc (bảng `NHAC`, mỗi bản đồ một bài) và tiếng đòn theo binh khí (bảng `BK` trong scene.js). Giọng hô: `src/core/voice.js`, file ở `assets/voice`, danh sách câu ở `docs/giong-noi.md`, tạo bằng `tools/giong.py`. Giọng này chỉ dùng phi thương mại.
- Trấn (`src/modes/tran.js`) và bãi luyện (`src/modes/farm.js`) là trận "ở lại" (`G.stay()`): mở màn khác thì trận đứng chờ phía sau. Ở bãi, thưởng cất dần bằng `bank()` trong `main.js`. Bang, bot, câu nói ở `src/data/giangho.js`; giãn cách trò chuyện trong lớp `Kenh` (`src/modes/giangho.js`).
- Hiệu năng: HUD vẽ trên canvas riêng (`hctx`), chỉ vẽ lại 20 lần/giây hoặc khi bấm nút, mảnh tĩnh dựng sẵn qua `tam()`. Máy dưới 45 hình/giây suốt 4 giây thì `src/core/chatluong.js` hạ `view.muc` (1: giảm nét chữ, 2: giảm hạt và bóng). Mã vẽ hỏi `view.gon`, không hỏi thẳng `cfg.lowres`. Hạt lấy từ kho dùng lại (`hat()` trong scene.js).
- Nhân vật vẽ hai lớp: `<phái>_ao1..3` (Cái Bang có `ao1..4`; bảng bậc áo sang diện mạo là `aoOf` trong `inventory.js`) và `<phái>_vk1..5` (thêm `ride_` khi cưỡi ngựa), cùng số khung ở mọi động tác. Nga Mi luôn là nữ và luôn cầm kiếm. Bản nữ của Thiên Vương, Võ Đang thêm `_nu` sau tên phái (`look.nu`), thiếu file thì tự về bản nam. Hình nhân vật tải khi cần, không tải sẵn.
- Đòn đánh thường không được kéo nhân vật đi: `step` tối đa 10 và chỉ có tác dụng khi có địch trước mặt. Lướt chỉ ở nút Lướt và chiêu lướt.
- Choáng, đóng băng đi qua `afflict()` để ăn kháng dần (`drWin`, `dr2`, `dr3`); boss chỉ khựng.
- Nhiều dòng mã rất dài: chú thích giữa dòng phải dùng `/* */`, dùng `//` sẽ nuốt phần mã phía sau.
- Hiệu ứng chiêu: shader three.js ở `tools/bake/vfx.js`, `npm run bake fx_<phái>` xuất sprite sheet (cần Python để nén). Game chỉ phát lại bằng Canvas, không tải three.js. Đặt hiệu ứng ở `src/render/skillfx.js`; độ mạnh theo bậc vũ khí. Vùng đỏ báo đòn luôn vẽ trên hiệu ứng. Đụng tới phần vẽ thì chạy riêng `npm run e2e war` (mỗi khung dưới 16 ms khi CPU chậm 4 lần).
- Bản lưu có phiên bản (`save.js`, hiện là 3): đổi cấu trúc thì tăng `v` và viết chuyển đổi trong `clean()`, không làm mất tiến trình cũ.
- Tỷ võ và chiến trường không tính cấp, trang bị, cây kỹ năng.
- Hỏi chủ dự án trước khi thêm tính năng ngoài yêu cầu.
- Trước khi giao: `npm test`, `npm run e2e`, và `node tests/balance.mjs 200` nếu đụng tới số liệu (mỗi cặp phái giữ trong 40-60% ở mức Cao Thủ).
