# STATE - Emma's Learning Hub
Cập nhật: 2027-01-01 23:10 | Ghi bởi: Raijin

## Vị trí
- Repo: D:\Project_Workspace\GitHub\emmas-learning-hub (remote origin: github.com/raijin317/emmas-learning-hub, nhánh main)
- Giai đoạn: Phase 1 đến 6 đã nghiệm thu | Trạng thái: **Bài 1 đến 20 đã nghiệm thu** (người dùng nói "OK rồi" tối 2026-12-30, đã commit và push af0d874); Bài 21 đến 46 người dùng đã tự commit (a0f4b27 "upload full bai"). **Phase 7: website chỉ còn giọng Vbee; Bài 1 đã duyệt, Bài 2 đến 45 đã có giọng Mai Phương, chờ người dùng nghe**, xem ngay dưới
- Người dùng chưa cho số hạn mức: làm từng lát, commit và ghi STATE sau mỗi lát

## Phase 7 (đã có giọng cho Bài 1, chờ duyệt, 2026-12-31): đăng nhập lại khi đóng website, giọng đọc tiếng Việt của Vbee
Người dùng yêu cầu 5 điểm: (1) đóng website/trình duyệt thì phải đăng nhập lại; (2) dùng công cụ đọc tiếng Việt của bên thứ ba cho đồng bộ; (3) giọng tự nhiên, tốc độ và ngắt nghỉ phù hợp; (4) "ở" phải đọc "ơ, hỏi, ở", "iêm" phải đọc "i, ê, mờ, iêm"; (5) sửa phát âm sai ("máy bay" thành "mái bai"). Chỉ test phần sửa, không test cả website.
- Người dùng đã chọn: **chỉ dùng Vbee AIVoice**, **giọng nữ miền Bắc**. Không cài VieNeu-TTS. Người dùng tự mua gói và tự tạo khóa; Raijin không mua, không nhận khóa qua chat.
- Gói miễn phí của Vbee không có API. Gói Tiêu chuẩn: 169.000đ/tháng hoặc 431.000đ/năm, API 62.500 ký tự mỗi tháng, 2 yêu cầu cùng lúc (vbee.vn/pricing, xem ngày 2026-12-31).
- Cách làm: tạo sẵn file mp3 cho mọi câu tiếng Việt, đặt trong `apps/web/public/voice`. Câu chưa có file thì im lặng (7.5b).

