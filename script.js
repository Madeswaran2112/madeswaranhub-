const STORAGE_KEY = "madeswaran-project-hub-v2";

const DEFAULT_PROJECTS = [
  {
    id: "sec-hostel",
    name: "SEC Hostel Web App",
    description: "Official hostel room booking web app for 5,000 students at Saveetha Engineering College. Phase 1 group formation with invite codes, Phase 2 room booking, partial group booking, and separate Admin, Boys, Girls and Floor Incharge dashboards.",
    link: "https://sechostel.in",
    tech: ["HTML", "CSS", "JavaScript", "Firebase Auth", "Firestore"],
    status: "Live"
  }
];

let projects = loadProjects();
let activeFilter = "All";
let searchText = "";

const grid = document.getElementById("grid");
const emptyMsg = document.getElementById("empty");
const countEl = document.getElementById("project-count");
const searchInput = document.getElementById("search");

function loadProjects() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) { /* use defaults */ }
  return [...DEFAULT_PROJECTS];
}

function saveProjects() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(projects)); } catch (e) { /* storage unavailable */ }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function badgeClass(status) {
  if (status === "Live") return "badge-live";
  if (status === "Completed") return "badge-completed";
  return "badge-progress";
}

function visibleProjects() {
  const q = searchText.trim().toLowerCase();
  return projects.filter(p => {
    if (activeFilter !== "All" && p.status !== activeFilter) return false;
    if (!q) return true;
    const haystack = [p.name, p.description, p.status, ...(p.tech || [])].join(" ").toLowerCase();
    return haystack.includes(q);
  });
}

function render() {
  const list = visibleProjects();
  countEl.textContent = projects.length;
  emptyMsg.hidden = list.length > 0;
  grid.innerHTML = list.map((p, i) => `
    <article class="card" data-id="${escapeHtml(p.id)}" title="Open ${escapeHtml(p.name)}">
      <div class="card-top">
        <span class="card-num">PROJECT ${String(i + 1).padStart(2, "0")}</span>
        <span class="badge ${badgeClass(p.status)}">${escapeHtml(p.status)}</span>
      </div>
      <h3>${escapeHtml(p.name)}</h3>
      <p>${escapeHtml(p.description)}</p>
      <div class="tags">${(p.tech || []).map(t => `<span class="tag">${escapeHtml(t)}</span>`).join("")}</div>
      <div class="card-actions">
        <a class="open-btn" href="${escapeHtml(p.link)}" target="_blank" rel="noopener">Open App &#8599;</a>
        <button type="button" class="delete-btn" data-delete="${escapeHtml(p.id)}">Delete</button>
      </div>
    </article>
  `).join("");
}

grid.addEventListener("click", (e) => {
  const deleteId = e.target.closest("[data-delete]")?.dataset.delete;
  if (deleteId) {
    e.stopPropagation();
    const project = projects.find(p => p.id === deleteId);
    if (project && confirm(`Delete "${project.name}" from your Project Hub?`)) {
      projects = projects.filter(p => p.id !== deleteId);
      saveProjects();
      render();
    }
    return;
  }
  if (e.target.closest(".open-btn")) return; // link handles it
  const card = e.target.closest(".card");
  if (card) {
    const project = projects.find(p => p.id === card.dataset.id);
    if (project) window.open(project.link, "_blank", "noopener");
  }
});

searchInput.addEventListener("input", () => {
  searchText = searchInput.value;
  render();
});

document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    activeFilter = btn.dataset.filter;
    render();
  });
});

document.getElementById("add-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("f-name").value.trim();
  const description = document.getElementById("f-desc").value.trim();
  const link = document.getElementById("f-link").value.trim();
  const tech = document.getElementById("f-tech").value.split(",").map(t => t.trim()).filter(Boolean);
  const status = document.getElementById("f-status").value;
  if (!name || !description || !link) return;
  projects.unshift({
    id: "project-" + Date.now(),
    name, description, link, tech, status
  });
  saveProjects();
  e.target.reset();
  activeFilter = "All";
  searchText = "";
  searchInput.value = "";
  document.querySelectorAll(".filter-btn").forEach(b =>
    b.classList.toggle("active", b.dataset.filter === "All"));
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

document.getElementById("reset-btn").addEventListener("click", () => {
  if (confirm("Reset to the default projects? Your added projects will be removed.")) {
    projects = [...DEFAULT_PROJECTS];
    saveProjects();
    render();
  }
});

render();
