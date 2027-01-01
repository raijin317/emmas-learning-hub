# Dữ liệu của từng dạng hoạt động

Khuôn đầy đủ và mọi giới hạn nằm ở `packages/content/src/schema.ts` và `check.ts`. Mỗi ví dụ dưới đây chạy được.

## Khung của bài
```text
schemaVersion 1, id, subject, program, setId, order, status "draft", title (≤ 40 ký tự), description, cover, ages [6, 7],
objective, curriculumRef { source, text, verified: false }, skillTags [đúng các kỹ năng có trong câu hỏi], durationMinutes,
newWords [từ lạ trong câu và đoạn đọc, có note hoặc image], stops [các chặng]
```
Mỗi chặng: `{ "id": "s1", "kind": "warm-up", "title": "Đếm cá", "icon": "fish", "activities": [...] }`. Tên chặng ≤ 30 ký tự, nên dưới 18. `icon` là tên hình; chặng Luyện tập dùng `star`, Về đích dùng `cup`.

| Chặng `kind` | Dạng hoạt động được dùng |
|---|---|
| `warm-up` | tap-count, picture-explore, word-cards, choose, listen-choose, match |
| `learn` | tap-count, merge-groups, number-line, picture-explore, word-cards, rhyme-cards, sentence-cards |
| `practice` | choose, listen-choose, drag-drop, match, order, build-word, open-question |
| `read` | passage |
| `comprehension` | choose, open-question |
| `game` | game, mỗi chặng đúng một |
| `finish` | finish |
| `sheet`, phiếu của bài ôn tập và bài kiểm tra | choose, listen-choose, order, columns, fill-letters, swap-part, passage |

Mọi mã (`id`) của chặng, hoạt động và câu hỏi không được trùng nhau trong một bài.

**Khối chữ** `{ "text", "speech", "audio", "image" }`: `text` để nhìn; `speech` để đọc khi khác với chữ; `audio` là file thu âm trong thư mục `audio/` của bài. Dấu `+ - × : = < >` có khoảng trắng hai bên thì máy tự đọc thành lời. Câu có chỗ trống thì phải viết `speech`.

**Mọi hoạt động** đều có `id`, `type`, `instruction` và `praise` (không bắt buộc). **Mọi câu hỏi** có `id`, `skill`, `hints` (ít nhất một) và `praise` riêng (nên có).

## Học

Chạm để đếm, `count` 1–10. Dùng `orange` với tối đa 6 quả thì hiện cây cam để hái.
```json
{ "id": "count", "type": "tap-count", "instruction": { "text": "Con chạm từng con để đếm nhé." }, "image": "duck", "count": 6, "praise": "Sáu con vịt. Con đếm đủ rồi!" }
```
Gộp hai nhóm, chỉ dùng cho phép cộng. `owners` là hai người đứng cạnh rổ, không bắt buộc.
```json
{ "id": "merge", "type": "merge-groups", "instruction": { "text": "Mẹ có 4 quả, bé có 2 quả. Gộp lại thì có mấy quả?" }, "image": "mango", "owners": ["mum", "kid"], "a": 4, "b": 2, "praise": "Bốn thêm hai là sáu." }
```
Ếch nhảy trên tia số, luôn nhảy tới. Màn hình luôn hiện phép cộng tương ứng, ví dụ "5 + 3 = ?", nên chỉ dùng khi phép cộng đó không làm bé rối. `max` 5–20; lá sen hiện 11 số.
```json
{ "id": "hop", "type": "number-line", "instruction": { "text": "Ếch ở lá sen số 5. Con cho ếch nhảy thêm 3 bước nhé!" }, "from": 5, "by": 3, "max": 10, "praise": "Sáu, bảy, tám. Tám đứng sau năm." }
```
Khám phá tranh, 2–8 chỗ. `x`, `y` là phần trăm, lấy từ [pictures.md](pictures.md).
```json
{ "id": "look", "type": "picture-explore", "instruction": { "text": "Con chạm vào các chỗ sáng nhé." }, "scene": "farm", "spots": [{ "word": "bò", "x": 15, "y": 57 }, { "word": "gà", "x": 28, "y": 83 }] }
```
Thẻ từ: hình, chữ lớn, dòng nhỏ `note`. Cũng dùng được cho ký hiệu và khái niệm ("7 > 5").
```json
{ "id": "words", "type": "word-cards", "instruction": { "text": "Con nghe rồi đọc to theo từng từ nhé." }, "words": [{ "text": "mưa", "image": "raincloud", "note": "mưa rơi từ mây" }, { "text": "nón", "image": "hat" }] }
```
Thẻ vần, chỉ cho chương trình có học vần: 1–3 vần, mỗi vần 2–6 từ, từ nào cũng phải chứa vần đó. Máy chỉ đọc vần và đọc cả từ khi bé chạm; bé tự đánh vần. Vần được tô nổi, tự động, ở mọi màn học của bài; ở câu hỏi thì không. `text` viết vần không dấu; vần kết thúc bằng p, t, c, ch máy tự đọc với dấu sắc ("at" đọc là "át"), muốn đọc khác thì ghi `speech` hoặc `audio`.
```json
{ "id": "rhymes", "type": "rhyme-cards", "instruction": { "text": "Con nghe vần mới. Sau đó con tự đánh vần từng từ, rồi chạm để nghe nhé." }, "rhymes": [{ "text": "ao", "words": [{ "text": "táo", "image": "apple" }, { "text": "sao", "image": "star" }] }], "praise": "Con đã học xong vần ao!" }
```
Thẻ câu: mỗi thẻ đúng một câu, 1–3 hình. Bài học vần viết được cả cặp từ, không dấu chấm ("áo đỏ").
```json
{ "id": "sentences", "type": "sentence-cards", "instruction": { "text": "Con nghe từng câu rồi đọc theo nhé." }, "sentences": [{ "text": "Bé có nón.", "images": ["kid", "hat"] }] }
```

