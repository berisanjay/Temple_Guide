// routes/ask.js
import express from "express";
import { askGemini } from "../services/gemini.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { question } = req.body;
    if (!question || !String(question).trim()) {
      return res.status(400).json({ error: "Question is required" });
    }

    const answer = await askGemini(question);
    res.json({ answer });
  } catch (err) {
    console.error("Ask route error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
