# PROCESS - Emma's Learning Hub

> Quy trình riêng của project, rút từ PLAN.md mục 14 đã duyệt. root-builder và root-reviewer làm theo file này. Không được nới lỏng quy tắc xin duyệt trong ~/raijin/RULES.md.

## Mức quy trình: Chặt
Website mở trên internet và có dữ liệu trẻ em. Lỗi phân quyền có thể để lộ dữ liệu của gia đình khác.

## Lệnh
| Việc | Lệnh |
|---|---|
| Cài đặt | `npm ci` |
| Chạy | `npm run dev`, mở http://localhost:8787 |
| Lint | `npm run lint` |
| Kiểm tra kiểu | `npm run typecheck` |
| Test phần vừa sửa | `npm test -- <tên file>` |
| Test toàn bộ | `npm run check` (lint, kiểu, test, build, bấm thử) |

Trong PowerShell trên máy này gõ `npm.cmd` thay cho `npm`. Không gọi thẳng `vitest`: nó lỗi khi thư mục mở bằng `d:\` chữ thường, `npm test` đã xử lý.

## Vòng lặp mỗi lát việc
1. Ghi docs/STATE.md phần "Trước lát".
2. Xác định test hoặc lệnh chứng minh lát xong.
3. Viết test trước cho phần rủi ro cao: phân quyền, đối chiếu từ đã học, validate, cập nhật bài. Rồi viết code.
4. Chạy kiểm tra của mốc "Mỗi lát việc".
5. Commit trên máy.
6. Cập nhật docs/STATE.md và đánh dấu lát trong docs/PLAN.md.

## Số lần kiểm tra ở từng mốc
| Mốc | Việc phải làm |
|---|---|
| Mỗi lát việc | Lint, kiểm tra kiểu, test phần vừa sửa: 1 lần |
| Cuối mỗi phase | `npm run check` 2 lần liên tiếp; root-reviewer tối đa 2 vòng; chụp màn hình 375, 768, 1440px và đo vùng chạm ≥ 48px |
| Cuối Phase 2 và Phase 4 | Thử truy cập trái quyền trên mọi đường dẫn server: 1 lần |
| Trước deploy chính thức | `npm run check` 3 lần liên tiếp, rồi người dùng tự thử trên 3 loại thiết bị |

## Giới hạn sửa lỗi và quy tắc test
- Một lỗi sửa tối đa 3 lần. Lần thứ 2 vẫn cùng lỗi thì tìm nguyên nhân gốc trước khi sửa tiếp. Sau 3 lần thì dừng, báo người dùng điều đã thử.
- Không xóa, bỏ qua hay nới lỏng test để cho qua. Test sai thật thì nêu lý do và hỏi người dùng.
- Sửa lỗi thì thêm một test tái hiện lỗi đó.
- Test lúc qua lúc không được coi là lỗi, không chạy lại cho đến khi qua.
- Cuối phase đưa người dùng danh sách nghiệm thu 3–7 bước để tự thử.
- Test tự động không nghe được âm thanh. Phần này cần người dùng nghe thử.

## Quy ước commit và nhánh
- `feat(2.1): ...`, `fix: ...`, `test: ...`, `docs: ...`. Chỉ commit khi kiểm tra của lát đã qua. Làm trên `main`.
- Không git push, không deploy khi chưa hỏi người dùng.

## Định nghĩa "Xong"
- **Lát việc:** code xong, kiểm tra của lát qua, đã commit, project vẫn chạy được, STATE.md và PLAN.md đã cập nhật.
- **Phase:** mọi lát xong, kiểm tra cuối phase qua, người dùng đã nghiệm thu.
