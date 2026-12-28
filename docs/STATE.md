# STATE - Emma's Learning Hub
Cập nhật: 2026-12-28 23:09 | Ghi bởi: Raijin

## Vị trí
- Repo: D:\Project_Workspace\GitHub\emmas-learning-hub (remote origin: github.com/raijin317/emmas-learning-hub, nhánh main)
- Bước root-new: Đã qua Cổng duyệt 3 (người dùng duyệt Phase 1 ngày 2026-12-28, gộp Cổng 2 và 3)
- Giai đoạn: Phase 2, lát 2.1 đến 2.4 xong và đã thẩm định ĐẠT | Trạng thái: CHỜ NGHIỆM THU, chờ đồng ý làm lát 2.5

## Quyết định vòng 3 (người dùng chốt 2026-12-27)
- Hình chibi: vẽ bằng SVG có chuyển động ngay trong code. Thay cho hướng skill "ve-chibi-hoat-hinh" + Canva, nên việc đó KHÔNG còn bị chặn.
- Bài học: 3 bài học được, mỗi môn 1 bài (Phiên chợ của bà, Đi đò trên hồ, Animals on the farm).
- Hình đại diện của trang: cỏ 4 lá.

## Đã xong
1. Bộ hình SVG, màn học sinh, trình phát bài, 3 bài học, Tủ cúp, bốn trang phụ huynh
2. root-reviewer lần 1: CHƯA ĐẠT, 15 lỗi, không có lỗi chặn. Đã vá cả 15 (2026-12-27 19:35)
3. Chuyển sang repo mới (2026-12-28): file giống hệt bản cũ, đã thêm .gitignore, sửa README và đường dẫn
4. root-reviewer lần 2 (2026-12-28): 15 lỗi cũ đã hết; 2 lỗi nên sửa đã sửa và tự kiểm tra lại (19 lượt chơi, khu phụ huynh 44/44 ở 3 cỡ). Chi tiết ở PROGRESS.md
5. Hai góp ý của người dùng (2026-12-28): đọc trọn vật cuối cùng trước lời khen; đọc câu và đọc đoạn bấm tiếp được ngay. Đã kiểm tra, gồm cả giọng thật của Edge
6. Xóa phần đánh vần không dùng (spelling.js, spelling.test.js); ba bài vẫn chơi hết, không lỗi
7. Cài 11 công cụ (package.json, package-lock.json, .npmrc tắt script khi cài); đánh giá Cloudflare ở PLAN.md mục 14

## Phase 2 đã xong
- 2.1 Khung project, CLAUDE.md, docs/PROCESS.md, lệnh dev/lint/test
- 2.2 Database (apps/api/migrations/0001_init.sql), lệnh create-parent
- 2.3 Đăng nhập, khóa 15 phút, phân quyền theo gia đình; màn chọn vai trò và đăng nhập
- Kiểm tra: 39 test server, 12 test bấm thử, 6 lần phá code đều bị test bắt

- 2.4 Schema, luật kiểm tra bài, đối chiếu từ đã học, đồng bộ vào database trên máy, 3 bài mẫu dạng dữ liệu, lệnh demo. 112 test, 13 test bấm thử

## Kiểm tra cuối Phase 2 (xong)
- [x] npm run check 2 lần liên tiếp: 112 test, 13 test bấm thử, đều qua
- [x] Thử truy cập trái quyền trên mọi đường dẫn server: 107 kiểu, 0 lọt
- [x] root-reviewer vòng 1: CHƯA ĐẠT. Phân quyền và đăng nhập đạt, không có lỗi chặn; 8 lỗi nên sửa ở kiểm tra bài, đồng bộ và test
- [x] Sửa 8 lỗi: đổi nhầm tên thư mục làm gỡ bài (sync.ts); prompt.image của game; hai cặp nối cùng hình; 2–4 câu hiểu bài, lựa chọn có hình; đếm sai từ và câu; truy vấn thiếu family_id; test chưa thử sai môn; lesson.json là null
- [x] Sửa lỗi nhỏ: mật khẩu bị cắt khoảng trắng, trùng mã bài, đếm bài đã gỡ, café, hòa/hoà, chữ dấu tách rời, luật chưa có test
- [x] Phá thử 81 chỗ trong luật kiểm tra bài, đồng bộ và server: test phát hiện cả 81
- [x] Chạy lại trên bản đã sửa: npm run check 2 lần đều qua (142 test, 13 test bấm thử); 107 kiểu truy cập trái quyền, 0 lọt
- [x] root-reviewer vòng 2 (vòng cuối): ĐẠT. Đã sửa thêm các lỗi nhỏ, npm run check 2 lần đều qua (150 test, 13 test bấm thử)
- [x] Cập nhật PLAN, PROGRESS, README, PROJECTS

## Nếu bị ngắt giữa chừng
- Commit ổn định gần nhất: xem git log, commit mới nhất
- Lịch sử vòng 1 và 2 của prototype (3 commit, mới nhất d503a6a) chỉ có ở D:\Project_Workspace\00_Claude_Code\emmas-learning-hub. Không xóa thư mục đó khi người dùng chưa quyết định.

## Đang chờ người dùng
- Nghiệm thu lát 2.1 đến 2.4
- Lát 2.5 (deploy thử): cần tài khoản Cloudflare và người dùng đồng ý riêng. Việc phải làm: tạo D1, khóa bí mật, library:publish, giới hạn số lần gọi /api/login
- Có giới hạn số lần đoán mật khẩu của bé theo ngày không (BACKLOG)
