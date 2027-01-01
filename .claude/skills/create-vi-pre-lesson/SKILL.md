---
name: create-vi-pre-lesson
description: Soạn hoặc sửa bài học Tiếng Việt tiền tiểu học (học vần, giáo trình "Đánh vần - tập 2", mã bài vi-pre-*) cho Emma's Learning Hub, từ chọn từ, vẽ hình và cảnh riêng, viết bài, đến kiểm tra và đưa vào thư viện trên máy. Dùng mỗi khi người dùng nói "soạn bài 3", "tạo các bài tiếp theo", "làm tiếp giáo trình đánh vần", "bài vần ai oi ôi", "bài ôn tập vần", hoặc góp ý nội dung, câu chữ, hình ảnh của một bài học vần, kể cả khi không nhắc tên skill. Toán, Tiếng Anh và Tiếng Việt lớp 1 trở lên thì dùng create-lesson.
argument-hint: "[bài số mấy, hoặc góp ý cần sửa]"
---

# Soạn bài học vần (Tiếng Việt, Tiền tiểu học)

Yêu cầu: $ARGUMENTS

Kết quả cần có: đúng những bài được yêu cầu, có hình vẽ riêng, đã chơi thử và nhìn từng màn, đã vào thư viện trên máy này. Rồi dừng, chờ người dùng nghiệm thu. Lệnh dưới đây viết cho Git Bash; trong PowerShell gõ `npm.cmd` thay cho `npm`.

## Bài thế nào là đạt
Hai bài người dùng đã duyệt là chuẩn: `library/vietnamese/pre-primary/vi-pre-book2-01` và `vi-pre-book2-02`. Trước đó có 5 bài đạt mọi lệnh kiểm tra mà vẫn bị xóa hết, vì khởi động không dính tới vần của bài, hình mượn không đúng từ, các câu rời nhau. Lệnh kiểm tra không thấy được những điều đó, nên người soạn phải tự giữ:

1. **Một bài là một câu chuyện nhỏ quanh một cảnh vẽ riêng.** Cảnh mở đầu bài, từ và câu xoay quanh nó, rồi bé tự đọc một đoạn về chính cảnh đó. Gặp lại cảnh quen, bé 5 tuổi đoán được nghĩa và tự tin đọc.
2. **Từ nào hình đó, câu nào tranh đó.** Bé dùng hình để biết mình đọc đúng chưa, nên hình gần giống là dạy sai. Chưa có hình thì vẽ; người dùng đã muốn vậy, không cần hỏi lại.
3. **Khởi động cho bé nghe chính các vần sắp học**, không ôn chuyện khác.
4. **Bé tự đánh vần.** Máy chỉ đọc vần và đọc cả từ. Không viết lời đánh vần ("mờ - ia - mia") ở bất kỳ chỗ nào, vì máy sẽ đọc lên. Riêng vần trên thẻ ở phần Học vần ("iêm") thì website tự đánh vần; mọi phần khác đọc nguyên từ, nguyên vần, kể cả từ một chữ cái ("ở").
5. **Chỉ dùng vần đã học** ở mọi chữ bé phải tự đọc.
6. **Mỗi bài 4–5 loại bài tập**, thay đổi giữa các bài, và câu hỏi không để lộ đáp án.

## 1. Chuẩn bị
1. Đọc `docs/STATE.md`: có bài nào đang dở không, người dùng vừa dặn gì.
2. Xem bài cần soạn dạy vần nào trong [book-2.md](references/book-2.md). Người dùng nói "các bài tiếp theo" mà không nói mấy bài thì soạn 2 bài kế tiếp. Nhiều hơn 5 bài thì chia đợt, mỗi đợt tối đa 5 bài, hết đợt thì dừng chờ nghiệm thu.
3. Người dùng đưa file (ảnh sách, PDF, Word): đọc theo mục 2 của [create-lesson](../create-lesson/SKILL.md). File chỉ để biết vần và mức độ, không chép câu.
4. Chạy một lần cho cả đợt: `npm run lesson:kit -- vietnamese pre-primary <số bài>`. Lệnh cho biết bài đã có, vần đã học, hình đã có và các dạng luyện tập đã bốc cho từng bài. Dùng đúng dạng đã bốc, không chạy lại để bốc loại khác; chỉ đổi sang loại dự phòng khi loại đó không hợp với vần, và nói lý do khi báo cáo.
5. Đọc [writing.md](references/writing.md), [drawing.md](references/drawing.md), [quy tắc nội dung](../../rules/content.md), và `lesson.json` của hai bài chuẩn. Dữ liệu từng dạng bài ở [activities.md](../create-lesson/references/activities.md), chỉ cần các mục Khung của bài, Học, Luyện tập, Đọc; hình đang có ở [pictures.md](../create-lesson/references/pictures.md).

