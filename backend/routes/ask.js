 import express from "express";
import Temple from "../models/Temple.js";
import { askGemini } from "../services/gemini.js";
import { getEmbedding } from "../services/embeddings.js";
import axios from "axios";

const router = express.Router();
const CHROMA_HOST = "http://localhost:8000"; // Chroma server

router.post("/", async (req, res) => {
  try {
    const { templeId, question } = req.body;
    if (!templeId || !question) {
      return res.status(400).json({ error: "templeId and question are required" });
    }

    // Fetch temple from MongoDB
    const temple = await Temple.findById(templeId);
    if (!temple) return res.status(404).json({ error: "Temple not found" });

    let pdfContext = "";

    // Query Chroma for PDF embeddings if collection exists
    if (temple.embeddingCollection) {
      try {
        const embedding = await getEmbedding(question); // Node.js embedding

        const response = await axios.post(`${CHROMA_HOST}/collections/${temple.embeddingCollection}/query`, {
          query_embeddings: [embedding],
          n_results: 3
        });

        // Chroma returns nested arrays; flatten all document texts
        const docs = response.data?.documents || [];
        if (docs.length > 0) {
          pdfContext = docs.flat().filter(Boolean).join("\n\n");
        }

        if (!pdfContext) console.warn("No PDF content returned from Chroma query");
      } catch (err) {
        console.error("PDF embedding query failed:", err.message);
      }
    }

    // Build combined context
    const context = `
Temple Name: ${temple.name}
Location: ${temple.location}
Address: ${temple.address || "N/A"}
Description: ${temple.description || "N/A"}
Rules: ${temple.rules.length ? temple.rules.join(", ") : "No rules"}
Nearby Places: ${temple.nearbyPlaces.length ? temple.nearbyPlaces.map(p => `${p.name} (${p.googleMapsLink || "N/A"})`).join("; ") : "None"}
Relevant PDF content:
${pdfContext || "No PDF content available"}
`;

    // Prompt for Gemini
    const prompt = `
You are a temple tourist guide. Answer using ONLY the provided data.
If the answer is not present, say "Information not available".

Temple Data:
${context}

User Question: ${question}
`;

    const answer = await askGemini(prompt);
    res.json({ success: true, answer });

  } catch (err) {
    console.error("Ask route error:", err);
    res.status(500).json({ error: `Failed to fetch: ${err.message}` });
  }
});

export default router;
