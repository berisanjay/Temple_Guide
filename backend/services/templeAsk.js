// services/templeAsk.js
import { ChromaClient } from "chroma-node"; // Node.js Chroma SDK
import Temple from "../models/Temple.js";
import { askGemini } from "./gemini.js";
import { getEmbedding } from "./embeddings.js"; // your unified embeddings function

// Connect to local Chroma server
const chroma = new ChromaClient({ host: "http://localhost:8000" });

export async function askTemple(templeId, question) {
  const temple = await Temple.findById(templeId);
  if (!temple) return "Temple not found";

  let pdfContext = "";

  if (temple.embeddingCollection) {
    try {
      const collection = await chroma.getCollection({ name: temple.embeddingCollection });
      const queryEmbedding = await getEmbedding(question);

      const results = await collection.query({
        queryEmbeddings: [queryEmbedding],
        nResults: 3,
      });

      pdfContext = results.documents.flat().join("\n");
    } catch (err) {
      console.warn("PDF embedding query failed:", err.message);
    }
  }

  const context = `
Temple Name: ${temple.name}
Location: ${temple.location}
Address: ${temple.address || "Not available"}
Rules: ${temple.rules.length ? temple.rules.join(", ") : "No specific rules"}
Nearby Places: ${
    temple.nearbyPlaces.length
      ? temple.nearbyPlaces.map(p => `${p.name} (${p.googleMapsLink})`).join("; ")
      : "None"
  }

Relevant PDF info:
${pdfContext || "No PDF data available"}
`;

  const prompt = `
You are a knowledgeable temple tourist guide.
Use ONLY the following temple data to answer.
If the answer cannot be found, say "Information not available".

Temple Data:
${context}

User Question: ${question}
`;

  try {
    const answer = await askGemini(prompt);
    return answer;
  } catch (err) {
    console.error("Gemini API error:", err.message);
    return "Error: Failed to fetch";
  }
}
