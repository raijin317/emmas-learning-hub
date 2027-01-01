# Audio của bài học vần

Không tạo audio cho cả thư viện một lần. Chỉ tạo đúng những bài người dùng vừa yêu cầu.

Chuẩn là Bài 1 (`vi-pre-book2-01`), người dùng đã nghe và duyệt ngày 2027-01-01, thêm hai quy tắc người dùng nhắc lại khi nghe Bài 2 đến 5: **chỉ phần Học vần được đánh vần**, và **lời chào, lời giới thiệu không có audio**. Mọi bài sau làm đúng như vậy. Lệnh `voice:make` đã cài sẵn giọng, tốc độ, chỗ nghỉ và âm lượng dưới đây, nên không chỉnh tay cho từng bài. Muốn đổi chuẩn thì hỏi người dùng trước.

## Giọng và tốc độ
- Giọng **Mai Phương** của Vbee, gói cơ bản, 1 điểm mỗi ký tự. Website chỉ phát bản đọc tạo sẵn, không dùng giọng của trình duyệt. Giọng cao cấp (`--pro`, 3 điểm mỗi ký tự) chỉ dùng khi người dùng yêu cầu.

| Nội dung | Tốc độ | Nghỉ |
|---|---|---|
| Từ đơn, cặp từ ("mía", "chìa khóa") | 0,8 | |
| Đánh vần ("i, a, ia") | 0,8 | 0,6 giây giữa các âm |
| Lời chỉ dẫn, gợi ý, câu hỏi | 0,8 | 0,5 giây ở dấu phẩy |
| Câu và bài đọc của bé | **0,65** | 0,5 giây ở dấu phẩy |

- Vì sao: người dùng nghe so bốn tốc độ rồi chọn. Đọc chậm hơn 0,8 thì tiếng xì ở cuối từ kéo dài, nghe rè hơn. Riêng câu và bài đọc cần chậm hơn cho bé theo kịp.

## Đọc gì, không đọc gì
Audio chỉ dành cho **bài học, bài đọc, và hướng dẫn của từng mục trong bài**. Còn lại chỉ hiện chữ.

| Có audio | Không có audio |
|---|---|
| Từ, cặp từ, câu, đoạn đọc | Lời chào, lời rủ ở trang môn học: "Mình đi tới "Bài 2: ua, ưa" nhé!" |
| Vần ở phần Học vần | Tên môn, tên bài, tên chặng |
| Hướng dẫn việc phải làm trong mục: "Con chạm vào chỗ sáng để nghe tên nhé." | Lời dẫn đường trên bản đồ: "Đường này có 8 chặng.", "Tiếp theo: Mưa ở hồ.", "Mình dừng lại luyện tập một chút nhé!", "Sắp về đích rồi!", "Mình đi tiếp nhé." |
| Câu hỏi và gợi ý của bài tập | Lời giới thiệu bài: "Hôm nay mình học vần ua và vần ưa." |
| | Câu khen, câu cảm thán |

- Câu nào không chắc thuộc cột nào thì hỏi người dùng trước khi tạo, đừng tự xếp vào "hướng dẫn".
- `instruction` có câu giới thiệu thì thêm `speech` chỉ ghi phần hướng dẫn: `{"text": "Hôm nay mình học vần ua và vần ưa. Con chạm vào chỗ sáng để nghe tên nhé.", "speech": "Con chạm vào chỗ sáng để nghe tên nhé."}`. Màn hình vẫn hiện đủ hai câu. Quên thì `library:validate` báo lỗi.
- Tên và thông tin của bé không bao giờ được gửi cho Vbee.

