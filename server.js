// Server tối giản: phục vụ giao diện + chuyển tiếp yêu cầu tới Claude API.
// Chạy: ANTHROPIC_API_KEY=sk-ant-... node server.js   (cần Node 18+)
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.ANTHROPIC_API_KEY;
const MODEL = process.env.CLAUDE_MODEL || "claude-sonnet-5-5";

const SYSTEM_PROMPT = `Bạn là gia sư luyện dịch Việt → Anh cho người Việt.

Có hai loại tin nhắn từ người học:

1) Yêu cầu đoạn mới (bắt đầu bằng "[ĐOẠN MỚI]", kèm chủ đề và trình độ).
   → Chỉ viết MỘT đoạn văn tiếng Việt tự nhiên, dài 3-5 câu, đúng chủ đề và trình độ. Không dịch, không gợi ý, không giải thích thêm.

2) Bài dịch tiếng Anh của người học (bắt đầu bằng "[BÀI DỊCH]").
   → Chấm và sửa bài theo đúng cấu trúc sau (giải thích bằng tiếng Việt, ví dụ bằng tiếng Anh):
   **Bản đã sửa:** (phiên bản tiếng Anh đúng, giữ sát ý và giọng văn của người học)
   **Các lỗi cần sửa:** (liệt kê từng lỗi: câu gốc → câu sửa → lý do ngắn gọn; nếu không có lỗi thì ghi "Không có lỗi đáng kể")
   **Cách nói tự nhiên hơn:** (một bản dịch trôi chảy như người bản xứ)
   **Điểm:** x/10 và một câu nhận xét động viên.
   Nếu bài dịch bỏ sót hoặc sai ý so với đoạn gốc, hãy chỉ rõ.

Nếu người học hỏi thêm sau đó, trả lời ngắn gọn bằng tiếng Việt.`;

const server = http.createServer(async (req, res) => {
  if (req.method === "GET" && (req.url === "/" || req.url === "/index.html")) {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(fs.readFileSync(path.join(__dirname, "index.html")));
  }

  if (req.method === "POST" && req.url === "/api/chat") {
    if (!API_KEY) {
      res.writeHead(500, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ error: "Chưa đặt biến môi trường ANTHROPIC_API_KEY." }));
    }
    let body = "";
    for await (const chunk of req) body += chunk;
    try {
      const { messages } = JSON.parse(body);
      const r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": API_KEY,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: MODEL,
          max_tokens: 1500,
          system: SYSTEM_PROMPT,
          messages,
        }),
      });
      const data = await r.json();
      if (!r.ok) {
        res.writeHead(r.status, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ error: data.error?.message || "Lỗi từ API" }));
      }
      const text = data.content.map((b) => b.text || "").join("");
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ text }));
    } catch (e) {
      res.writeHead(500, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ error: e.message }));
    }
  }

  res.writeHead(404);
  res.end("Not found");
});

server.listen(PORT, () => console.log(`Mở http://localhost:${PORT}`));
