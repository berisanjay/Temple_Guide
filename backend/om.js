const askGemini = require("./services/gemini");

(async () => {
  const answer = await askGemini("Hare Krishna 🙏 Tell me about Lord Krishna's childhood in Vrindavan.");
  console.log(answer);
})();