## Luyện tập

Lựa chọn và mảnh kéo thả hiện đúng thứ tự đã viết, nên tự đổi vị trí đáp án đúng giữa các câu. Mảnh của `order` và hàng dưới của `match` thì web xáo trộn.

Chọn đáp án, 2–4 lựa chọn. Câu hỏi bằng chữ thì `prompt.text` thành tiêu đề; phép tính thì hiện lớn dưới lời hướng dẫn. `groups` vẽ 1–3 rổ (mỗi rổ 1–10). Đề có dấu "+" thì mọi rổ được cộng với nhau trên màn hình, nên chỉ vẽ một vế của phép tính. `reveal` là hình hiện ra khi đúng. Lựa chọn chỉ có hình thì cần `label`.
```json
{ "id": "more", "type": "choose", "instruction": { "text": "Con nhìn hai rổ rồi chọn nhé." }, "items": [{ "id": "more-1", "skill": "math-compare", "prompt": { "text": "6 … 4", "speech": "Sáu so với bốn thì thế nào?" }, "groups": { "image": "orange", "counts": [6, 4] }, "options": [{ "id": "a", "text": ">" }, { "id": "b", "text": "<" }, { "id": "c", "text": "=" }], "answer": "a", "hints": ["Rổ nào còn quả khi con ghép từng đôi một?", "Miệng rộng của dấu quay về số lớn hơn."], "praise": "Đúng rồi, 6 lớn hơn 4." }] }
```
Nghe rồi chọn: như `choose`. Câu nào cũng phải có `prompt.speech`; `prompt.text` không hiện ra. Bài Tiếng Anh nên cho chọn hình.
```json
{ "id": "hear", "type": "listen-choose", "instruction": { "text": "Listen. Which one is it?" }, "items": [{ "id": "hear-1", "skill": "en-listen", "prompt": { "text": "Which one is it?", "speech": "kite" }, "options": [{ "id": "a", "images": ["kite"], "label": "Picture 1" }, { "id": "b", "images": ["boat"], "label": "Picture 2" }], "answer": "a", "hints": ["Listen again. It flies in the wind."], "praise": "Yes! It is a kite." }] }
```
Kéo thả vào chỗ trống, 2–5 mảnh, mỗi mảnh nên dưới 40 ký tự. Lời hỏi phải nằm trong `prompt.text`, vì bé có thể tắt tiếng. `have` và `total` vẽ khay còn thiếu; chỉ có `image` thì hiện một tranh phía trên câu, nên có ở bài Tiếng Việt tiền tiểu học. `prompt` riêng khi mỗi câu cần lời khác nhau.
```json
{ "id": "fill", "type": "drag-drop", "instruction": { "text": "Con kéo số còn thiếu vào ô trống." }, "items": [{ "id": "fill-1", "skill": "math-add", "before": "6 +", "after": "= 9", "pieces": ["2", "3", "4"], "answer": "3", "image": "orange", "have": 6, "total": 9, "hints": ["Con đếm tiếp từ 6 đến 9 nhé."], "praise": "Sáu thêm ba là chín." }] }
```
Nối cặp, 2–6 cặp. Bên nào có `image` thì chỉ hiện hình, chữ dành cho trình đọc màn hình. Không cặp nào được nối chéo mà vẫn đúng.
```json
{ "id": "join", "type": "match", "instruction": { "text": "Con nối từ với hình nhé." }, "hints": ["Con đọc lại từ rồi nhìn từng hình nhé."], "items": [{ "id": "join-1", "skill": "vi-word", "a": { "text": "mưa" }, "b": { "text": "hình mưa", "image": "raincloud" } }, { "id": "join-2", "skill": "vi-word", "a": { "text": "nón" }, "b": { "text": "hình nón", "image": "hat" } }] }
```
Xếp thứ tự, 2–8 mảnh, viết theo thứ tự đúng; web tự xáo trộn. Xếp thành câu thì mảnh cuối có dấu chấm ("nón."). Chỉ một cách xếp được tính là đúng, nên câu phải không đảo từ được, hoặc lời hướng dẫn đọc trước cả câu.
```json
{ "id": "order", "type": "order", "instruction": { "text": "Con xếp các từ thành câu \"Bé có nón\" nhé." }, "items": [{ "id": "order-1", "skill": "vi-sentence", "pieces": ["Bé", "có", "nón."], "images": ["kid", "hat"], "hints": ["Con nghe lại câu và xếp tiếp nhé: Bé có nón."], "praise": "Bé có nón. Con xếp đúng rồi!" }] }
```
Ghép tiếng, chỉ cho chương trình có học vần. Bé nghe từ rồi chọn lần lượt âm đầu, vần, dấu thanh. `word` là đúng một tiếng; hình gọi tên bằng hai tiếng thì ghi `speech` ("con trâu"). `onsets` 2–4 âm, `rhymes` 2–4 vần, `tones` 2–6 dấu trong `ngang`, `huyền`, `sắc`, `hỏi`, `ngã`, `nặng`. Phần nào bỏ đi thì đứng sẵn trong ô; tiếng không có âm đầu thì phải bỏ `onsets`. Tiếng "quyển", "quyết" với vần `uyên`, `uyêt` thì âm đầu ghi `q`. Web tự xáo trộn. Gợi ý dùng chung cho cả ba phần, nên viết sao cho phần nào cũng hợp.
```json
{ "id": "build", "type": "build-word", "instruction": { "text": "Con nghe rồi ghép thành tiếng nhé." }, "items": [{ "id": "build-1", "skill": "vi-rhyme", "word": "táo", "image": "apple", "onsets": ["s", "t"], "rhymes": ["ao", "âu"], "tones": ["huyền", "sắc"], "hints": ["Con chạm vào hình để nghe lại nhé.", "Con đọc thật chậm: táo."], "praise": "Con ghép được tiếng táo rồi!" }] }
```
Nói với bố mẹ, không chấm. Thường đứng cuối một chặng Luyện tập hoặc Hiểu bài. Nên có một gợi ý: hai gợi ý đẩy nút "Con nói xong rồi" xuống dưới màn điện thoại.
```json
{ "id": "tell", "type": "open-question", "instruction": { "text": "Con kể cho bố mẹ nghe: trời mưa con mang gì?" }, "suggestions": ["Con mang áo mưa."] }
```

