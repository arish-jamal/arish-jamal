/* ==========================================================================
   Pixel Universe — Configuration & Content
   Edit links, projects, skills, or MUSIC_URL here. No build step required.
   ========================================================================== */
window.PU = window.PU || {};

PU.CONFIG = {
  GH_USER: "arish-jamal",
  DISCORD_HANDLE: "ar1shjamal",
  PLAYER_NAME: "ar1sh",
  REAL_NAME: "Arish Jamal",
  EMAIL: "ar1shjamal@gmail.com",
  NOW: "Currently studying & building",
  CAMPUS: "B.Tech CSE (AI/ML)",
  MUSIC_URL: "", // Optional: paste an MP3 URL here to replace the built-in synth
  GEMINI_MODEL: "gemini-3.1-flash-lite-image",
  STATUS: "Looking for opportunities",
  PITCH:
    "No corporate experience yet. Also no stale habits. I prototype fast, show the build instead of the buzzwords, and I’m hungry to ship.",
};

/* Certificates & events — add entries here anytime:
   { title: "Certificate Name", issuer: "Organization", date: "2026", url: "https://..." } */
PU.CERTIFICATES = [];

/* App profile links: clicking opens the profile directly with app name + ↗ */
PU.APP_LINKS = [
  {
    id: "Email",
    app: "Email",
    handle: "ar1shjamal@gmail.com",
    url: "mailto:ar1shjamal@gmail.com",
    color: "#ffc857",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m2 7 10 6 10-6"/></svg>`,
  },
  {
    id: "GitHub",
    app: "GitHub",
    handle: "github.com/arish-jamal",
    url: "https://github.com/arish-jamal",
    color: "#8ff0df",
    icon: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.7-4.57 4.95.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/></svg>`,
  },
  {
    id: "LinkedIn",
    app: "LinkedIn",
    handle: "in/ar1shjamal",
    url: "https://www.linkedin.com/in/ar1shjamal",
    color: "#5ad1ff",
    icon: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.94 8.5H3.56V19.5h3.38V8.5ZM5.25 3.5a1.96 1.96 0 1 0 0 3.92 1.96 1.96 0 0 0 0-3.92ZM20.44 13.02c0-3.18-1.7-4.66-3.96-4.66-1.83 0-2.65 1-3.11 1.71V8.5H10c.04.96 0 11 0 11h3.37v-6.14c0-.33.02-.66.12-.9.26-.66.86-1.35 1.86-1.35 1.31 0 1.84 1 1.84 2.46V19.5H20.44v-6.48Z"/></svg>`,
  },
  {
    id: "Instagram",
    app: "Instagram",
    handle: "@ar1sh.aj",
    url: "https://www.instagram.com/ar1sh.aj/",
    color: "#ff9ed2",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>`,
  },
  {
    id: "Discord",
    app: "Discord",
    handle: "ar1shjamal",
    url: "https://discord.com/users/1393611091526811679",
    color: "#9b6bff",
    copyOnClick: true,
    icon: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.3 4.4A19.6 19.6 0 0 0 15.4 3l-.6 1.2a18 18 0 0 0-5.6 0L8.6 3a19.6 19.6 0 0 0-4.9 1.4C.6 9-.3 13.5.1 17.9a19.7 19.7 0 0 0 6 3l1.3-2.1a12.8 12.8 0 0 1-2-.9l.5-.4a14 14 0 0 0 12.2 0l.5.4a12.8 12.8 0 0 1-2 .9l1.3 2.1a19.7 19.7 0 0 0 6-3c.5-5.1-.8-9.5-3.6-13.5ZM8 15.2c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.1 1.1 2.1 2.4-.9 2.4-2.1 2.4Zm8 0c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.1 1.1 2.1 2.4-.9 2.4-2.1 2.4Z"/></svg>`,
  },
];

PU.LINKS = {
  GitHub: "https://github.com/arish-jamal",
  LinkedIn: "https://www.linkedin.com/in/ar1shjamal",
  Resume: "",
  Email: "mailto:ar1shjamal@gmail.com",
  Instagram: "https://www.instagram.com/ar1sh.aj/",
  Discord: "https://discord.com/users/1393611091526811679",
};

