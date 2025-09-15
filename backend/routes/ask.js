const express = require("express");
const router = express.Router();
const Temple = require("../models/Temple");
const askGemini = require("../services/gemini"); // your Gemini integration

router.post("/", async (req, res) => {
  try {
    const { question, templeId } = req.body;

    // optional: fetch temple info to give context
    const temple = await Temple.findById(templeId);

    const prompt = `
      Temple Name: ${temple.name}
      Location: ${temple.location}
      Description: ${temple.description}
      Question: ${question}
    `;

    const answer = await askGemini(prompt);
    res.json({ answer });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
