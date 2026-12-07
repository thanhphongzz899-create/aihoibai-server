import express from "express";

const app = express();
app.use(express.json({ limit: "12mb" }));

const PORT = process.env.PORT || 10000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const APP_SECRET = process.env.APP_SECRET; // không đặt thì không kiểm tra

const PROMPT =
  "Hãy đọc nội dung ảnh, nhận diện câu hỏi và trả lời bằng tiếng Việt. " +
  "Dòng đầu tiên chỉ ghi đáp án ngắn gọn, sau đó giải thích cách giải rõ ràng nhưng ngắn. " +
  "Nếu ảnh không rõ, hãy nói phần nào không đọc được.";

app.get("/", (req, res) => {
  res.json({ status: "ok", app: "AIHoiBai" });
});

app.post("/ask", async (req, res) => {
  try {
    if (APP_SECRET && req.get("x-app-key") !== APP_SECRET) {
      return res.status(401).json({ error: "Không có quyền truy cập" });
    }

    const { image } = req.body;
    if (!image || typeof image !== "string") {
      return res.status(400).json({ error: "Thiếu ảnh gửi lên" });
    }

    const m = image.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/s);
    if (!m) {
      return res.status(400).json({ error: "Định dạng ảnh không hợp lệ" });
    }

    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: PROMPT },
                { inline_data: { mime_type: m[1], data: m[2] } }
              ]
            }
          ]
        })
      }
    );

    const data = await r.json();

    if (!r.ok) {
      console.error("Gemini error:", r.status, data?.error?.message);
      return res.status(500).json({ error: "Không thể xử lý ảnh lúc này." });
    }

    const parts = data?.candidates?.[0]?.content?.parts || [];
    const answer = parts.map((p) => p.text || "").join("").trim();

    res.json({ answer: answer || "AI chưa tạo được câu trả lời." });
  } catch (error) {
    console.error("AI error:", error.message);
    res.status(500).json({ error: "Không thể xử lý ảnh lúc này." });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`AIHoiBai server running on port ${PORT}`);
});
