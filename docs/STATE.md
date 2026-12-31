# STATE - Emma's Learning Hub
Cập nhật: 2026-12-31 21:55 | Ghi bởi: Raijin

## Vị trí
- Repo: D:\Project_Workspace\GitHub\emmas-learning-hub (remote origin: github.com/raijin317/emmas-learning-hub, nhánh main)
- Giai đoạn: Phase 1 đến 6 đã nghiệm thu | Trạng thái: **Bài 1 đến 20 đã nghiệm thu** (người dùng nói "OK rồi" tối 2026-12-30, đã commit và push af0d874); Bài 21 đến 46 người dùng đã tự commit (a0f4b27 "upload full bai"). **Phase 7: đã tạo giọng Vbee cho Bài 1, chờ người dùng nghe và duyệt**, xem ngay dưới
- Người dùng chưa cho số hạn mức: làm từng lát, commit và ghi STATE sau mỗi lát

## Phase 7 (đã có giọng cho Bài 1, chờ duyệt, 2026-12-31): đăng nhập lại khi đóng website, giọng đọc tiếng Việt của Vbee
Người dùng yêu cầu 5 điểm: (1) đóng website/trình duyệt thì phải đăng nhập lại; (2) dùng công cụ đọc tiếng Việt của bên thứ ba cho đồng bộ; (3) giọng tự nhiên, tốc độ và ngắt nghỉ phù hợp; (4) "ở" phải đọc "ơ, hỏi, ở", "iêm" phải đọc "i, ê, mờ, iêm"; (5) sửa phát âm sai ("máy bay" thành "mái bai"). Chỉ test phần sửa, không test cả website.
- Người dùng đã chọn: **chỉ dùng Vbee AIVoice**, **giọng nữ miền Bắc**. Không cài VieNeu-TTS. Người dùng tự mua gói và tự tạo khóa; Raijin không mua, không nhận khóa qua chat.
- Gói miễn phí của Vbee không có API. Gói Tiêu chuẩn: 169.000đ/tháng hoặc 431.000đ/năm, API 62.500 ký tự mỗi tháng, 2 yêu cầu cùng lúc (vbee.vn/pricing, xem ngày 2026-12-31).
- Cách làm: tạo sẵn file mp3 cho mọi câu tiếng Việt, đặt trong `apps/web/public/voice`. Câu chưa có file thì giọng của máy đọc như cũ.

| Lát | Nội dung | Trạng thái |
|---|---|---|
| 7.1 | Phiên đăng nhập hết khi đóng website hoặc sau 1 giờ không dùng, cả bé và phụ huynh (`apps/web/src/visit.ts`, `apps/api/src/auth.ts`) | Xong code và test |
| 7.2 | Đánh vần khi đọc riêng một vần hoặc từ một chữ cái có dấu (`rhymes.ts`, `learn/spoken.ts`) | Xong code và test |
| 7.3 | Website phát bản đọc có sẵn trước, giọng của máy sau | Xong code và test |
| 7.4 | Lệnh `voice:list`, `voice:try`, `voice:make`, `voice:fix` nối Vbee, thử với máy chủ giả | Xong code và test |
| 7.5 | Tạo bản đọc thật cho **riêng Bài 1**, giọng Ngọc Lan; bỏ câu khen; mảnh cuối của bài xếp câu có dấu chấm | Xong, chờ người dùng nghe |
| 7.6 | Tạo bản đọc và thêm dấu chấm cho 29 bài xếp câu còn lại | Chỉ làm khi người dùng đã nghe và duyệt Bài 1 |

Người dùng yêu cầu tối 2026-12-31 (khóa Vbee đã có trong `.dev.vars`): thử Bài 1 trước với giọng `ngoc-lan`; để tiết kiệm, **không tạo giọng cho câu cảm thán, câu khen khi hoàn thành**; ưu tiên lời chỉ dẫn, từ và câu trong bài; **từ cuối câu phải có dấu chấm**; chỉ làm các bài sau khi đã duyệt Bài 1.

Người dùng nghe lần 1 và góp ý: đọc phải chậm rãi, to, rõ; **từ đơn bị cụt, không nghe rõ**. Đã sửa cách tạo giọng và đọc lại Bài 1 bằng hai giọng (chi tiết: docs/PROGRESS.md, mục cuối). Giọng Ngọc Lan vốn đọc từ đơn ngắn nhất và chỉ xuất được 22 kHz; Ngọc Huyền dài hơn, 44 kHz, cùng giá.

