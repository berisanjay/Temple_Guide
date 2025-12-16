// services/pdfEmbed.js
import { VertexAI } from "@google-cloud/vertexai";
import dotenv from "dotenv";
dotenv.config();

// Setup Vertex AI client
const vertexAI = new VertexAI({
  project: process.env.GCP_PROJECT_ID,
  location: process.env.GCP_LOCATION || "us-central1",
});

/**
 * Get embedding for a single text
 * @param {string} text - The input text
 * @returns {Promise<number[]>} - Embedding vector
 */
export async function getEmbedding(text) {
  if (!text || !String(text).trim()) {
    return [];
  }

  try {
    const model = vertexAI.getEmbeddingModel({
      model: "text-embedding-004", // ✅ latest stable embedding model
    });

    const result = await model.embedContent(text);
    return result?.embedding?.values || [];
  } catch (err) {
    console.error("❌ Embedding error in pdfEmbed:", err?.message || err);
    return [];
  }
}

/**
 * Get embeddings for an array of texts
 * @param {string[]} texts - Array of text chunks
 * @returns {Promise<number[][]>} - Array of embedding vectors
 */
export async function getEmbeddings(texts = []) {
  if (!Array.isArray(texts) || texts.length === 0) return [];

  try {
    const model = vertexAI.getEmbeddingModel({
      model: "text-embedding-004",
    });

    // Batch request
    const response = await model.batchEmbedContents({
      requests: texts.map((t) => ({ content: { parts: [{ text: t }] } })),
    });

    return response.embeddings.map((e) => e.values);
  } catch (err) {
    console.error("❌ Batch embedding error in pdfEmbed:", err?.message || err);
    return [];
  }
}
