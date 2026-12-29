# STATE - Emma's Learning Hub
Cập nhật: 2026-12-29 09:05 | Ghi bởi: Raijin

## Vị trí
- Repo: D:\Project_Workspace\GitHub\emmas-learning-hub (remote origin: github.com/raijin317/emmas-learning-hub, nhánh main)
- Giai đoạn: Phase 4 (khu phụ huynh) | Trạng thái: XONG TRÊN MÁY, CHỜ NGƯỜI DÙNG NGHIỆM THU. npm run check đạt 2 lần liên tiếp (397 test, 98 test bấm thử), tấn công thử 709 lượt không lọt, root-reviewer vòng 2 ĐẠT. Phase 1, 2 (2.1 đến 2.4) và 3 đã được nghiệm thu; Phase 3 nghiệm thu 2026-12-29. KHÔNG bắt đầu Phase 5 khi chưa nghiệm thu Phase 4
- Người dùng chưa cho số hạn mức: làm từng lát, commit và ghi STATE sau mỗi lát

## Phase 4: cách làm (không đổi cấu trúc database, không thêm thư viện)
- Yêu cầu gốc của người dùng về sửa bài: tiêu đề, mô tả, lời hướng dẫn, nội dung câu hỏi, đáp án, ẩn/hiện hoạt động; bản sửa lưu riêng, có nút khôi phục bản gốc; bài gốc có bản mới thì phụ huynh chọn dùng bản mới hay giữ bản của mình
- Server: apps/api/src/parent.ts (học sinh, tài khoản, thêm bài, sửa bài, báo cáo), packages/content/src/edits.ts (bản sửa, dùng chung server và web)
- Web: apps/web/src/parent (khung, Trang chủ, Các con, Thư viện, Cài đặt, sửa bài), theo prototype/js/parent.js và parent-home.js

| Lát | Trạng thái |
|---|---|
| 4.1 Quản lý học sinh, tài khoản | XONG 2026-12-29 |
| 4.2 Thư viện, thêm bài, xem trước | XONG 2026-12-29 |
| 4.3 Sửa bài, khôi phục | XONG 2026-12-29 |
| 4.4 Giọng đọc từng bé | XONG 2026-12-29 |
| 4.5 Báo cáo, trang chủ phụ huynh | XONG 2026-12-29 |

### Thẩm định
Vòng 1 chưa đạt (15 lỗi, 2 nghi ngờ), vòng 2 đạt (thêm 4 lỗi). Đã sửa hết kèm test. Chi tiết ở docs/PROGRESS.md, mục Phase 4.

## Quyết định vòng 3 (người dùng chốt 2026-12-27)
- Hình chibi: vẽ bằng SVG có chuyển động ngay trong code. Thay cho hướng skill "ve-chibi-hoat-hinh" + Canva, nên việc đó KHÔNG còn bị chặn.
- Bài học: 3 bài học được, mỗi môn 1 bài (Phiên chợ của bà, Đi đò trên hồ, Animals on the farm).
- Hình đại diện của trang: cỏ 4 lá.

## Đã xong
Phase 1, 2, 3 và 4. Chi tiết và kết quả kiểm tra ở docs/PROGRESS.md.

## Nếu bị ngắt giữa chừng
- Commit ổn định gần nhất: xem git log, commit mới nhất
- Lịch sử vòng 1 và 2 của prototype (3 commit, mới nhất d503a6a) chỉ có ở D:\Project_Workspace\00_Claude_Code\emmas-learning-hub. Không xóa thư mục đó khi người dùng chưa quyết định.

## Đang chờ người dùng
- Lát 2.5 (deploy thử): cần tài khoản Cloudflare và người dùng đồng ý riêng. Việc phải làm: tạo D1, khóa bí mật, library:publish, giới hạn số lần gọi /api/login
- Có giới hạn số lần đoán mật khẩu của bé theo ngày không (BACKLOG)
