// 8.js
import { VertexAI } from "@google-cloud/vertexai";
import dotenv from "dotenv";

dotenv.config();

async function main() {
  const vertexAI = new VertexAI({
    project: process.env.GCP_PROJECT_ID,
    location: process.env.GCP_LOCATION, // must be "global"
  });

  const model = vertexAI.getGenerativeModel({
    model: process.env.GEMINI_MODEL,
  });

  const request = {
    contents: [{ role: "user", parts: [{ text: "Hare Krishna, tell me about Tirupati temple." }] }],
  };

  const response = await model.generateContent(request);

  console.log("✅ Gemini says:", response.response.candidates[0].content.parts[0].text);
}

main().catch(console.error);
