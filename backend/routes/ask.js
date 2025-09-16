// routes/ask.js
import express from "express";
import Temple from "../models/Temple.js";
import { askGemini } from "../services/gemini.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { templeId, question } = req.body;

    if (!templeId || !question) {
      return res.status(400).json({ error: "templeId and question required" });
    }

    // Fetch temple details
    const temple = await Temple.findById(templeId);
    if (!temple) {
      return res.status(404).json({ error: "Temple not found" });
    }

    // Build context for Gemini
    const context = `
Temple Name: ${temple.name}
Location: ${temple.location}
Address: ${temple.address || "Not available"}
Description: ${temple.description || "Not available"}
Rules: ${temple.rules.length ? temple.rules.join(", ") : "No specific rules"}
Nearby Places: ${temple.nearbyPlaces.length 
      ? temple.nearbyPlaces.map(p => `${p.name} (${p.googleMapsLink})`).join("; ") 
      : "None"}
    `;

    // Ask Gemini with context + user question
    const prompt = `You are a temple tourist guide. 
Use ONLY the following temple information to answer. 
If the answer is not found in the data, say "Information not available".

Temple Data:
${context}

User Question: ${question}
    `;

    const answer = await askGemini(prompt);
    res.json({ answer });

  } catch (err) {
    console.error("Ask route error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
