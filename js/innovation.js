/* ==========================================================================
   Pixel Universe — Innovation Lab: Build Board (3 Modes), Idea Forge,
   Lab Gallery & Categorized Toolbox PC
   ========================================================================== */
window.PU = window.PU || {};

PU.innovation = (() => {
  const getKey = () => {
    try {
      return localStorage.pu_gemini || "";
    } catch (_) {
      return "";
    }
  };

  const DOMAINS = ["AI / ML", "Web App", "DevTools", "Game / Interactive", "Climate / Urban"];
  const STACKS = [
    ["Python", "scikit-learn", "FastAPI"],
    ["TypeScript", "React", "Canvas API"],
    ["Java", "JavaFX", "SQLite"],
    ["JavaScript", "WebGL", "Python"],
  ];
  const TEMPLATES = {
    "AI / ML": [
      { name: "PulseGuard", pitch: "Lightweight edge classifier that flags anomalies from live sensor CSV streams.", steps: ["Clean & normalize time-series dataset", "Train baseline scikit-learn model", "Build interactive confidence dashboard"] },
      { name: "StudyLens", pitch: "Local flashcard & weak-spot detector that adapts quiz difficulty using spaced repetition.", steps: ["Parse notes into structured concepts", "Score recall decay per topic", "Ship minimal keyboard-first UI"] },
    ],
    "Web App": [
      { name: "ShipLog", pitch: "Minimal public changelog page generated straight from GitHub commit topics.", steps: ["Fetch repo commits via GitHub REST API", "Group updates by week & tag", "Deploy static viewer to GitHub Pages"] },
      { name: "BeatBoard", pitch: "Browser lo-fi step sequencer where visitors share beats via URL hash.", steps: ["Build 16-step Web Audio synth grid", "Encode pattern state into base64 URL", "Add preset chill chords & export WAV"] },
    ],
    "DevTools": [
      { name: "EnvCheck", pitch: "Zero-dependency CLI that validates `.env` keys against a typed schema before deploy.", steps: ["Parse `.env.example` rules", "Diff missing/malformed keys", "Emit colorized CI exit summary"] },
      { name: "SpritePack", pitch: "Python script turning folders of pixel PNGs into crisp spritesheets + JSON manifests.", steps: ["Auto-trim transparent padding", "Pack rects in optimal shelf layout", "Generate CSS & canvas coordinate map"] },
    ],
    "Game / Interactive": [
      { name: "NeonDrift", pitch: "Top-down 60fps micro-racer with ghost replays encoded inside local storage.", steps: ["Tuned drift friction physics", "Record frame deltas for ghost car", "Add procedural track generator"] },
      { name: "CodeQuest", pitch: "Mini RPG room where every door unlocks by fixing a real JS or Python snippet.", steps: ["Design safe assertion runner", "Write 5 bite-sized debugging puzzles", "Wire rewards to player badge shelf"] },
    ],
    "Climate / Urban": [
      { name: "SkyGrid", pitch: "Neighborhood micro-weather explorer combining Open-Meteo forecasts with air tips.", steps: ["Fetch 5-day hourly Open-Meteo API", "Compute comfort index & alerts", "Plot crisp mobile-first sparklines"] },
      { name: "RoutePulse", pitch: "Crowd-friendly commute comparator balancing transit ETA, shade, and cost.", steps: ["Model weighted graph edges", "Run fast Dijkstra route ranker", "Visualize tradeoffs on clean map card"] },
    ],
  };

  const forgeIdea = (domain) => {
    const d = DOMAINS.includes(domain)
      ? domain
      : DOMAINS[Math.floor(Math.random() * DOMAINS.length)];
    const options = TEMPLATES[d];
    const pick = options[Math.floor(Math.random() * options.length)];
    const stack = STACKS[Math.floor(Math.random() * STACKS.length)];
    return {
      domain: d,
      name: pick.name,
      pitch: pick.pitch,
      stack,
      steps: pick.steps,
      horizon: ["Weekend MVP", "48-Hour Prototype", "7-Day Build"][Math.floor(Math.random() * 3)],
    };
  };

  const blueprintToMarkdown = (bp) =>
    `# ${bp.name}\n\n**Domain:** ${bp.domain} | **Target:** ${bp.horizon}\n\n${bp.pitch}\n\n## Stack\n${bp.stack.map((s) => `- ${s}`).join("\n")}\n\n## MVP Milestones\n${bp.steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}\n`;

  const renderBlueprintHTML = (bp) => `
    <div class="blueprint-card">
      <small style="color:#8ff0df">${bp.domain} · ${bp.horizon}</small>
      <h3>${PU.esc(bp.name)}</h3>
      <p style="margin:6px 0;font-size:14px">${PU.esc(bp.pitch)}</p>
      <div class="bp-tags">${bp.stack.map((s) => `<span>${PU.esc(s)}</span>`).join("")}</div>
      <ul>${bp.steps.map((s) => `<li>${PU.esc(s)}</li>`).join("")}</ul>
    </div>
  `;

  /* Idea Forge Terminal Modal */
  const openIdeaForge = (selectedDomain = "") => {
    const bp = forgeIdea(selectedDomain);
    PU.ui.panel(
      `
      <h2>Innovation Forge</h2>
      <p><small>Pick a domain to generate a buildable MVP blueprint.</small></p>
      <div class="chips">
        ${DOMAINS.map(
          (d) => `<button data-dom="${d}" class="${d === bp.domain ? "on" : ""}">${d}</button>`
        ).join("")}
      </div>
      ${renderBlueprintHTML(bp)}
      <div class="chips">
        <button id="bp-copy">Copy Markdown</button>
        <button id="bp-save" class="primary">Save Blueprint</button>
        <button id="bp-build" class="accent">Generate Concept Art</button>
      </div>
      ${
        PU.S.blueprints.length
          ? `<details style="text-align:left;margin-top:10px"><summary style="cursor:pointer;color:#ffe6a8">Saved Blueprints (${PU.S.blueprints.length})</summary>
            ${PU.S.blueprints
              .slice(0, 5)
              .map((b) => `<div style="padding:6px 0;border-bottom:1px solid #ffffff14"><b>${PU.esc(b.name)}</b> <small>(${b.domain})</small></div>`)
              .join("")}
            </details>`
          : ""
      }
      `,
      [
        ["Roll Another", () => openIdeaForge(bp.domain)],
        ["Close", PU.ui.close],
      ]
    );

    document.querySelectorAll("[data-dom]").forEach((btn) => {
      btn.onclick = () => {
        PU.audio.click();
        openIdeaForge(btn.dataset.dom);
      };
    });

    PU.$("bp-copy").onclick = () => {
      const md = blueprintToMarkdown(bp);
      navigator.clipboard?.writeText(md).then(
        () => PU.toast("Copied blueprint Markdown!"),
        () => PU.toast("Ready to copy!")
      );
    };

    PU.$("bp-save").onclick = () => {
      PU.saveBlueprint(bp);
      PU.toast(`Saved "${bp.name}" to Lab!`);
      openIdeaForge(bp.domain);
    };

    PU.$("bp-build").onclick = () => {
      const cv = PU.art.generateScene(`${bp.name} ${bp.domain} city crystal portal`);
      PU.art.mountArt(cv);
      PU.saveBuildToGallery(bp.name, cv.toDataURL("image/png"));
      openBuildBoard("generate");
    };
  };

  /* Build Something Modal (3 Tabs: Generate | Pixel Studio | Gallery) */
  const openBuildBoard = (tab = "generate") => {
    const key = getKey();
    PU.ui.panel(
      `
      <h2>Innovation Build Board</h2>
      <div class="tab-row">
        <button data-bt="generate" class="${tab === "generate" ? "on" : ""}">⚡ Smart Build</button>
        <button data-bt="studio" class="${tab === "studio" ? "on" : ""}">🎨 Pixel Studio</button>
        <button data-bt="gallery" class="${tab === "gallery" ? "on" : ""}">🖼 Gallery (${PU.S.gallery.length})</button>
      </div>
      <div id="bt-body"></div>
      `,
      [["Idea Forge", () => openIdeaForge()], ["Close", PU.ui.close]]
    );

    document.querySelectorAll("[data-bt]").forEach((btn) => {
      btn.onclick = () => {
        PU.audio.click();
        openBuildBoard(btn.dataset.bt);
      };
    });

    const body = PU.$("bt-body");

    if (tab === "studio") {
      PU.art.createPixelStudio(body);
      return;
    }

    if (tab === "gallery") {
      if (!PU.S.gallery.length) {
        body.innerHTML = `<p class="dim">No saved builds yet. Create one in Smart Build or Pixel Studio!</p>`;
        return;
      }
      body.innerHTML = `<div class="gallery-grid">${PU.S.gallery
        .map(
          (g) => `
          <div class="gallery-item">
            <img src="${g.dataUrl}" alt="${PU.esc(g.title)}" referrerpolicy="no-referrer" loading="lazy">
            <small style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${PU.esc(g.title)}</small>
            <button data-mount="${g.id}" aria-label="Mount ${PU.esc(g.title)} to Lab board">Mount</button>
            <button data-del="${g.id}" class="ghost" aria-label="Delete ${PU.esc(g.title)}">✕</button>
          </div>`
        )
        .join("")}</div>`;
      body.querySelectorAll("[data-mount]").forEach((b) => {
        b.onclick = () => {
          const item = PU.S.gallery.find((x) => x.id === b.dataset.mount);
          if (!item) return;
          const img = new Image();
          img.onload = () => PU.art.mountArt(img);
          img.src = item.dataUrl;
        };
      });
      body.querySelectorAll("[data-del]").forEach((b) => {
        b.onclick = () => {
          PU.deleteGalleryItem(b.dataset.del);
          openBuildBoard("gallery");
        };
      });
      return;
    }

    // Default tab: Smart Build (offline procedural + optional Gemini AI)
    body.innerHTML = `
      <input id="bp" aria-label="Pixel art prompt" maxlength="200" placeholder="Try: neon city moon rocket cat portal">
      <canvas id="art-preview" width="288" height="288"></canvas>
      <p><small id="note">${key ? "Gemini key saved locally (optional AI mode active)." : "Offline Smart Builder active — 25+ keywords & unique seeded scenes!"}</small></p>
      <div class="chips">
        <button id="go-build" class="primary">Build</button>
        <button id="go-save">Save to Gallery</button>
        <a id="dl" class="btn-link" download="pixel-build.png" hidden>Save PNG ↗</a>
        <button id="go-key" class="ghost">${key ? "Forget AI Key" : "Optional AI Key"}</button>
      </div>
      <div class="chips">
        <small style="width:100%">Quick prompts:</small>
        <button data-qp="cyberpunk city moon rain">City Rain</button>
        <button data-qp="rocket planet star galaxy">Space</button>
        <button data-qp="robot cat heart">Robot Cat</button>
        <button data-qp="sunset ocean mountain">Sunset</button>
        <button data-qp="crystal portal lightning">Portal</button>
      </div>
    `;

    const preview = PU.$("art-preview");
    const dl = PU.$("dl");
    const note = PU.$("note");
    let lastCanvas = PU.art.getBoardArt();

    const showResult = (cv, msg) => {
      lastCanvas = cv;
      PU.art.mountArt(cv, true);
      const ctx = preview.getContext("2d");
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, 288, 288);
      ctx.drawImage(cv, 0, 0, 288, 288);
      note.textContent = msg;
      dl.href = preview.toDataURL("image/png");
      dl.hidden = false;
    };

    if (lastCanvas) {
      const ctx = preview.getContext("2d");
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(lastCanvas, 0, 0, 288, 288);
      dl.href = preview.toDataURL("image/png");
      dl.hidden = false;
    } else {
      showResult(PU.art.generateScene("city moon rocket"), "Starter scene mounted! Type any prompt to build.");
    }

    const runBuild = async (text) => {
      const prompt = (text || "").trim();
      if (!prompt) return PU.toast("Type something to build");
      const apiKey = getKey();
      if (!apiKey) {
        showResult(
          PU.art.generateScene(prompt),
          "Built locally & mounted to the Lab board! Click Save to Gallery to keep it."
        );
        PU.audio.jingle();
        return;
      }
      note.textContent = "Generating with Gemini…";
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${PU.CONFIG.GEMINI_MODEL}:generateContent`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text:
                        "2D 16-bit pixel art game sprite scene, cyberpunk night palette of midnight blue, purple, magenta, teal and warm yellow, chunky pixels, no text. Subject: " +
                        prompt,
                    },
                  ],
                },
              ],
              generationConfig: { responseModalities: ["TEXT", "IMAGE"] },
            }),
          }
        );
        const json = await res.json();
        if (!res.ok) throw new Error(json.error?.message || res.status);
        const part = json.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
        if (!part) throw new Error("no image returned");
        const img = new Image();
        img.src = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        await img.decode();
        showResult(PU.art.pixelate(img), "Built with Gemini AI & mounted to Lab board!");
        PU.audio.jingle();
      } catch (err) {
        showResult(
          PU.art.generateScene(prompt),
          `AI unavailable (${String(err.message).slice(0, 60)}). Built with Smart Builder!`
        );
      }
    };

    PU.$("go-build").onclick = () => runBuild(PU.$("bp").value);
    PU.$("bp").onkeydown = (e) => e.key === "Enter" && runBuild(e.target.value);
    PU.$("go-save").onclick = () => {
      if (!lastCanvas) return;
      const title = PU.$("bp").value.trim() || "Lab Build";
      PU.saveBuildToGallery(title, lastCanvas.toDataURL("image/png"));
      PU.toast("Saved to Innovation Gallery!");
      const gTab = document.querySelector("[data-bt='gallery']");
      if (gTab) gTab.textContent = `🖼 Gallery (${PU.S.gallery.length})`;
    };
    PU.$("go-key").onclick = () => {
      if (getKey()) {
        try {
          delete localStorage.pu_gemini;
        } catch (_) {}
        openBuildBoard("generate");
      } else {
        openKeyPanel();
      }
    };
    body.querySelectorAll("[data-qp]").forEach((b) => {
      b.onclick = () => {
        PU.$("bp").value = b.dataset.qp;
        runBuild(b.dataset.qp);
      };
    });
  };

  const openKeyPanel = () => {
    PU.ui.panel(
      `
      <h3>Optional Gemini API Key</h3>
      <input id="gk" type="password" aria-label="Optional Gemini API key" autocomplete="off" placeholder="Paste API key">
      <p><small>Stored strictly in this browser’s localStorage and sent only to Google. Leave empty to use the built-in Smart Builder.</small></p>
      `,
      [
        [
          "Save Key",
          () => {
            try {
              localStorage.pu_gemini = PU.$("gk").value.trim();
            } catch (_) {}
            openBuildBoard("generate");
          },
        ],
        ["Back", () => openBuildBoard("generate")],
      ]
    );
  };

  /* Categorized Toolbox PC */
  const openToolbox = (selected = "") => {
    const used = selected
      ? PU.allProjects()
          .filter((p) =>
            p[1]
              .split("·")
              .some((s) => s.trim().replace(" API", "").toLowerCase() === selected.toLowerCase())
          )
          .map((p) => p[0])
      : [];

    PU.ui.panel(
      `
      <h2>Toolbox PC</h2>
      <p><small>Select any technology to inspect where it’s used.</small></p>
      ${Object.entries(PU.TOOLS_BY_CAT)
        .map(
          ([cat, items]) => `
          <div style="margin:8px 0">
            <small style="color:#8ff0df;font-weight:700">${cat}</small>
            <div class="chips" style="margin-top:4px">
              ${items
                .map(
                  (t) =>
                    `<button data-tool="${t}" class="${t === selected ? "on" : ""}">${t}</button>`
                )
                .join("")}
            </div>
          </div>`
        )
        .join("")}
      <div class="card" style="text-align:center">
        ${
          selected
            ? `<b>${selected}</b> — ${
                used.length
                  ? `used in <span style="color:#8ff0df">${used.join(", ")}</span>`
                  : "active in my toolkit & ready for new builds."
              }`
            : "Tap any tool above to explore."
        }
      </div>
      `,
      [["All Projects", () => PU.portfolio.open("Work")], ["Close", PU.ui.close]]
    );

    document.querySelectorAll("[data-tool]").forEach((btn) => {
      btn.onclick = () => {
        PU.audio.click();
        openToolbox(btn.dataset.tool);
      };
    });
  };

  return {
    forgeIdea,
    renderBlueprintHTML,
    openIdeaForge,
    openBuildBoard,
    openToolbox,
  };
})();