PU.WORK = [
  [
    "Pixel Universe",
    "JavaScript · CSS · Python · HTML",
    "This playable neon pixel-art RPG portfolio — Neon District, streetball, arcade mini-games, AI Art Build Console, 16×16 Pixel Studio & Spotify Daily Jukebox.",
    "Live at ar1shjamal.vercel.app.",
    "https://github.com/arish-jamal/arish-jamal",
  ],
  [
    "CineMatch",
    "TypeScript · Python · TF-IDF · CSS",
    "Content-based movie recommender across ~40,000 films. Search titles, hover posters for plot & cast, and discover similar picks instantly.",
    "",
    "https://github.com/arish-jamal/CineMatch-",
  ],
  [
    "Tube-to-Textbook",
    "TypeScript · React · Vite · HTML",
    "Transforms passive video watching into an active learning experience with structured study output.",
    "",
    "https://github.com/arish-jamal/Tube-to-Textbook",
  ],
  [
    "AeroSense",
    "Python · Jupyter Notebook · HTML",
    "AQI Predictor for NCR — machine-learning air quality forecasting and data exploration build.",
    "",
    "https://github.com/arish-jamal/AeroSense",
  ],
  [
    "SafeMind",
    "TypeScript · HTML · CSS",
    "AI-powered personal safety and mental wellness companion bridging emotional check-ins with immediate support.",
    "",
    "https://github.com/arish-jamal/Safe-Mind",
  ],
  [
    "UrbanReality",
    "JavaScript · Python · TypeScript · CSS",
    "Full-stack urban tech prototype combining an interactive web interface, Python backend logic, and notebooks.",
    "",
    "https://github.com/arish-jamal/urbanReality",
  ],
  [
    "Forecaster",
    "Python · CustomTkinter · Open-Meteo API",
    "A 5-day weather app with location detection, search autocomplete and temperature conversion.",
    "My role: team leader.",
  ],
  [
    "FinAxis",
    "Java · JavaFX · CSV storage",
    "Personal finance app for income, expenses, budgets and transaction history, with saved data.",
    "",
  ],
];

PU.BADGE = {
  "Pixel Universe": "Live · GitHub",
  CineMatch: "On GitHub",
  "Tube-to-Textbook": "On GitHub",
  AeroSense: "On GitHub",
  SafeMind: "On GitHub",
  UrbanReality: "On GitHub",
  Forecaster: "Project",
  FinAxis: "Project",
};

PU.OFFER = [
  ["01 / ML & AI Prototypes", "Python, scikit-learn, recommendation and forecasting builds."],
  ["02 / Interactive Web & Game UI", "2D canvas, pixel studio, and RPG interfaces deployed on static or serverless hosts."],
  ["03 / Data & Scripting", "SQL, Python tooling, pipelines and quick internal utilities."],
  ["04 / Scoped Prototype (Target ~48h)", "Share a small scoped problem and I’ll aim to build a live demo so you can judge the work directly."],
];

PU.SKILLS = {
  Programming: "Python, Java, C++, JavaScript, SQL, scikit-learn",
  Web: "HTML, CSS, React, Next.js, TypeScript",
  Tools: "Git, GitHub, APIs, VS Code, Databases",
};

PU.TOOLS_BY_CAT = {
  Languages: ["Python", "Java", "C++", "JavaScript", "TypeScript", "SQL"],
  "Web & UI": ["HTML", "CSS", "React", "Next.js", "CustomTkinter", "JavaFX"],
  "AI & Data": ["scikit-learn", "Open-Meteo", "Databases", "APIs"],
  Workflow: ["Git", "GitHub", "VS Code"],
};

PU.TOOLS = Object.values(PU.TOOLS_BY_CAT).flat();

PU.QUOTES = [
  "Small commits still move mountains.",
  "Curiosity is the best compiler.",
  "Break it, learn it, build it better.",
  "Every expert once shipped a bug.",
  "Start before you feel ready.",
  "Miss the shot, keep the form, shoot again.",
  "Ship the prototype, then iterate twice as fast.",
];

