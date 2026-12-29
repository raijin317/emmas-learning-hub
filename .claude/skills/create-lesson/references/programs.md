# Chương trình và môn học

Số liệu và câu trích lấy từ Chương trình GDPT 2018 (ban hành kèm Thông tư 32/2018/TT-BGDĐT), tra ngày 29/12/2026 trên trang đăng lại toàn văn: [Ngữ văn](https://hoatieu.vn/phap-luat/chuong-trinh-giao-duc-pho-thong-tong-the-mon-ngu-van-161474), [Toán](https://hoatieu.vn/phap-luat/chuong-trinh-giao-duc-pho-thong-tong-the-mon-toan-161480), [Làm quen tiếng Anh lớp 1, 2](https://hoatieu.vn/bieu-mau/chuong-trinh-giao-duc-pho-thong-lam-quen-tieng-anh-lop-1-va-lop-2-1398). **Chưa đối chiếu với bản gốc của Bộ.** Tháng 12/2026 Bộ đang lấy ý kiến điều chỉnh nội dung các môn, nên các con số có thể đổi.

## Mẫu program.json

Ba file dưới đây đã có, không sửa khi soạn bài: `math/grade-1`, `english/grade-1`, `vietnamese/pre-primary`, `vietnamese/grade-1`.

| Chương trình | `id` | Tên hiện | `order` | `ages` | `maxMinutes` |
|---|---|---|---|---|---|
| Tiền tiểu học | `pre-primary` | Tiền tiểu học / Pre-primary | 1 | [5, 6] | 10 |
| Lớp 1 | `grade-1` | Lớp 1 / Grade 1 | 2 | [6, 7] | 15 |
| Lớp 1 nâng cao | `grade-1-advanced` | Lớp 1 nâng cao / Grade 1 Plus | 3 | [6, 7] | 15 |
| Lớp 2 | `grade-2` | Lớp 2 / Grade 2 | 4 | [7, 8] | 20 |
| Lớp 3 | `grade-3` | Lớp 3 / Grade 3 | 5 | [8, 9] | 20 |
| Lớp 4 | `grade-4` | Lớp 4 / Grade 4 | 6 | [9, 10] | 20 |
| Lớp 5 | `grade-5` | Lớp 5 / Grade 5 | 7 | [10, 11] | 20 |

Toán và Tiếng Anh, mọi lớp:
```json
{ "id": "grade-2", "names": { "vi": "Lớp 2", "en": "Grade 2" }, "order": 4, "ages": [7, 8], "maxMinutes": 20 }
```
Tiếng Việt lớp 2 đến lớp 5 có đường đi riêng: Khởi động → Từ khó → Luyện → Đọc văn bản → Hiểu bài → Luyện vận dụng → Về đích.
```json
{
  "id": "grade-2", "names": { "vi": "Lớp 2", "en": "Grade 2" }, "order": 4, "ages": [7, 8], "maxMinutes": 20,
  "structure": { "opening": ["warm-up"], "cycle": { "stops": ["learn", "practice"], "min": 1, "max": 1 }, "middle": { "stops": ["read", "comprehension"], "optional": false }, "closing": ["practice", "finish"] }
}
```
Khối `reading` chỉ dành cho tiền tiểu học và lớp 1, vì nó bắt mọi tiếng trong bài đọc phải là tiếng đã học, hoặc gồm vần đã học.

## Môn mới
Chép `subject.json` của môn gần nhất rồi đổi. `uiLanguage` là `vi` hoặc `en`; `speechLanguage` dạng `vi-VN`; `color` chọn trong `sky`, `berry`, `grass`, `sun`, `orange`, `grape`; `icon` và `decor` là tên hình. Mã kỹ năng không được trùng với môn khác. Không ghi `structure` thì bài có hai trò chơi như Toán.

Thêm kỹ năng cho môn đang có: thêm một dòng vào `skills`, không đổi mã đang dùng. Ví dụ Toán lớp 2 cần `math-add-100`.

## Tiếng Việt
**Tiền tiểu học: học vần** (người dùng yêu cầu ngày 29/12/2026): học vần → từ có vần đó → cặp từ → câu → đoạn ngắn nếu đủ từ. Website không đọc đánh vần, bé tự đánh vần; máy chỉ đọc vần và cả từ.
- Trình tự các vần do người dùng đưa, ghi vào `reading.rhymes.order` trong `vietnamese/pre-primary/program.json`, đúng thứ tự, không dấu thanh. `reading.rhymes.known` là vần bé biết sẵn. Chưa có trình tự thì hỏi người dùng, không tự đặt.
- Từ bài học vần đầu tiên trở đi, mọi chữ bé phải tự đọc (từ, cặp từ, câu, lựa chọn, mảnh ghép, tên trong tranh khởi động) chỉ gồm vần đã học hoặc biết sẵn. Lệnh kiểm tra báo từng tiếng vi phạm. Lời hướng dẫn, câu hỏi, gợi ý và lời khen thì máy đọc, nên không bị ràng buộc.
- Mỗi bài 1–3 vần, và dùng lại vần của các bài trước trong cặp từ và câu. Vần dễ lẫn (ao/âu, an/ang) nên đi cùng nhau trong câu hỏi.
- Bài ôn không cần thẻ vần, chỉ cần từ và câu gồm vần đã học.
- Bài để xem cách trình bày: bài học vần mới nhất trong `library/`; chưa có thì `git show 2c9c8c8:library/vietnamese/pre-primary/vi-pre-ao/lesson.json`.

**Lớp 1** (người dùng đã duyệt, ngắn hơn chương trình của Bộ): đọc trơn từ → câu → đoạn → hiểu, không có phần học vần. Giới hạn của cả hai chương trình do lệnh `lesson:kit` in ra.

**Lớp 2 đến lớp 5**, độ dài văn bản, đơn vị là chữ, đều là "khoảng":

| Lớp | Truyện | Miêu tả | Thơ | Văn bản thông tin |
|---|---|---|---|---|
| 1 | 90–130 | 90–130 | 50–70 | 90 |
| 2 | 180–200 | 150–180 | 70–90 | 110–140 |
| 3 | 200–250 | 180–200 | 80–100 | 120–150 |
| 4 | 280–330 | 200–250 | 100–120 | 150–180 |
| 5 | 300–350 | 200–250 | 110–130 | 230 |

Mỗi bài lớp 2 đến 5: một văn bản tự viết, từ khó có `note`; 4 đến 8 câu hỏi từ dễ đến khó theo thứ tự chi tiết, nghĩa của từ, trình tự sự việc, suy luận, ý chính, liên hệ bản thân. Câu chọn đáp án phải có `quote` là câu trong bài chứa thông tin cần tìm. Câu liên hệ bản thân dùng `open-question` kèm `suggestions`.

Câu trích dùng được cho lớp 1:
- "Hỏi và trả lời được những câu hỏi đơn giản liên quan đến các chi tiết được thể hiện tường minh."
- "Đọc đúng âm, vần, tiếng, từ, câu (có thể đọc chưa thật đúng một số tiếng có vần khó, ít dùng)."
- "Liên hệ được tranh minh hoạ với các chi tiết trong văn bản."
- "Nhận biết được trình tự của các sự việc trong văn bản."

## Toán lớp 1
Câu trích dùng được:
- "Đếm, đọc, viết được các số trong phạm vi 10; trong phạm vi 20; trong phạm vi 100."
- "Nhận biết được chục và đơn vị, số tròn chục."
- "Nhận biết được cách so sánh, xếp thứ tự các số trong phạm vi 100 (ở các nhóm có không quá 4 số)."
- "Nhận biết được ý nghĩa của phép cộng, phép trừ."
- "Thực hiện được phép cộng, phép trừ (không nhớ) các số trong phạm vi 100."
- "Thực hiện được việc cộng, trừ nhẩm trong phạm vi 10."
- "Nhận biết được vị trí, định hướng trong không gian: trên - dưới, phải - trái, trước - sau, ở giữa."
- "Nhận dạng được hình vuông, hình tròn, hình tam giác, hình chữ nhật thông qua việc sử dụng bộ đồ dùng học tập cá nhân hoặc vật thật."

Phép cộng, trừ có nhớ không thuộc lớp 1.

## Tiếng Anh lớp 1
- Cả năm "Khoảng 35 - 70 từ vựng trong các chủ đề quen thuộc, ưu tiên danh từ và động từ." Mỗi bài 5 đến 6 từ mới.
- Chủ đề: màu sắc, con vật, đồ vật trong lớp, đồ chơi, hoạt động hằng ngày, số đếm 1–10, ngôi nhà, quả và đồ ăn, bộ phận cơ thể.
- Bé nghe, nhắc lại, gọi tên sự vật, trả lời bằng từ hoặc cụm từ. Không yêu cầu viết câu.

Lớp khác hoặc nội dung chưa có ở đây: tìm văn bản chương trình, chỉ trích câu đã thật sự đọc thấy, rồi thêm vào file này kèm nguồn.