## Chữ viết để giọng đọc đúng
- Câu nào cũng kết thúc bằng dấu câu. Mảnh cuối của bài xếp câu có dấu chấm ("tổ."), mảnh kéo vào giữa câu thì không có.
- **Chỉ thẻ vần ở phần Học vần (`rhyme-cards`) được đánh vần**, website tự làm và đọc lại cả vần ở cuối: "i, ê, mờ, iêm". Mọi chỗ khác đọc nguyên từ, nguyên vần: "ở" đọc "ở", không đọc "ơ, hỏi, ở"; ô vần "ua" ở bài ghép tiếng đọc "ua". Không viết lời đánh vần trong bài.
- Trong câu chỉ dẫn và gợi ý, viết vần và chữ cái bình thường: "Từ này có vần ac.", "Vần êch có chữ ê đứng trước hai chữ ch." Website tự đổi lời gửi cho Vbee thành "vần ác", "chữ cờ", "hai chữ cờ hờ", vì để nguyên thì Vbee đọc rời thành "a xê". Chữ trên màn hình không đổi. Muốn nói "hai chữ ch" thì viết đúng như vậy, đừng viết "chữ ch".
- Tên chữ trong chỉ dẫn điền chữ, người dùng đã nghe và duyệt cùng 5 bài ôn tập: g "gờ", gh "gờ kép", ng "ngờ", ngh "ngờ kép", c "cờ", k "ca", d "dờ", gi "gi". Thêm `speech` viết tên chữ, chữ trên màn hình giữ nguyên: `{"text": "Con điền g hay gh nhé.", "speech": "Con điền gờ hay gờ kép nhé."}`.

## Dùng lại audio đã có
Câu, từ, lời chỉ dẫn giống hệt câu đã có ở bất kỳ bài nào thì dùng chung một file, không đọc lại, không tốn điểm. Lệnh `voice:make` tự làm việc này. Người soạn bài giữ cho các câu giống hệt nhau:

- **Chỉ dẫn và gợi ý dùng lại nguyên văn câu đã có**, không viết câu gần giống. Danh sách ở [writing.md](writing.md), mục "Lời hướng dẫn đã duyệt" và "Câu mẫu cho từng dạng luyện tập". Chỉ viết câu mới khi không câu nào đúng việc bé phải làm, hoặc câu cũ làm bé hiểu sai.
- Máy so từng câu một, không so cả đoạn. Nên để phần chung và phần riêng của bài ở hai câu: "Vần ia có chữ i đứng trước chữ a. Con tìm trong từng từ nhé." Chỉ câu đầu phải đọc mới.
- Khác chữ hoa, khoảng trắng hay dấu chấm cuối thì vẫn là một câu. Khác một chữ, một dấu phẩy, dấu hỏi thì thành câu mới.
- Không ghép một từ đã thu vào giữa câu đã thu: nghe rời, sai ngữ điệu. Câu khác một từ thì đọc lại cả câu.
- Từ, câu và bài đọc của bé thì chọn theo nội dung cần dạy, không sửa chỉ để khỏi tốn điểm.
- Không thêm `--again` khi tạo audio cho bài mới, vì nó đọc lại và tính điểm cả câu đã có. Chỉ dùng khi người dùng yêu cầu đọc lại.

Đã tính ngày 2027-01-01: từ Bài 2, khoảng một nửa câu chỉ dẫn mỗi bài lấy lại từ các bài trước.

## Các bước
1. `npm run voice:list -- --lesson <mã bài> --all`: đọc lướt các câu còn thiếu, tìm chữ viết lạ, lời chào hay giới thiệu lọt vào, và lời đánh vần nằm ngoài phần Học vần. Câu chỉ dẫn nào còn thiếu mà gần giống một câu đã có thì sửa bài theo câu đã có, chạy lại `library:validate` và `library:sync`. Báo người dùng số điểm và chờ đồng ý, vì lệnh sau tốn điểm.
2. `npm run voice:make -- --lesson <mã bài>`: mỗi bài khoảng 50 đến 70 câu, 700 đến 1.000 điểm, chừng 2 phút. Dừng giữa chừng thì chạy lại, câu đã có không bị tính điểm lần nữa.
3. Đo trên file thật, so với Bài 1: không file nào vỡ tiếng; từ một tiếng kêu 0,22 đến 0,39 giây, riêng từ kết thúc bằng c, ch, p, t ngắn sẵn, 0,10 đến 0,25 giây, đọc chậm hơn cũng không dài ra; bài đọc khoảng 3,3 tiếng mỗi giây, chỉ dẫn khoảng 4. Câu lệch hẳn thì nghe lại hoặc đọc lại.
4. Chơi thử: `npm run e2e -- lessons.spec -g "<mã bài>"`. Bài không còn dòng "Bài này chưa có đủ giọng đọc".
5. Mời người dùng nghe ở `dist/voice-check/index.html` và trong bài. Máy chỉ đo được độ dài và vỡ tiếng, không biết phát âm đúng hay sai, nên đừng báo "đọc đúng".
6. Từ nào đọc sai: `npm run voice:fix -- "<từ>" "<cách viết để đọc đúng>"`. Chữ trên màn hình không đổi.
