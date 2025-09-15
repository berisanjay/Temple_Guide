// services/gemini.js
const { VertexAI } = require("@google-cloud/vertexai");

// Initialize Vertex AI client with your project and region
const vertex_ai = new VertexAI({
  project: "ragapp8", // 👈 Replace with your GCP project ID
  location: "us-central1",         // 👈 Region where Gemini is available
});

const model = "gemini-2.5-flash"; // Free-tier Gemini model

/**
 * Sends a prompt to Gemini and returns the generated response.
 * @param {string} prompt - The text prompt to send to Gemini.
 * @returns {Promise<string>} - AI-generated answer text.
 */
async function askGemini(prompt) {
  try {
    const generativeModel = vertex_ai.getGenerativeModel({ model });
    const result = await generativeModel.generateContent(prompt);

    // Safely extract the first response text
    const answer = result.response?.candidates?.[0]?.content?.parts?.[0]?.text;
    return answer || "No answer found.";
  } catch (err) {
    console.error("Gemini API error:", err);
    return "Error fetching from Gemini 🙏";
  }
}

module.exports = askGemini;
