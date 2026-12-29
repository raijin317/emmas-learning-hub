# STATE - Emma's Learning Hub
Cập nhật: 2026-12-29 21:14 | Ghi bởi: Raijin

## Vị trí
- Repo: D:\Project_Workspace\GitHub\emmas-learning-hub (remote origin: github.com/raijin317/emmas-learning-hub, nhánh main)
- Giai đoạn: Phase 1 đến 6 đã nghiệm thu (Phase 5 và 6 ngày 2026-12-29) | Trạng thái: CHỜ NỘI DUNG từ người dùng để soạn bài chính thức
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
| 6.7 | npm run check đạt 2 lần liên tiếp (735 test, 178 test bấm thử); root-reviewer vòng 2 ĐẠT; sổ sách | Xong |

## Đã xong
Phase 1 đến 6, đã nghiệm thu. Ngày 2026-12-29 đã xóa cả 15 bài minh họa theo yêu cầu: thư viện đang trống, chờ bài chính thức. Lấy lại bài cũ: git, commit 2c9c8c8. Chi tiết và kết quả kiểm tra ở docs/PROGRESS.md.

## Nếu bị ngắt giữa chừng
- Commit ổn định gần nhất: xem git log, commit mới nhất
- Lịch sử vòng 1 và 2 của prototype (3 commit, mới nhất d503a6a) chỉ có ở D:\Project_Workspace\00_Claude_Code\emmas-learning-hub. Không xóa thư mục đó khi người dùng chưa quyết định.

## Đang chờ người dùng
- Trình tự các vần cho tiền tiểu học; mục lục và nội dung bài chính thức (sau khi website hoàn thiện)
- Bài nháp: người dùng không chọn nới test, giữ tests/library.test.ts như cũ (mọi bài trong library/ phải đạt). Gặp bài nháp thì hỏi người dùng trước khi xóa
- Push lên GitHub: người dùng tự làm, Raijin không push
- Lát 2.5 (deploy thử): người dùng chọn CHƯA LÀM ngày 2026-12-29, không tự bắt đầu. Khi làm cần tài khoản Cloudflare và người dùng đồng ý riêng. Việc phải làm: tạo D1, khóa bí mật, library:publish, giới hạn số lần gọi /api/login
