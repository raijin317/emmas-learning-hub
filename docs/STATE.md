# STATE - Emma's Learning Hub
Cập nhật: 2026-12-30 00:08 | Ghi bởi: Raijin

## Vị trí
- Repo: D:\Project_Workspace\GitHub\emmas-learning-hub (remote origin: github.com/raijin317/emmas-learning-hub, nhánh main)
- Giai đoạn: Phase 1 đến 6 đã nghiệm thu (Phase 5 và 6 ngày 2026-12-29) | Trạng thái: Bài 1 và Bài 2 đã nghiệm thu; Bài 3, 4, 5 đã vào thư viện trên máy, **CHỜ người dùng nghiệm thu**
- Người dùng chưa cho số hạn mức: làm từng lát, commit và ghi STATE sau mỗi lát

## Giáo trình "Đánh vần - tập 2" (Tiếng Việt, Tiền tiểu học)
- Yêu cầu mới nhất của người dùng (2026-12-29): "tạo bài 3,4,5 đi". **Đã xong và DỪNG chờ nghiệm thu, không làm Bài 6.**
  - Bài 3 (ai, oi, ôi) "Ở đồi cỏ", Bài 4 (ơi, ui, ưi) "Thư cho dơi", Bài 5 (ay, ây, uy) "Ở lũy tre". Trạng thái `published`, đã `library:sync`. Kết quả kiểm tra: docs/PROGRESS.md, mục cuối.
  - Khi người dùng đang mở `npm run dev`, Vite khóa build trong project, nên chơi thử phải chạy trong bản sao ở thư mục tạm.
- Khi được nghiệm thu: ghi vào đây và PROGRESS.md, rồi hỏi người dùng có soạn tiếp Bài 6 trở đi không.
- Skill mới: `.claude/skills/create-vi-pre-lesson/`. Lấy 2 bài đã duyệt làm chuẩn. Chạy thử skill ở bản sao trong thư mục tạm, không ghi vào `library/`. Đã xong, đã thử và sửa theo kết quả thử (docs/PROGRESS.md, mục cuối). Bài 3 bản thử (chưa được duyệt, không ở trong thư viện) nằm ở `C:\Users\Lenovo\AppData\Local\Temp\claude\s\373013770861\scratchpad\trial\emmas-learning-hub`; Windows có thể tự xóa. Trong đó `node_modules` là lối tắt tới thư mục thật: xóa thư mục thử thì gỡ lối tắt trước.
- Yêu cầu vẫn giữ: khởi động phải liên quan đến vần sẽ học; vị trí bài trên lộ trình không đổi, bé chọn bài nào cũng được (đã sửa code); không đọc đánh vần; tô nổi vần; chỉ dùng vần đã học; 4-5 loại bài tập mỗi bài.
- Đã xong: xóa 5 bài cũ, soạn 2 bài mới, vẽ 26 hình, 2 cảnh, 2 ảnh bìa. Kết quả kiểm tra: docs/PROGRESS.md, mục cuối.
- Cách làm: mỗi bài một chủ đề và một cảnh vẽ riêng. Cảnh đó dùng ở khởi động (bé nghe tên vật) và ở đoạn đọc cuối bài (bé tự đọc). Vẽ hình mới cho khớp từng từ, đặt ở `apps/web/src/art/spelling.js`.
- Mã bài mới: `vi-pre-book2-01`, `vi-pre-book2-02` (không dùng lại mã cũ, để kết quả học bài cũ không dính vào bài mới). Bộ bài: `library/_sets/spelling-book-2.json`.
- Mục lục đủ 45 bài đã nằm trong `reading.rhymes.order` của `library/vietnamese/pre-primary/program.json`, đúng thứ tự.
- Quy ước: số bài = `order` = hai số cuối của mã bài. Tên bài dùng dấu phẩy ("Bài 1: ia, oa") vì giọng đọc đọc dấu " - " thành "trừ". Câu xếp chữ tối đa 4 mảnh. Một lượt thẻ vần tối đa 3 vần.
- **Chưa commit** cả code lẫn bài, chờ người dùng đồng ý.

### Mục lục
Bài nào dạy vần nào: `.claude/skills/create-vi-pre-lesson/references/book-2.md`.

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
Phase 1 đến 6, đã nghiệm thu. Ngày 2026-12-29 đã xóa cả 15 bài minh họa theo yêu cầu: sau đó bắt đầu soạn bài chính thức. Lấy lại bài cũ: git, commit 2c9c8c8. Chi tiết và kết quả kiểm tra ở docs/PROGRESS.md.

## Nếu bị ngắt giữa chừng
- Commit ổn định gần nhất: xem git log, commit mới nhất
- Lịch sử vòng 1 và 2 của prototype (3 commit, mới nhất d503a6a) chỉ có ở D:\Project_Workspace\00_Claude_Code\emmas-learning-hub. Không xóa thư mục đó khi người dùng chưa quyết định.

## Đang chờ người dùng
- Đồng ý commit (đã hỏi, chưa trả lời riêng ý này). Mỗi bài sau cũng cần vẽ cảnh và hình riêng
- Mục lục của các môn, chương trình khác
- Bài nháp: người dùng không chọn nới test, giữ tests/library.test.ts như cũ (mọi bài trong library/ phải đạt). Gặp bài nháp thì hỏi người dùng trước khi xóa
- Push lên GitHub: người dùng tự làm, Raijin không push
- Lát 2.5 (deploy thử): người dùng chọn CHƯA LÀM ngày 2026-12-29, không tự bắt đầu. Khi làm cần tài khoản Cloudflare và người dùng đồng ý riêng. Việc phải làm: tạo D1, khóa bí mật, library:publish, giới hạn số lần gọi /api/login