## Phiếu ôn tập và kiểm tra

Chỉ dùng trong chặng `sheet`, và hiện chỉ cho chương trình có học vần. Khung bài thêm ba mục: `form` là `"review"` (có gợi ý) hoặc `"test"` (không có `hints`, `quote`, `rule`); `reviews` là mã các bài được ôn; `parts` là các buổi, mỗi buổi `{ "title", "minutes", "stops" }` không quá thời gian tối đa của chương trình, cộng lại bằng `durationMinutes`. Bài gồm các phiếu rồi tới `finish`. Lệnh kiểm tra đòi mỗi bài được ôn có ít nhất 2 câu và mọi vần của các bài đó có mặt (bài kiểm tra: mỗi bài ít nhất 1 câu). Bài mẫu: `vi-pre-book2-review-1`.

Không bao giờ cho bé thấy một từ viết sai. Bé chọn nhầm thì chữ không được ghi vào ô.

Nối hai cột, 2–4 cặp. `look` là `words` (mỗi thẻ một tiếng) hoặc `sentences` (mỗi thẻ nửa câu, hai nửa ghép lại thành một câu có chữ hoa đầu câu và dấu chấm). Không cặp nào được nối chéo mà vẫn có nghĩa. Hình chỉ hiện ra khi bé nối nhầm lần thứ hai hoặc đã nối đúng.
```json
{ "id": "halves", "type": "columns", "look": "sentences", "instruction": { "text": "Con nối hai phần để thành câu nhé." }, "hints": ["Con đọc liền hai phần, xem câu có đúng không nhé."], "items": [{ "id": "halves-1", "skill": "vi-sentence", "a": "Mẹ nấu", "b": "cháo cho bé.", "images": ["porridge"] }, { "id": "halves-2", "skill": "vi-sentence", "a": "Bố sơn", "b": "cửa sổ.", "images": ["paintwindow"] }] }
```
Điền chữ đầu, 2–4 từ một trang, mỗi từ một tiếng và một hình. `letters` là 2–3 chữ, chữ nào cũng phải có từ dùng tới. `rule` là thẻ "Nhớ nhé", bỏ đi khi không có quy tắc. Hai chữ đọc giống nhau mà không có quy tắc (d và gi) thì chỉ hỏi từ bé đã học.
```json
{ "id": "fill", "type": "fill-letters", "instruction": { "text": "Con điền g hay gh nhé." }, "rule": "gh đứng trước i, e, ê.", "letters": ["g", "gh"], "items": [{ "id": "fill-1", "skill": "vi-spelling", "word": "gấu", "image": "bear", "hints": ["Con xem chữ ngay sau ô trống nhé."] }, { "id": "fill-2", "skill": "vi-spelling", "word": "ghế", "image": "chair", "hints": ["Con xem chữ ngay sau ô trống nhé."] }] }
```
Đổi một phần của từ. `part` là `onset` (chữ đầu), `rhyme` (vần) hoặc `tone` (dấu). `choices` là 2–3 từ có thật, trong đó có `to.word`, và từ nào cũng chỉ khác `from.word` ở đúng phần đó. Gợi ý có sẵn trong website.
```json
{ "id": "tone", "type": "swap-part", "part": "tone", "instruction": { "text": "Con đổi dấu để thành từ mới nhé." }, "items": [{ "id": "swap-1", "skill": "vi-rhyme", "from": { "word": "cò", "image": "stork" }, "to": { "word": "cỏ", "image": "tuft" }, "choices": ["có", "cỏ"] }] }
```

