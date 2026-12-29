# Emma's Learning Hub

Website học tập cho trẻ 5–11 tuổi, có giao diện cho học sinh và cho phụ huynh.

Bé đăng nhập và học được trọn bài, tiến độ và cúp được lưu lại. Phụ huynh quản lý tài khoản của các con, thêm bài, sửa bài, chọn giọng đọc và xem báo cáo. Website chạy trên máy, chưa đưa lên internet. Phần tiếp theo là soạn bài học (Phase 5).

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

## Xem prototype

```
node prototype/serve.mjs
```

Mở http://localhost:4321. Lệnh này cũng in ra địa chỉ để mở trên máy tính bảng dùng chung Wi-Fi. Nhấn Ctrl+C để dừng.

## Tài liệu

- [docs/PLAN.md](docs/PLAN.md): kế hoạch
- [docs/PROGRESS.md](docs/PROGRESS.md): tiến độ
- [docs/BACKLOG.md](docs/BACKLOG.md): ý tưởng để sau
