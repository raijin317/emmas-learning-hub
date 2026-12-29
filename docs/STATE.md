# STATE - Emma's Learning Hub
Cập nhật: 2026-12-29 08:31 | Ghi bởi: Raijin

## Vị trí
- Repo: D:\Project_Workspace\GitHub\emmas-learning-hub (remote origin: github.com/raijin317/emmas-learning-hub, nhánh main)
- Giai đoạn: Phase 4 (khu phụ huynh) | Trạng thái: 5 lát đã xong, ĐANG KIỂM TRA CUỐI PHASE. Đã xong: npm run check lượt 1 (366 test, 93 test bấm thử), tấn công thử 697 lượt không lọt, xem ảnh chụp. Còn: root-reviewer (tối đa 2 vòng), sửa lỗi, npm run check 2 lần liên tiếp trên bản cuối, ghi PROGRESS và PROJECTS.md. Phase 1, 2 (2.1 đến 2.4) và 3 đã được nghiệm thu; Phase 3 nghiệm thu 2026-12-29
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

### Thẩm định vòng 1 (2026-12-29): CHƯA ĐẠT. Đã sửa cả 15 lỗi và 2 nghi ngờ, mỗi lỗi có test. Commit ee6dd37: 386 test, 98 test bấm thử đạt; tấn công thử 709 lượt không lọt. Vòng 2 (vòng cuối): ĐẠT, thêm 2 lỗi nên sửa và 2 lỗi nhỏ, đã sửa cả 4 kèm test. Bước tiếp: npm run check 2 lần liên tiếp, ghi PROGRESS và PROJECTS.md
- Chặn: 1 hai máy cùng sửa một bài thì mất phần sửa trước; 2 ẩn rồi khôi phục chặng làm mất dấu đã học
- Nên sửa: 3 thông báo lẫn tiếng Anh; 4 chọn giọng nhanh cho hai bé; 5 bản gốc mới tạo hai cặp nối trùng; 6 lượt học cũ mất phút trên biểu đồ
- Nhỏ: 7 học hai máy đếm thiếu phút; 8 học không mạng qua nửa đêm; 9 câu tóm tắt khi quá 180 ngày; 10 nút × hẹp khi tên dài; 11 đóng hộp khi đang tạo tài khoản; 12 bài gốc đổi khi đang gõ; 13 mảnh kéo thả dài tràn ô; 14 lọc bộ bài không theo môn; 15 tên 40 chữ viết liền làm tràn ngang
- Nghi ngờ: 20 câu gần nhất cùng một bài; lựa chọn có lời đọc riêng

## Quyết định vòng 3 (người dùng chốt 2026-12-27)
- Hình chibi: vẽ bằng SVG có chuyển động ngay trong code. Thay cho hướng skill "ve-chibi-hoat-hinh" + Canva, nên việc đó KHÔNG còn bị chặn.
- Bài học: 3 bài học được, mỗi môn 1 bài (Phiên chợ của bà, Đi đò trên hồ, Animals on the farm).
- Hình đại diện của trang: cỏ 4 lá.

## Đã xong
Phase 1, 2 và 3. Chi tiết và kết quả kiểm tra ở docs/PROGRESS.md.

## Nếu bị ngắt giữa chừng
- Commit ổn định gần nhất: xem git log, commit mới nhất
- Lịch sử vòng 1 và 2 của prototype (3 commit, mới nhất d503a6a) chỉ có ở D:\Project_Workspace\00_Claude_Code\emmas-learning-hub. Không xóa thư mục đó khi người dùng chưa quyết định.

## Đang chờ người dùng
- Lát 2.5 (deploy thử): cần tài khoản Cloudflare và người dùng đồng ý riêng. Việc phải làm: tạo D1, khóa bí mật, library:publish, giới hạn số lần gọi /api/login
- Có giới hạn số lần đoán mật khẩu của bé theo ngày không (BACKLOG)
