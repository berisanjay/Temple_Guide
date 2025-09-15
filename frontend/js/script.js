async function searchTemples() {
  const location = document.getElementById("location").value.trim();
  const name = document.getElementById("name").value.trim();

  if (!location) {
    alert("Please enter a location (required).");
    return;
  }

  let url = `/api/temples/search?location=${location}`;
  if (name) url += `&name=${name}`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
    const data = await res.json();

    const resultsDiv = document.getElementById("results");
    resultsDiv.innerHTML = "";

    if (data.length === 0) {
      resultsDiv.innerHTML = "<p>No temples found 🙏</p>";
      return;
    }

    data.forEach(t => {
      const templeDiv = document.createElement("div");
      templeDiv.className = "temple";

      // Nearby places HTML
      let nearbyHtml = "<ul>";
      if (t.nearbyPlaces && t.nearbyPlaces.length > 0) {
        nearbyHtml += t.nearbyPlaces.map(p => 
          `<li>${p.name} - <a href="${p.googleMapsLink}" target="_blank">Map</a></li>`
        ).join("");
      } else {
        nearbyHtml += "<li>N/A</li>";
      }
      nearbyHtml += "</ul>";

      // Rules HTML
      let rulesHtml = "<ul>";
      if (t.rules && t.rules.length > 0) {
        rulesHtml += t.rules.map(r => `<li>${r}</li>`).join("");
      } else {
        rulesHtml += "<li>N/A</li>";
      }
      rulesHtml += "</ul>";

      templeDiv.innerHTML = `
        <h3>${t.name}</h3>
        <p><b>Location:</b> ${t.location}</p>
        <p><b>Address:</b> ${t.address || "N/A"}</p>
        <p><b>Description:</b> ${t.description || "N/A"}</p>
        <p><b>PDF:</b> ${t.pdfPath ? `<a href="${t.pdfPath}" target="_blank">View PDF</a>` : "N/A"}</p>
        <p><b>Nearby Places:</b> ${nearbyHtml}</p>
        <p><b>Rules:</b> ${rulesHtml}</p>

        <!-- Ask AI Section -->
        <button class="ask-btn">Ask AI about pastimes</button>
        <div class="ask-section" style="display:none; margin-top:10px;">
          <input type="text" placeholder="Ask a question..." class="ask-input"/>
          <button class="ask-submit">Ask</button>
          <div class="ask-answer" style="margin-top:10px; font-style:italic; color:#444;"></div>
        </div>
      `;

      // Ask AI logic
      const askBtn = templeDiv.querySelector(".ask-btn");
      const askSection = templeDiv.querySelector(".ask-section");
      const askInput = templeDiv.querySelector(".ask-input");
      const askSubmit = templeDiv.querySelector(".ask-submit");
      const askAnswer = templeDiv.querySelector(".ask-answer");

      askBtn.addEventListener("click", () => {
        askSection.style.display = askSection.style.display === "none" ? "block" : "none";
      });

      askSubmit.addEventListener("click", async () => {
        const question = askInput.value.trim();
        if (!question) return;

        askAnswer.textContent = "Thinking... ⏳";

        try {
          const res = await fetch("/ask", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question, templeId: t._id })
          });
          const data = await res.json();
          askAnswer.textContent = data.answer || "No answer found.";
        } catch (err) {
          askAnswer.textContent = "Error: " + err.message;
        }
      });

      resultsDiv.appendChild(templeDiv);
    });
  } catch (err) {
    console.error(err);
    alert("Error fetching temples: " + err.message);
  }
}