Làm trọn từng bài (bước 2 đến 6) rồi mới sang bài sau, và ghi một dòng vào `docs/STATE.md` sau mỗi bài: phiên có thể bị ngắt giữa chừng. Quy trình chung của project bảo commit sau mỗi lát; riêng bài học thì chưa commit, vì còn chờ người dùng nghiệm thu.

## 2. Chọn từ và cảnh
Nghĩ từ trước, cảnh sau, vì vần quyết định có gì để vẽ.
1. Viết ra khoảng 8 từ cho mỗi vần mới: vật, con vật, việc làm mà bé 5 tuổi biết và vẽ được. Lọc bằng lệnh:
   `npm run lesson:words -- "ai, oi, ôi" "gà mái" "voi" "nồi" "nải chuối"`
   Lệnh xếp từ theo vần và chỉ ra từ có vần chưa học. Đưa cả câu vào cũng được. Bài ôn tập thì ghi `on-tap` thay cho danh sách vần.
2. Chọn một nơi mà nhiều từ trong số đó có mặt một cách tự nhiên (nhà bà, hồ mưa, chợ, bếp, sân trường). Cảnh cần 5–6 vật để chạm, vần mới nào cũng có ít nhất một vật, tốt nhất là hai.
3. Viết đoạn đọc 3 câu kể việc xảy ra trong cảnh đó, rồi mới viết các cặp từ và câu lẻ.
4. Lập bảng: từ hoặc câu | hình | đã có hay phải vẽ. Mỗi bài thường phải vẽ 8–14 hình, 1 cảnh, 1 ảnh bìa. Nhờ vẽ câu chuyện quanh các vật giống nhau, nhiều tranh chỉ là ghép lại hình vừa vẽ.

Nói cho người dùng biết ý tưởng trong vài dòng (cảnh, từ, đoạn đọc) rồi làm tiếp luôn. Danh sách bài đã được người dùng đưa, nên không cần chờ duyệt dàn ý, trừ khi họ muốn xem trước.

## 3. Vẽ
Làm theo [drawing.md](references/drawing.md): vẽ, xem bằng `npm run lesson:art -- <tên hình> cover:<tên> grid:<tên cảnh>`, sửa, xem lại. Hình nào nhìn vào mà không gọi ngay được tên thì vẽ lại.

## 4. Viết bài
Theo khung và câu mẫu trong [writing.md](references/writing.md). Mã bài `vi-pre-book2-<số bài hai chữ số>`. `order` là chỗ đứng trên đường học, không phải số bài: cứ sau 10 bài có một bài ôn tập chen vào, nên Bài 11 có `order` 12. `status` là `draft`, `setId` là `spelling-book-2`. File ở `library/vietnamese/pre-primary/<mã bài>/lesson.json`.

Bài ôn tập và bài kiểm tra có khung riêng, làm bằng các phiếu: xem mục "Bài ôn tập và bài kiểm tra" trong [writing.md](references/writing.md).

## 5. Kiểm tra
1. `npm run library:validate`, sửa theo lý do in ra, rồi đọc bảng vần in dưới tên bài.
2. Đọc lại từng câu hỏi như một bé đang học, theo danh sách cuối [writing.md](references/writing.md). Lệnh không biết đáp án nhiễu có vô tình đúng hay không.
3. Có hình mới thì `npm test -- art`.
4. Chơi thử bài vừa soạn: `npm run e2e -- lessons.spec -g "<mã bài>"`. Lệnh này xóa ảnh cũ trong `test-results/`, nên xem xong ảnh của bài này rồi mới chơi thử bài sau.

