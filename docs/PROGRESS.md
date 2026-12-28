# Tiến độ: Emma's Learning Hub

Cập nhật: 2026-12-29 00:59

| Phase | Trạng thái |
|---|---|
| 0. Làm rõ | Xong |
| 1. Kế hoạch và prototype | **Xong, bạn duyệt ngày 2026-12-28** |
| 2. Nền tảng | **Lát 2.1 đến 2.4 xong, bạn duyệt ngày 2026-12-28.** Lát 2.5 (deploy thử) chờ bạn đồng ý riêng |
| 3. Giao diện học sinh | **Lát 3.1 đến 3.6 xong, chờ bạn nghiệm thu** |
| 4. Giao diện phụ huynh | Chưa bắt đầu |
| 5. Skill create-lesson và 6 bài mẫu | Chưa bắt đầu |
| Sau Phase 5: 7 khuôn game còn lại | Chưa bắt đầu |

## Quyết định đã chốt (2026-12-27)
- Chạy trên Cloudflare, học qua internet bằng iPad/iPhone, Android và Windows.
- 2–5 gia đình, tối đa 15 bé. Dữ liệu tách theo gia đình.
- Hồ sơ học sinh chỉ gồm tên và tuổi. Bỏ trường "cấp học".
- Thiết kế 10 khuôn game, xây 3 khuôn trước. Hai game của mỗi bài bốc ngẫu nhiên lúc soạn rồi giữ cố định.
- Project nằm ở repo `GitHub/emmas-learning-hub` (chuyển từ `00_Claude_Code/emmas-learning-hub` ngày 2026-12-28). Không chép code từ các project cũ.

### Chốt thêm ở vòng 1 (2026-12-27)
- Tiếng Việt tiền tiểu học và lớp 1: đọc trơn từ → đọc câu → đọc đoạn văn → hiểu nội dung. Bỏ đánh vần.
- Mật khẩu lưu theo cách nhẹ, vừa gói Cloudflare miễn phí.
- Bài học soạn từ file (ảnh, PDF, Word, Excel, PowerPoint) hoặc từ mô tả.
- Giữ avatar con vật. Ngưỡng báo cáo 80%, 60%, tối thiểu 8 câu.
- Phong cách theo `emma_english_dashboard`: màu tươi, con đường bài học, điểm luyện tập xen kẽ.

### Yêu cầu vòng 2 (2026-12-27)
- Thêm Trophies; bốn trang phụ huynh Trang chủ, Các con, Thư viện, Cài đặt; phong cách phụ huynh theo `emma_english_dashboard`; vẽ lại hình kiểu chibi Việt Nam.
- Làm mẫu trước, chỉ triển khai toàn bộ sau khi bạn đồng ý.

### Yêu cầu vòng 3 (2026-12-27)
- Làm lại giao diện và hình ảnh của prototype, gồm cả các bài học: thân thiện với trẻ em, phụ huynh cũng thấy dễ thương và dễ dùng, có hình chuyển động đi kèm chữ, hình đại diện của trang là cỏ 4 lá.
- Bạn chọn: vẽ hình chibi bằng SVG ngay trong code (không dùng skill ngoài, không dùng Canva); dựng ba bài học được, mỗi môn một bài.

### Vòng 3 đã làm
- **Bộ hình SVG có chuyển động**, không cần thư viện: `prototype/js/art.js` (nét vẽ chung, bạn Cỏ, icon), `cast.js` (người, con vật), `things.js` (đồ vật, cây cối), `scenes.js` (16 ảnh bìa, 4 cảnh lớn, đồng cỏ), `prototype/motion.css` (chuyển động).
- **Cỏ 4 lá:** `clover.svg`, `clover-180.png`, `clover-512.png` cho icon trang; bạn Cỏ; dấu tiến độ bài học; "Vườn kỹ năng" trong báo cáo.
- **Ba bài học** trong `prototype/js/content.js`: Phiên chợ của bà (Toán), Đi đò trên hồ (Tiếng Việt), Animals on the farm (Tiếng Anh, bài mới). Mỗi bài 8 chặng.
- **Phần phụ huynh:** bốn trang vẽ lại theo cùng phong cách.
- Dữ liệu giả lưu ở khóa mới, nên trình duyệt đã mở bản cũ sẽ bắt đầu lại từ dữ liệu mẫu.

