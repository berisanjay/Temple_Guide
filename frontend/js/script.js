// Search temples
async function searchTemples() {
  const location = document.getElementById("location").value.trim();
  const name = document.getElementById("name").value.trim();
  const resultsDiv = document.getElementById("results");
  const loader = document.getElementById("loader");
  const searchBtn = document.getElementById("searchBtn");

  if (!location) {
    showMessage("Please enter a location (required).", "error");
    document.getElementById("location").focus();
    return;
  }

  const params = new URLSearchParams({ location });
  if (name) params.append("name", name);
  const url = `/api/temples/search?${params.toString()}`;

  try {
    loader.style.display = "block";
    searchBtn.disabled = true;
    resultsDiv.innerHTML = "";
    clearMessages();

    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
    const data = await res.json();
    const temples = data.data || [];

    loader.style.display = "none";
    searchBtn.disabled = false;

    if (temples.length === 0) {
      showMessage("No temples found in this location 🙏", "info");
      return;
    }

    showMessage(`Found ${temples.length} temple${temples.length > 1 ? "s" : ""} 🛕`, "success");

    temples.forEach((t, index) => {
      const templeDiv = document.createElement("div");
      templeDiv.className = "temple";
      templeDiv.style.animationDelay = `${index * 0.1}s`;

      const nearbyHtml = (t.nearbyPlaces?.length > 0)
        ? `<ul>${t.nearbyPlaces.map(p =>
            `<li>📍 ${p.name} - <a href="${p.googleMapsLink}" target="_blank" rel="noopener noreferrer">View on Map</a></li>`
          ).join("")}</ul>`
        : "<ul><li>No nearby places listed</li></ul>";

      const rulesHtml = (t.rules?.length > 0)
        ? `<ul>${t.rules.map(r => `<li>📋 ${r}</li>`).join("")}</ul>`
        : "<ul><li>No specific rules listed</li></ul>";

      templeDiv.innerHTML = `
        <h3>${t.name}</h3>
        <p><b>📍 Location:</b> ${t.location}</p>
        <p><b>🏠 Address:</b> ${t.address || "Address not available"}</p>
        <p><b>📖 Description:</b> ${t.description || "No description available"}</p>
        ${t.pdfPath ? `<p><b>📄 Documentation:</b> <a href="${t.pdfPath}" target="_blank">View Temple Guide (PDF)</a></p>` : ''}
        <p><b>🗺️ Nearby Places:</b></p>
        ${nearbyHtml}
        <p><b>📜 Temple Rules:</b></p>
        ${rulesHtml}

        <!-- Ask AI Section -->
        <button class="ask-btn">
          <span>🤖</span>
          <span>Ask AI about this temple</span>
        </button>
        <div class="ask-section" style="display:none;">
          <div class="sample-questions">
            <h4 class="sample-title">💡 Sample Questions:</h4>
            <div class="question-buttons">
              <button class="sample-question-btn" data-question="Tell me about festivals celebrated in this temple">🎉 Festivals</button>
              <button class="sample-question-btn" data-question="Explain the pastimes and stories associated with this temple">📖 Pastimes & Stories</button>
              <button class="sample-question-btn" data-question="Tell me about nearby places and attractions around this temple">🗺️ Nearby Places</button>
              <button class="sample-question-btn" data-question="Explain about this temple in Hindi language">🌐 Hindi Language</button>
            </div>
          </div>
          <div class="ask-input-group">
            <input type="text" placeholder="Ask anything about this temple..." class="ask-input"/>
            <button class="ask-submit"><span>💬</span><span>Ask</span></button>
          </div>
          <div class="ask-answers"></div>
        </div>
      `;

      // Select AI section elements
      const askBtn = templeDiv.querySelector(".ask-btn");
      const askSection = templeDiv.querySelector(".ask-section");
      const askInput = templeDiv.querySelector(".ask-input");
      const askSubmit = templeDiv.querySelector(".ask-submit");
      const askAnswers = templeDiv.querySelector(".ask-answers");

      // Toggle AI section
      askBtn.addEventListener("click", () => {
        const isVisible = askSection.style.display !== "none";
        askSection.style.display = isVisible ? "none" : "block";
        askBtn.innerHTML = isVisible
          ? `<span>🤖</span> <span>Ask AI about this temple</span>`
          : `<span>❌</span> <span>Close AI Chat</span>`;
        if (!isVisible) askInput.focus();
      });

      // Handle sample questions
      const sampleQuestionBtns = templeDiv.querySelectorAll(".sample-question-btn");
      sampleQuestionBtns.forEach(btn => {
        btn.addEventListener("click", () => {
          const question = btn.getAttribute("data-question");
          askInput.value = question;
          askInput.focus();
          handleAsk(); // Auto-submit when clicking sample question
        });
      });

      // Ask handler
      async function handleAsk() {
        const question = askInput.value.trim();
        if (!question) {
          showMessage("Please enter a question first!", "error");
          askInput.focus();
          return;
        }

        askSubmit.disabled = true;
        askSubmit.textContent = "⏳ Thinking...";

        const answerDiv = document.createElement("div");
        answerDiv.className = "answer-item";
        answerDiv.innerHTML = `
          <div class="question">❓ ${question}</div>
          <div class="answer loading">🤖 AI is thinking...</div>
        `;
        askAnswers.appendChild(answerDiv);
        answerDiv.scrollIntoView({ behavior: "smooth", block: "nearest" });

        try {
          const res = await fetch("/ask", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question, templeId: t._id })
          });

          if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);

          const data = await res.json();
          const answerElement = answerDiv.querySelector(".answer");
          answerElement.className = "answer";
          answerElement.textContent = `💡 ${data.answer || "I couldn't find specific information about that."}`;
        } catch (err) {
          console.error("AI Error:", err);
          const answerElement = answerDiv.querySelector(".answer");
          answerElement.className = "answer error";
          answerElement.textContent = "❌ Sorry, I couldn't process your question right now.";
        } finally {
          askSubmit.disabled = false;
          askSubmit.textContent = "💬 Ask";
          askInput.value = "";
        }
      }

      // Events for manual questions
      askSubmit.addEventListener("click", handleAsk);
      askInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          handleAsk();
        }
      });

      resultsDiv.appendChild(templeDiv);
    });

    resultsDiv.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (err) {
    console.error("Search Error:", err);
    loader.style.display = "none";
    searchBtn.disabled = false;
    showMessage("Something went wrong while searching. Please try again 🙏", "error");
  }
}
