// services/embeddings.js
import { VertexAI } from "@google-cloud/vertexai";
import dotenv from "dotenv";
dotenv.config();

if (!process.env.GCP_PROJECT_ID) {
  throw new Error("❌ GCP_PROJECT_ID is missing in .env");
}

const vertexAI = new VertexAI({
  project: process.env.GCP_PROJECT_ID,
  location: process.env.GCP_LOCATION || "us-central1",
});

/**
 * Generate embeddings for given text input.
 * @param {string | string[]} input - Single string or an array of strings.
 * @returns {Promise<number[][]>} - Embedding(s) as array(s) of numbers.
 */
export async function getEmbedding(input) {
  try {
    const model = vertexAI.getEmbeddingModel({
      model: "text-embedding-004", // ✅ latest stable embedding model
    });

    // Ensure input is array
    const texts = Array.isArray(input) ? input : [input];

    const response = await model.batchEmbedContents({
      requests: texts.map((t) => ({ content: { parts: [{ text: t }] } })),
    });

    // Extract embeddings safely
    return response.embeddings.map((e) => e.values || []);
  } catch (err) {
    console.error("❌ Embedding error:", err.message || err);
    return [];
  }
}
