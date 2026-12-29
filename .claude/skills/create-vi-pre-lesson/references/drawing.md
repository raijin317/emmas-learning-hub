# Vẽ hình, cảnh và ảnh bìa

Hình là SVG viết bằng JavaScript, bé nhìn thấy ngay trên website. Đọc phần đầu `apps/web/src/art/art.js` (bộ bút `Pen`) và `apps/web/src/art/spelling.js` (toàn bộ hình của Bài 1, 2) trước khi vẽ: chép cách làm ở đó nhanh và đều tay hơn nghĩ từ đầu.

## Đặt ở đâu
- Bài 1–5: `apps/web/src/art/spelling.js`. Sau đó mỗi 5 bài một file mới, tên theo bài đầu: `spelling-06.js` cho Bài 6–10, `spelling-11.js` cho Bài 11–15. Nhờ vậy không file nào quá dài. File mới thì thêm một dòng `import` trong `index.js`.
- Dòng `import` đó đứng sau `scenes.js`, vì `scenes.js` tạo ra `Art.stage`. Hàm riêng trong file này thì file khác không gọi được; hình đã vẽ xong thì chỗ nào cũng dùng lại được bằng `put`.
- Khung một file, chạy được:
  ```js
  /* Pictures for the spelling lessons 6 to 10. */
  import { Art, Pen } from './art.js';

  (() => {
    const { P, LN, C, O, R, A, LIMB, at, eyes, cheeks, smile, grin, face, fluff, turn, who, wall, WOOD, LEAFY, STEEL } = Pen, put = Art.put;
    const ball = () => C(30, 30, 26, '#FF9FBB', '#D9577F') + LN('M8 30h44', '#fff', 4) + face(30, 30, 1.1);
    const kidball = () => put('kid', 0, 0) + at(ball(), 82, 44, .7);
    const schoolyard = () => wall(0, 0, 600, 200, '#D6F1FF') + wall(0, 200, 600, 160, '#A6DE93') + who('bé', put('kid', 90, 130, 1.1)) + who('bóng', at(ball(), 300, 250, 1.2));
    Object.assign(Art.stage, { schoolyard });
    Art.add({ ball: [60, 60, ball], kidball: [130, 146, kidball] });
  })();
  ```
- `Art.add({ tên: [rộng, cao, hàm] })`. Tên tiếng Anh, chữ thường, viết liền: `caneplate`, `rainkid`. Tên đã có thì không đặt lại, vì sẽ đè lên hình của bài khác.
- Ảnh bìa: thêm một dòng vào `COVERS` trong `scenes.js`, tên `vi-pre-<vật>`, 160 x 160, dùng `put` các hình vừa vẽ. Phần chính nằm giữa, vì trên huy hiệu ảnh bìa bị cắt tròn; `lesson:art` vẽ cả hai kiểu.

## Bộ bút

| Lệnh | Vẽ gì |
|---|---|
| `P(d, màu, viền, nét)` | đường bất kỳ, cú pháp `path` của SVG |
| `LN(d, viền, nét)` | nét không tô |
| `C(x, y, r, …)`, `O(x, y, rx, ry, …)`, `R(x, y, rộng, cao, bo, …)` | tròn, bầu dục, chữ nhật bo góc |
| `LIMB(d, màu, viền, dày)` | ống tròn đầu: tay, chân, vòi voi, cành cây |
| `face(x, y, cỡ)` | mặt cười đủ mắt, má, miệng |
| `eyes(x, y, hở, cỡ)`, `cheeks(x, y, hở, cỡ)`, `smile(x, y, rộng)`, `grin(x, y, rộng)` | từng phần của mặt, khi `face` không vừa. `hở` là khoảng từ giữa mặt ra mỗi bên |
| `WOOD`, `LEAFY`, `STEEL` | cặp màu tô và viền của gỗ, lá, kim loại: `R(0, 0, 80, 20, 5, ...WOOD)` |
| `at(hình, x, y, cỡ, lật)` | dời, phóng, lật ngang |
| `put('tên', x, y, cỡ, lật)` | đặt một hình đã có trong bộ |
| `turn(hình, độ, x, y)` | xoay quanh một điểm |
| `A('kiểu', hình, tâm)` | cho chuyển động nhẹ: `sway` lắc lư, `swing` đung đưa, `bob` nhấp nhô, `wave` vẫy, `spin` quay, `drift` trôi, `drop` rơi, `steam` hơi bốc, `twinkle` lấp lánh, `pulse` phập phồng, `nod` gật, `tail` vẫy đuôi, `flap` vỗ cánh |
| `fluff([[x, y, r]…], màu, viền)` | mây, tán cây |
| `who('tên', hình)` | gắn tên cho vật trong cảnh, để nó vẫy khi được đọc tới |
| `wall(x, y, rộng, cao, màu)` | mảng nền không viền |