### Đã kiểm tra ở vòng 3 (Edge, bấm tự động)
- Chơi hết ba bài ở 375, 768, 1440px bằng chuột giả lập, gồm trả lời sai trước, kéo thả, chạm chặng chưa tới, tải lại trang giữa bài, học lại, xem trước. Không lỗi JavaScript, không tràn ngang, không nút nào bị che, nút phần học sinh từ 48px.
- Bài thứ 7 của Bi trao cúp thứ hai, màn cúp của bài Tiếng Anh dùng tiếng Anh. Học lại không trao trùng. Xem trước không lưu gì.
- Khu phụ huynh: lọc theo môn và 4 ô lọc, thêm và bỏ một bài, thêm nhiều bài cho hai bé, đổi tốc độ đọc, trạng thái chưa có bài, đăng nhập sai tên.
- Tab và bài Tiếng Anh không còn chữ tiếng Việt, kể cả nhãn cho trình đọc màn hình.
- Chơi hai bài Tiếng Việt và Tiếng Anh với giọng đọc thật của Edge đang bật: chạy hết bài, không treo. Raijin không nghe được nên chưa đánh giá chất lượng giọng.
- Lỗi tìm thấy và đã sửa: bao gạo trên thuyền bị thân thuyền che nên không lấy xuống được; màn về đích Tiếng Anh trên điện thoại bị cắt mất một con vật; nhãn tên che mặt con vật; hình cao tràn khung ở khu phụ huynh; thông báo che nút khi đang chọn nhiều bài trên điện thoại.

### Thẩm định vòng 3 (2026-12-28)
- **Lần 1: chưa đạt**, 15 lỗi, không có lỗi chặn. Đã sửa hết, lần 2 xác nhận cả 15 đã hết.
- **Lần 2: chưa đạt** vì 2 lỗi nên sửa. Raijin đã sửa và tự kiểm tra lại; không thẩm định lần 3 vì quy trình giới hạn 2 lần.
  - Ở lượt 2 và 3 của game thuyền, nút nghe màu vàng vẫn đọc đề của lượt 1. Nay đọc đúng đề đang hiện.
  - Học lại một bài bị cộng dồn vào "Vườn kỹ năng". Nay mỗi bài chỉ tính lần học gần nhất.
- **Sửa thêm trên màn hình nhỏ:** nút "Cho thuyền chạy" hiện đủ ở mọi cỡ từ 320px; thuyền không còn bị cắt; điện thoại cầm ngang có bố cục riêng cho game thuyền; hộp nhận cúp và thẻ đăng nhập hiện trọn; gợi ý cũ biến mất khi bé đổi rổ.
- **Kiểm tra trên bản cuối (Edge, bấm tự động):** 19 lượt chơi hết bài, gồm ba bài ở 320, 375, 768, 1024, 1440px và 800x360; khu phụ huynh 44/44 ở ba cỡ; 12 trang ở 6 cỡ; bàn phím, trạng thái lưu, giọng đọc giả lập. Không lỗi JavaScript, không tràn ngang.
- **Cần có test tự động khi viết code chính thức** (PLAN.md mục 14): thoát giữa chặng không ghi trùng câu; học lại không cộng dồn; nút nghe đọc đúng đề của từng lượt; cúp không trao trùng.

### Góp ý của bạn sau khi xem vòng 3 (2026-12-28)
- **Đối tượng cuối cùng không được đọc:** lời khen phát ngay nên thay luôn hoặc cắt ngang tiếng của vật cuối. Lỗi có ở hái cam, ếch nhảy, tìm trong tranh, xếp câu và nối cặp, ở cả ba bài. Nay lời khen và gợi ý chờ đọc xong vật bé vừa chạm. Cặp cuối của trò nối cặp cũng được đọc kết quả trước lời khen chung.
- **Game thuyền:** lượt sau chờ lời khen của lượt trước đọc xong mới bắt đầu.
- **Đọc câu và đọc đoạn, Tiếng Việt và Tiếng Anh:** bấm "Câu tiếp" và "Đi tiếp" được ngay, không phải nghe xong. Ở đọc câu, nút "Đi tiếp" cuối trang mở khi bé tới câu cuối. Lời khen "đã đọc xong" chỉ hiện khi bé nghe đủ các câu. Chuyển đi giữa chừng thì tiếng đọc cũ dừng hẳn.
- **Đã kiểm tra (Edge, bấm tự động):** trước khi sửa, 12/12 tình huống "vật cuối" bị lỗi; sau khi sửa, không còn tình huống nào. 30/30 bước thử bấm tiếp đạt. Chơi hết ba bài 11 lượt ở 320, 375, 1024, 1440px: không lỗi. Thử với giọng thật của Edge ở 4 dạng bài: vật cuối và lời khen đều đọc trọn.

### Vòng 2 đã làm
- `prototype/js/trophies.js`: Tủ cúp, màn nhận cúp, cách tính cúp từ bài đã học xong.
- `prototype/js/parent-home.js`: Trang chủ phụ huynh. Menu mới có đủ bốn trang; Các con, Thư viện, Cài đặt vẫn dùng nội dung cũ.
- `prototype/samples.css`: kiểu dáng của hai trang mẫu và menu.
- Dữ liệu giả của Bi có thêm 3 bài đã học để xem được cúp.

