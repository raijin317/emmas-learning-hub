# Kế hoạch ôn tập và kiểm tra "Đánh vần - tập 2"

Trạng thái (2027-01-01 22:40): người dùng đã duyệt kế hoạch và cấu trúc tập phiếu (bản mẫu `dist/review-46/index.html`). **Khung chương trình ở mục 0 đã duyệt**; lát 2 và 3 xong, Ôn tập 1 đã nghiệm thu; lát 4 xong kèm audio, 5 bài ôn tập đã nghiệm thu; lát 5 (bài kiểm tra cuối) soạn xong kèm audio, chờ người dùng nghe. Mục 1 đến 7 mô tả cấu trúc tập phiếu, nay dùng cho 5 bài ôn tập; nội dung mẫu ở mục 6 chuyển sang bài kiểm tra cuối. Mục 0 thay cho mục 8 cũ.

## 0. Khung chương trình mới
Người dùng yêu cầu ngày 2027-01-01: cứ 10 bài có 1 bài ôn tập, và thêm 1 bài kiểm tra cuối bao quát 45 bài.

### Thứ tự học
| Học | Rồi tới | Vần cần ôn | Số câu | Chia buổi |
|---|---|---|---|---|
| Bài 1 đến 10 | **Ôn tập 1** | 26 | 40 | 3 buổi |
| Bài 11 đến 20 | **Ôn tập 2** | 29 | 40 | 3 buổi |
| Bài 21 đến 30 | **Ôn tập 3** | 28 | 40 | 3 buổi |
| Bài 31 đến 40 | **Ôn tập 4** | 33 | 40 | 3 buổi |
| Bài 41 đến 45 | **Ôn tập 5** | 15 | 28 | 3 buổi, ngắn hơn |
| | **Kiểm tra cuối tập 2** | mỗi bài trong 45 bài ít nhất 1 câu | 70 | 6 phần |

Tổng cộng 51 bài thay cho 46. "Bài 1" đến "Bài 45" giữ nguyên tên và nội dung.

### Bài ôn tập
- Đúng cấu trúc bản mẫu: 3 buổi, 6 phiếu, cùng các dạng bài, sai thì có gợi ý và làm lại.
- Chỉ dùng vần bé đã học tới lúc đó. Website tự kiểm tra: **mỗi vần của nhóm có mặt ít nhất 1 lần, mỗi bài có ít nhất 2 câu.**
- Ôn tập 5 chỉ có 5 bài với vần hiếm (uynh, oăm, uêch...) nên ít câu hơn. Phần điền chữ dùng thêm từ của các bài trước.

### Bài kiểm tra cuối
| Phần | Kiểm tra | Câu | Dạng bài |
|---|---|---|---|
| 1 | Bài 1 đến 10 | 12 | Nghe chọn từ 3, nối thành từ 4, điền chữ 3, đổi một phần 2 |
| 2 | Bài 11 đến 20 | 12 | Như phần 1 |
| 3 | Bài 21 đến 30 | 12 | Như phần 1 |
| 4 | Bài 31 đến 40 | 12 | Như phần 1 |
| 5 | Bài 41 đến 45 | 10 | Nghe chọn từ 3, nối thành từ 4, tìm vần 3 |
| 6 | Câu và đọc hiểu, cả tập | 12 | Nối câu 3, xếp câu 3, hai đoạn đọc, mỗi đoạn 3 câu hỏi |

- **Mỗi bài trong 45 bài có ít nhất 1 câu**, website tự kiểm tra. Khoảng 30 phút, mỗi phần khoảng 5 phút, nên làm mỗi ngày 1 phần.
- Khác bài ôn tập: không có thẻ "Nhớ nhé", không có gợi ý. Bé sai thì được chọn lại một lần; vẫn sai thì website cho xem đáp án rồi đi tiếp, để bé không bị kẹt.
- Bé không thấy điểm. Phụ huynh thấy số câu đúng ngay lần đầu của từng phần và những bài nên học lại.
- Thay nội dung Bài 46 hiện tại, giữ mã bài và huy hiệu.

