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
| `learn` | tap-count, merge-groups, number-line, picture-explore, word-cards, sentence-cards |
| `practice` | choose, listen-choose, drag-drop, match, order, open-question |
| `read` | passage |
| `comprehension` | choose, open-question |
| `game` | game, mỗi chặng đúng một |
| `finish` | finish |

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
Thẻ câu: mỗi thẻ đúng một câu, 1–3 hình.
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
Kéo thả vào chỗ trống, 2–5 mảnh, mỗi mảnh nên dưới 40 ký tự. Lời hỏi phải nằm trong `prompt.text`, vì bé có thể tắt tiếng. `have` và `total` vẽ khay còn thiếu. `prompt` riêng khi mỗi câu cần lời khác nhau.
```json
{ "id": "fill", "type": "drag-drop", "instruction": { "text": "Con kéo số còn thiếu vào ô trống." }, "items": [{ "id": "fill-1", "skill": "math-add", "before": "6 +", "after": "= 9", "pieces": ["2", "3", "4"], "answer": "3", "image": "orange", "have": 6, "total": 9, "hints": ["Con đếm tiếp từ 6 đến 9 nhé."], "praise": "Sáu thêm ba là chín." }] }
```
Nối cặp, 2–6 cặp. Bên nào có `image` thì chỉ hiện hình, chữ dành cho trình đọc màn hình. Không cặp nào được nối chéo mà vẫn đúng.
```json
{ "id": "join", "type": "match", "instruction": { "text": "Con nối từ với hình nhé." }, "hints": ["Con đọc lại từ rồi nhìn từng hình nhé."], "items": [{ "id": "join-1", "skill": "vi-word", "a": { "text": "mưa" }, "b": { "text": "hình mưa", "image": "raincloud" } }, { "id": "join-2", "skill": "vi-word", "a": { "text": "nón" }, "b": { "text": "hình nón", "image": "hat" } }] }
```
Xếp thứ tự, 2–8 mảnh, viết theo thứ tự đúng; web tự xáo trộn. Chỉ một cách xếp được tính là đúng, nên câu phải không đảo từ được, hoặc lời hướng dẫn đọc trước cả câu.
```json
{ "id": "order", "type": "order", "instruction": { "text": "Con xếp các từ thành câu \"Bé có nón\" nhé." }, "items": [{ "id": "order-1", "skill": "vi-sentence", "pieces": ["Bé", "có", "nón"], "images": ["kid", "hat"], "hints": ["Con nghe lại câu và xếp tiếp nhé: Bé có nón."], "praise": "Bé có nón. Con xếp đúng rồi!" }] }
```
Nói với bố mẹ, không chấm. Thường đứng cuối một chặng Luyện tập hoặc Hiểu bài. Nên có một gợi ý: hai gợi ý đẩy nút "Con nói xong rồi" xuống dưới màn điện thoại.
```json
{ "id": "tell", "type": "open-question", "instruction": { "text": "Con kể cho bố mẹ nghe: trời mưa con mang gì?" }, "suggestions": ["Con mang áo mưa."] }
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

Cả ba game giữ nguyên thứ tự lựa chọn đã viết, trừ tấm ván và hàng đèn dưới thì web xáo trộn. Đặt món đúng ở vị trí khác nhau giữa các lượt.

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

## Về đích
`effort` là một việc bé đã làm trong bài, `badge` là tên huy hiệu, `cast` 1–4 hình.
```json
{ "id": "end", "type": "finish", "instruction": { "text": "Con đã về đích rồi!" }, "effort": "Đọc được cả đoạn văn", "badge": "Bạn của mưa", "cast": ["kid", "raincloud"] }
```