Sửa quá 3 vòng mà bài chưa đạt thì để ở dạng nháp và báo lý do. Lệnh đòi điều vô lý với một bài đang đúng thì báo người dùng, không bẻ bài cho vừa lệnh.

## 6. Nhìn từng màn
`npm run lesson:look -- <mã bài>` ghép ảnh chụp thành vài tờ: 375 là điện thoại, có mọi màn và mọi thẻ; 1440 là máy tính, chỉ có màn cuối của mỗi hoạt động. Mở xem hết. Gợi ý khi bé trả lời sai không có trong ảnh, nên đọc lại trong `lesson.json`. Đây là bước bắt được nhiều lỗi nhất: chữ bị che, hình quá nhỏ, nhãn đè lên nhau, tranh không khớp câu, đề bài nói sẵn đáp án. Ở trang dài, thanh nút nằm giữa ảnh là do cách chụp cả trang, không phải lỗi. Sửa xong thì chơi thử và xem lại các tờ có thay đổi.

Cảnh đã yên vị rồi mới ghi hình, tọa độ và ảnh bìa vào `pictures.md` (xem cuối [drawing.md](references/drawing.md)), rồi chạy `npm test -- skill`.

## 7. Đưa vào thư viện, báo cáo, dừng
1. Hết đợt, chạy `npm run check` một lần, vì hình vẽ là code của website. Lệnh mất vài phút, nên chạy nền và đọc kết quả thật.
2. `npm run library:sync` đưa bài vào database trên máy này. Tạo audio theo [voice.md](references/voice.md), đúng chuẩn của Bài 1, dùng lại câu chỉ dẫn đã có audio. Lệnh tạo audio tốn điểm Vbee, nên báo số điểm và hỏi người dùng trước.
3. Ghi `docs/PROGRESS.md` (bài, hình đã vẽ, đã kiểm tra gì) và `docs/STATE.md` (chờ nghiệm thu bài nào).
4. Báo người dùng bằng lời ngắn, dễ hiểu: mỗi bài có cảnh gì, từ gì, đoạn đọc, loại bài tập; thư mục bài; từ nào nên nghe thử giọng đọc; cách mở để xem. Phụ huynh phải vào "Thư viện" thêm bài thì bé mới thấy.
5. Dừng. Không soạn bài sau khi người dùng chưa nghiệm thu. Không commit, không push, không đưa lên Cloudflare khi người dùng chưa yêu cầu.

## Được sửa gì
Bài trong `library/`, hình trong `apps/web/src/art/`, bảng hình `pictures.md`, và `docs/`. Hình cũ vẽ lỗi (bị cắt mép) thì được sửa nhẹ, giữ nguyên dáng và tên, rồi kể trong báo cáo, vì bài khác cũng dùng hình đó. Cần đổi giao diện, luật kiểm tra hay test thì dừng lại, nói rõ vì sao và hỏi người dùng: những thứ đó ảnh hưởng tới mọi bài và mọi môn.

## Sửa bài đã có
- Góp ý chữ hoặc hình: sửa đúng chỗ đó, giữ nguyên mã bài, mã chặng, mã câu, vì kết quả học của bé gắn với mã. Thay hẳn một câu hỏi thì đặt mã mới cho câu đó.
- Bỏ một từ hay một vần có thể làm các bài sau thiếu vần: xem kết quả kiểm tra của mọi bài.
- Làm lại hẳn một bài: dùng mã mới (`vi-pre-book2-03b`) để kết quả bài cũ không dính vào bài mới. Xóa bài cũ thì hỏi trước.
- Góp ý nào sẽ còn đúng cho các bài sau thì đề xuất thêm vào `writing.md` hoặc `drawing.md`.
- Vẫn làm đủ bước 5 đến 7.
