# STATE - Emma's Learning Hub
Cập nhật: 2026-12-30 19:57 | Ghi bởi: Raijin

## Vị trí
- Repo: D:\Project_Workspace\GitHub\emmas-learning-hub (remote origin: github.com/raijin317/emmas-learning-hub, nhánh main)
- Giai đoạn: Phase 1 đến 6 đã nghiệm thu (Phase 5 và 6 ngày 2026-12-29) | Trạng thái: Bài 1 và 2 đã nghiệm thu; Bài 3, 4, 5 đã vào thư viện trên máy, người dùng chưa nói riêng là nghiệm thu nhưng đã bảo soạn tiếp; **Bài 6 đến Bài 20 soạn xong, CHỜ NGHIỆM THU; người dùng đã tự commit và push (38cf433)**
- Người dùng chưa cho số hạn mức: làm từng lát, commit và ghi STATE sau mỗi lát

## Chờ nghiệm thu: Bài 6 đến Bài 20 (người dùng yêu cầu ngày 2026-12-30)
- **Xong cả 3 đợt.** `npm run check` đạt (791 test, 190 test bấm thử), đã `library:sync`. Kết quả kiểm tra: docs/PROGRESS.md, mục cuối. Không soạn Bài 21 khi người dùng chưa nghiệm thu.
- Người dùng yêu cầu cả 15 bài trong một lượt. Làm 3 đợt liền nhau: 6-10, 11-15, 16-20; hết mỗi đợt kiểm tra đủ rồi làm tiếp, hết Bài 20 thì dừng chờ nghiệm thu. Không commit khi chưa được yêu cầu.
- Hình: `apps/web/src/art/spelling-06.js`, `spelling-11.js`, `spelling-16.js`.
- Dạng luyện tập đã bốc, KHÔNG bốc lại (trong ngoặc là dự phòng):
  - 6: match, listen-choose, drag-drop, build-word (order) | 7: choose, order, listen-choose, drag-drop (match) | 8: build-word, match, listen-choose, choose (drag-drop)
  - 9: order, drag-drop, choose, listen-choose (build-word) | 10: match, build-word, listen-choose, order (drag-drop) | 11: drag-drop, choose, order, match (build-word)
  - 12: build-word, listen-choose, choose, drag-drop (order) | 13: match, order, listen-choose, drag-drop (choose) | 14: build-word, choose, drag-drop, match (listen-choose)
  - 15: order, listen-choose, match, choose (build-word) | 16: build-word, drag-drop, order, match (listen-choose) | 17: choose, listen-choose, drag-drop, order (build-word)
  - 18: match, build-word, listen-choose, order (choose) | 19: drag-drop, choose, match, listen-choose (build-word) | 20: build-word, order, listen-choose, match (drag-drop)
- **Đợt 1 (6-10) xong**: đạt lệnh kiểm tra, chơi thử 10/10, đã xem mọi màn, hình đã ghi vào `pictures.md`.
- **Đợt 2 (11-15) xong**: đạt lệnh kiểm tra, chơi thử, đã xem mọi màn và sửa 6 chỗ, hình đã ghi vào `pictures.md`.
- **Đợt 3 (16-20) đã vẽ, viết, chơi thử, xem mọi màn**, hình đã ghi vào `pictures.md`. Đoạn đọc:
  - 16 "Sóc mời trà", cảnh `treeslope`: "Bé đọc thơ ở gốc cây. Sóc mời cóc cốc trà. Ốc bò lên dốc."
  - 17 "Voi là lực sĩ", cảnh `strongshore`: "Voi là lực sĩ. Voi nhấc khúc gỗ to. Mực có hoa cúc cho voi."
  - 18 "Mùa gặt", cảnh `harvestfield`: "Bố mẹ gặt lúa chín. Bà quạt mát cho bé. Bé có lật đật."
  - 19 "Đón Tết", cảnh `tetyard`: "Bố quét sân đón Tết. Mẹ tết tóc cho bé. Vẹt đậu ở cây đào."
  - 20 "Nhổ cà rốt", cảnh `carrotgarden`: "Chim hót ở cột cao. Thỏ nhổ củ cà rốt. Mẹ hái ớt cho bà."
- Đoạn đọc của đợt 2:
  - 11 "Dế mèn thổi kèn", cảnh `mudpond`: "Dế mèn thổi kèn ở lá sen. Sên đến chơi với giun. Cún con có đèn pin."
  - 12 "Ở nhà nấm", cảnh `mushhome`: "Thỏ trải thảm ở nhà nấm. Tằm nằm ở lá dâu. Voi tắm ở hồ sen."
  - 13 "Đêm hè", cảnh `nightporch`: "Bé đếm sao ở thềm. Mẹ mua kem cho em. Chim ngủ im ở tổ."
  - 14 "Ở xóm nhỏ", cảnh `hamletyard`: "Chó đốm nằm ở ổ rơm. Bà hái chùm chôm chôm. Bố bơm xe cho bé."
  - 15 "Ở nhà bác", cảnh `uncleyard`: "Bác hái quả gấc đỏ. Tắc kè bò lên bậc thềm. Bé đếm củ lạc ở rổ."

## Giáo trình "Đánh vần - tập 2" (Tiếng Việt, Tiền tiểu học)
- Yêu cầu trước (2026-12-29): "tạo bài 3,4,5 đi". Đã xong.
  - Bài 3 (ai, oi, ôi) "Ở đồi cỏ", Bài 4 (ơi, ui, ưi) "Thư cho dơi", Bài 5 (ay, ây, uy) "Ở lũy tre". Trạng thái `published`, đã `library:sync`. Kết quả kiểm tra: docs/PROGRESS.md, mục cuối.
  - Khi người dùng đang mở `npm run dev`, Vite khóa build trong project, nên chơi thử phải chạy trong bản sao ở thư mục tạm.
