const form = document.getElementById("searchForm");
const input = document.getElementById("dateInput");
const display = document.getElementById("displayArea");
const savedList = document.getElementById("savedList");

// YOUR API KEY
const API_KEY = "hLsWjks8TxCPStUSBZJurUPtPLgOTIR4WZWndNaW";

// FORM SUBMIT
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const date = input.value;
  const today = new Date().toISOString().split("T")[0];

  if (!date || date > today) {
    display.innerHTML = "<p>Invalid date.</p>";
    return;
  }

  display.innerHTML = "<p>Loading...</p>";

  const data = await fetchValidImage(date);

  if (!data) {
    display.innerHTML = "<p>No images found.</p>";
    return;
  }

  renderImage(data);
});

// 🔥 FETCH WITH FALLBACK (always finds image)
async function fetchValidImage(date) {
  let attempts = 0;
  let currentDate = new Date(date);

  while (attempts < 7) {
    const formatted = currentDate.toISOString().split("T")[0];

    try {
      const res = await fetch(
        `https://api.nasa.gov/planetary/apod?api_key=${API_KEY}&date=${formatted}`
      );

      const data = await res.json();

      if (data.media_type === "image" && data.url) {
        return data;
      }

    } catch {}

    currentDate.setDate(currentDate.getDate() - 1);
    attempts++;
  }

  return null;
}

// DISPLAY
function renderImage(data) {
  display.innerHTML = `
    <h2>${data.title}</h2>
    <img src="${data.url}" alt="${data.title}">
    <p>${data.explanation}</p>
    <button id="saveBtn">Save</button>
  `;

  display.querySelector("img").addEventListener("click", () => {
    window.open(data.hdurl, "_blank");
  });

  document.getElementById("saveBtn").addEventListener("click", () => {
    saveItem(data);
  });
}

// SAVE
function saveItem(data) {
  let saved = JSON.parse(localStorage.getItem("saved")) || [];

  if (saved.some(item => item.date === data.date)) {
    alert("Already saved.");
    return;
  }

  saved.push(data);
  localStorage.setItem("saved", JSON.stringify(saved));
  renderSaved();
}

// RENDER SAVED
function renderSaved() {
  let saved = JSON.parse(localStorage.getItem("saved")) || [];

  if (saved.length === 0) {
    savedList.innerHTML = "<p>No saved images</p>";
    return;
  }

  savedList.innerHTML = "";

  saved.forEach((item, index) => {
    const div = document.createElement("div");
    div.classList.add("saved-item");

    div.innerHTML = `
      <img src="${item.url}">
      <button class="delete-btn">Remove</button>
    `;

    div.querySelector("img").addEventListener("click", () => {
      window.open(item.hdurl, "_blank");
    });

    div.querySelector("button").addEventListener("click", () => {
      deleteItem(index);
    });

    savedList.appendChild(div);
  });
}

// DELETE
function deleteItem(index) {
  let saved = JSON.parse(localStorage.getItem("saved")) || [];
  saved.splice(index, 1);
  localStorage.setItem("saved", JSON.stringify(saved));
  renderSaved();
}

// LOAD DEFAULT IMAGE ON START
window.addEventListener("DOMContentLoaded", async () => {
  const today = new Date().toISOString().split("T")[0];
  const data = await fetchValidImage(today);

  if (data) {
    renderImage(data);
  } else {
    display.innerHTML = "<p>Could not load image.</p>";
  }
});

// INIT SAVED
renderSaved();