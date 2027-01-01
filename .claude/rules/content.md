---
paths:
  - "library/**"
---

# Quy tắc nội dung bài học

Áp dụng cho mọi bài trong `library/`, kể cả khi sửa một chữ. Soạn bài mới thì dùng skill `create-lesson`; bài Tiếng Việt tiền tiểu học thì dùng `create-vi-pre-lesson`.

## 1. Đúng kiến thức
- Mỗi bài một mục tiêu chính, ghi ở `objective` bằng việc bé làm được ("Tính được...", "Đọc trơn được..."), không ghi "Hiểu", "Nắm vững".
- Lớp 1 đến lớp 5 bám yêu cầu cần đạt của Chương trình GDPT 2018. Câu trích và số liệu nằm ở [programs.md](../skills/create-lesson/references/programs.md).
- `curriculumRef.text` chỉ ghi câu đã có trong `programs.md` hoặc trong tài liệu người dùng đưa. Không nhớ chắc thì để `null`. `verified` luôn là `false` cho tới khi người dùng tự đối chiếu với văn bản của Bộ.
- Chỗ nào chưa chắc đúng thì ghi `[cần kiểm tra]` ngay trong bài. Bài đó sẽ tự ở lại dạng nháp, phụ huynh không thấy. Không đoán.
- Tính lại từng phép tính, thử từng đáp án sai xem có vô tình đúng không.

## 2. Tự viết
- Không chép câu, bài toán, đoạn văn, thơ, lời bài hát từ sách giáo khoa, sách truyện hay trang web. Tài liệu chỉ để biết kiến thức và mức độ.
- Tài liệu do chính người dùng viết và họ yêu cầu giữ nguyên lời thì được giữ.
- Không dùng nhân vật có bản quyền (Doraemon, Elsa, Pikachu...), không nhắc nhãn hiệu.
- Nhân vật dùng tên thường gặp: Na, Bin, Mai, Nam, bà, mẹ, bố. Không dùng tên thật của các bé đang học.

## 3. Giọng văn
- Bài Toán và Tiếng Việt gọi bé là "con". Câu ngắn, một ý. Lời hướng dẫn tối đa hai câu.
- Bài học vần: từ, cặp từ, câu chỉ dùng vần đã học. Không viết lời đánh vần ("trờ - âu - trâu") ở bất kỳ đâu, vì máy sẽ đọc lên. Lệnh kiểm tra xem mọi chỗ bé tự đọc; lời máy đọc, gợi ý của câu hỏi mở (`suggestions`) và tên huy hiệu thì không, người soạn tự xem.
- Bài học vần: phần khởi động cho bé nghe từ chứa vần sẽ học của chính bài đó, không ôn chuyện khác.
- Bài ôn tập và bài kiểm tra: không bao giờ cho bé thấy từ viết sai, không có dạng "sửa từ sai".
- Bài Tiếng Anh: mọi chữ bé thấy và nghe đều là tiếng Anh, câu dưới 10 từ. Riêng `description` và `objective` viết tiếng Việt vì phụ huynh đọc.
- Khen việc bé làm ("Con đếm đủ rồi!"), không khen thông minh, không so sánh với bạn khác.
- Gợi ý không chê, không dùng "sai rồi", "không đúng". Gợi ý đầu chỉ cách nghĩ, gợi ý sau cụ thể hơn, chưa đọc luôn đáp án. Lượt chơi có yêu cầu khác các lượt kia thì có `hints` riêng.
- Tình huống gần gũi với trẻ em Việt Nam: chợ quê, bữa cơm, ngày Tết, đồng ruộng, lớp học.
- Không có bạo lực, hù dọa, quảng cáo, tôn giáo, chính trị, hay việc nguy hiểm cho trẻ (lửa, điện, leo trèo, đi với người lạ).

## 4. Chính tả
- Dùng chữ quốc ngữ dạng dựng sẵn (NFC). Dấu thanh đặt kiểu "hòa", "thúy".
- Dùng từ phổ thông như các bài đã có: "quả", "bố", "lợn", "bát".
- Dấu trừ là "-", dấu nhân "×", dấu chia ":". Hai bên dấu phép tính và dấu so sánh có khoảng trắng: `5 + 2`, `7 > 4`.

## 5. Hình và tiếng
- Hình phải đúng với chữ: từ nào hình đó, phép tính 5 + 2 thì hình có đúng 5 và 2 quả. Chỉ dùng tên hình có thật, xem [pictures.md](../skills/create-lesson/references/pictures.md).
- Phép tính có chỗ trống phải có `speech`: "6 + ? = 10" đọc là "Sáu cộng mấy bằng mười?".
- `speech` viết đúng ngôn ngữ của môn. Không đưa tên bé vào.
- Audio chỉ dành cho bài học, bài đọc và hướng dẫn của từng mục. Lời chào, lời giới thiệu ("Hôm nay mình học..."), tên bài, tên chặng, lời khen chỉ hiện chữ. `instruction` có lời giới thiệu thì `speech` chỉ ghi phần hướng dẫn.
- Chỉ thẻ vần ở phần Học vần được đánh vần. Mọi phần khác đọc nguyên từ, nguyên vần.
- Lời chỉ dẫn và gợi ý dùng lại nguyên văn câu đã có ở bài trước, không viết câu gần giống: câu giống hệt dùng chung audio, khác một chữ là phải tạo mới và tốn điểm.
- Không tạo audio cho cả thư viện. Chỉ tạo cho bài người dùng yêu cầu, theo [voice.md](../skills/create-vi-pre-lesson/references/voice.md).
- Câu nghe (`listen-choose`) không để lộ đáp án trong `instruction`, `label` hay gợi ý đầu.

## 6. Câu hỏi
- Mỗi kỹ năng chính có ít nhất 4 câu trong phần Luyện tập và Hiểu bài. Toán và Tiếng Anh: kỹ năng có trong phần Luyện tập đều là chính. Tiếng Việt: `vi-word` và kỹ năng đọc hiểu là chính, `vi-sentence` có thể ít hơn. Bài học vần: `vi-rhyme` là chính, các kỹ năng khác có thể ít hơn. Báo cáo cần 8 câu từ hai bài mới kết luận được.
- Vị trí đáp án đúng thay đổi giữa các câu. Đáp án nhiễu là lỗi bé hay mắc, không phải đáp án vô lý.
- Độ khó tăng dần trong bài. Game chỉ dùng kiến thức đã học trong chính bài đó.
- Câu hỏi mở (`open-question`) không chấm và không vào báo cáo.

## 7. Mã không đổi
- Mã bài và mã câu đã lên thư viện thì không đổi, vì kết quả học của bé gắn với mã đó. Chỉ sửa chữ thì giữ mã; thay hẳn bằng câu khác thì đặt mã mới.
- Không sửa `status`: lệnh `library:sync` tự ghi `published` hoặc `draft`.
- Xóa file bài hoặc đổi thư mục của bài: hỏi người dùng trước. Phụ huynh bấm "Xóa bài" trên website thì chỉ thư viện của gia đình đó mất bài, file trong `library/` vẫn còn và chạy `library:sync` không làm bài hiện lại.
