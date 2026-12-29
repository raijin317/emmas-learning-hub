# Emma's Learning Hub

Website học tập cho trẻ 5–11 tuổi, có giao diện cho học sinh và cho phụ huynh.

Bé đăng nhập và học được trọn bài, tiến độ và cúp được lưu lại. Phụ huynh quản lý tài khoản của các con, thêm bài, sửa bài, chọn giọng đọc và xem báo cáo. Website chạy trên máy, chưa đưa lên internet. Bài học được soạn bằng Claude Code, không cần sửa code.

## Chạy trên máy

Cần Node.js 22.19 trở lên. Mở PowerShell ở thư mục này:

```
npm.cmd ci
npm.cmd run demo
npm.cmd run dev
```

1. `ci` cài thư viện, chỉ cần chạy lần đầu.
2. `demo` tạo một gia đình mẫu và in ra tên đăng nhập, mật khẩu. Mật khẩu chỉ hiện một lần; chạy lại lệnh để có mật khẩu mới.
3. `dev` mở website ở http://localhost:8787. Nhấn Ctrl+C để dừng.

Gõ `npm.cmd` vì PowerShell trên Windows có thể chặn `npm`.

| Việc khác | Lệnh |
|---|---|
| Tạo tài khoản phụ huynh thật | `npm.cmd run create-parent` |
| Kiểm tra bài học trong `library/` | `npm.cmd run library:validate` |
| Đưa bài học vào database trên máy | `npm.cmd run library:sync` |
| Chạy toàn bộ kiểm tra | `npm.cmd run check` |

## Soạn bài học

Mở thư mục này bằng Claude Code rồi gõ yêu cầu, ví dụ:

- `/create-vi-pre-lesson Bài 3 và Bài 4` (học vần, "Đánh vần - tập 2")
- `/create-lesson 2 bài Tiếng Anh lớp 1 về đồ ăn`
- `/create-lesson 3 bài Toán lớp 1 từ library/_inbox/phieu-on-tap.docx`

File nguồn (ảnh JPG hoặc PNG, PDF, Word, Excel, PowerPoint) để ở `library/_inbox/`. Thư mục này không được đưa lên git.

Claude soạn bài, kiểm tra, chơi thử, đưa vào thư viện trên máy và báo bài nào còn là bản nháp. Bài mới chưa đến với bé cho tới khi phụ huynh vào "Thư viện" để thêm. Bài không cần nữa: bấm "Xóa bài" ngay trong "Thư viện", khôi phục được ở cuối trang.

## Xem prototype

```
node prototype/serve.mjs
```

Mở http://localhost:4321. Lệnh này cũng in ra địa chỉ để mở trên máy tính bảng dùng chung Wi-Fi. Nhấn Ctrl+C để dừng.

## Tài liệu

- [docs/PLAN.md](docs/PLAN.md): kế hoạch
- [docs/PROGRESS.md](docs/PROGRESS.md): tiến độ
- [docs/BACKLOG.md](docs/BACKLOG.md): ý tưởng để sau