### Đã kiểm tra ở vòng 2 (Edge, bấm tự động)
- Trang chủ và Tủ cúp ở 375, 768, 1440px: không lỗi JavaScript, không tràn ngang, nút từ 48px.
- Học hết bài Toán ở cả ba cỡ: cúp thứ hai được trao. Học lại, xem trước, thoát giữa chừng, tải lại trang: không trao trùng, không mất cúp.
- Bài Tiếng Việt ở 375px, thêm bài, thêm nhiều bài, xem trước, giọng đọc: vẫn chạy như trước.

## Phase 1 đã làm
- `docs/PLAN.md`: kế hoạch đầy đủ. Đầu file có bảng thay đổi vòng 1, mục 15 là những điều cần duyệt.
- `prototype/`: thiết kế lại phần học sinh; phần phụ huynh đổi màu, thêm trang Giọng đọc và nguồn soạn bài; thêm trang so sánh font.

### Đã kiểm tra ở vòng 1 (Edge, bấm tự động)
- Học hết bài Toán (8 điểm dừng, 2 game) và bài Tiếng Việt (8 điểm dừng) ở 375, 768, 1440px, gồm trả lời sai, kéo thả, chạm điểm chưa tới. Không lỗi JavaScript, không tràn ngang, nút phần học sinh từ 48px.
- Kết quả vào báo cáo đúng bé; xem trước không lưu kết quả; thêm bài cho Na thì chỉ Na thấy; thêm nhiều bài cho cả hai bé.
- Tab Tiếng Anh không còn chữ tiếng Việt trong giao diện.
- Máy chủ thử: phục vụ đúng file prototype, chặn truy cập ra ngoài thư mục.

### Chưa kiểm tra được
- **Chất lượng giọng đọc**: cần bạn nghe ở trang Giọng đọc.
- iPad và Android thật.
- Đọc file Word, Excel, PowerPoint thật của bạn: thử ở đầu Phase 5.
- Độ dài văn bản lớp 2–5 theo chương trình: chưa lấy được văn bản gốc.

### Giới hạn của prototype
- Ba bài học được: Phiên chợ của bà, Đi đò trên hồ, Animals on the farm. 13 bài khác chỉ có ảnh bìa trên con đường và trong thư viện.
- Đăng nhập là giả. Dữ liệu lưu trong trình duyệt đang mở.
- Điện thoại cầm ngang: ngoài game thuyền, bé phải cuộn trang để thấy hết nút ở nhiều màn. Điện thoại 320px cũng phải cuộn ở màn xếp câu và đọc đoạn.
- Font lấy từ Google Fonts khi có mạng. Bản thật sẽ chứa font trong website.

## Việc tiếp theo
1. Bạn duyệt 7 thư viện chạy trên website thật (PLAN.md mục 14, phần "Cần cài ở Phase 2").
2. Phase 2, lát 2.1: khởi tạo project.

## Phase 2 (2026-12-28)
- **2.1 Khung project:** React, Hono, D1 chạy trên máy như trên Cloudflare; CLAUDE.md, PROCESS.md.
- **2.2 Database:** đủ các bảng ở PLAN mục 4; lệnh `create-parent`.
- **2.3 Đăng nhập, phân quyền:** khóa 15 phút sau 5 lần sai; dữ liệu tách theo gia đình; màn chọn vai trò và đăng nhập.
- **2.4 Kho bài học:** luật kiểm tra bài, đối chiếu từ đã học, đồng bộ vào database trên máy; ba bài mẫu dạng dữ liệu trong `library/`; lệnh `demo`.

### Đã kiểm tra trên bản cuối
- `npm run check` 2 lần liên tiếp: 150 test, 13 test bấm thử, đều qua. Màn hình 320, 375, 768, 1440px: không tràn ngang, nút từ 48px.
- 107 kiểu truy cập trái quyền vào server: không kiểu nào lọt.
- Cố tình phá 82 chỗ trong luật kiểm tra bài, đồng bộ và server: test phát hiện cả 82.
- root-reviewer vòng 1: chưa đạt, 8 lỗi nên sửa, không có lỗi chặn. Vòng 2: **đạt**. Sau vòng 2, Raijin sửa thêm các lỗi nhỏ và tự kiểm tra lại, không thẩm định lần 3 vì quy trình giới hạn 2 lần.

### Chưa kiểm tra
- Cloudflare thật, iPad, Android. Cookie đăng nhập chỉ chạy qua https, nên chưa đăng nhập được từ iPad vào bản trên máy.
- Tên riêng có dấu như "José" trong bài Tiếng Anh vẫn bị từ chối.

## Phase 3: giao diện học sinh (2026-12-28 và 29)

