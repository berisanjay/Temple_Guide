// js/script.js

async function searchTemples() {
  const location = document.getElementById("location").value.trim();
  const name = document.getElementById("name").value.trim();
  const resultsDiv = document.getElementById("results");

  if (!location) {
    alert("Please enter a location (required).");
    return;
  }

  let url = `/api/temples/search?location=${encodeURIComponent(location)}`;
  if (name) url += `&name=${encodeURIComponent(name)}`;

  try {
    resultsDiv.innerHTML = "<p>Searching temples... ⏳</p>";
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
    const data = await res.json();
    const temples = data.data || [];

    resultsDiv.innerHTML = "";
    if (temples.length === 0) {
      resultsDiv.innerHTML = "<p>No temples found 🙏</p>";
      return;
    }

    temples.forEach(t => {
      const templeDiv = document.createElement("div");
      templeDiv.className = "temple";

      // Nearby Places HTML
      const nearbyHtml = (t.nearbyPlaces?.length > 0)
        ? `<ul>${t.nearbyPlaces.map(p => 
            `<li>${p.name} - <a href="${p.googleMapsLink}" target="_blank" rel="noopener noreferrer">Map</a></li>`
          ).join("")}</ul>`
        : "<ul><li>N/A</li></ul>";

      // Rules HTML
      const rulesHtml = (t.rules?.length > 0)
        ? `<ul>${t.rules.map(r => `<li>${r}</li>`).join("")}</ul>`
        : "<ul><li>N/A</li></ul>";

      templeDiv.innerHTML = `
        <h3>${t.name}</h3>
        <p><b>Location:</b> ${t.location}</p>
        <p><b>Address:</b> ${t.address || "N/A"}</p>
        <p><b>Description:</b> ${t.description || "N/A"}</p>
        <p><b>PDF:</b> ${t.pdfPath ? `<a href="${t.pdfPath}" target="_blank">View PDF</a>` : "N/A"}</p>
        <p><b>Nearby Places:</b> ${nearbyHtml}</p>
        <p><b>Rules:</b> ${rulesHtml}</p>

        <!-- Ask AI Section -->
        <button class="ask-btn">Ask AI about temple</button>
        <div class="ask-section" style="display:none; margin-top:10px;">
          <input type="text" placeholder="Ask a question..." class="ask-input"/>
          <button class="ask-submit">Ask</button>
          <div class="ask-answers" style="margin-top:10px;"></div>
        </div>
      `;

      // Toggle Ask AI section
      const askBtn = templeDiv.querySelector(".ask-btn");
      const askSection = templeDiv.querySelector(".ask-section");
      const askInput = templeDiv.querySelector(".ask-input");
      const askSubmit = templeDiv.querySelector(".ask-submit");
      const askAnswers = templeDiv.querySelector(".ask-answers");

      askBtn.addEventListener("click", () => {
        askSection.style.display = askSection.style.display === "none" ? "block" : "none";
        askInput.focus();
      });

      // Handle Ask AI
      async function handleAsk() {
        const question = askInput.value.trim();
        if (!question) return;

        askSubmit.disabled = true;
        const answerDiv = document.createElement("div");
        answerDiv.style.marginTop = "8px";
        answerDiv.textContent = `Q: ${question} → Thinking... ⏳`;
        askAnswers.appendChild(answerDiv);

        try {
          const res = await fetch("/ask", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question, templeId: t._id })
          });
          const data = await res.json();
          answerDiv.textContent = `Q: ${question} → ${data.answer || "No answer found."}`;
        } catch (err) {
          answerDiv.textContent = `Error: ${err.message}`;
        } finally {
          askSubmit.disabled = false;
          askInput.value = "";
        }
      }

      askSubmit.addEventListener("click", handleAsk);
      askInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") handleAsk();
      });

      resultsDiv.appendChild(templeDiv);
    });
  } catch (err) {
    console.error(err);
    resultsDiv.innerHTML = `<p style="color:red;">Error: ${err.message}</p>`;
  }
}

// Attach event after DOM loaded
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("searchBtn").addEventListener("click", searchTemples);
});
// js/script.js