## Phong cách
- Dễ thương, tròn, mảng màu phẳng. Không viền đen: viền là màu đậm hơn của chính màu tô ("#FF9FBB" viền "#D9577F"). Nét chính 3–4, nét phụ 2–2.6.
- Đồ vật là nhân vật chính của bài thì có `face`, mặt thẳng. Vật xoay nghiêng quá 45 độ thì mặt trông kỳ, nên giảm độ nghiêng hoặc bỏ mặt.
- Người lấy từ bộ có sẵn (`kid`, `girl`, `grandma`, `mum`, `dad`, `pupil`), khung 104 x 146, tay phải giơ lên quanh điểm (83, 66): đặt đồ vật cầm tay vào đó.
- Hình của từ: một vật, đầy khung, nhận ra ở cỡ 32 pixel trên hàng thẻ. Bỏ chi tiết vụn, giữ đặc điểm riêng (đốt mía, gai dứa, càng cua).
- Tranh của câu: khung ngang khoảng 190–280 x 140–180, có đủ ai, làm gì, với cái gì. "Ngựa chở dưa về nhà" cần ngựa, xe và dưa. Rộng hơn nữa thì trên điện thoại người bé tí.
- Vẽ vật thành hàm riêng, không viết thẳng vào `Art.add`, để dùng lại trong tranh của câu, trong cảnh và trên bìa.

## Cảnh, 600 x 360
Vẽ từ sau ra trước: nền trời hoặc tường, vật xa, người, rồi bàn hay mặt đất che chân người, vật gần. Người đứng sau bàn mà bàn không che chân thì trông như bay.
- Mọi vật sẽ được chạm phải bọc trong `who('từ', …)`, và chỉ vẽ một cái cho mỗi từ.
- Cảnh nói đúng đoạn đọc: đoạn viết "Bé để mía ở đĩa" thì trong cảnh mía nằm trên đĩa.
- Chừa chỗ cho nhãn chữ. Trên điện thoại, nhãn hiện dưới tâm vòng chạm khoảng 12% chiều cao; nhãn một tiếng rộng khoảng 12% cảnh, hai tiếng khoảng 22%. Vậy nên:
  - cùng một hàng thì cách nhau ít nhất 20%, cạnh từ hai tiếng thì 25%; khác hàng thì lệch nhau ít nhất 25% chiều dọc;
  - `y` không quá 80; `x` từ 10 đến 90, từ hai tiếng thì từ 13 đến 85.
- Lấy số `x`, `y` từ `npm run lesson:art -- grid:<tên cảnh>`: tờ ảnh có kẻ phần trăm.

## Xem và sửa
`npm run lesson:art -- spoon pineapplestall cover:vi-pre-vase grid:kitchen` ghi ra `test-results/art/spoon.png`, lấy tên theo hình đầu tiên. Mỗi hình hiện cỡ lớn và cỡ nhỏ như trên thẻ. Mở ảnh đó ra xem, đừng tin vào tọa độ. Các lỗi đã gặp:
- Hình bị cắt ở mép vì vẽ ra ngoài khung, nhất là lá, càng, cánh, và phần chuyển động.
- Vật lơ lửng, hai vật chồng nhau sai thứ tự trước sau.
- Nhìn ra vật khác: đũa thành bút chì, thìa thành gương. Hỏi: một bé 5 tuổi gọi tên này ngay không?
- Tranh của câu thiếu mất người hoặc vật trong câu.
Xem theo nhóm vài hình một lần, sửa tới khi đạt.

## Ghi vào bảng hình
Làm sau khi đã nhìn từng màn, vì tọa độ hay đổi ở bước đó. Thêm mọi hình, cảnh (kèm tọa độ các vật) và ảnh bìa mới vào [pictures.md](../../create-lesson/references/pictures.md), đúng ba bảng ở đó. Bài sau nhờ bảng này mà biết hình nào dùng lại được. `npm test -- skill` báo ngay khi thiếu hoặc sai tên.
