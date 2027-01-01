# Emma's Learning Hub

Website học tập cho trẻ 5–11 tuổi, có phần học sinh và phần phụ huynh, chạy trên Cloudflare.

## Bắt đầu phiên
Đọc docs/STATE.md trước, làm theo docs/PROCESS.md.
- docs/PLAN.md: kế hoạch, thiết kế và lát việc (đã duyệt). docs/PROGRESS.md: đã làm gì, đã kiểm tra gì. docs/BACKLOG.md: ý tưởng chưa duyệt.
- Project do Raijin điều phối (`/raijin`). Quy tắc an toàn và xin duyệt của Raijin luôn áp dụng.

## Stack
TypeScript, React + Vite (file tĩnh), Hono trên Cloudflare Workers, D1, Zod. Kiểm tra bằng Vitest và Playwright (dùng Edge có sẵn).

## Thư mục
| Thư mục | Nội dung |
|---|---|
| `apps/web` | Giao diện. `src/art` là bộ hình SVG dùng chung |
| `apps/api` | Server, đăng nhập, phân quyền. `migrations` là database |
| `packages/content` | Schema bài học và luật kiểm tra bài |
| `library` | Bài học, nguồn gốc duy nhất. Soạn hay sửa bài: dùng skill `create-lesson`; Tiếng Việt tiền tiểu học dùng `create-vi-pre-lesson` |
| `scripts` | Lệnh chạy trên máy |
| `tests` | Test server và test bấm thử (`tests/e2e`). Test của website dùng bộ bài cố định `tests/library`, không dùng `library` |
| `prototype` | Bản mẫu đã duyệt, chỉ để đối chiếu giao diện, không sửa |

## Lệnh
PowerShell trên máy này chặn `npm`, nên gõ `npm.cmd`. Trong Git Bash gõ `npm`.

| Việc | Lệnh |
|---|---|
| Chạy trên máy | `npm.cmd run dev`, mở http://localhost:8787 |
| Gia đình mẫu để đăng nhập thử | `npm.cmd run demo` (in mật khẩu một lần) |
| Đọc file Word, Excel, PowerPoint; lấy thông tin để soạn bài | `npm.cmd run lesson:read -- <file>`, `npm.cmd run lesson:kit -- <môn> <chương trình> <số bài>` |
| Lọc từ theo vần; xem hình vẽ; xem các màn của một bài đã chơi thử | `npm.cmd run lesson:words -- "<các vần>" "<từ>"`, `npm.cmd run lesson:art -- <tên hình>`, `npm.cmd run lesson:look -- <mã bài>` |
| Kiểm tra bài, đưa bài vào database trên máy | `npm.cmd run library:validate`, `npm.cmd run library:sync` |
| Giọng đọc tiếng Việt (Vbee, tốn điểm trừ `list`) | `npm.cmd run voice:list` xem còn thiếu câu nào, `voice:try` nghe thử các giọng, `voice:make` đọc câu còn thiếu, tốc độ 0,8, câu và bài đọc 0,65 (một bài: thêm `-- --lesson <mã bài>`), `voice:fix -- "<từ>" "<cách viết>"` đọc lại từ sai |
| Đưa bài lên Cloudflare | Chỉ cần commit và push: `npm run build` gói bài, website tự nạp vào database |
| Lint, kiểm tra kiểu | `npm.cmd run lint`, `npm.cmd run typecheck` |
| Test phần vừa sửa | `npm.cmd test -- <tên file>` |
| Test bấm thử | `npm.cmd run e2e`; chỉ vài bài: `npm.cmd run e2e -- lessons.spec -g "<mã bài>"` |
| Toàn bộ | `npm.cmd run check` |

## Quy ước
- Tài liệu viết tiếng Việt. Tên file, code và chú thích trong code dùng tiếng Anh. Lời hiện cho phụ huynh là tiếng Việt; lời hiện cho bé theo ngôn ngữ của môn.
- File TypeScript trong `scripts` và `packages` chạy thẳng bằng Node: import kèm đuôi `.ts`, không dùng `enum` hay `namespace`.
- Mọi truy vấn về học sinh phải kèm `family_id` lấy từ phiên đăng nhập, không lấy từ dữ liệu trình duyệt gửi lên.
- Không sửa migration đã có, chỉ thêm file mới.
- Tên của bé không bao giờ được đưa vào giọng đọc.
- Không ghi khóa hay mật khẩu vào file. Khóa bí mật trên máy nằm ở `.dev.vars` (kể cả `VBEE_APP_ID`, `VBEE_TOKEN`), đã loại khỏi git.
- Hỏi người dùng trước khi: xóa file, thêm dependency, đổi cấu trúc dữ liệu đang có, git push, deploy, dùng dịch vụ trả phí.
