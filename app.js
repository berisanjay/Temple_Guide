async function searchTemples() {
  const name = document.getElementById("searchName").value;
  const location = document.getElementById("searchLocation").value;

  const response = await fetch(`http://localhost:5000/api/temples?name=${name}&location=${location}`);
  const temples = await response.json();

  const resultsDiv = document.getElementById("results");
  resultsDiv.innerHTML = "";

  temples.forEach(t => {
    const div = document.createElement("div");
    div.innerHTML = `
      <h2>${t.name}</h2>
      <p>${t.location}</p>
      <a href="temple.html?id=${t._id}">View Details</a>
    `;
    resultsDiv.appendChild(div);
  });
}
