// services/gemini.js
import dotenv from "dotenv";
dotenv.config();

import { VertexAI } from "@google-cloud/vertexai"; // npm install @google-cloud/vertexai

// Warn if no credentials set
if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  console.warn("⚠️ GOOGLE_APPLICATION_CREDENTIALS not set in .env — Vertex AI client may fail.");
}

const vertexAI = new VertexAI({
  project: process.env.GCP_PROJECT_ID, // e.g., ragapp8
  location: process.env.GCP_LOCATION || "us-central1",
});

const model = vertexAI.getGenerativeModel({
  model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
});

export async function askGemini(prompt) {
  if (!prompt || !String(prompt).trim()) {
    return "⚠️ No prompt provided";
  }

  try {
    const request = {
      contents: [{ role: "user", parts: [{ text: String(prompt) }] }],
    };

    const response = await model.generateContent(request);

    // collect all candidates’ texts
    const candidates = response?.response?.candidates || [];
    const texts = candidates
      .map((c) => c?.content?.parts?.map((p) => p?.text).join(" "))
      .filter(Boolean);

    return texts.length > 0 ? texts.join("\n\n") : "⚠️ No response from Gemini";
  } catch (err) {
    console.error("❌ Gemini API error:", err);
    return `Failed to fetch Gemini response: ${err?.message || String(err)}`;
  }
}