| Lát | Nội dung | Trạng thái |
|---|---|---|
| 7.1 | Phiên đăng nhập hết khi đóng website hoặc sau 1 giờ không dùng, cả bé và phụ huynh (`apps/web/src/visit.ts`, `apps/api/src/auth.ts`) | Xong code và test |
| 7.2 | Đánh vần khi đọc riêng một vần hoặc từ một chữ cái có dấu (`rhymes.ts`, `learn/spoken.ts`) | Xong code và test |
| 7.3 | Website phát bản đọc có sẵn | Xong code và test |
| 7.4 | Lệnh `voice:list`, `voice:try`, `voice:make`, `voice:fix` nối Vbee, thử với máy chủ giả | Xong code và test |
| 7.5 | Tạo bản đọc thật cho **riêng Bài 1**, giọng Ngọc Lan; bỏ câu khen; mảnh cuối của bài xếp câu có dấu chấm | Xong, chờ người dùng nghe |
| 7.5b | Người dùng yêu cầu (tối 2026-12-31): **bỏ hẳn giọng của trình duyệt, chỉ dùng giọng Vbee**; Bài 1 dùng giọng **Ngọc Huyền**, từ đơn nghe rõ, không cụt | Xong code và test, chờ người dùng nghe |
| 7.5c | Người dùng yêu cầu (22:40 ngày 2026-12-31): (1) thêm dấu chấm cuối câu ở tất cả các bài; (2) xóa hết phần đọc của trình duyệt trong các bài học; (3) Bài 1 đọc chậm và từ đơn **bị nhiễu, rè**, xem lại chất lượng | (1), (2) xong; (3) đã tìm ra nguyên nhân, chờ người dùng chọn giọng |
| 7.5d | Người dùng chọn (2027-01-01): Bài 1 đọc bằng giọng **Mai Phương**; chỉ tạo giọng cho phần bài học, đọc bài, chỉ dẫn bài học | Xong 84 câu, chờ người dùng nghe |
| 7.5e | Người dùng quyết định (2027-01-01): nâng lên gói **VIP+**. Lời chỉ dẫn dùng Mai Phương cơ bản (1 điểm/ký tự); đánh vần, từ đơn, câu và bài đọc dùng **Mai Phương Pro** (3 điểm/ký tự) | Code xong, **không dùng nữa**: người dùng chọn gói cơ bản ở tốc độ 0,8 (7.5g). Giữ lại dưới dạng lựa chọn `--pro` |
| 7.5f | Người dùng yêu cầu (2027-01-01): Bài 1, giọng Mai Phương **cơ bản**, đọc lại phần nội dung bài học (38 từ và câu) ở tốc độ không bị nhiễu, để đánh giá; **không đọc lại chỉ dẫn** | Xong, người dùng chọn 0,8 |
| 7.5g | Người dùng chốt (2027-01-01): chuẩn tốc độ khi tạo giọng cho Tiếng Việt tiền tiểu học là **0,8**; câu và bài đọc **chậm hơn một chút** | Xong code và test; 6 câu của Bài 1 đổi sang 0,65; chờ người dùng nghe |
| 7.5h | Người dùng yêu cầu (2027-01-01): tạo lại audio Bài 1 theo chuẩn đã chốt | Xong, người dùng đã duyệt |
| 7.6a | Người dùng **đã duyệt Bài 1** (2027-01-01) và yêu cầu: ghi nhớ tiêu chuẩn của Bài 1, rồi tạo audio Bài 2 đến 5 | Xong 214 câu, 3.162 điểm; chờ người dùng nghe |
| 7.6b | Người dùng nghe Bài 2 đến 5 và yêu cầu (2027-01-01): (1) **chỉ đánh vần ở phần Học vần**, mọi phần khác đọc nguyên từ ("ở" đang bị đánh vần ở phần đọc từ và câu), rà soát mọi từ như vậy; (2) **không tạo audio cho câu chào hỏi, giới thiệu**, chỉ bài học, bài đọc, hướng dẫn của từng mục; xóa audio giới thiệu đã tạo; đưa vào rule và skill. Chưa cho tạo toàn bộ | Xong code, test, rule, skill; đã xóa 35 file; chờ người dùng nghe lại Bài 1 đến 5 |
| 7.6c | Người dùng đồng ý (2027-01-01) và yêu cầu ghi nhớ: bài mới **dùng lại nguyên văn câu chỉ dẫn đã có** để dùng chung audio | Xong, ghi ở `voice.md`, `writing.md`, `.claude/rules/content.md`; không tạo audio |
| 7.6d | Người dùng yêu cầu (2027-01-01): (1) xóa audio không còn dùng; (2) tạo audio cho **Bài 6 đến 45** | Xong: xóa `voice/ngoc-lan`, `voice/ngoc-huyen`, các bản nghe thử trong `dist`; tạo 1.888 câu, sửa cách đọc vần và chữ cái trong lời chỉ dẫn rồi đọc lại 84 câu. Chờ người dùng nghe |
| 7.6 | Tạo bản đọc cho Bài 46 (bài kiểm tra cuối) | 37 câu, 488 điểm, **xong 2027-01-01**, chờ người dùng nghe: `dist/voice-check/bai-46.html` |

Người dùng yêu cầu tối 2026-12-31 (khóa Vbee đã có trong `.dev.vars`): thử Bài 1 trước với giọng `ngoc-lan`; để tiết kiệm, **không tạo giọng cho câu cảm thán, câu khen khi hoàn thành**; ưu tiên lời chỉ dẫn, từ và câu trong bài; **từ cuối câu phải có dấu chấm**; chỉ làm các bài sau khi đã duyệt Bài 1.

Người dùng nghe lần 1 (Ngọc Lan) và góp ý: đọc phải chậm rãi, to, rõ; **từ đơn bị cụt, không nghe rõ**. Sau đó chọn bản Ngọc Huyền cho Bài 1 và bỏ hẳn giọng của trình duyệt.

Hiện nay: `voice.json` trỏ tới **Mai Phương**, 2.381 bản đọc của Bài 1 đến 46 và Ôn tập 1 đến 5, chỉ gồm bài học, bài đọc và hướng dẫn của từng mục. Lời chào, lời giới thiệu, tên bài, lời dẫn đường, câu khen im lặng ở mọi bài. Chỉ thẻ vần ở phần Học vần được đánh vần. Không bài nào còn thiếu câu.

Tiếng rè (7.5c): đo thấy **nhiễu nằm sẵn trong giọng Ngọc Huyền thường của Vbee**, không do đọc chậm, nén mp3 hay nút "Chậm". Nguyệt Dương sạch hơn rõ, từ đơn dài hơn, cùng giá. Giọng ngoài gói chỉ được thử 5 lượt mỗi giọng (help.vbee.vn, mục FAQ); **cả ba giọng nữ miền Bắc cao cấp đã hết lượt**, Vbee trả 400 Bad Request. Số đo: docs/PROGRESS.md, mục cuối.

