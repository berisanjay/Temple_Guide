// services/gemini.js
import dotenv from "dotenv";
dotenv.config();

import { VertexAI } from "@google-cloud/vertexai";

// ---- Environment Validation ----
if (!process.env.GCP_PROJECT_ID) {
  throw new Error("❌ GCP_PROJECT_ID missing in .env");
}
if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  console.warn("⚠️ GOOGLE_APPLICATION_CREDENTIALS not set — Vertex AI may fail auth");
}

// ---- VertexAI Setup ----
const vertexAI = new VertexAI({
  project: process.env.GCP_PROJECT_ID,
  location: process.env.GCP_LOCATION || "us-central1",
});

// ---- Model Instance ----
const model = vertexAI.getGenerativeModel({
  model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
});

/**
 * Ask Gemini with a user prompt.
 * @param {string} prompt - The input text/question for Gemini.
 * @param {object} [options] - Optional generation settings.
 * @param {number} [options.maxOutputTokens=512] - Limit output length.
 * @param {number} [options.temperature=0.7] - Controls creativity (0 = factual, 1 = creative).
 * @returns {Promise<string>} - Gemini’s response text.
 */
export async function askGemini(prompt, options = {}) {
  if (!prompt || !String(prompt).trim()) {
    return "⚠️ No prompt provided";
  }

  try {
    const request = {
      contents: [{ role: "user", parts: [{ text: String(prompt) }] }],
      generationConfig: {
        maxOutputTokens: options.maxOutputTokens || 512,
        temperature: options.temperature ?? 0.7,
      },
    };

    const response = await model.generateContent(request);

    // ✅ Collect all text candidates
    const candidates = response?.response?.candidates || [];
    const texts = candidates
      .map((c) =>
        c?.content?.parts?.map((p) => p?.text).filter(Boolean).join(" ")
      )
      .filter(Boolean);

    return texts.length > 0 ? texts.join("\n\n") : "⚠️ No response from Gemini";
  } catch (err) {
    console.error("❌ Gemini API error:", err);
    return `Failed to fetch Gemini response: ${err?.message || String(err)}`;
  }
}