**Bước kế tiếp:** người dùng nghe hai cột trong `dist/voice-check/index.html` rồi chọn giọng. Website đang dùng Ngọc Lan. Đổi sang Ngọc Huyền: `npm.cmd run voice:make -- --voice ngoc-huyen --lesson vi-pre-book2-01` (không tốn điểm, đã đọc sẵn). Chưa trả lời: câu khen để giọng của máy đọc hay im lặng. Duyệt xong mới làm lát 7.6:
1. Thêm dấu chấm vào mảnh cuối của 29 bài xếp câu còn lại (bài 02, 04, 05, 07, 09, 10, 11, 13, 15, 16, 17, 18, 20, 22, 24, 26, 28, 29, 30, 31, 32, 34, 36, 37, 38, 40, 42, 43, 45), `library:validate`, `library:sync`.
2. `voice:make` với giọng đã chọn: còn 2.288 câu, khoảng 43.100 ký tự, chừng 60 đến 80 phút. Đã dùng khoảng 6.200 trong 62.500 ký tự của tháng.
3. Hỏi người dùng rồi xóa thư mục của giọng không dùng trong `apps/web/public/voice`.
- Người dùng đã tự commit và push Phase 7 với bản đọc lần 1 của Bài 1 (fe087de, 21:25 ngày 2026-12-31). Phần sửa từ đơn đọc cụt, làm sau đó, **chưa commit**. Kết quả kiểm tra và phần chưa kiểm tra: docs/PROGRESS.md, mục cuối.
- Vbee nhận địa chỉ webhook mẫu `https://example.com/`. Chưa biết lời báo thật khi hết điểm.

## Đã xong, chờ nghiệm thu: Bài 21 đến Bài 46 (người dùng yêu cầu tối 2026-12-30: "gen và hoàn thành các bài học còn lại")
- Làm 5 đợt liền nhau: 21-25, 26-30, 31-35, 36-40, 41-45, rồi Bài 46 (ôn tập). Hết mỗi đợt: kiểm tra, chơi thử, xem mọi màn, ghi `pictures.md`. Hết Bài 46 thì dừng chờ nghiệm thu. Không commit khi chưa được yêu cầu.
- Hình: `apps/web/src/art/spelling-21.js`, `-26`, `-31`, `-36`, `-41`.
- Dạng luyện tập đã bốc, KHÔNG bốc lại (trong ngoặc là dự phòng):
  - 21: drag-drop, listen-choose, choose, match (order) | 22: build-word, order, listen-choose, drag-drop (match) | 23: match, choose, build-word, drag-drop (listen-choose)
  - 24: order, listen-choose, drag-drop, build-word (match) | 25: choose, match, drag-drop, listen-choose (build-word) | 26: build-word, order, choose, drag-drop (listen-choose)
  - 27: listen-choose, match, choose, drag-drop (order) | 28: order, build-word, match, drag-drop (choose) | 29: choose, listen-choose, match, order (drag-drop)
  - 30: drag-drop, build-word, order, listen-choose (match) | 31: choose, match, order, drag-drop (listen-choose) | 32: build-word, listen-choose, order, choose (drag-drop)
  - 33: drag-drop, match, build-word, listen-choose (choose) | 34: choose, order, build-word, match (listen-choose) | 35: drag-drop, listen-choose, build-word, choose (match)
  - 36: order, match, listen-choose, choose (build-word) | 37: build-word, drag-drop, choose, order (listen-choose) | 38: listen-choose, match, choose, order (drag-drop)
  - 39: build-word, drag-drop, match, choose (order) | 40: order, listen-choose, drag-drop, choose (match)