## Đọc

Đoạn văn: mỗi dòng đúng một câu. `scene` không bắt buộc. Người và vật trong cảnh vẫy tay khi được đọc tới.
```json
{ "id": "passage", "type": "passage", "instruction": { "text": "Con nghe cả đoạn, rồi thử tự đọc nhé." }, "scene": "story", "sentences": ["Mưa to.", "Bé có nón."] }
```
Hiểu bài dùng `choose` kèm `quote`, là câu có trong đoạn văn, hiện lại khi bé chọn chưa đúng. Tiền tiểu học: lựa chọn nào cũng phải có `images` khác nhau.

Từ lạ trong câu và đoạn đọc ghi ở `newWords`, tối đa 3 từ: `{ "text": "và", "note": "và: nối hai người, hai vật. Bà và bé." }`. Mảnh ghép của `order` và `drag-drop` cũng bị đối chiếu với từ đã học. Từ lạ khai báo ở bài trước chưa tính là đã học; muốn bé nhớ thì đưa vào thẻ từ.

## Trò chơi

| Game | Hợp với | Không hợp với |
|---|---|---|
| `load-the-boat`, `mode: "sum"` | cộng các nhóm | so sánh, sắp thứ tự |
| `load-the-boat`, `mode: "pick"` | nghe rồi chọn từ, con vật, đồ vật có hình | mọi bài mà bé phải thấy chữ hoặc số trên món, vì món chỉ hiện hình |
| `lantern-pairs` | nối phép tính với kết quả, từ với hình, số với số | cặp có hai cách nối đều đúng |
| `bridge-builder` | sắp thứ tự số, xếp từ thành câu, nghe rồi xếp | thứ tự không rõ ràng |
| `market-stall` | đếm và lấy đúng số lượng, thêm cho đủ; nghe tên đồ vật kèm số | so sánh, quy luật; món không có hình |
| `sort-baskets` | phân loại vào 2–3 nhóm: bé hơn và lớn hơn 5, chẵn và lẻ, con vật và đồ chơi | món thuộc được hai nhóm |
| `treasure-path` | quy luật, đếm thêm, đếm lùi, các ô cùng kết quả, các từ cùng nhóm | câu hỏi chỉ có một bước |
| `odd-one-out` | nhận ra điểm chung, nói lý do | nhóm mà món nào cũng có thể coi là khác |
| `balance-scale` | hai bên bằng nhau, thêm và bớt trong phạm vi 10. Chỉ dùng cho Toán | số lớn hơn 10 |
| `missing-piece` | dãy số, phép tính thiếu một số, chữ cái còn thiếu của từ, câu thiếu một từ ngắn | câu dài, từ quá 8 chữ |
| `catch-by-ear` | nghe số, nghe từ, nghe phép tính rồi tìm kết quả | nội dung bắt buộc phải nhìn thấy đề |

