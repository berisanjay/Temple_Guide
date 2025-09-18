// services/chromaQuery.js
import dotenv from "dotenv";
import { ChromaClient } from "chromadb";
import pkg from "@google-cloud/vertexai";

const { VertexAI } = pkg;
dotenv.config();

// Initialize clients
const chroma = new ChromaClient({ path: "http://localhost:8000" });

const vertexAI = new VertexAI({
  project: process.env.GCP_PROJECT_ID,
  location: process.env.GCP_LOCATION || "us-central1",
});

// ---------- Embedding ----------
async function getEmbedding(text, retries = 3) {
  const model = vertexAI.getEmbeddingModel({ model: "text-embedding-004" });

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const result = await model.embedContent(text);
      return result.embedding.values;
    } catch (err) {
      console.error(`Embedding error (attempt ${attempt}):`, err.message);
      if (attempt === retries) return [];
      await new Promise((res) => setTimeout(res, 500 * attempt)); // backoff
    }
  }
  return [];
}

// ---------- Query Chunks ----------
export async function queryChunks(collectionName, query, topK = 3) {
  try {
    // Ensure collection exists
    let collection;
    try {
      collection = await chroma.getCollection({ name: collectionName });
    } catch {
      console.warn(`Collection "${collectionName}" not found. Creating new one.`);
      collection = await chroma.createCollection({ name: collectionName });
    }

    // Get embedding
    const embedding = await getEmbedding(query);
    if (!embedding.length) {
      return { success: false, error: "Failed to generate embedding" };
    }

    // Query Chroma
    const results = await collection.query({
      queryEmbeddings: [embedding],
      nResults: topK,
    });

    return {
      success: true,
      documents: results.documents?.[0] || [],
      ids: results.ids?.[0] || [],
      distances: results.distances?.[0] || [],
    };
  } catch (err) {
    console.error("Chroma query error:", err);
    return { success: false, error: "Chroma query failed" };
  }
}
