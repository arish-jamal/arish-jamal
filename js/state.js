/* ==========================================================================
   Pixel Universe — State, Storage, Achievements & Gallery Persistence
   ========================================================================== */
window.PU = window.PU || {};

PU.S = {
  coins: 0,
  got: {},
  ach: {},
  seen: {},
  best: {},
  repos: [],
  gallery: [],     // Saved pixel art builds [{ id, title, dataUrl, ts }]
  blueprints: [],  // Saved innovation blueprints
  vol: 0.5,
  skin: "player",
  choice: null,
};

try {
  const raw = JSON.parse(localStorage.pu || "{}");
  Object.assign(PU.S, raw);
  if (!Array.isArray(PU.S.gallery)) PU.S.gallery = [];
  if (!Array.isArray(PU.S.blueprints)) PU.S.blueprints = [];
  if (!Array.isArray(PU.S.repos)) PU.S.repos = [];
} catch (_) {
  /* ignore storage issues */
}

PU.save = () => {
  try {
    localStorage.pu = JSON.stringify(PU.S);
  } catch (_) {
    /* quota or private mode */
  }
};

PU.resetSave = () => {
  try {
    delete localStorage.pu;
  } catch (_) {}
  PU.S = {
    coins: 0,
    got: {},
    ach: {},
    seen: {},
    best: {},
    repos: [],
    gallery: [],
    blueprints: [],
    vol: 0.5,
    skin: "player",
    choice: null,
  };
};

PU.REPOS = [];

PU.allProjects = () => {
  const added = [...PU.REPOS, ...(PU.S.repos || [])].map((r) => [
    PU.esc(r.url.split("/").pop()),
    "GitHub repository",
    PU.esc(r.about || "No description yet."),
    "",
    PU.esc(r.url),
  ]);
  return [...PU.WORK, ...added];
};

PU.saveBuildToGallery = (title, dataUrl) => {
  const id = "b_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  PU.S.gallery.unshift({
    id,
    title: (title || "Untitled Build").slice(0, 48),
    dataUrl,
    ts: Date.now(),
  });
  if (PU.S.gallery.length > 18) PU.S.gallery.length = 18;
  PU.save();
  PU.ach("Pixel Artist");
  return id;
};

PU.deleteGalleryItem = (id) => {
  PU.S.gallery = PU.S.gallery.filter((item) => item.id !== id);
  PU.save();
};

PU.saveBlueprint = (bp) => {
  PU.S.blueprints.unshift({ ...bp, id: "bp_" + Date.now().toString(36), ts: Date.now() });
  if (PU.S.blueprints.length > 12) PU.S.blueprints.length = 12;
  PU.save();
  PU.ach("Innovator");
};

/* Toast notifications */
let toastTimer = null;
PU.toast = (msg) => {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
};

/* Achievements */
PU.ach = (name) => {
  if (PU.S.ach[name]) return;
  PU.S.ach[name] = 1;
  PU.save();
  PU.toast("★ Achievement: " + name);
  if (PU.audio) PU.audio.jingle();
};

/* GitHub dynamic topic=portfolio loader */
PU.fetchGitHubProjects = () => {
  fetch(`https://api.github.com/users/${PU.CONFIG.GH_USER}/repos?per_page=100`)
    .then((r) => (r.ok ? r.json() : []))
    .then((list) => {
      if (!Array.isArray(list)) return;
      const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, "");
      for (const r of list) {
        if (r.fork || !(r.topics || []).includes("portfolio")) continue;
        const match = PU.WORK.find((w) => norm(w[0]) === norm(r.name));
        if (match) match[4] = r.html_url;
        else if (!PU.REPOS.some((x) => x.url === r.html_url)) {
          PU.REPOS.push({ url: r.html_url, about: r.description || "" });
        }
      }
    })
    .catch(() => {});
};
