// Dummy Gemini service for now
async function askGemini(question) {
  // Later, replace with real Gemini API call
  return `You asked: "${question}". (AI answers will appear here once integrated.)`;
}

module.exports = { askGemini };