### Ảnh hưởng đã kiểm tra trong code
| Chỗ | Ảnh hưởng | Cách xử lý |
|---|---|---|
| Tiến độ và huy hiệu của bé | Lưu theo mã bài nên không mất | Không cần làm gì |
| Bé đã học qua Bài 10 | Website gợi ý bài sau bài vừa học xong, không kéo bé về bài ôn cũ | Bài ôn vẫn mở được trên đường học |
| Số trên đảo ở trang chủ | Đang đếm theo vị trí: "Bài 11" sẽ mang số 12 | Bài ôn và bài kiểm tra hiện biểu tượng riêng, không tính số |
| Thứ tự trong thư viện | Phải đổi số thứ tự trong file của Bài 11 đến 45 để chèn bài ôn | Đổi bằng lệnh, không đụng nội dung; có test |
| Giao bài | Bài mới không tự giao cho bé | Phụ huynh bấm giao như mọi bài mới |
| Bé đã có huy hiệu Bài 46 cũ | Bài kiểm tra mới sẽ hiện là đã xong | Vẫn mở và làm lại được |
| Giới hạn 10 phút một bài | Bài ôn và bài kiểm tra dài hơn | Áp giới hạn cho từng buổi |

Không đổi cấu trúc database, không thêm thư viện ngoài.

### Nội dung có đủ không
- Cả 131 vần đều đã có từ kèm hình. Mỗi nhóm có từ 39 từ hai tiếng trở lên để làm phần nối từ (cần 8), sau khi lọc sẽ ít hơn vì phải chọn cặp chỉ nối được một cách.
- **Thiếu từ có gh, ngh và gi kèm hình** ở các nhóm đầu. Cần vẽ khoảng 10 hình: ghế, ghẹ, nghé, nghệ, giỏ, giày... và 5 ảnh bìa bài ôn. Cảnh của đoạn đọc dùng lại cảnh đã có, viết đoạn mới.

### Việc phải làm, chia lát
| Lát | Nội dung | Dừng cho người dùng xem |
|---|---|---|
| 1 | Bản mẫu (xong) | Đã duyệt cấu trúc |
| 2 | Website: kiểu bài ôn tập và bài kiểm tra, ba dạng bài mới, thứ tự và số trên đảo, các luật kiểm tra | |
| 3 | Ôn tập 1, vẽ hình, chơi thử | **Có**, làm mẫu cho 4 bài sau |
| 4 | Ôn tập 2 đến 5 | **Có** |
| 5 | Kiểm tra cuối tập 2 | **Có** |
| 6 | Bảng kết quả cho phụ huynh, cho cả ôn tập và kiểm tra | **Có** |
| 7 | Audio Mai Phương, ước tính khoảng 7.000 điểm cho cả 6 bài (tháng này còn khoảng 17.000, tự tính) | **Có**, báo số điểm đúng trước khi tạo |

## 1. Tóm tắt
- Bài ôn tập thành một **tập phiếu**: 3 buổi, mỗi buổi 2 phiếu, tổng 6 phiếu, 40 câu, khoảng 17 phút. Mỗi buổi 5 đến 7 phút. Bé nghỉ sau bất kỳ phiếu nào, lần sau vào học tiếp đúng chỗ.
- Bốn dạng người dùng yêu cầu đều làm được. Dạng thứ năm, sửa từ sai, được thay bằng **"Đổi một phần, thành từ mới"**. Ba dạng dùng lại phần đã có, hai dạng phải làm mới.
- **Cả tập phiếu không hiện từ viết sai nào**, kể cả khi bé chọn nhầm.
- Bé làm sai thì được gợi ý và làm lại. Bé chỉ thấy con dấu hoàn thành, **không thấy điểm**. Phụ huynh xem được mỗi phiếu đúng ngay lần đầu mấy câu và nên ôn lại bài nào.

**Đã xác nhận:** bài ôn tập là Bài 46 (sách chỉ có 46 bài). Kế hoạch này **thay nội dung Bài 46**, giữ nguyên mã bài, huy hiệu và vị trí trên danh sách.

## 2. Bài 46 hiện nay thiếu gì
Bài 46 đang theo khung của bài học thường (8 chặng, 10 phút): đọc từ, nghe chọn, ghép tiếng, đọc câu, kéo từ, đọc đoạn. Chưa có nối từ, điền g/gh, đổi từ, nối câu, xếp câu. Mỗi dạng chỉ 2 câu nên chưa cho biết bé vững phần nào.