/* Curated 7-day Spotify Daily Rotation (real verified Spotify track IDs).
   Visitors can also paste any Spotify track, album, or playlist URL! */
PU.SPOTIFY_TRACKS = [
  { id: "0U0ldCRmgCqhVvD6ksG63j", type: "track", title: "Nightcall", artist: "Kavinsky", vibe: "Synthwave" },
  { id: "2LD2gT7gwAurzdQDQtILds", type: "track", title: "Veridis Quo", artist: "Daft Punk", vibe: "Late-night code" },
  { id: "1eyzqe2QqGZUmfcPZtrIyt", type: "track", title: "Midnight City", artist: "M83", vibe: "Neon drive" },
  { id: "0VjIjW4GlUZAMYd2vXMi3b", type: "track", title: "Blinding Lights", artist: "The Weeknd", vibe: "High energy" },
  { id: "6K4t3147ZDHCPAfEU1ZAID", type: "track", title: "The Less I Know The Better", artist: "Tame Impala", vibe: "Groove" },
  { id: "2MMUGOqJXwSWEY9yGYl8D2", type: "track", title: "Resonance", artist: "HOME", vibe: "Chillwave" },
  { id: "4sUTagdmyuyAxd7RvbygpQ", type: "track", title: "Aruarian Dance", artist: "Nujabes", vibe: "Lo-fi focus" },
];

PU.SKINS = {
  player: "Arish",
  s1: "Ember",
  s2: "Mint",
  s3: "Frost",
};

PU.BUILDINGS = [
  ["Apartment", 80, 64, 304, 256, "#ffc857"],
  ["Innovation Lab", 526, 64, 304, 256, "#3ee6c4"],
  ["Tech Tower", 936, 64, 304, 256, "#9b6bff"],
  ["Arcade", 80, 608, 304, 256, "#ff4fbf"],
  ["Cyber Cafe", 936, 608, 304, 256, "#5ad1ff"],
  ["Link Hub", 80, 1104, 304, 256, "#7dff8a"],
];

PU.APARTMENT_LAYOUT = [
  { key: "window", x: 144, y: 8 },
  { key: "poster-a", x: 16, y: 14 },
  { key: "poster-b", x: 56, y: 14 },
  { key: "trophy-shelf", x: 272, y: 16 },
  { key: "rug", x: 128, y: 176 },
  { key: "desk", x: 128, y: 56 },
  { key: "chair", x: 176, y: 118 },
  { key: "headphones", x: 256, y: 72 },
  { key: "bed", x: 8, y: 96 },
  { key: "bookshelf", x: 312, y: 56 },
  { key: "wardrobe", x: 312, y: 160 },
  { key: "plant", x: 336, y: 264 },
  { key: "plant", x: 8, y: 260 },
  { key: "basketball", x: 96, y: 240 },
];

PU.BOOKS = {
  "The Little Book of Bugs": [
    "A bug is a question your program is asking you. Read it slowly before you answer.",
    "Change one thing at a time. Two fixes at once teach you nothing about either.",
    "When it finally works, write down why. Future you has a terrible memory.",
  ],
  "Night Shift in Neon District": [
    "The rain started at midnight. The arcade stayed open, mostly for the cat.",
    "A student sat on the court with a flat ball and a full battery. He built until the signs switched off.",
    "By morning nothing was finished. But one thing worked, and that was enough to come back.",
  ],
  "Zero to First Ship": [
    "No job title yet? Ship anyway. A working demo speaks before you do.",
    "Make it small. A tiny thing people can click beats a huge thing in your head.",
    "Show it, hear what breaks, fix it, show it again. That is the experience.",
  ],
};

PU.PALETTE = [
  "#090b1f", "#1b1f47", "#2e2857", "#6a4fc8",
  "#9b6bff", "#ff4fbf", "#ff9ed2", "#ffc857",
  "#ffe7a3", "#3ee6c4", "#5ad1ff", "#2fae7a",
  "#7dff8a", "#96603f", "#e8553d", "#f0f4ff",
];

PU.quote = () => PU.QUOTES[Math.floor(Math.random() * PU.QUOTES.length)];
PU.esc = (t) =>
  String(t).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