Thuyền chở hàng và quầy hàng giữ nguyên thứ tự món đã viết, nên đặt món đúng ở vị trí khác nhau giữa các lượt. Các game khác thì web xáo trộn.

Chữ trên ô, toa tàu, bong bóng ≤ 8 ký tự; trên thẻ "lạc đàn" ≤ 12; trên thẻ xếp giỏ ≤ 16. Món có `image` thì bé chỉ thấy hình, chữ là lời đọc. Mọi game theo lượt đều nhận `hints` riêng cho từng lượt.

Chở thuyền, đúng 3 lượt. `mode: "sum"`: chọn các rổ cộng lại đúng `goal`, 3–6 rổ; nhiều cách chọn đều được. `mode: "pick"`: chọn đúng các món trong `goal`.
```json
{ "id": "boat", "type": "game", "template": "load-the-boat", "rower": "grandma", "instruction": { "text": "Con chọn đúng món để thuyền chạy nhé." }, "hints": ["Con nghe lại đề rồi nhìn từng món nhé."], "items": [
  { "id": "boat-1", "skill": "math-add", "mode": "sum", "prompt": { "text": "Thuyền chở vừa đúng 7 quả cam" }, "image": "orange", "unit": "quả cam", "goal": 7, "choices": [5, 4, 2] },
  { "id": "boat-2", "skill": "math-add", "mode": "pick", "prompt": { "text": "Chở bò và gà qua sông." }, "goal": ["bò", "gà"], "choices": [{ "text": "bò", "image": "cow" }, { "text": "gà", "image": "hen" }, { "text": "lợn", "image": "pig" }] },
  { "id": "boat-3", "skill": "math-add", "mode": "sum", "prompt": { "text": "Thuyền chở vừa đúng 9 quả cam" }, "image": "orange", "unit": "quả cam", "goal": 9, "choices": [6, 3, 5, 1] }
] }
```
Thắp đèn theo cặp, 4–6 cặp. Chữ trên đèn ≤ 8 ký tự. Nên dùng 4 cặp với chữ tối đa 6 ký tự: nhiều hơn thì màn điện thoại phải cuộn.
```json
{ "id": "lamps", "type": "game", "template": "lantern-pairs", "instruction": { "text": "Con nối hai đèn cùng nghĩa nhé." }, "hints": ["Con đọc lại từng đèn nhé."], "items": [
  { "id": "lamp-1", "skill": "math-add", "a": { "text": "3 + 2" }, "b": { "text": "5" } }, { "id": "lamp-2", "skill": "math-add", "a": { "text": "4 + 4" }, "b": { "text": "8" } },
  { "id": "lamp-3", "skill": "math-add", "a": { "text": "1 + 5" }, "b": { "text": "6" } }, { "id": "lamp-4", "skill": "math-add", "a": { "text": "7 + 2" }, "b": { "text": "9" } }
] }
```
Bắc cầu, đúng 3 lượt, mỗi lượt 3–6 tấm ván, mỗi tấm ≤ 16 ký tự. Từ 4 tấm mà tổng quá 18 ký tự thì cầu xếp thành hai hàng trên điện thoại. Lượt có yêu cầu khác thì phải có `hints` riêng.
```json
{ "id": "bridge", "type": "game", "template": "bridge-builder", "instruction": { "text": "Con xếp các tấm ván để làm cầu nhé." }, "hints": ["Con tìm số bé nhất và đặt trước nhé."], "items": [
  { "id": "bridge-1", "skill": "math-compare", "prompt": { "text": "Xếp số từ bé đến lớn" }, "pieces": ["2", "4", "7"] },
  { "id": "bridge-2", "skill": "math-compare", "prompt": { "text": "Xếp số từ bé đến lớn" }, "pieces": ["1", "3", "6", "9"] },
  { "id": "bridge-3", "skill": "math-compare", "prompt": { "text": "Bây giờ xếp số từ lớn đến bé" }, "pieces": ["10", "8", "5"], "hints": ["Con tìm số lớn nhất và đặt trước nhé."] }
] }
```
Quầy hàng, đúng 3 lượt, 2–4 món. `want` là số khách cần, 0 là món không mua; cả lượt tối đa 10 món. `customer` là hình người mua. Đề phải nói đủ món và số, hoặc đủ để bé tính ra số cần lấy.
```json
{ "id": "stall", "type": "game", "template": "market-stall", "instruction": { "text": "Con lấy đúng món khách cần nhé." }, "hints": ["Con nghe lại xem khách cần mấy quả nhé."], "items": [
  { "id": "stall-1", "skill": "math-count", "customer": "mum", "prompt": { "text": "Cô mua 3 quả cam nhé." }, "goods": [{ "text": "quả cam", "image": "orange", "want": 3 }, { "text": "quả dâu", "image": "strawberry", "want": 0 }] },
  { "id": "stall-2", "skill": "math-count", "customer": "grandma", "prompt": { "text": "Bà mua 2 quả xoài và 4 quả dâu." }, "goods": [{ "text": "quả dâu", "image": "strawberry", "want": 4 }, { "text": "quả cam", "image": "orange", "want": 0 }, { "text": "quả xoài", "image": "mango", "want": 2 }] },
  { "id": "stall-3", "skill": "math-add", "customer": "kidhat", "prompt": { "text": "Cháu có 4 quả bưởi rồi. Cháu cần đủ 6 quả." }, "goods": [{ "text": "quả bưởi", "image": "pomelo", "want": 2 }, { "text": "quả xoài", "image": "mango", "want": 0 }], "hints": ["Con đếm tiếp từ 4 đến 6 nhé."] }
] }
```
Xếp vào giỏ, 2–3 giỏ (tên ≤ 20 ký tự), 6–9 món. Mỗi món thuộc đúng một giỏ, giỏ nào cũng có món. Web đưa từng món ra theo thứ tự ngẫu nhiên.
```json
{ "id": "sort", "type": "game", "template": "sort-baskets", "instruction": { "text": "Con xếp mỗi số vào đúng giỏ nhé." }, "hints": ["Con so số trên thẻ với số 5 nhé."], "baskets": [{ "id": "less", "text": "Bé hơn 5" }, { "id": "more", "text": "Lớn hơn 5" }], "items": [
  { "id": "sort-1", "skill": "math-compare", "thing": { "text": "3" }, "basket": "less" }, { "id": "sort-2", "skill": "math-compare", "thing": { "text": "8" }, "basket": "more" }, { "id": "sort-3", "skill": "math-compare", "thing": { "text": "2 + 2" }, "basket": "less", "hint": "Hai cộng hai bằng mấy nhỉ?" },
  { "id": "sort-4", "skill": "math-compare", "thing": { "text": "10" }, "basket": "more" }, { "id": "sort-5", "skill": "math-compare", "thing": { "text": "1" }, "basket": "less" }, { "id": "sort-6", "skill": "math-compare", "thing": { "text": "6" }, "basket": "more" }
] }
```
Tìm đường, đúng 3 lượt, mỗi lượt 3–4 bước. Mỗi bước một ô đúng (`right`) và 1–2 ô sai (`wrong`). `start` là ô bé đứng lúc đầu, không bắt buộc. Đề "từ bé đến lớn" thì ô sai phải sai thứ tự; muốn bé đếm thêm thì viết rõ "Đếm thêm 2".
```json
{ "id": "path", "type": "game", "template": "treasure-path", "instruction": { "text": "Con tìm đường tới kho báu nhé." }, "hints": ["Con đọc lại các ô đã đi qua nhé."], "items": [
  { "id": "path-1", "skill": "math-pattern", "prompt": { "text": "Đếm thêm 2" }, "start": { "text": "2" }, "steps": [{ "right": { "text": "4" }, "wrong": [{ "text": "3" }, { "text": "5" }] }, { "right": { "text": "6" }, "wrong": [{ "text": "7" }] }, { "right": { "text": "8" }, "wrong": [{ "text": "7" }, { "text": "9" }] }] },
  { "id": "path-2", "skill": "math-add", "prompt": { "text": "Đi qua các ô bằng 7" }, "steps": [{ "right": { "text": "5 + 2" }, "wrong": [{ "text": "5 + 3" }] }, { "right": { "text": "3 + 4" }, "wrong": [{ "text": "3 + 3" }] }, { "right": { "text": "6 + 1" }, "wrong": [{ "text": "6 + 2" }] }] },
  { "id": "path-3", "skill": "math-pattern", "prompt": { "text": "Cam, dâu xen kẽ" }, "start": { "text": "quả cam", "image": "orange" }, "steps": [{ "right": { "text": "quả dâu", "image": "strawberry" }, "wrong": [{ "text": "quả cam", "image": "orange" }] }, { "right": { "text": "quả cam", "image": "orange" }, "wrong": [{ "text": "quả dâu", "image": "strawberry" }] }, { "right": { "text": "quả dâu", "image": "strawberry" }, "wrong": [{ "text": "quả cam", "image": "orange" }] }] }
] }
```
Ai lạc đàn, đúng 3 lượt, 3–5 món. `odd` là chữ của món khác nhóm. Tìm xong thì bé chọn lý do: `reasons` 2–3 câu, mỗi câu ≤ 60 ký tự, `reason` là câu đúng.
```json
{ "id": "odd", "type": "game", "template": "odd-one-out", "instruction": { "text": "Bạn nào đi lạc? Con chạm vào bạn đó nhé." }, "hints": ["Con xem các bạn còn lại giống nhau ở điểm nào nhé."], "items": [
  { "id": "odd-1", "skill": "math-shape", "prompt": { "text": "Món nào khác các món kia?" }, "things": [{ "text": "quả cam", "image": "orange" }, { "text": "gấu bông", "image": "teddy" }, { "text": "quả xoài", "image": "mango" }], "odd": "gấu bông", "reasons": ["Vì đó là đồ chơi", "Vì đó là quả"], "reason": "Vì đó là đồ chơi" },
  { "id": "odd-2", "skill": "math-add", "prompt": { "text": "Phép tính nào có kết quả khác?" }, "things": [{ "text": "2 + 3" }, { "text": "4 + 1" }, { "text": "3 + 3" }], "odd": "3 + 3", "reasons": ["Vì bằng 6, còn lại bằng 5", "Vì bằng 5, còn lại bằng 6"], "reason": "Vì bằng 6, còn lại bằng 5" },
  { "id": "odd-3", "skill": "math-compare", "prompt": { "text": "Số nào khác các số kia?" }, "things": [{ "text": "1" }, { "text": "9" }, { "text": "2" }, { "text": "3" }], "odd": "9", "reasons": ["Vì số đó lớn hơn 5", "Vì số đó bé hơn 5"], "reason": "Vì số đó lớn hơn 5" }
] }
```
Cân thăng bằng, đúng 3 lượt. `left` 1–2 rổ đứng yên, tổng tối đa 10. `right` là số có sẵn ở bên phải, khác tổng bên trái. Cân chỉ nghiêng khi bé bấm "Cân thử".
```json
{ "id": "scale", "type": "game", "template": "balance-scale", "instruction": { "text": "Con thêm hoặc bớt cam ở bên phải để cân thăng bằng nhé." }, "hints": ["Con đếm bên trái trước nhé."], "items": [
  { "id": "scale-1", "skill": "math-count", "prompt": { "text": "Bên trái có một rổ cam" }, "image": "orange", "unit": "quả cam", "left": [5], "right": 2 },
  { "id": "scale-2", "skill": "math-add", "prompt": { "text": "Bên trái có hai rổ cam" }, "image": "orange", "unit": "quả cam", "left": [3, 4], "right": 0 },
  { "id": "scale-3", "skill": "math-add", "prompt": { "text": "Bên phải đang nhiều quá" }, "image": "orange", "unit": "quả cam", "left": [2, 4], "right": 9 }
] }
```
Mảnh còn thiếu, đúng 3 lượt. `cells` là 3–6 toa viết đủ, `gap` là toa bị giấu (đếm từ 0), `others` là 1–3 mảnh sai. `image` là hình minh họa cho cả đoàn tàu, ví dụ hình con bò cho "c o w".
```json
{ "id": "train", "type": "game", "template": "missing-piece", "instruction": { "text": "Con tìm toa tàu còn thiếu nhé." }, "hints": ["Con đọc các toa từ trái sang phải nhé."], "items": [
  { "id": "train-1", "skill": "math-pattern", "prompt": { "text": "Số nào còn thiếu?" }, "cells": [{ "text": "2" }, { "text": "4" }, { "text": "6" }, { "text": "8" }], "gap": 2, "others": [{ "text": "5" }, { "text": "7" }] },
  { "id": "train-2", "skill": "math-add", "prompt": { "text": "Phép tính còn thiếu số nào?" }, "cells": [{ "text": "6" }, { "text": "+" }, { "text": "3" }, { "text": "=" }, { "text": "9" }], "gap": 2, "others": [{ "text": "2" }, { "text": "4" }] },
  { "id": "train-3", "skill": "math-pattern", "prompt": { "text": "Toa nào còn thiếu?" }, "cells": [{ "text": "quả cam", "image": "orange" }, { "text": "quả dâu", "image": "strawberry" }, { "text": "quả cam", "image": "orange" }, { "text": "quả dâu", "image": "strawberry" }], "gap": 3, "others": [{ "text": "quả cam", "image": "orange" }] }
] }
```
Nghe và chạm, 4–6 món đang bay (`things`), 4–6 lượt nghe. `prompt` **không hiện ra**, máy chỉ đọc. `answer` là chữ của món đúng; không hỏi một món hai lần liền nhau.
```json
{ "id": "catch", "type": "game", "template": "catch-by-ear", "instruction": { "text": "Con nghe rồi chạm đúng bong bóng nhé." }, "hints": ["Con bấm nghe lại một lần nữa nhé."], "things": [{ "text": "3" }, { "text": "5" }, { "text": "7" }, { "text": "10" }], "items": [
  { "id": "catch-1", "skill": "math-count", "prompt": { "text": "Số bảy" }, "answer": "7" }, { "id": "catch-2", "skill": "math-add", "prompt": { "text": "2 + 3" }, "answer": "5", "hint": "Hai thêm ba nữa là mấy nhỉ?" },
  { "id": "catch-3", "skill": "math-count", "prompt": { "text": "Số ba" }, "answer": "3" }, { "id": "catch-4", "skill": "math-count", "prompt": { "text": "Số mười" }, "answer": "10" }
] }
```

## Về đích
`effort` là một việc bé đã làm trong bài, `badge` là tên huy hiệu, `cast` 1–4 hình.
```json
{ "id": "end", "type": "finish", "instruction": { "text": "Con đã về đích rồi!" }, "effort": "Đọc được cả đoạn văn", "badge": "Bạn của mưa", "cast": ["kid", "raincloud"] }
```
