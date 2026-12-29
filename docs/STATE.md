# STATE - Emma's Learning Hub
Cập nhật: 2026-12-29 20:15 | Ghi bởi: Raijin

## Vị trí
- Repo: D:\Project_Workspace\GitHub\emmas-learning-hub (remote origin: github.com/raijin317/emmas-learning-hub, nhánh main)
- Giai đoạn: Phase 6 (phong phú và học vần) | Trạng thái: ĐANG LÀM. Phase 1 đến 4 đã nghiệm thu. Phase 5 xong trên máy, chưa được nghiệm thu; người dùng yêu cầu bổ sung ngày 2026-12-29, làm thành Phase 6
- Người dùng chưa cho số hạn mức: làm từng lát, commit và ghi STATE sau mỗi lát

## Phase 6: yêu cầu và cách làm
Yêu cầu và các lựa chọn: docs/PLAN.md mục 14, "Phase 6". Thiết kế 7 game: mục 9.

| Lát | Nội dung | Trạng thái |
|---|---|---|
| 6.1 | Schema, luật kiểm tra, tính lại phép tính cho 7 game; lesson:kit bốc thăm dạng bài và game theo môn | Xong |
| 6.2 | Giao diện: market-stall, sort-baskets, balance-scale | Xong |
| 6.3 | Giao diện: treasure-path, odd-one-out, missing-piece, catch-by-ear | Xong |
| 6.4 | Bài minh họa 7 game trong library/ và tests/library | Xong |
| 6.5 | Học vần: dạng rhyme-cards và build-word, tô nổi vần, luật "chỉ dùng vần đã học", trình tự vần trong program.json, một bài minh họa, cập nhật skill | Xong |
| 6.6 | Xóa và khôi phục bài trên website: bảng mới removed_lessons (migration mới) | Xong |
| 6.7 | root-reviewer: vòng 1 chưa đạt (đã sửa 10 lỗi), vòng 2 ĐẠT (đã sửa 3 lỗi nhẹ). Lượt kiểm tra toàn bộ trên 7cae930 đỏ 3 test chụp ảnh trang phụ huynh: nhà thử có 87 bé nên ảnh cao 80.000 điểm ảnh, máy cạn bộ nhớ; đã chuyển các bé thử sang nhà khác. Đang chạy lại npm run check 2 lần; còn lại: sổ sách, báo cáo | Đang làm |

## Đã xong
Phase 1 đến 5 (Phase 5 chưa được nghiệm thu). Chi tiết và kết quả kiểm tra ở docs/PROGRESS.md.

## Nếu bị ngắt giữa chừng
- Commit ổn định gần nhất: xem git log, commit mới nhất
- Lịch sử vòng 1 và 2 của prototype (3 commit, mới nhất d503a6a) chỉ có ở D:\Project_Workspace\00_Claude_Code\emmas-learning-hub. Không xóa thư mục đó khi người dùng chưa quyết định.

## Đang chờ người dùng
- Nghiệm thu Phase 5
- Trình tự các vần cho tiền tiểu học; mục lục và nội dung bài chính thức (sau khi website hoàn thiện)
- Có cho phép còn bài nháp trong library/ mà npm run check vẫn đạt không (nới test tests/library.test.ts: chỉ báo lỗi khi bài ghi published)
- Push các commit lên GitHub
- Lát 2.5 (deploy thử): cần tài khoản Cloudflare và người dùng đồng ý riêng. Việc phải làm: tạo D1, khóa bí mật, library:publish, giới hạn số lần gọi /api/login
