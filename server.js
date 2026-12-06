import express from "express";
import OpenAI from "openai";

const app = express();

app.use(express.json({ limit: "12mb" }));

const PORT = process.env.PORT || 10000;

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.get("/", (req, res) => {
  res.json({
    status: "ok",
    app: "AIHoiBai"
  });
});

app.post("/ask", async (req, res) => {
  try {
    const { image } = req.body;

    if (!image || typeof image !== "string") {
      return res.status(400).json({
        error: "Thiếu ảnh gửi lên"
      });
    }

    if (!image.startsWith("data:image/")) {
      return res.status(400).json({
        error: "Định dạng ảnh không hợp lệ"
      });
    }

    const response = await openai.responses.create({
      model: "gpt-6.2-astra",
      input: [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: "Hãy đọc nội dung ảnh, nhận diện câu hỏi và giải thích cách giải rõ ràng bằng tiếng Việt. Nếu ảnh không rõ, hãy nói phần nào không đọc được."
            },
            {
              type: "input_image",
              image_url: image,
              detail: "high"
            }
          ]
        }
      ]
    });

    res.json({
      answer: response.output_text || "AI chưa tạo được câu trả lời."
    });

  } catch (error) {
    console.error("AI error:", error.message);

    res.status(500).json({
      error: "Không thể xử lý ảnh lúc này."
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`AIHoiBai server running on port ${PORT}`);
});