- Skill mới: `.claude/skills/create-vi-pre-lesson/`. Lấy 2 bài đã duyệt làm chuẩn. Chạy thử skill ở bản sao trong thư mục tạm, không ghi vào `library/`. Đã xong, đã thử và sửa theo kết quả thử (docs/PROGRESS.md, mục cuối). Bài 3 bản thử (chưa được duyệt, không ở trong thư viện) nằm ở `C:\Users\Lenovo\AppData\Local\Temp\claude\s\373013770861\scratchpad\trial\emmas-learning-hub`; Windows có thể tự xóa. Trong đó `node_modules` là lối tắt tới thư mục thật: xóa thư mục thử thì gỡ lối tắt trước.
- Yêu cầu vẫn giữ: khởi động phải liên quan đến vần sẽ học; vị trí bài trên lộ trình không đổi, bé chọn bài nào cũng được (đã sửa code); không đọc đánh vần; tô nổi vần; chỉ dùng vần đã học; 4-5 loại bài tập mỗi bài.
- Đã xong: xóa 5 bài cũ, soạn 2 bài mới, vẽ 26 hình, 2 cảnh, 2 ảnh bìa. Kết quả kiểm tra: docs/PROGRESS.md, mục cuối.
- Cách làm: mỗi bài một chủ đề và một cảnh vẽ riêng. Cảnh đó dùng ở khởi động (bé nghe tên vật) và ở đoạn đọc cuối bài (bé tự đọc). Vẽ hình mới cho khớp từng từ, đặt ở `apps/web/src/art/spelling.js`.
- Mã bài mới: `vi-pre-book2-01`, `vi-pre-book2-02` (không dùng lại mã cũ, để kết quả học bài cũ không dính vào bài mới). Bộ bài: `library/_sets/spelling-book-2.json`.
- Mục lục đủ 45 bài đã nằm trong `reading.rhymes.order` của `library/vietnamese/pre-primary/program.json`, đúng thứ tự.
- Quy ước: số bài = `order` = hai số cuối của mã bài. Tên bài dùng dấu phẩy ("Bài 1: ia, oa") vì giọng đọc đọc dấu " - " thành "trừ". Câu xếp chữ tối đa 4 mảnh. Một lượt thẻ vần tối đa 3 vần.
- Bài 1 đến 5 và code đã commit, người dùng tự push (7d4e31f "Upload 1.0").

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

## Đã làm xong, chờ người dùng thử (2026-12-30): hai yêu cầu mới
- #1 Gõ URL phải đăng nhập: phiên phụ huynh hết khi đóng trình duyệt hoặc sau 1 giờ không dùng (`auth.ts`). Phiên của bé giữ 30 ngày như thiết kế cũ.
- #2 Commit và deploy thì bài học tự lên: `npm run build` gói `library/` vào `dist/library.txt`, `apps/api/src/worker.ts` tự nạp vào D1 ở yêu cầu đầu tiên. Token mặc định của Workers Builds không có quyền D1 nên không ghi database lúc build.
- Người dùng dặn: chỉ test phần tính năng mới, không test cả website. Kết quả: docs/PROGRESS.md, mục cuối. Chưa commit.

## Đang chờ người dùng
- Tài khoản mặc định `emma.admin`: code đã có (`ensureAdmin` trong `apps/api/src/accounts.ts`), đã tạo trong database MỚI trên máy, cùng gia đình với `admin`. Trên Cloudflare chưa có: máy này chưa đăng nhập Cloudflare. Người dùng cần push code, đặt hai Secret `AUTH_SECRET` (ít nhất 32 ký tự, đặt một lần rồi giữ nguyên) và `ADMIN_PASSWORD`, chạy migration lên D1 thật. Bài học sẽ tự lên cùng lần deploy, miễn là migration đã chạy trên D1 thật.
- Tài khoản phụ huynh `admin` (người dùng yêu cầu ngày 2026-12-30): đã tạo trong database MỚI trên máy, gia đình "Gia đình", đã đăng nhập thử được. Mật khẩu do người dùng đặt, ngắn hơn luật 6 ký tự nên tạo bằng lệnh chạy một lần; luật không đổi, không ghi mật khẩu vào file. Chưa có trong database cũ và chưa có trên Cloudflare. Trước khi lên mạng phải đổi mật khẩu mạnh hơn. Nếu quay về database cũ thì phải tạo lại tài khoản này ở đó.
- `wrangler.jsonc`: người dùng đã tự điền database_id thật (37adcaa) và báo build Cloudflare đã hết lỗi, nhưng thiếu `"preview_database_id": "00000000-0000-0000-0000-000000000000"`, nên website trên máy sẽ mở database mới, không thấy gia đình cũ (đã thử trên bản sao). Hỏi người dùng rồi mới sửa. Sửa xong phải chạy lại `npm run library:sync`, vì Bài 6 đến 20 mới chỉ nằm trong database mới.
- Mục lục của các môn, chương trình khác
- Bài nháp: người dùng không chọn nới test, giữ tests/library.test.ts như cũ (mọi bài trong library/ phải đạt). Gặp bài nháp thì hỏi người dùng trước khi xóa
- Push lên GitHub: người dùng tự làm, Raijin không push
- Lát 2.5 (deploy thử): người dùng chọn CHƯA LÀM ngày 2026-12-29, không tự bắt đầu. Khi làm cần tài khoản Cloudflare và người dùng đồng ý riêng. Việc phải làm: migration lên D1 thật, khóa bí mật, giới hạn số lần gọi /api/login
