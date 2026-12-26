/* ==========================================================================
   Pixel Universe — Creative Dev Console (~)
   AI Art Generator (`generate <prompt>`), offline pixel art (`build`),
   interactive Pixel Studio (`draw`), generative neon visuals (`pattern`),
   MVP blueprint generator (`innovate`), and world teleportation!
   ========================================================================== */
window.PU = window.PU || {};

PU.console = (() => {
  const history = [];
  let histIdx = -1;
  let stopActivePattern = null;
  let isGenerating = false;

  const COMMANDS = [
    "help", "generate", "build", "draw", "studio", "pattern", "innovate", "idea",
    "spotify", "projects", "skills", "links", "hire", "legal", "whoami", "stats", "music", "tp", "clear",
  ];

  const log = (html, cls = "") => {
    const out = PU.$("out");
    if (!out) return null;
    const div = document.createElement("div");
    div.className = "con-entry " + cls;
    div.innerHTML = html;
    out.appendChild(div);
    out.scrollTop = out.scrollHeight;
    return div;
  };

  const setBusy = (busy) => {
    isGenerating = busy;
    const ci = PU.$("ci");
    const send = PU.$("con-send");
    if (ci) {
      ci.disabled = busy;
      ci.placeholder = busy
        ? "[AI_ART] Rendering prompt..."
        : "generate <prompt>, build <prompt>, draw, pattern, or help";
    }
    if (send) send.disabled = busy;
    document.querySelectorAll("[data-con-cmd^='generate']").forEach((b) => {
      b.disabled = busy;
    });
  };

  const syncStyleButtons = () => {
    const active = PU.aiArt.getStyle();
    document.querySelectorAll("[data-ai-style]").forEach((btn) => {
      btn.classList.toggle("on", btn.dataset.aiStyle === active);
      btn.setAttribute("aria-pressed", String(btn.dataset.aiStyle === active));
    });
  };

  const greet = () => {
    log(
      `<span style="color:#00f5d4"><b>ARISH BUILD CONSOLE v2.1</b></span> — AI Art Generator + Pixel Studio + Dev Shell.<br>` +
      `<small>Try <b style="color:#ff2a85">generate cyberpunk samurai cat in neon rain</b> · <b style="color:#8ff0df">build robot cat moon</b> · <b style="color:#8ff0df">draw</b> · <b style="color:#8ff0df">pattern matrix</b> · <b style="color:#8ff0df">help</b></small>`
    );
  };

  const open = () => {
    const con = PU.$("con");
    if (!con.hidden) return PU.ui.close();
    PU.ui.close();
    PU.world.setModal(true);
    con.hidden = false;
    syncStyleButtons();
    if (!PU.$("out").innerHTML) greet();
    PU.$("ci").focus();
  };

  const renderAIArtInConsole = async (rawPrompt) => {
    if (isGenerating) {
      PU.toast("Already rendering — wait a moment!");
      return;
    }

    const check = PU.aiArt.validatePrompt(rawPrompt);
    if (!check.ok) {
      log(
        `<div class="ai-error-box">` +
          `<span class="ai-tag error">[AI_ART]</span> ${PU.esc(check.error)}` +
          `<br><small>Example: <b style="color:#00f5d4">generate cyberpunk samurai cat in neon rain</b></small>` +
        `</div>`
      );
      return;
    }

    const prompt = check.prompt;
    const style = PU.aiArt.getStyle();
    const styleLabel = style === "pixel" ? "16-bit Pixel Art" : "Standard";

    setBusy(true);
    const startMs = performance.now();
    const loader = log(
      `<div class="ai-loading-card" role="status">` +
        `<div class="ai-loading-top">` +
          `<span class="ai-tag">[AI_ART]</span>` +
          `<span class="ai-loading-text">Rendering prompt<span class="ai-dots">...</span></span>` +
          `<span class="ai-timer" data-timer>0.0s</span>` +
        `</div>` +
        `<div class="ai-loading-prompt">"${PU.esc(prompt)}" <span class="ai-mode-pill">${styleLabel}</span></div>` +
        `<div class="ai-progress-track"><div class="ai-progress-bar"></div></div>` +
      `</div>`
    );

    const timerEl = loader.querySelector("[data-timer]");
    const tickId = setInterval(() => {
      if (!timerEl.isConnected) return clearInterval(tickId);
      timerEl.textContent = `${((performance.now() - startMs) / 1000).toFixed(1)}s`;
    }, 100);

    try {
      const result = await PU.aiArt.generate(prompt, { style });
      const img = await PU.aiArt.preloadImage(result.imageUrl);
      clearInterval(tickId);

      const elapsed = ((performance.now() - startMs) / 1000).toFixed(1);
      const providerBadge = result.demo
        ? "Pollinations AI · Demo"
        : String(result.provider || "AI Backend").toUpperCase();

      loader.innerHTML =
        `<div class="ai-result-card">` +
          `<div class="ai-result-head">` +
            `<span class="ai-tag ok">[AI_ART] READY</span>` +
            `<span class="ai-badges">` +
              `<span class="ai-mode-pill">${styleLabel}</span>` +
              `<span class="ai-provider-pill">${PU.esc(providerBadge)}</span>` +
              `<span class="ai-time-pill">${elapsed}s</span>` +
            `</span>` +
          `</div>` +
          `<div class="ai-frame ${style === "pixel" ? "pixel-mode" : ""}">` +
            `<img src="${PU.esc(result.imageUrl)}" alt="${PU.esc(prompt)}" loading="eager" referrerpolicy="no-referrer">` +
          `</div>` +
          `<p class="ai-prompt-caption"><b>Prompt:</b> ${PU.esc(prompt)}` +
            (style === "pixel" ? `<br><small class="ai-suffix-note">Styled with: ${PU.esc(PU.aiArt.PIXEL_STYLE_SUFFIX.slice(2))}</small>` : "") +
          `</p>` +
          `<div class="ai-actions">` +
            `<button type="button" data-ai-dl class="ai-btn-teal">Download PNG ↗</button>` +
            `<button type="button" data-ai-copy class="ai-btn-purple">Copy Prompt</button>` +
            `<button type="button" data-ai-save class="ai-btn-magenta">Save to Gallery</button>` +
            `<button type="button" data-ai-mount class="ghost">Mount to Lab</button>` +
          `</div>` +
        `</div>`;

      loader.querySelector("[data-ai-dl]").onclick = () =>
        PU.aiArt.downloadImage(result.imageUrl, prompt);
      loader.querySelector("[data-ai-copy]").onclick = () =>
        PU.aiArt.copyPrompt(prompt);
      const saveBtn = loader.querySelector("[data-ai-save]");
      saveBtn.onclick = () => {
        PU.aiArt.saveToGallery(prompt, result.imageUrl);
        saveBtn.textContent = "Saved ✓";
        saveBtn.disabled = true;
      };
      loader.querySelector("[data-ai-mount]").onclick = () => {
        PU.art.mountArt(img);
        PU.audio.jingle();
      };

      PU.$("out").scrollTop = PU.$("out").scrollHeight;
      PU.audio.jingle();
    } catch (err) {
      clearInterval(tickId);
      const msg = String(err?.message || "Image generation failed. Please try again.");
      loader.innerHTML =
        `<div class="ai-error-box">` +
          `<div class="ai-loading-top"><span class="ai-tag error">[AI_ART] ERROR</span></div>` +
          `<p style="margin:6px 0">${PU.esc(msg)}</p>` +
          `<div class="ai-actions">` +
            `<button type="button" data-ai-retry class="ai-btn-teal">Retry</button>` +
            `<button type="button" data-ai-offline class="ai-btn-purple">Use Offline Pixel Build</button>` +
          `</div>` +
        `</div>`;
      loader.querySelector("[data-ai-retry]").onclick = () => renderAIArtInConsole(prompt);
      loader.querySelector("[data-ai-offline]").onclick = () => renderBuildInConsole(prompt);
      PU.audio.beep(180, 0.2, "sawtooth", 0.05, 90);
    } finally {
      setBusy(false);
      const ci = PU.$("ci");
      if (ci && !PU.$("con").hidden) ci.focus();
    }
  };

  const renderBuildInConsole = (prompt) => {
    const cv = PU.art.generateScene(prompt);
    const dataUrl = cv.toDataURL("image/png");
    const entry = log(
      `<div class="con-build-card">
        <canvas width="96" height="96"></canvas>
        <div class="con-build-meta">
          <div style="color:#00f5d4;font-weight:700">Built: ${PU.esc(prompt)}</div>
          <small>Offline procedural pixel art (96×96)</small><br>
          <button data-cmount class="primary">Mount to Lab</button>
          <button data-csave>Save</button>
          <a class="btn-link" download="build.png" href="${dataUrl}">PNG ↗</a>
        </div>
      </div>`
    );
    const dest = entry.querySelector("canvas");
    const ctx = dest.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(cv, 0, 0);

    entry.querySelector("[data-cmount]").onclick = () => {
      PU.art.mountArt(cv);
      PU.audio.jingle();
    };
    entry.querySelector("[data-csave]").onclick = () => {
      PU.saveBuildToGallery(prompt, dataUrl);
      PU.toast("Saved build to Lab Gallery!");
    };
    PU.art.mountArt(cv, true);
    PU.audio.jingle();
  };

  const renderPatternInConsole = (mode) => {
    const valid = ["wave", "matrix", "city", "starfield", "circuit"];
    const picked = valid.includes(mode) ? mode : "wave";
    if (stopActivePattern) stopActivePattern();
    const entry = log(
      `<div><small style="color:#00f5d4">Live generative pattern: <b>${picked}</b> (modes: ${valid.join(", ")})</small>
      <canvas class="con-pattern-canvas"></canvas></div>`
    );
    stopActivePattern = PU.art.startPattern(entry.querySelector("canvas"), picked);
  };

  const run = (raw) => {
    const input = raw.trim();
    if (!input) return;

    // Detect `generate` / `generate <prompt>` (case-insensitive)
    if (/^generate(?:\s|$)/i.test(input)) {
      if (isGenerating) {
        PU.toast("Rendering in progress — please wait!");
        return;
      }
      history.unshift(input);
      if (history.length > 40) history.pop();
      histIdx = -1;
      log(`&gt; ${PU.esc(input)}`, "cmd");
      const prompt = input.replace(/^generate\s*/i, "");
      renderAIArtInConsole(prompt);
      return;
    }

    history.unshift(input);
    if (history.length > 40) history.pop();
    histIdx = -1;

    log(`&gt; ${PU.esc(input)}`, "cmd");
    const [cmd, ...rest] = input.split(/\s+/);
    const c = cmd.toLowerCase();
    const arg = rest.join(" ");

    if (c === "help") {
      log(
        `<b>AI &amp; Build:</b><br>` +
        `· <b style="color:#ff2a85">generate &lt;prompt&gt;</b> — create custom AI art (toggle Standard / 16-bit Pixel Art above)<br>` +
        `· <b style="color:#00f5d4">build &lt;prompt&gt;</b> — instant offline pixel art + mount to Lab board<br>` +
        `· <b style="color:#00f5d4">draw</b> / <b style="color:#00f5d4">studio</b> — open interactive 16×16 Pixel Art Studio<br>` +
        `· <b style="color:#00f5d4">pattern &lt;wave|matrix|city|starfield|circuit&gt;</b> — live neon art<br>` +
        `· <b style="color:#00f5d4">innovate [domain]</b> / <b style="color:#00f5d4">idea</b> — forge a build blueprint<br>` +
        `· <b style="color:#1db954">spotify [next|prev|shuffle|daily|&lt;url&gt;]</b> — daily Spotify jukebox<br>` +
        `<b>Explore &amp; Info:</b><br>` +
        `· projects · skills · links · hire · legal · whoami · stats · music · tp &lt;place&gt; · clear`
      );
    } else if (c === "build") {
      renderBuildInConsole(arg || "neon city moon rocket");
    } else if (c === "draw" || c === "studio") {
      PU.ui.close();
      PU.innovation.openBuildBoard("studio");
    } else if (c === "pattern") {
      renderPatternInConsole(arg.toLowerCase());
    } else if (c === "innovate" || c === "idea") {
      const bp = PU.innovation.forgeIdea(arg);
      const entry = log(
        PU.innovation.renderBlueprintHTML(bp) +
          `<button data-save-bp class="primary" style="padding:4px 10px;font-size:12px">Save Blueprint</button>` +
          `<button data-open-forge style="padding:4px 10px;font-size:12px">Open Idea Forge</button>`
      );
      entry.querySelector("[data-save-bp]").onclick = () => {
        PU.saveBlueprint(bp);
        PU.toast(`Saved "${bp.name}"!`);
      };
      entry.querySelector("[data-open-forge]").onclick = () => {
        PU.ui.close();
        PU.innovation.openIdeaForge(bp.domain);
      };
    } else if (c === "projects") {
      log(
        PU.allProjects()
          .map(
            ([t, k, , , u]) =>
              (u ? `<a href="${u}" target="_blank" rel="noopener noreferrer">${t} ↗</a>` : `<b>${t}</b>`) +
              ` <small>${k}</small>`
          )
          .join("<br>")
      );
    } else if (c === "skills") {
      log(
        Object.entries(PU.SKILLS)
          .map(([k, v]) => `<b style="color:#ffe6a8">${k}:</b> ${v}`)
          .join("<br>")
      );
    } else if (c === "links") {
      log(PU.portfolio.linksHTML());
    } else if (c === "hire") {
      log(
        PU.CONFIG.PITCH +
          PU.portfolio.linksHTML() +
          `<button data-hire class="primary" style="font-size:12px;padding:6px 12px">Open Hire Me</button>`
      );
    } else if (c === "legal") {
      PU.portfolio.openLegal();
    } else if (c === "whoami") {
      log(
        `<b>Arish Jamal</b> — B.Tech CSE (AI/ML) student & builder.<br>` +
        `<span style="color:#00f5d4">● ${PU.CONFIG.STATUS}</span>`
      );
    } else if (c === "stats") {
      log(
        `Coins: <b>${PU.S.coins}</b> · Achievements: <b>${Object.keys(PU.S.ach).length}</b> · ` +
        `Gallery builds: <b>${PU.S.gallery.length}</b> · Blueprints: <b>${PU.S.blueprints.length}</b>`
      );
    } else if (c === "music") {
      const on = PU.audio.toggleMusic();
      log(`Music ${on ? "ON ♪" : "OFF"}`);
    } else if (c === "spotify") {
      const sub = arg.toLowerCase();
      if (!arg) {
        PU.spotify.open();
        const cur = PU.spotify.getCurrent();
        log(`♫ Opened Spotify Jukebox — <b>${PU.esc(cur.title || "Custom link")}</b>${cur.artist ? " — " + PU.esc(cur.artist) : ""}`);
      } else if (sub === "next") {
        const t = PU.spotify.stepTrack(1);
        PU.spotify.open();
        if (t) log(`♫ Now showing: <b>${PU.esc(t.title)}</b> — ${PU.esc(t.artist)}`);
      } else if (sub === "prev") {
        const t = PU.spotify.stepTrack(-1);
        PU.spotify.open();
        if (t) log(`♫ Now showing: <b>${PU.esc(t.title)}</b> — ${PU.esc(t.artist)}`);
      } else if (sub === "shuffle") {
        const t = PU.spotify.shuffle();
        PU.spotify.open();
        if (t) log(`🔀 Shuffled to: <b>${PU.esc(t.title)}</b> — ${PU.esc(t.artist)}`);
      } else if (sub === "daily" || sub === "reset") {
        const t = PU.spotify.resetToDaily();
        PU.spotify.open();
        if (t) log(`📅 Today's track: <b>${PU.esc(t.title)}</b> — ${PU.esc(t.artist)}`);
      } else if (sub === "close") {
        PU.spotify.close();
        log("Closed Spotify Jukebox.");
      } else {
        const res = PU.spotify.setCustomUrl(arg);
        if (res.ok) {
          PU.spotify.open();
          log(`♫ Loaded custom Spotify ${res.item.type}!`);
        } else {
          log(`<span style="color:#ff2a85">${PU.esc(res.error)}</span>`);
        }
      }
    } else if (c === "tp") {
      const target = ["plaza", "court", "lab"].includes(arg.toLowerCase())
        ? arg.toLowerCase()
        : arg && Object.keys(PU.rooms).find((k) => k.toLowerCase().includes(arg.toLowerCase()));
      if (!target) {
        return log(`Places: plaza, court, lab, ${Object.keys(PU.rooms).join(", ")}`);
      }
      PU.ui.close();
      if (PU.S.choice !== "world") PU.ui.enterWorld();
      if (target === "plaza") PU.world.go("Neon District", 640, 780);
      else if (target === "court") PU.world.go("Neon District", 640, 1300);
      else if (target === "lab") PU.world.go("Innovation Lab");
      else PU.world.go(target);
    } else if (c === "clear") {
      if (stopActivePattern) stopActivePattern();
      PU.$("out").innerHTML = "";
    } else {
      log(
        `Unknown command "${PU.esc(c)}". Try <b>help</b> or <b style="color:#ff2a85">generate ${PU.esc(input)}</b>.`
      );
    }
  };

  const wire = () => {
    const ci = PU.$("ci");
    if (!ci) return;

    const submit = () => {
      if (isGenerating) return;
      const val = ci.value;
      ci.value = "";
      run(val);
    };

    ci.onkeydown = (e) => {
      if (e.key === "Enter") {
        submit();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (history.length && histIdx < history.length - 1) {
          histIdx++;
          ci.value = history[histIdx];
        }
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (histIdx > 0) {
          histIdx--;
          ci.value = history[histIdx];
        } else {
          histIdx = -1;
          ci.value = "";
        }
      } else if (e.key === "Tab") {
        e.preventDefault();
        const val = ci.value.trim().toLowerCase();
        const hit = COMMANDS.find((k) => k.startsWith(val));
        if (hit) ci.value = hit + " ";
      }
    };

    const sendBtn = PU.$("con-send");
    if (sendBtn) sendBtn.onclick = submit;

    document.querySelectorAll("[data-ai-style]").forEach((btn) => {
      btn.onclick = () => {
        PU.audio.click();
        PU.aiArt.setStyle(btn.dataset.aiStyle);
        syncStyleButtons();
        PU.toast(
          btn.dataset.aiStyle === "pixel"
            ? "Mode: 16-bit Pixel Art"
            : "Mode: Standard AI Art"
        );
      };
    });

    document.querySelectorAll("[data-con-cmd]").forEach((btn) => {
      btn.onclick = () => {
        PU.audio.click();
        run(btn.dataset.conCmd);
        if (!isGenerating) ci.focus();
      };
    });

    const closeBtn = PU.$("con-close");
    if (closeBtn) closeBtn.onclick = PU.ui.close;
    syncStyleButtons();
  };

  return { open, run, log, wire };
})();