async function searchTemples() {
  const location = document.getElementById("location").value.trim();
  const name = document.getElementById("name").value.trim();
  const resultsDiv = document.getElementById("results");

  if (!location) {
    alert("Please enter a location (required).");
    return;
  }

  let url = `/api/temples/search?location=${encodeURIComponent(location)}`;
  if (name) url += `&name=${encodeURIComponent(name)}`;

  try {
    resultsDiv.innerHTML = "<p>Searching temples... ⏳</p>";
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
    const data = await res.json();
    const temples = data.data || [];

    resultsDiv.innerHTML = "";
    if (temples.length === 0) {
      resultsDiv.innerHTML = "<p>No temples found 🙏</p>";
      return;
    }

    temples.forEach(t => {
      const templeDiv = document.createElement("div");
      templeDiv.className = "temple";

      // Nearby Places HTML
      const nearbyHtml = (t.nearbyPlaces?.length > 0)
        ? `<ul>${t.nearbyPlaces.map(p => 
            `<li>${p.name} - <a href="${p.googleMapsLink}" target="_blank" rel="noopener noreferrer">Map</a></li>`
          ).join("")}</ul>`
        : "<ul><li>N/A</li></ul>";

      // Rules HTML
      const rulesHtml = (t.rules?.length > 0)
        ? `<ul>${t.rules.map(r => `<li>${r}</li>`).join("")}</ul>`
        : "<ul><li>N/A</li></ul>";

      templeDiv.innerHTML = `
        <h3>${t.name}</h3>
        <p><b>Location:</b> ${t.location}</p>
        <p><b>Address:</b> ${t.address || "N/A"}</p>
        <p><b>Description:</b> ${t.description || "N/A"}</p>
        <p><b>PDF:</b> ${t.pdfPath ? `<a href="${t.pdfPath}" target="_blank">View PDF</a>` : "N/A"}</p>
        <p><b>Nearby Places:</b> ${nearbyHtml}</p>
        <p><b>Rules:</b> ${rulesHtml}</p>

        <!-- Ask AI Section -->
        <button class="ask-btn">Ask AI about temple</button>
        <div class="ask-section" style="display:none; margin-top:10px;">
          <input type="text" placeholder="Ask a question..." class="ask-input"/>
          <button class="ask-submit">Ask</button>
          <div class="ask-answers" style="margin-top:10px;"></div>
        </div>
      `;

      // Toggle Ask AI section
      const askBtn = templeDiv.querySelector(".ask-btn");
      const askSection = templeDiv.querySelector(".ask-section");
      const askInput = templeDiv.querySelector(".ask-input");
      const askSubmit = templeDiv.querySelector(".ask-submit");
      const askAnswers = templeDiv.querySelector(".ask-answers");

      askBtn.addEventListener("click", () => {
        askSection.style.display = askSection.style.display === "none" ? "block" : "none";
        askInput.focus();
      });

      // Handle Ask AI
      async function handleAsk() {
        const question = askInput.value.trim();
        if (!question) return;

        askSubmit.disabled = true;
        const answerDiv = document.createElement("div");
        answerDiv.style.marginTop = "8px";
        answerDiv.textContent = `Q: ${question} → Thinking... ⏳`;
        askAnswers.appendChild(answerDiv);

        try {
          const res = await fetch("/ask", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question, templeId: t._id })
          });
          const data = await res.json();
          answerDiv.textContent = `Q: ${question} → ${data.answer || "No answer found."}`;
        } catch (err) {
          answerDiv.textContent = `Error: ${err.message}`;
        } finally {
          askSubmit.disabled = false;
          askInput.value = "";
        }
      }

      askSubmit.addEventListener("click", handleAsk);
      askInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") handleAsk();
      });

      resultsDiv.appendChild(templeDiv);
    });
  } catch (err) {
    console.error(err);
    resultsDiv.innerHTML = `<p style="color:red;">Error: ${err.message}</p>`;
  }
}

// Attach event after DOM loaded
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("searchBtn").addEventListener("click", searchTemples);
});
