const STORAGE_KEYS = {
  ROSTER: "coddex_cached_roster",
  COLLECTION: "coddex_user_collection",
  LOGS: "coddex_interaction_logs"
};

let allCharacters = [];
let userCodex = JSON.parse(localStorage.getItem(STORAGE_KEYS.COLLECTION) || "{}");
let interactionLogs = JSON.parse(localStorage.getItem(STORAGE_KEYS.LOGS) || "[]");
let charts = {};
let deferredInstallPrompt = null;

// -----------------------------
// INITIALIZATION & SERVICE WORKER
// -----------------------------
document.addEventListener("DOMContentLoaded", async () => {
  registerServiceWorker();
  setupTabs();
  setupEventListeners();
  updateNetworkIndicator();
  await loadCharacterRoster();
  renderSearchResults(allCharacters);
  renderCodex();
  renderLogs();
});

function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js").catch(console.error);
  }
}

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  document.getElementById("install-btn").classList.remove("hidden");
});

window.addEventListener("online", updateNetworkIndicator);
window.addEventListener("offline", updateNetworkIndicator);

function updateNetworkIndicator() {
  const dot = document.getElementById("network-status");
  if (navigator.onLine) {
    dot.classList.remove("offline");
    dot.title = "Online";
  } else {
    dot.classList.add("offline");
    dot.title = "Offline Mode (Local Storage Active)";
  }
}

// -----------------------------
// DATA FETCHING (ONLINE + OFFLINE FALLBACK)
// -----------------------------
async function loadCharacterRoster() {
  try {
    const res = await fetch("/api/all");
    if (!res.ok) throw new Error("API unavailable");
    allCharacters = await res.json();
    localStorage.setItem(STORAGE_KEYS.ROSTER, JSON.stringify(allCharacters));
  } catch (err) {
    const cached = localStorage.getItem(STORAGE_KEYS.ROSTER);
    allCharacters = cached ? JSON.parse(cached) : [];
    showToast("Loaded cached roster (Offline Mode)");
  }
}

const GAME_GROUPS = {
  "cod4": ["call of duty 4: modern warfare", "modern warfare (2019)"],
  "mw": ["call of duty 4: modern warfare", "modern warfare (2019)"],
  "mw1": ["call of duty 4: modern warfare", "modern warfare (2019)"],
  "modern warfare 1": ["call of duty 4: modern warfare", "modern warfare (2019)"],
  "mw2": ["modern warfare 2 (2009)", "modern warfare ii (2022)"],
  "modern warfare 2": ["modern warfare 2 (2009)", "modern warfare ii (2022)"],
  "mwii": ["modern warfare 2 (2009)", "modern warfare ii (2022)"],
  "modern warfare ii": ["modern warfare 2 (2009)", "modern warfare ii (2022)"],
  "mw3": ["modern warfare 3 (2011)", "modern warfare iii (2023)"],
  "modern warfare 3": ["modern warfare 3 (2011)", "modern warfare iii (2023)"],
  "mwiii": ["modern warfare 3 (2011)", "modern warfare iii (2023)"],
  "modern warfare iii": ["modern warfare 3 (2011)", "modern warfare iii (2023)"],
  "mw4": ["modern warfare 4 (2026)"],
  "modern warfare 4": ["modern warfare 4 (2026)"]
};

function filterCharacters(query) {
  const q = query.trim().toLowerCase();
  if (!q) return allCharacters;

  // If the search matches a grouped game alias, return characters from either version
  if (GAME_GROUPS[q]) {
    const targets = GAME_GROUPS[q];
    return allCharacters.filter((c) => {
      const gamesLower = c.games.map((g) => g.toLowerCase());
      return targets.some((t) => gamesLower.some((g) => g.includes(t)));
    });
  }

  // Otherwise do normal search across name, games, faction, and first appearance
  return allCharacters.filter((c) => {
    const combined = `${c.name} ${c.games.join(" ")} ${c.faction} ${c.first_appearance}`.toLowerCase();
    return combined.includes(q);
  });
}