**Khung ôn tập và kiểm tra** ([REVIEW-LESSON.md](REVIEW-LESSON.md), mục 0, người dùng duyệt 2027-01-01): 5 bài ôn tập (1-10, 11-20, 21-30, 31-40, 41-45) và 1 bài kiểm tra cuối thay Bài 46. Không có dạng sửa từ sai, không hiện từ viết sai.
- **Ôn tập 1 đến 5 đã nghiệm thu, kèm audio** (người dùng nói "duyệt cả 5 bài ôn tập rồi", tối 2027-01-01), CHƯA commit (đã hỏi, người dùng chưa trả lời). **Lát 5, bài kiểm tra cuối: soạn xong, có đủ audio. Người dùng nói "Duyệt, hãy generate audio đầy đủ cho bài 46" (2027-01-01).** Thay nội dung `vi-pre-book2-46`, giữ mã bài và huy hiệu "Ngôi sao tập đọc"; nội dung cũ còn trong git (dfa6828). 6 phần, 70 câu, đã xem mọi màn ở 375 và 1440 px, đã `library:sync`. Sau đó còn lát 6 (bảng kết quả cho phụ huynh), chưa được yêu cầu.
- Người dùng quyết định (2027-01-01): câu "Mình đi tiếp nhé." (hiện khi bé sai lần hai) **chỉ hiện chữ, không đọc** (`moveOn` trong `words.ts`); **bỏ giới hạn thời gian** của test bấm thử cho bài ôn tập và bài kiểm tra (`lesson.form` trong `tests/e2e/lessons.spec.ts`). Đã sửa, test liên quan đạt hết. Chưa chạy toàn bộ `npm run check`.
- **Lát 4:** 4 bài đã soạn, chơi thử, xem mọi màn ở 375 và 1440 px, đã `library:sync`. Audio của 5 bài ôn tập: 185 câu mới, 2.930 điểm, không còn câu nào thiếu. Người dùng báo "chọn từ cuối không thấy đọc": nguyên nhân là thiếu file, nay mảnh cuối đọc hết ở cả 5 bài (thử bằng file giọng thật). Trang nghe riêng các câu mới: `dist/voice-check/on-tap-1-5.html`.
- Luật của bài ôn và bài kiểm tra: `packages/content/src/forms.ts`. Màn hình: `apps/web/src/learn/Sheets.tsx`, `activities/sheets.tsx`, `styles/sheets.css`. Hình mới: `apps/web/src/art/spelling-review.js`, ảnh bìa dùng hàm `sheetOf` trong `scenes.js`. Cách soạn: `writing.md` của skill create-vi-pre-lesson, mục "Bài ôn tập và bài kiểm tra".
- `order` trong file bài là chỗ đứng trên đường học, không còn bằng số bài (Bài 11 là 12, Bài 46 là 51; ôn tập 11, 22, 33, 44, 50). Có test trong `tests/skill.test.ts`.
- Cách đọc tên chữ (gh "gờ kép", ngh "ngờ kép", k "ca") đã duyệt cùng 5 bài ôn tập, ghi ở `voice.md`.
- Ảnh chụp cả trang của test ở 1440 đôi khi vẽ đường nối ngắn lại: do lúc chụp cửa sổ đổi cỡ trong chớp mắt, không phải lỗi bé thấy. `linesMeet` trong `tests/e2e/play.ts` kiểm tra đường nối thật.
- Bản mẫu: `prototype/review-46/`, mở `dist/review-46/index.html`.

**Bước kế tiếp:** (1) người dùng chơi thử Bài 46 (`http://localhost:8787/parent/lesson/vi-pre-book2-46`) và trả lời câu hỏi commit (Raijin chưa commit gì từ lát 2); (2) người dùng nghe ở `dist/voice-check/nghe-bai-1-45.html` hoặc trong bài, nhất là từ Bài 15 (vần kết thúc bằng c, ch, p, t). Chuẩn audio: `.claude/skills/create-vi-pre-lesson/references/voice.md`. Bài 46 chưa được yêu cầu.
1. Từ nào đọc sai thì `voice:fix`. Chỉ chạy `voice:make -- --lesson <mã bài>` cho bài người dùng yêu cầu, không chạy `voice:make` trống. Tháng này đã dùng khoảng 48.400 trong 62.500 điểm (chưa kể 488 điểm của Bài 46; tự tính, chưa đối chiếu với trang Vbee).
2. Cả 84 câu của Bài 1 nay đúng chuẩn.
- Giọng Pro (7.5e) không dùng nữa nhưng code vẫn còn: thêm `--pro` vào `voice:make` hoặc `voice:list`. Khóa riêng nếu có: `VBEE_PRO_APP_ID`, `VBEE_PRO_TOKEN`.
- Câu mẫu ở trang Cài đặt đều dùng lại bản đọc đã có, không cần tạo riêng.
- Website của người dùng đang mở thì không chạy được test bấm thử trong thư mục này (khóa của Vite): chạy trên một bản sao ở thư mục tạm, không dùng `--bypass-lock`.
- Người dùng đã tự commit và push fe087de (21:25) và 0828cfe (21:54) ngày 2026-12-31. Lát 7.5b đến 7.6d người dùng đã tự commit và push: dfa6828 "Update audio" (14:31 ngày 2027-01-01). Raijin chưa kiểm tra website trên mạng đã cập nhật chưa. Kết quả kiểm tra: docs/PROGRESS.md, mục cuối.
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
