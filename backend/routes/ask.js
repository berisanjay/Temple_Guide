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

    const temple = await Temple.findById(templeId);
    if (!temple) return res.status(404).json({ error: "Temple not found" });

    let pdfContext = "";

    if (temple.embeddingCollection) {
      try {
        const embedding = await getEmbedding(question);
        const response = await axios.post(`${CHROMA_HOST}/collections/${temple.embeddingCollection}/query`, {
          query_embeddings: [embedding],
          n_results: 3
        });

        const docs = response.data?.documents || [];
        if (docs.length > 0) {
          pdfContext = docs.flat().filter(Boolean).join("\n\n");
        }

      } catch (err) {
        console.error("PDF embedding query failed:", err.message);
      }
    }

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

    // Updated prompt for three-tiered behavior
    const prompt = `
You are a knowledgeable temple guide assistant. Follow these rules strictly:

1. If the user's question is related to the temple and the information exists in the provided context, answer strictly using the context.
2. If the question is related to the temple but the information is NOT in the context, generate a reasonable answer based on the temple's details, but ensure it is relevant to this temple only.
3. If the question is completely unrelated to the temple, reply: "Sorry, I can only answer questions related to temples."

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