// -----------------------------
// COD-DEX ACTIONS & LOGGING
// -----------------------------
function addCharacter(name) {
  const character = allCharacters.find((c) => c.name === name);
  if (!character) return;
  userCodex[character.name] = character;
  saveCodex();
  logInteraction(`Added: ${character.name}`);
  showToast(`${character.name} added to CoD-dex`);
  renderSearchResults(filterCharacters(document.getElementById("search-input").value));
  renderCodex();
}

function removeCharacter(name) {
  if (userCodex[name]) {
    delete userCodex[name];
    saveCodex();
    logInteraction(`Removed: ${name}`);
    showToast(`${name} removed from CoD-dex`);
    renderSearchResults(filterCharacters(document.getElementById("search-input").value));
    renderCodex();
  }
}

function saveCodex() {
  localStorage.setItem(STORAGE_KEYS.COLLECTION, JSON.stringify(userCodex));
}

function logInteraction(message) {
  const now = new Date();
  const timestamp = now.toISOString().replace("T", " ").substring(0, 19);
  interactionLogs.unshift(`[${timestamp}] ${message}`);
  localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(interactionLogs));
  renderLogs();
}

// -----------------------------
// RENDERING UI
// -----------------------------
function renderSearchResults(list) {
  const container = document.getElementById("search-results");
  const summary = document.getElementById("search-summary");
  summary.textContent = `Found ${list.length} operator(s)`;

  if (!list.length) {
    container.innerHTML = `<p class="subtext">No matching characters found.</p>`;
    return;
  }

  container.innerHTML = list.map((char) => {
    const isSaved = Boolean(userCodex[char.name]);
    return `
      <div class="card">
        <div>
          <h3>${char.name}</h3>
          <p class="meta"><strong>Faction:</strong> ${char.faction}</p>
          <p class="meta"><strong>First Appearance:</strong> ${char.first_appearance}</p>
          <div class="tags">
            ${char.games.map((g) => `<span class="tag">${g}</span>`).join("")}
          </div>
        </div>
        <div class="card-actions">
          <a href="${char.wiki_url}" target="_blank" rel="noopener" class="wiki-link">Fandom Wiki ↗</a>
          <button class="btn-primary" ${isSaved ? "disabled" : ""} onclick="addCharacter(${JSON.stringify(char.name).replace(/"/g, "&quot;")})">
            ${isSaved ? "In CoD-dex ✓" : "+ Add to CoD-dex"}
          </button>
        </div>
      </div>
    `;
  }).join("");
}

function renderCodex() {
  const container = document.getElementById("codex-list");
  const entries = Object.values(userCodex);
  document.getElementById("codex-count").textContent = entries.length;

  if (!entries.length) {
    container.innerHTML = `<p class="subtext">Your CoD-dex is empty. Add operators from the Search tab.</p>`;
    return;
  }

  container.innerHTML = entries.map((char) => `
    <div class="card">
      <div>
        <h3>${char.name}</h3>
        <p class="meta"><strong>Faction:</strong> ${char.faction}</p>
        <p class="meta"><strong>First Appearance:</strong> ${char.first_appearance}</p>
        <div class="tags">
          ${char.games.map((g) => `<span class="tag">${g}</span>`).join("")}
        </div>
      </div>
      <div class="card-actions">
        <a href="${char.wiki_url}" target="_blank" rel="noopener" class="wiki-link">Fandom Wiki ↗</a>
        <button class="btn-danger" onclick="removeCharacter(${JSON.stringify(char.name).replace(/"/g, "&quot;")})">
          Remove
        </button>
      </div>
    </div>
  `).join("");
}

function renderLogs() {
  const terminal = document.getElementById("log-terminal");
  if (!interactionLogs.length) {
    terminal.innerHTML = `<div>No interactions recorded yet.</div>`;
    return;
  }
  terminal.innerHTML = interactionLogs.map((entry) => `<div>${entry}</div>`).join("");
}

