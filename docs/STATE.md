# STATE - Emma's Learning Hub
Cập nhật: 2026-12-29 17:22 | Ghi bởi: Raijin

## Vị trí
- Repo: D:\Project_Workspace\GitHub\emmas-learning-hub (remote origin: github.com/raijin317/emmas-learning-hub, nhánh main)
- Giai đoạn: Phase 5 (nội dung) | Trạng thái: CHỜ NGHIỆM THU. Phase 1, 2 (2.1 đến 2.4), 3 và 4 đã nghiệm thu
- Người dùng chưa cho số hạn mức: làm từng lát, commit và ghi STATE sau mỗi lát

## Phase 5: yêu cầu và cách làm (không đổi cấu trúc database, không thêm thư viện)
- Yêu cầu gốc: rule nội dung và skill "create-lesson" trong .claude/; skill nhận môn, chương trình, chủ đề, số bài; soạn, tự kiểm tra, tự đặt đúng thư mục, validate rồi sync; cuối cùng báo số bài đã lên, số bài draft kèm lý do, đường dẫn. Trùng mã bài thì hỏi: cập nhật hay tạo mới
- Dùng chính skill tạo 6 bài mẫu MỚI: 2 Toán, 2 Tiếng Anh, 2 Tiếng Việt (1 tiền tiểu học, 1 lớp 1 có đoạn văn và câu hỏi). Tên bài lấy từ danh sách trong bản mẫu (prototype/js/data.js), chỉ dùng hình đã có
- Test không được phụ thuộc bài trong library/: soạn thêm bài thì npm run check vẫn phải đạt

| Lát | Nội dung | Trạng thái |
|---|---|---|
| 5.1a | Test dùng bộ bài cố định riêng (tests/library); test chơi hết mọi bài trong library/ (tests/e2e/lessons.spec.ts) | XONG |
| 5.1b | lesson:read đọc Word, Excel, PowerPoint; lesson:kit in thông tin để soạn; sums.ts tính lại phép tính trong bài | XONG, đã thử với file do Office thật tạo ra |
| 5.1c | .claude/rules/content.md, .claude/skills/create-lesson | XONG |
| 5.2 | Sáu bài mẫu. Từ file, giao root-builder làm theo skill: math-g1-scale, en-g1-colours. Từ mô tả, Raijin làm: math-g1-more, en-g1-toys, vi-pre-rain, vi-g1-kite | XONG, đã đưa vào database trên máy |
| 5.3 | Test toàn luồng (tests/e2e/whole.spec.ts, có server và thư viện riêng ở cổng 8789), tài liệu. root-reviewer 2 vòng đều chưa đạt; đã sửa các lỗi của vòng 2, chưa có thẩm định lần 3. Bản cuối: npm run check đạt 2 lần liên tiếp, 547 test và 121 test bấm thử. Deploy chính thức: CHƯA được duyệt | XONG |

## Đã xong
Phase 1, 2, 3 và 4. Chi tiết và kết quả kiểm tra ở docs/PROGRESS.md.

## Nếu bị ngắt giữa chừng
- Commit ổn định gần nhất: xem git log, commit mới nhất
- Lịch sử vòng 1 và 2 của prototype (3 commit, mới nhất d503a6a) chỉ có ở D:\Project_Workspace\00_Claude_Code\emmas-learning-hub. Không xóa thư mục đó khi người dùng chưa quyết định.

## Đang chờ người dùng
- Nghiệm thu Phase 5. Không tự sang việc khác
- Có cho phép còn bài nháp trong library/ mà npm run check vẫn đạt không (nới test tests/library.test.ts: chỉ báo lỗi khi bài ghi published)
- Push các commit lên GitHub
- Lát 2.5 (deploy thử): cần tài khoản Cloudflare và người dùng đồng ý riêng. Việc phải làm: tạo D1, khóa bí mật, library:publish, giới hạn số lần gọi /api/login
