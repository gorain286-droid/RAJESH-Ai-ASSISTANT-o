
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "1mb" }));

const allowedOrigin = process.env.ALLOWED_ORIGIN ||
  "https://gorain286-droid.github.io";

app.use(cors({
  origin: allowedOrigin,
  methods: ["GET", "POST"],
  allowedHeaders: ["Content-Type"]
}));

app.get("/", (req, res) => {
  res.json({
    app: "RAJESH ASSISTANT INFINITY 100.0",
    persona: "SANIA AI",
    status: "online"
  });
});

app.get("/api/health", (req, res) => {
  res.json({ status: "online" });
});

app.post("/api/chat", async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "Gemini API key is not configured."
      });
    }

    const message = req.body.message;

    if (typeof message !== "string" ||
        !message.trim() || message.length > 10000) {
      return res.status(400).json({
        error: "Please provide a valid message."
      });
    }

    const model = process.env.GEMINI_MODEL ||
      "gemini-2.5-flash";

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: "You are SANIA AI, the helpful assistant of RAJESH ASSISTANT INFINITY 100.0. Reply naturally in Hindi or English according to the user's language. Be clear, helpful and respectful."
            }]
          },
          contents: [{
            role: "user",
            parts: [{ text: message.trim() }]
          }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini API error:", response.status);
      return res.status(502).json({
        error: "Gemini service request failed."
      });
    }

    const reply = data.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("")
      .trim();

    if (!reply) {
      return res.status(502).json({
        error: "No response received from Gemini."
      });
    }

    res.json({ reply });

  } catch (error) {
    console.error("Server error:", error.message);

    res.status(500).json({
      error: "Internal server error."
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Sania AI backend running on port ${PORT}`);
});