// -----------------------------
// CHARTS (Mirrors chart.py)
// -----------------------------
function renderCharts() {
  if (typeof Chart === "undefined") {
    showToast("Chart library unavailable offline until cached.");
    return;
  }

  // 1. CoD-dex Progress (Pie Chart)
  const total = allCharacters.length;
  const collected = Object.keys(userCodex).length;
  const remaining = Math.max(0, total - collected);

  if (charts.progress) charts.progress.destroy();
  charts.progress = new Chart(document.getElementById("progressChart"), {
    type: "pie",
    data: {
      labels: ["Collected", "Remaining"],
      datasets: [{
        data: [collected, remaining],
        backgroundColor: ["#39ff14", "#263242"],
        borderColor: "#131922",
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { labels: { color: "#e6edf3" } } }
    }
  });

  // 2. Characters per Faction (Primary faction before ';')
  const factionCounts = {};
  allCharacters.forEach((c) => {
    const primary = c.faction.split(";")[0].trim();
    factionCounts[primary] = (factionCounts[primary] || 0) + 1;
  });

  if (charts.faction) charts.faction.destroy();
  charts.faction = new Chart(document.getElementById("factionChart"), {
    type: "bar",
    data: {
      labels: Object.keys(factionCounts),
      datasets: [{
        label: "Characters",
        data: Object.values(factionCounts),
        backgroundColor: "#39ff14"
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: "#8b949e" }, grid: { color: "#1b2430" } },
        y: { ticks: { color: "#8b949e", stepSize: 1 }, grid: { color: "#1b2430" } }
      }
    }
  });

  // 3. Characters per Game
  const gameCounts = {};
  allCharacters.forEach((c) => {
    c.games.forEach((g) => {
      gameCounts[g] = (gameCounts[g] || 0) + 1;
    });
  });

  if (charts.game) charts.game.destroy();
  charts.game = new Chart(document.getElementById("gameChart"), {
    type: "bar",
    data: {
      labels: Object.keys(gameCounts),
      datasets: [{
        label: "Characters",
        data: Object.values(gameCounts),
        backgroundColor: "#22c55e"
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: "#8b949e" }, grid: { color: "#1b2430" } },
        y: { ticks: { color: "#8b949e", stepSize: 2 }, grid: { color: "#1b2430" } }
      }
    }
  });
}

// -----------------------------
// TABS & LISTENERS
// -----------------------------
function setupTabs() {
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      const target = btn.dataset.tab;
      document.getElementById(target).classList.add("active");

      if (target === "charts-tab") renderCharts();
      if (target === "codex-tab") logInteraction("Viewed CoD-dex");
    });
  });
}

function setupEventListeners() {
  let searchTimeout;
  const searchInput = document.getElementById("search-input");

  searchInput.addEventListener("input", (e) => {
    const val = e.target.value;
    renderSearchResults(filterCharacters(val));
    clearTimeout(searchTimeout);
    if (val.trim()) {searchTimeout = setTimeout(() => logInteraction('Searched for: ${val.trim()}'), 600);}});
document.getElementById("clear-search").addEventListener("click", () => {
searchInput.value = "";
renderSearchResults(allCharacters);
});
document.getElementById("clear-codex-btn").addEventListener("click", () => {
userCodex = {};
saveCodex();
logInteraction("Cleared entire CoD-dex");
renderCodex();
renderSearchResults(filterCharacters(searchInput.value));
showToast("CoD-dex cleared");
});
document.getElementById("clear-logs-btn").addEventListener("click", () => {
interactionLogs = [];
localStorage.setItem(STORAGE_KEYS.LOGS, "[]");
renderLogs();
});
document.getElementById("install-btn").addEventListener("click", async () => {
if (!deferredInstallPrompt) return;
deferredInstallPrompt.prompt();
await deferredInstallPrompt.userChoice;
deferredInstallPrompt = null;
document.getElementById("install-btn").classList.add("hidden");
});
}
function showToast(msg) {
const toast = document.getElementById("toast");
toast.textContent = msg;
toast.classList.remove("hidden");
setTimeout(() => toast.classList.add("hidden"), 2500);
}