### Đã làm
- **Trang chủ của bé, con đường trong bài, Tủ cúp, màn nhận cúp** theo đúng bản mẫu đã duyệt, nay dùng dữ liệu thật.
- **Đủ các dạng bài:** 5 dạng luyện tập, 3 dạng học Toán, xem tranh, đọc từ, đọc câu, đọc đoạn văn, câu hỏi hiểu bài, nói với bố mẹ, và 3 khuôn game (chở thuyền, thắp đèn, bắc cầu).
- **Lưu tiến độ:** thoát giữa chừng, tải lại trang hoặc đổi máy đều học tiếp đúng chỗ. Mất mạng vẫn học được, có mạng thì tự gửi.
- **Giọng đọc:** file thu âm trước, rồi đến giọng của máy. Máy không có giọng thì báo rõ và bài vẫn học được.
- **Thêm bài mẫu thứ 4, "Câu đủ 10 con cá" (Toán lớp 1).** Ba bài đã duyệt không bài nào có game bắc cầu, nên cần bài này để xem được game đó. Tên bài lấy từ danh sách trong bản mẫu.

### Đã kiểm tra
- Chơi hết cả 4 bài ở 320, 375, 768 và 1440px, lần nào cũng trả lời sai trước. Không lỗi, không tràn ngang, nút từ 48px.
- Chơi thêm ở điện thoại cầm ngang, iPad cầm ngang, và khi hình đang chuyển động.
- Một bài thử nhồi đầy mức tối đa (số đến 20, 6 cặp nối, từ và câu dài) không bị cắt chữ ở 4 cỡ màn hình. Nhờ bài này đã sửa 5 chỗ bị chật.
- Lưu tiến độ: thoát giữa chặng, tải lại, mất mạng, đóng trang khi mất mạng, hai anh em dùng chung máy, học lại bài cũ. Không mất câu nào, không ghi trùng, cúp không trao hai lần.
- root-reviewer vòng 1: **chưa đạt**, không có lỗi chặn, 4 lỗi nên sửa và 6 lỗi nhỏ. Đã sửa cả 10, mỗi lỗi có test riêng (trừ câu chữ của bài). Bốn lỗi nên sửa là:
  - gợi ý sai ở lượt 3 của game bắc cầu;
  - hai tab cùng một bài ghi đè nhau khi mất mạng;
  - máy có đồng hồ chậm bị mất tiến độ khi học lại bài cũ;
  - mạng treo lúc lưu làm kẹt màn hình và có thể đăng xuất nhầm bé khác.
- Kiểm tra toàn bộ sau khi sửa: lượt đầu không đạt. Có 1 lỗi thật (file thu âm bị thiếu thì giọng máy đọc câu đó hai lần) và 3 chỗ sai trong test. Đã sửa hết. Sau đó `npm run check` đạt 2 lần liên tiếp: 223 test, 53 test bấm thử.
- root-reviewer vòng 2: 10 lỗi cũ đã hết, nhưng **vẫn chưa đạt** vì có 2 lỗi nên sửa và 3 lỗi nhỏ, không có lỗi chặn. Đã sửa cả 5:
  - bài mở sẵn ở máy hoặc tab thứ hai, bấm bắt đầu thì che mất tiến độ đang có;
  - phần trình duyệt đối chiếu mã của bé chưa có test;
  - mạng chậm có thể trả về bản cũ ngay sau khi lưu;
  - phụ huynh đăng nhập ở tab khác thì bé thấy báo lỗi mạng sai;
  - trình duyệt hết chỗ lưu thì các chặng sau không được gửi.
- **Chưa có thẩm định độc lập lần 3** cho phần sửa sau vòng 2, vì quy trình giới hạn 2 vòng. Raijin tự kiểm tra: chạy lại script của người thẩm định, thấy hết mất tiến độ (hai tab giữ đủ 4 chặng, hai máy giữ đủ 7 chặng); bỏ thử từng phần sửa ở trình duyệt thì test báo lỗi cả 5 lần.
- Trên bản cuối: `npm run check` đạt 2 lần liên tiếp: 228 test, 56 test bấm thử.
- Trên bản cuối: tấn công thử từ ngoài 195 lượt, không lượt nào lọt. Cố ý làm hỏng 109 chỗ trong phần lưu tiến độ, test bắt được 108; chỗ còn lại không làm thay đổi kết quả. Các bộ thử này là công cụ tạm, không nằm trong repo.
- Giọng tiếng Anh thật của Edge đọc hết một bài, không treo.

### Chưa kiểm tra
- Giọng tiếng Việt thật (bản Edge do công cụ test mở không có), chất lượng giọng, iPad, iPhone, Android, và Cloudflare thật.
- Máy sai giờ trong lúc mất mạng rồi tự chỉnh lại đúng trước khi gửi: server không biết giờ từng sai nên có thể ghi sai giờ học.
