# Luyện dịch Việt → Anh (chat tích hợp Claude API)

## Cách chạy
1. Cài Node.js 18 trở lên.
2. Lấy API key tại https://console.anthropic.com.
3. Đặt `server.js` và `index.html` cùng một thư mục, rồi chạy:

   macOS/Linux:
   ```
   ANTHROPIC_API_KEY=sk-ant-xxxx node server.js
   ```
   Windows (PowerShell):
   ```
   $env:ANTHROPIC_API_KEY="sk-ant-xxxx"; node server.js
   ```
4. Mở http://localhost:3000

## Cách dùng
- Chọn chủ đề + trình độ, bấm **Đoạn mới** để nhận đoạn văn tiếng Việt.
- Gõ bản dịch tiếng Anh của bạn, bấm **Gửi bài dịch** (hoặc Ctrl+Enter).
- AI trả về: bản đã sửa, danh sách lỗi kèm lý do, cách nói tự nhiên hơn và điểm số.

## Tùy chỉnh
- Đổi model: biến môi trường `CLAUDE_MODEL` (mặc định `claude-sonnet-5-5`).
- Đổi cách chấm/sửa: chỉnh hằng số `SYSTEM_PROMPT` trong `server.js`.
- API key chỉ nằm ở server, không bao giờ để lộ ra trình duyệt.