## 3. Tìm hiểu đề thật
| Nguồn | Dạng bài gặp |
|---|---|
| [Ôn tập, VietJack](https://vietjack.com/de-kiem-tra-lop-1/bai-7-on-tap-trang-162-bthn-tieng-viet-lop-1-kntt.jsp) | Nối hai tiếng thành từ (khoai + lang), điền vần và dấu thanh, sắp xếp từ thành câu |
| [Đề học kì 1, Kết nối tri thức](https://loigiaihay.com/de-so-1-de-kiem-tra-hoc-ki-1-sach-ket-noi-tri-thuc-voi-cuoc-song-tieng-viet-1-a84726.html) | Đọc, trả lời câu hỏi về bài đọc, chép, điền c/k, ng/ngh, g/gh |
| [Đề học kì 1, Chân trời sáng tạo](https://loigiaihay.com/de-so-1-de-kiem-tra-hoc-ki-1-sach-chan-troi-sang-tao-tieng-viet-1-a84728.html) | Đọc hiểu, chép, điền vần dễ lẫn: uôi/uôn/uôm, ach/êch/ich |
| [Phân biệt âm đầu, VietJack](https://vietjack.com/tai-lieu-tieng-viet/chu-diem-2-phan-biet-chinh-ta-cac-am-dau-de-nham-lan-tntv1.jsp) | Điền g/gh, ng/ngh, d/gi/r; tìm từ viết sai chính tả |

Điều rút ra:
- Đây đều là đề **lớp 1**. Raijin chưa tìm được bộ đề riêng cho bé 5 đến 6 tuổi, nên hạ mức: bỏ phần chép và viết, câu nào cũng có hình hoặc gợi ý, mỗi màn 3 đến 4 câu.
- **c/k, g/gh, ng/ngh có quy tắc rõ:** k, gh, ngh đứng trước i, e, ê. Dạy được bằng một thẻ nhớ.
- **d/gi không có quy tắc, và nghe không phân biệt được.** Giọng Bắc đọc hai chữ này giống nhau. Vì vậy câu d/gi chỉ hỏi từ bé đã học và luôn có hình. Không hỏi ch/tr, s/x, vì giọng đọc của website cũng phát âm giống nhau ("chanh" và "tranh").
- **Nhìn từ viết sai có thể làm bé nhớ nhầm**, nên bỏ dạng sửa từ sai. [Một nghiên cứu](https://rd.springer.com/chapter/10.1007/978-94-017-3054-9_9) ghi nhận thấy từ viết sai làm giảm độ chính xác khi viết sau đó. Raijin mới đọc được phần tóm tắt, và phần lớn nghiên cứu làm với người lớn.
- **Đổi từng phần của một từ đúng để ra từ đúng khác** là cách dạy đã được thử. [Nghiên cứu Word Building, 2003](https://sites.pitt.edu/~perfetti/PDF/Focusing%20attention%20decoding%20children%20with%20poor%20reading-%20MCandlis%20et%20al..pdf) cho trẻ ghép thẻ chữ, mỗi lần chỉ đổi một chữ cái hoặc cụm chữ ghi một âm. Sau 20 buổi, 11 trong 12 trẻ đạt mức tiến bộ đề ra về đọc thành tiếng, nhóm chưa học là 4 trong 12. Giới hạn: nhóm nhỏ, trẻ 7 đến 10 tuổi đọc yếu, học tiếng Anh, và kết quả là của cả chương trình chứ không riêng bài đổi chữ.

## 4. Tính khả thi của từng dạng
| Yêu cầu | Làm được không | Cách làm |
|---|---|---|
| 1. Nối thành từ: xích + đu | Được, sửa ít | Dạng nối cặp đã có. Thêm kiểu hai cột A, B có đường nối; nối đúng thì hiện hình và đọc cả từ |
| 2. Điền g, gh, d, gi | Được, **làm mới** | Một phiếu 3 từ có hình, chung 2 ô chữ. Dạng kéo thả đang có chỉ làm từng câu, chữ bị rời khỏi từ |
| 3. Nối thành câu: Đàn ong + hút mật hoa | Được, sửa ít | Cùng kiểu hai cột như dạng 1, ô rộng hơn |
| 4. Xếp từ thành câu | Được, có sẵn | Khác bài thường: bé nhìn tranh, không được nghe trước câu |
| 5. Sửa từ sai: cây céo → cây kéo | **Không làm**, thay bằng đổi một phần: kéo → kẹo | **Làm mới.** Bé thấy từ đúng có hình, đổi chữ đầu, vần hoặc dấu để ra từ của hình thứ hai |
| 6. Dạng thêm | Được, có sẵn | Nghe tìm từ, tìm vần, đọc đoạn và trả lời bằng hình |

Các cặp nối được chọn để **chỉ có một cách nối đúng**. Ví dụ không đặt "mặt trời" cạnh "cầu trượt", vì "cầu trời" cũng có nghĩa.

**Chọn dạng thay cho sửa từ sai**
| Phương án | Ví dụ | Nhận xét |
|---|---|---|
| **A. Đổi một phần, thành từ mới (chọn)** | kéo → kẹo, mèo → bèo | Giữ thao tác thay chữ như ý ban đầu; bé phải nhìn kỹ chữ đầu, vần và dấu; chỉ gặp từ đúng |
| B. Nhìn hình, chọn từ đúng | Hình cái kéo: kéo / kẹo / kèo | Làm nhanh vì có sẵn, nhưng giống dạng nghe chọn từ ở Phiếu 1 |
| C. Đưa từ về nhà chữ c hoặc nhà chữ k | cua, cá về nhà c; kẹo, kính về nhà k | Ôn quy tắc tốt, nhưng trùng với Phiếu 3 |

## 5. Chọn layout
| Phương án | Ưu điểm | Nhược điểm |
|---|---|---|
| **A. Bản đồ 3 buổi, mỗi trạm là một phiếu (chọn)** | Bé đã quen bản đồ; mỗi phiếu ngắn; có sẵn phần học tiếp; vừa điện thoại | Phải thêm cách nhóm trạm theo buổi |
| B. Một tờ dài như đề giấy, cuộn từ trên xuống | Giống đề thật | Chữ nhỏ trên điện thoại, bé dễ nản, khó biết đang ở đâu |
| C. Chuỗi trò chơi | Vui | Đã chốt môn Tiếng Việt không có game; khó giống đề kiểm tra |

**Bản đồ**
```
  BUỔI 1 · TỪ          BUỔI 2 · CHỮ           BUỔI 3 · CÂU VÀ BÀI ĐỌC
 [1 Nghe, tìm từ]     [3 Điền chữ]           [5 Nối câu, xếp câu]
 [2 Nối thành từ]     [4 Đổi một phần]       [6 Đọc hiểu]  →  Nhận huy hiệu
   ~5 phút  ☘ nghỉ       ~5 phút  ☘ nghỉ        ~7 phút
```

**Một phiếu**: nền giấy kẻ ô ly, góc trên ghi tên phiếu và "tờ 1/2", dưới cùng là bạn dẫn đường và nút đi tiếp.
```
 Nối thành từ        tờ 1/2      Điền chữ: c hay k    tờ 2/4      Đổi một phần     từ 4/4
 ┌────────┐      ┌────────┐      Nhớ nhé: k đứng trước i, e, ê     (hình kéo)     (hình kẹo)
 │ xích   │━━━━━━│ đu     │      (hình cua)    [ _ ]ua                kéo    →     ke[ _ ]o
 │ búp    │      │ rốt    │      (hình kẹo)    [ _ ]ẹo
 │ cà     │      │ đóm    │      (hình kính)   [ _ ]ính               đổi dấu:
 │ đom    │      │ bê     │           ( c )   ( k )                ( dấu huyền )  ( dấu nặng )
 └────────┘      └────────┘
```
Trên điện thoại vẫn giữ hai cột, vì mỗi ô chỉ có một tiếng. Riêng nối câu thì ô rộng hơn và chỉ 3 cặp mỗi tờ.

## 6. Nội dung từng phiếu
Chỉ dùng vần đã học. Chữ in đậm là đáp án.

**Phiếu 1. Nghe, tìm từ** (4 câu, giữ từ Bài 46 cũ)
- Nghe chọn từ: **lươn** / lương / liên; **tầng** / tăng / tần.
- Tìm vần: từ nào có vần ươu (**hươu** / lựu / chiếu); từ nào có vần uyên (**thuyền** / tuyết / kiến).

**Phiếu 2. Nối thành từ** (8 cặp, 2 tờ)
- Tờ 1: **xích đu, búp bê, cà rốt, đom đóm**.
- Tờ 2: **bập bênh, bóng bay, điện thoại, tắc kè**.

**Phiếu 3. Điền chữ** (12 từ, 4 tờ)
- g hay gh: **g**ấu, **gh**ế, **g**ương.
- c hay k: **c**ua, **k**ẹo, **k**ính.
- ng hay ngh: **ng**ựa, **ngh**é, **ng**ô.
- d hay gi (nhớ từ đã học): **d**ép, **gi**un, **gi**ường.
- Bé chọn nhầm chữ thì chữ đó quay về chỗ cũ, **không ghép vào từ**, để không hiện ra từ viết sai.

**Phiếu 4. Đổi một phần, thành từ mới** (4 từ). Website đọc từ thứ nhất, bé nhìn hình thứ hai rồi chọn phần cần đổi.
| Từ đã có | Đổi | Từ mới | Nếu chọn nhầm thì ra |
|---|---|---|---|
| mèo | chữ đầu: **b** / tr | **bèo** | trèo |
| cốc | vần: **oc** / uc | **cóc** | cúc |
| gấu | vần: **ôi** / oi | **gối** | gói |
| kéo | dấu: **nặng** / huyền | **kẹo** | kèo |

Chọn nhầm vẫn ra một từ có thật. Website đọc từ đó lên để bé tự nghe ra là chưa khớp với hình, rồi cho chọn lại.

**Phiếu 5. Nối câu, xếp câu** (6 cặp và 3 câu)
- Nối tờ 1: Đàn ong + **hút mật hoa.** · Bác sĩ + **khám bệnh cho bé.** · Gà trống + **gáy ò ó o.**
- Nối tờ 2: Vầng trăng + **sáng cả làng.** · Cá chép + **bơi ở hồ sen.** · Chim oanh + **hót ở cành cây.**
- Xếp câu theo tranh: **Bé / đeo / kính / xanh.** · **Thuyền / trôi / trên / sông.** · **Thỏ / viết thiếp / mời / voi.** Từ đầu viết hoa và từ cuối có dấu chấm, nên chỉ có một cách xếp đúng.

**Phiếu 6. Đọc hiểu** (1 đoạn, 3 câu hỏi, giữ từ Bài 46 cũ): đoạn "Đêm hội" 3 câu, trả lời bằng cách chọn hình.

## 7. Kết quả
- **Với bé:** sai thì có gợi ý và làm lại tới khi đúng. Mỗi phiếu xong được đóng một con dấu cỏ bốn lá. Xong cả tập thì nhận huy hiệu như cũ.
- **Với phụ huynh:** thêm một bảng kết quả bài ôn.

| Phiếu | Đúng ngay lần đầu (ví dụ) | Nên ôn lại |
|---|---|---|
| Nối thành từ | 7/8 | Bài 27 (bập bênh) |
| Điền chữ | 9/12 | ng và ngh |

- Thêm kỹ năng "Chính tả" vào báo cáo. Báo cáo chung chỉ kết luận khi có từ 8 câu ở ít nhất 2 bài, nên kỹ năng này sẽ ghi "Chưa đủ dữ liệu"; bảng kết quả bài ôn vẫn hiện đủ.

## 8. Việc phải làm, chia lát (bản cũ, đã thay bằng mục 0)
| Lát | Nội dung | Dừng cho người dùng xem |
|---|---|---|
| 1 (xong, chờ duyệt) | Bản mẫu bấm được trên máy: bản đồ 3 buổi, nối hai cột, điền chữ, đổi một phần. Chưa nối dữ liệu | **Có**, duyệt hình thức trước khi làm tiếp |
| 2 | Khuôn "bài ôn tập" và hai dạng mới, kèm luật kiểm tra: một cách nối đúng, chữ điền đúng chính tả, từ mới chỉ khác từ cũ một phần, mỗi lựa chọn nhầm phải ghi rõ ra từ nào để người soạn kiểm tra là từ có thật | |
| 3 | Soạn nội dung Bài 46 mới, vẽ hình còn thiếu (con nghé, đàn ong hút mật), chơi thử ở điện thoại và máy tính | **Có**, chơi thử cả bài |
| 4 | Bảng kết quả cho phụ huynh | |
| 5 | Audio Mai Phương, sau khi nội dung đã duyệt | **Có**, báo số điểm trước |

- **Database:** không đổi cấu trúc. **Thư viện ngoài:** không thêm.
- **Audio:** khoảng 50 đến 65 câu mới, dưới 1.600 điểm. Câu đã có thì dùng lại.
- Chỉ test phần mới, Bài 46, và vài bài cũ có dùng dạng nối và xếp câu.

## 9. Rủi ro
- Bé đang học dở Bài 46 cũ: câu hỏi mới có mã mới. Bé đã học xong vẫn giữ huy hiệu. Trường hợp dở dang sẽ có test riêng ở lát 2.
- Phụ huynh có thể sửa bài trên website. Hai dạng mới ban đầu chỉ cho ẩn hoặc hiện, chưa cho sửa từng chữ, để không tạo ra câu sai chính tả.
- Chữ trong phiếu nối câu dài, dễ tràn trên điện thoại 375 px. Lát 1 kiểm tra chỗ này trước.

## 10. Để sau, chưa làm
- Bản in ra giấy để bé cầm bút nối và tô.
- Đề thứ hai cùng dạng, để bé ôn lại mà không thuộc đáp án.
