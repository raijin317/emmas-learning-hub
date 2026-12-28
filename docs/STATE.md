# STATE - Emma's Learning Hub
Cập nhật: 2026-12-29 06:42 | Ghi bởi: Raijin

## Vị trí
- Repo: D:\Project_Workspace\GitHub\emmas-learning-hub (remote origin: github.com/raijin317/emmas-learning-hub, nhánh main)
- Bước root-new: Đã qua Cổng duyệt 3 (người dùng duyệt Phase 1 ngày 2026-12-28, gộp Cổng 2 và 3)
- Giai đoạn: Phase 3, lát 3.1 đến 3.6 đã viết xong và chạy được | Trạng thái: ĐANG KIỂM TRA CUỐI GIAI ĐOẠN. Phase 2 (2.1 đến 2.4) người dùng đã nghiệm thu 2026-12-28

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
- 2.1 đến 2.4 xong, root-reviewer ĐẠT, người dùng nghiệm thu. Kết quả ở PROGRESS.md. Lát 2.5 (deploy thử) CHƯA làm

## Phase 3: đã làm
- Server: apps/api/src/study.ts. GET /student/home, GET /student/lessons/:id, PUT /student/rounds/:id (gửi trọn trạng thái một lượt học, gửi lại không ghi trùng; kèm mã của bé, khác bé đang đăng nhập thì từ chối), GET /audio/:hash
- Web: apps/web/src/learn (round.ts trạng thái một lượt học, outbox.ts giữ tạm khi mất mạng, voice.ts giọng đọc, words.ts lời giao diện, trophies.ts cúp) và learn/activities (learn, reading, practice, games, finish)
- Thêm bài mẫu thứ 4 "Câu đủ 10 con cá" (library/math/grade-1/math-g1-ten) để có game bắc cầu. Phải nói rõ với người dùng khi báo cáo

## Còn lại của Phase 3
1. XONG: root-reviewer lần 1 CHƯA ĐẠT (4 lỗi nên sửa, 6 lỗi nhỏ). Đã sửa cả 10, thêm test, tấn công thử lại 195 lượt, làm hỏng thử 92 chỗ. Chi tiết ở PROGRESS.md
2. XONG: `npm run check` đạt 2 lần liền trên commit d2a6a1e: 223 test, 53 test bấm thử. Lượt chạy trước đó (babd00f) không đạt; đã sửa 1 lỗi thật và 3 chỗ sai trong test, chi tiết ở PROGRESS.md
3. root-reviewer lần 2 (lần cuối): 10 lỗi cũ đã hết, nhưng CHƯA ĐẠT vì 2 lỗi nên sửa, 3 lỗi nhỏ. Đã sửa code cả 5 và có test đơn vị; ĐANG viết test bấm thử, sau đó Raijin tự kiểm tra:
   - M1: cùng bài mở sẵn (chưa bắt đầu) ở tab hoặc máy thứ hai, bấm bắt đầu thì tạo lượt mới và che mất lượt đang học dở. Sửa: máy hỏi lại server trước khi tạo lượt; server gộp lượt lạ vào lượt đang dở
   - M2: phần trình duyệt đối chiếu mã của bé chưa có test
   - N1: mạng chậm có thể nhận bản cũ của bài ngay sau khi lưu; N2: phụ huynh đăng nhập ở tab khác thì bé thấy báo lỗi mạng sai; N3: bộ nhớ trình duyệt đầy thì chặng sau không được gửi
4. Cập nhật PROJECTS.md; commit trên máy; báo cáo và dừng chờ nghiệm thu

## Nếu bị ngắt giữa chừng
- Commit ổn định gần nhất: xem git log, commit mới nhất
- Lịch sử vòng 1 và 2 của prototype (3 commit, mới nhất d503a6a) chỉ có ở D:\Project_Workspace\00_Claude_Code\emmas-learning-hub. Không xóa thư mục đó khi người dùng chưa quyết định.

## Đang chờ người dùng
- Lát 2.5 (deploy thử): cần tài khoản Cloudflare và người dùng đồng ý riêng. Việc phải làm: tạo D1, khóa bí mật, library:publish, giới hạn số lần gọi /api/login
- Có giới hạn số lần đoán mật khẩu của bé theo ngày không (BACKLOG)