- Tiến độ từng đợt:
  - **21-25 xong**: vẽ (`spelling-21.js`, dụng cụ vẽ chung `props.js`), viết, chơi thử 10/10, xem mọi màn, ghi `pictures.md`. Bài 22 và 24 đã sửa và chơi lại.
  - **26-30 xong**: vẽ (`spelling-26.js`), viết, chơi thử 14/14 (cả 22, 24), xem mọi màn, ghi `pictures.md`. Bài 28, 29, 30 sửa nhỏ sau đó (mảnh xếp câu, câu kéo vần), chơi lại cùng đợt sau.
  - **31-35 xong**: vẽ (`spelling-31.js`), viết, chơi thử đạt cả hai cỡ (28–35), xem mọi màn, ghi `pictures.md`. Lưu ý cho bài sau: hình không đặt tên trùng lớp CSS `.p-…` (đã đổi `card` thành `wishcard`); mảnh đáp án là phần đầu của mảnh khác (iển, iểng) thì đặt trước mảnh đó.
  - **36-40 xong**: vẽ (`spelling-36.js`), viết, chơi thử 10/10, xem mọi màn, ghi `pictures.md`. Sau đó sửa nhỏ Bài 37 (đổi từ trên thẻ) và Bài 40 (ảnh bìa, huy hiệu): chơi lại cùng đợt sau. Vần uâng chỉ có "bâng khuâng", nên thẻ là "khuâng" và "bâng khuâng".
  - 41-46: dạng luyện tập đã bốc (không bốc lại): 41 build-word, match, drag-drop, choose (dự phòng order); 42 listen-choose, order, choose, match; 43 build-word, drag-drop, match, order (dự phòng listen-choose); 44 choose, listen-choose, build-word, drag-drop; 45 match, order, listen-choose, build-word; 46 drag-drop, choose, listen-choose, build-word.
  - **41-46 xong**: vẽ (`spelling-41.js`), viết, chơi thử 16/16 rồi chơi lại 14/14 sau khi sửa, xem mọi màn, ghi `pictures.md`. Bài 46 là bài ôn, không có thẻ vần: chặng 2 đọc 6 từ, chặng 4 đọc 5 câu.
- Kiểm tra cuối: lint, kiểu, 878 test, đóng gói 46/46 bài đạt; chơi thử 236/243 đạt, 7 lượt đăng nhập quá giờ do chạy 10 luồng, chạy lại ở cấu hình gốc 14/14 đạt. Đã `library:sync`. Chi tiết: docs/PROGRESS.md, mục cuối.
- Hết giáo trình "Đánh vần - tập 2". Bước kế tiếp: người dùng nghiệm thu, rồi tự commit và push để bài lên website.

## Đã nghiệm thu: Bài 6 đến Bài 20 (người dùng yêu cầu ngày 2026-12-30)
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
- Tài khoản mặc định `emma.admin`: mật khẩu ghi thẳng trong `apps/api/src/accounts.ts` theo yêu cầu của người dùng; không cần Secret, không cần chạy migration, server tự tạo bảng và tài khoản sau khi deploy. **Repo GitHub đang công khai**, đã báo người dùng nên chuyển sang riêng tư trước khi push. Chưa thử trên Cloudflare thật.
- Tài khoản phụ huynh `admin` (người dùng yêu cầu ngày 2026-12-30): đã tạo trong database MỚI trên máy, gia đình "Gia đình", đã đăng nhập thử được. Mật khẩu do người dùng đặt, ngắn hơn luật 6 ký tự nên tạo bằng lệnh chạy một lần; luật không đổi, không ghi mật khẩu vào file. Chưa có trong database cũ và chưa có trên Cloudflare. Trước khi lên mạng phải đổi mật khẩu mạnh hơn. Nếu quay về database cũ thì phải tạo lại tài khoản này ở đó.
- `wrangler.jsonc`: người dùng đã tự điền database_id thật (37adcaa) và báo build Cloudflare đã hết lỗi, nhưng thiếu `"preview_database_id": "00000000-0000-0000-0000-000000000000"`, nên website trên máy sẽ mở database mới, không thấy gia đình cũ (đã thử trên bản sao). Hỏi người dùng rồi mới sửa. Sửa xong phải chạy lại `npm run library:sync`, vì Bài 6 đến 20 mới chỉ nằm trong database mới.
- Mục lục của các môn, chương trình khác
- Bài nháp: người dùng không chọn nới test, giữ tests/library.test.ts như cũ (mọi bài trong library/ phải đạt). Gặp bài nháp thì hỏi người dùng trước khi xóa
- Push lên GitHub: người dùng tự làm, Raijin không push
- Lát 2.5 (deploy thử): người dùng chọn CHƯA LÀM ngày 2026-12-29, không tự bắt đầu. Khi làm cần tài khoản Cloudflare và người dùng đồng ý riêng. Việc phải làm: giới hạn số lần gọi /api/login
