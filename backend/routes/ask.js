router.post("/", async (req, res) => {
  const { question, templeId } = req.body;

  if (!question) {
    return res.status(400).json({ error: "Question required" });
  }

  try {
    let templeContext = "";
    if (templeId) {
      const temple = await Temple.findById(templeId).lean();
      if (temple) {
        templeContext = `Temple Info: Name: ${temple.name}, Location: ${temple.location}, Description: ${temple.description || "N/A"}.`;
      }
    }

    const prompt = `${templeContext}\n\nUser Question: ${question}\n\nAnswer with spiritual insights 🙏`;
    const answer = await askGemini(prompt);

    res.json({ answer });
  } catch (err) {
    console.error("Error in /ask:", err);
    res.status(500).json({ error: "Server error" });
  }
});
