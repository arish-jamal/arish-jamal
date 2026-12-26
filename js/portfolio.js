/* ==========================================================================
   Pixel Universe — Portfolio Side Drawer, Retro Player Card, Certificates,
   Comms Table (App Names + ↗) & Projects Timeline
   ========================================================================== */
window.PU = window.PU || {};

PU.portfolio = (() => {
  /* Streamlined FX presets (compact, crisp, zero clutter) */
  const FX = {
    pix: "Pixel",
    duo: "Cyber",
    crt: "CRT",
    noir: "Noir",
  };
  const F = { sat: 100, con: 100, bri: 100, px: 8, on: {} };

  /* Classic game-UI Comms / Friends table (app names + handle + ↗) */
  const linksHTML = () =>
    `<div class="comms-panel">` +
      `<div class="comms-head">` +
        `<img class="comms-avatar" src="assets/portrait.jpg" alt="${PU.esc(PU.CONFIG.PLAYER_NAME)}">` +
        `<div class="comms-id">` +
          `<b>${PU.esc(PU.CONFIG.PLAYER_NAME)}</b>` +
          `<span class="comms-status">● Online, ${PU.esc(PU.CONFIG.STATUS.toLowerCase())}</span>` +
        `</div>` +
      `</div>` +
      `<div class="comms-table">` +
        PU.APP_LINKS.map(
          (item) => `
          <a class="comms-row" href="${item.url}" target="_blank" rel="noopener noreferrer"
             style="--accent-color:${item.color}" ${item.copyOnClick ? 'data-copy="1"' : ""}>
            <span class="comms-app"><span class="comms-icon">${item.icon}</span>${item.app}</span>
            <span class="comms-handle">${PU.esc(item.handle)}</span>
            <span class="comms-arrow" aria-hidden="true">↗</span>
          </a>`
        ).join("") +
      `</div>` +
    `</div>`;

  const copyDiscord = () => {
    const handle = PU.CONFIG.DISCORD_HANDLE;
    const ok = () => PU.toast(`Copied ${handle}! Opening Discord…`);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(handle).then(ok, () => PU.toast(`Discord: ${handle}`));
    } else {
      PU.toast(`Discord: ${handle}`);
    }
  };

  const ghLink = (url) =>
    url
      ? `<p><a href="${url}" target="_blank" rel="noopener noreferrer">View on GitHub ↗</a></p>`
      : "";

  const card = (title, body) => `<div class="card"><h3>${title}</h3>${body}</div>`;

  const certificatesHTML = () => {
    const certs = PU.CERTIFICATES || [];
    if (!certs.length) {
      return (
        `<div class="cert-empty">` +
          `<div class="cert-badge-icon" aria-hidden="true">📜</div>` +
          `<h3>Certificates</h3>` +
          `<p class="dim">Details coming soon — certificates will be listed here once added.</p>` +
          `<div class="cert-slots">` +
            `<div class="cert-slot"><span>01</span><span>Pending upload…</span></div>` +
            `<div class="cert-slot"><span>02</span><span>Pending upload…</span></div>` +
            `<div class="cert-slot"><span>03</span><span>Pending upload…</span></div>` +
          `</div>` +
        `</div>`
      );
    }
    return (
      `<div class="cert-list">` +
      certs
        .map(
          (c, i) => `
          <div class="cert-card">
            <div class="cert-meta">
              <small>${String(i + 1).padStart(2, "0")} · ${PU.esc(c.date || "")}</small>
              <h3>${PU.esc(c.title)}</h3>
              <p class="dim">${PU.esc(c.issuer || "")}</p>
            </div>
            ${
              c.url
                ? `<a class="btn-link" href="${c.url}" target="_blank" rel="noopener noreferrer">Verify ↗</a>`
                : ""
            }
          </div>`
        )
        .join("") +
      `</div>`
    );
  };

  const banner = (t) => {
    const [cv, x] = PU.mk(80, 28);
    const R = (a, b, w, h, c) => PU.R(x, a, b, w, h, c);
    R(0, 0, 80, 28, "#12163a");
    for (let i = 0; i < 18; i++) R((i * 37) % 80, (i * 11) % 14, 1, 1, "#cfd6ff");
    if (t === "Pixel Universe") {
      for (let i = 0; i < 8; i++) {
        const h = 10 + ((i * 5) % 14);
        R(4 + i * 9, 28 - h, 7, h, i % 2 ? "#25295a" : "#1b1e48");
        R(4 + i * 9, 28 - h, 7, 1, i % 3 === 0 ? "#00f5d4" : i % 2 ? "#ff2a85" : "#9d4edd");
      }
      R(38, 6, 4, 4, "#ffc857");
    } else if (t === "Tube-to-Textbook") {
      R(10, 6, 26, 16, "#ff2a85");
      R(20, 10, 8, 8, "#eef1ff");
      R(42, 13, 6, 2, "#00f5d4");
      R(52, 6, 18, 16, "#2b2f55");
      R(55, 10, 12, 2, "#8ff0df");
      R(55, 15, 10, 2, "#ffc857");
    } else if (t === "CineMatch") {
      R(8, 8, 40, 16, "#2b2f55");
      for (let i = 10; i < 46; i += 8) {
        R(i, 9, 4, 2, "#fff");
        R(i, 21, 4, 2, "#fff");
        R(i, 13, 6, 6, "#ff8fd8");
      }
      for (let i = 0; i < 7; i++) R(58 + i, 9 + i, 2, 14 - i * 2, "#ffc857");
    } else if (t === "AeroSense") {
      for (let i = 0; i < 4; i++) {
        R(8 + i * 6, 6 + i * 5, 40 - i * 3, 2, "#8ff0df");
        R(48 + i * 3, 4 + i * 5, 2, 3, "#8ff0df");
      }
    } else if (t === "UrbanReality") {
      for (let i = 0; i < 9; i++) {
        const h = 8 + ((i * 7) % 18);
        R(3 + i * 8, 28 - h, 7, h, "#6a4fc8");
        R(5 + i * 8, 30 - h, 2, 2, "#ffd98a");
      }
    } else if (t === "Forecaster") {
      R(14, 6, 12, 12, "#ffc857");
      R(26, 13, 30, 9, "#dfe6ff");
      R(33, 8, 14, 6, "#dfe6ff");
      for (let i = 30; i < 54; i += 7) R(i, 23, 2, 4, "#5ad1ff");
    } else if (t === "FinAxis") {
      [6, 10, 8, 15, 13, 21].forEach((h, i) => R(12 + i * 10, 26 - h, 6, h, "#7dff8a"));
    } else {
      R(28, 6, 24, 18, "#e879b9");
      R(24, 10, 32, 10, "#e879b9");
      R(39, 6, 2, 18, "#7a2c63");
      R(6, 14, 14, 1, "#8ff0df");
      R(60, 14, 14, 1, "#8ff0df");
    }
    return cv.toDataURL();
  };

  /* Reusable high-contrast CTA box for freelance / collaboration */
  const buildForYouCTA = () => `
    <div class="build-cta">
      <h3>Want me to build something for you?</h3>
      <p>Need a website, interactive UI, AI/ML prototype, or custom tool? Send the idea — I prototype fast and ship working demos.</p>
      <div class="build-cta-btns">
        <button type="button" class="primary" data-hire="1">Contact me ↗</button>
        <a class="btn-link" href="mailto:${PU.esc(PU.CONFIG.EMAIL)}">Email ↗</a>
        <a class="btn-link" href="${PU.LINKS.LinkedIn}" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
      </div>
    </div>
  `;

  const PAGES = {
    About: () =>
      `<h2>${PU.esc(PU.CONFIG.REAL_NAME)}</h2><p><b>${PU.esc(PU.CONFIG.CAMPUS)} · ${PU.esc(PU.CONFIG.NOW)}</b></p><p>${PU.CONFIG.PITCH}</p><p><i>“${PU.quote()}”</i></p>` +
      buildForYouCTA(),
    Offer: () =>
      `<h2>What I can do for you</h2>` +
      PU.OFFER.map(([t, d]) => card(t, `<p>${d}</p>`)).join("") +
      buildForYouCTA(),
    Work: () =>
      `<h2>Projects</h2><p>Real builds from <a href="https://github.com/${PU.CONFIG.GH_USER}" target="_blank" rel="noopener noreferrer">github.com/${PU.CONFIG.GH_USER} ↗</a>. Tap any card to expand.</p><div class="rail">` +
      PU.allProjects()
        .map(
          ([t, k, d, r, u], i) => `
          <article class="proj" tabindex="0">
            <img alt="${PU.esc(t)} pixel art banner" src="${banner(t)}">
            <small>${String(i + 1).padStart(2, "0")} · ${PU.BADGE[t] || "GitHub"}</small>
            <h3>${t}</h3>
            <p class="tags">${k
              .split("·")
              .map((s) => `<span>${s.trim()}</span>`)
              .join("")}</p>
            <div class="more"><p>${d} ${r}</p>${ghLink(u)}</div>
            <small class="hint">＋ more</small>
          </article>`
        )
        .join("") +
      `</div>` +
      buildForYouCTA(),
    Skills: () =>
      `<h2>Skills & Stack</h2>` +
      Object.entries(PU.SKILLS)
        .map(([k, v]) => card(k, `<p>${v}</p>`))
        .join("") +
      buildForYouCTA(),
    Certificates: () => `<h2>Certificates</h2>${certificatesHTML()}`,
    Resume: () =>
      `<h2>Resume</h2>` +
      card(
        "Resume",
        PU.LINKS.Resume
          ? `<p><a href="${PU.LINKS.Resume}" target="_blank" rel="noopener noreferrer">Open Resume ↗</a></p>`
          : `<p class="dim">PDF coming soon. Until then, ask for a live build!</p>`
      ) +
      buildForYouCTA(),
    Links: () =>
      `<h2>Comms</h2>` +
      linksHTML() +
      buildForYouCTA(),
  };

  const TABS = ["About", "Offer", "Work", "Skills", "Certificates", "Resume", "Links"];
  const LABEL = { About: "Card", Offer: "For you", Certificates: "Certs" };

  /* Compact retro bevelled Player Card with folder tabs (ar1sh | Certificates) */
  const cardHTML = () => `
    <div class="player-win">
      <div class="win-titlebar">
        <span>Player</span>
        <span class="win-status-dot" title="${PU.esc(PU.CONFIG.STATUS)}">●</span>
      </div>
      <div class="folder-tabs" role="tablist">
        <button type="button" id="tp1" role="tab" aria-selected="true" class="folder-tab on">${PU.esc(PU.CONFIG.PLAYER_NAME)}</button>
        <button type="button" id="tp2" role="tab" aria-selected="false" class="folder-tab">Certificates</button>
      </div>
      <div class="folder-body">
        <div id="player-pane">
          <div class="player-top">
            <canvas id="pc" width="288" height="288" aria-label="Portrait of ${PU.esc(PU.CONFIG.REAL_NAME)}"></canvas>
          </div>
          <div class="fx-row">
            <div class="chips fx-chips">
              ${Object.entries(FX)
                .map(([k, n]) => `<button type="button" data-fx="${k}">${n}</button>`)
                .join("")}
            </div>
            <div class="fx-sliders">
              <label><span>Color</span><input type="range" data-f="sat" min="0" max="200"></label>
              <label><span>Contrast</span><input type="range" data-f="con" min="50" max="160"></label>
              <label><span>Bright</span><input type="range" data-f="bri" min="60" max="150"></label>
              <label id="lpx"><span>Pixel</span><input type="range" data-f="px" min="3" max="18"></label>
            </div>
            <div class="fx-mini-actions">
              <button type="button" id="auto">Auto</button>
              <button type="button" id="rst" class="ghost">Reset</button>
            </div>
          </div>
          <div class="dossier">
            <div class="dossier-row"><span>Player name</span><b>${PU.esc(PU.CONFIG.PLAYER_NAME)}</b></div>
            <div class="dossier-row"><span>Real name</span><b>${PU.esc(PU.CONFIG.REAL_NAME)}</b></div>
            <div class="dossier-row"><span>Now</span><b>${PU.esc(PU.CONFIG.NOW)}</b></div>
            <div class="dossier-row"><span>Campus</span><b>${PU.esc(PU.CONFIG.CAMPUS)}</b></div>
            <div class="dossier-row"><span>Email</span><a href="mailto:${PU.esc(PU.CONFIG.EMAIL)}">${PU.esc(PU.CONFIG.EMAIL)} ↗</a></div>
            <div class="dossier-row status-row"><span>Status</span><b class="status-text">● ${PU.esc(PU.CONFIG.STATUS)}</b></div>
          </div>
          <div class="player-footer-cta">
            <button type="button" class="primary" data-hire="1">Build with me ↗</button>
            <button type="button" id="go-comms" class="ghost">Links ↗</button>
          </div>
          ${buildForYouCTA()}
        </div>
        <div id="cert-pane" hidden>
          ${certificatesHTML()}
        </div>
      </div>
    </div>
  `;

  /* Square center-cropped portrait renderer */
  const paintPortrait = () => {
    const cv = PU.$("pc");
    if (!cv || !PU.PHOTO_IMG.complete || !PU.PHOTO_IMG.naturalWidth) return;
    const k = cv.getContext("2d");
    const W = 288, H = 288;
    const s = F.on.pix ? F.px : 1;
    const w = Math.ceil(W / s), h = Math.ceil(H / s);
    const [t, q] = PU.mk(w, h);

    // Center-crop source image to square aspect ratio
    const iw = PU.PHOTO_IMG.naturalWidth;
    const ih = PU.PHOTO_IMG.naturalHeight;
    const side = Math.min(iw, ih);
    const sx = (iw - side) / 2;
    const sy = (ih - side) * 0.25; // favor upper/face region slightly
    q.drawImage(PU.PHOTO_IMG, sx, sy, side, side, 0, 0, w, h);

    try {
      const im = q.getImageData(0, 0, w, h);
      const d = im.data;
      const sa = F.sat / 100, co = F.con / 100, br = F.bri / 100;
      for (let i = 0; i < d.length; i += 4) {
        let r = d[i], g2 = d[i + 1], b = d[i + 2];
        let l = 0.3 * r + 0.59 * g2 + 0.11 * b;
        [r, g2, b] = [r, g2, b].map((v) => ((l + (v - l) * sa) * br - 128) * co + 128);
        l = Math.max(0, Math.min(255, 0.3 * r + 0.59 * g2 + 0.11 * b));
        if (F.on.noir) r = g2 = b = (l - 128) * 1.25 + 128;
        if (F.on.duo) {
          const u = Math.max(0, Math.min(1, ((l - 128) * 1.4) / 255 + 0.5));
          const m = Math.min(1, u * 2), n = Math.max(0, u * 2 - 1);
          r = 255 * n;
          g2 = 30 + 200 * m - 190 * n;
          b = 60 + 195 * m - 145 * n;
        }
        d[i] = r; d[i + 1] = g2; d[i + 2] = b;
      }
      q.putImageData(im, 0, 0);
      k.imageSmoothingEnabled = false;
      k.drawImage(t, 0, 0, W, H);
      cv.style.filter = "none";
    } catch (_) {
      k.clearRect(0, 0, W, H);
      k.drawImage(PU.PHOTO_IMG, sx, sy, side, side, 0, 0, W, H);
      cv.style.filter = `saturate(${F.sat}%) contrast(${F.con}%) brightness(${F.bri}%)${F.on.noir ? " grayscale(1)" : ""}`;
    }

    if (F.on.crt) {
      for (let y = 0; y < H; y += 4) PU.R(k, 0, y, W, 2, "#0006");
    }
    cv.style.imageRendering = F.on.pix ? "pixelated" : "auto";
  };

  const initCard = () => {
    const sync = () => {
      document.querySelectorAll("[data-f]").forEach((e) => (e.value = F[e.dataset.f]));
      document.querySelectorAll("[data-fx]").forEach((e) =>
        e.classList.toggle("on", Boolean(F.on[e.dataset.fx]))
      );
      const lpx = PU.$("lpx");
      if (lpx) lpx.hidden = !F.on.pix;
      paintPortrait();
    };
    document.querySelectorAll("[data-f]").forEach((e) => {
      e.oninput = () => {
        F[e.dataset.f] = +e.value;
        paintPortrait();
      };
    });
    document.querySelectorAll("[data-fx]").forEach((e) => {
      e.onclick = () => {
        F.on[e.dataset.fx] = !F.on[e.dataset.fx];
        PU.audio.click();
        sync();
      };
    });
    PU.$("rst").onclick = () => {
      Object.assign(F, { sat: 100, con: 100, bri: 100, px: 8, on: {} });
      sync();
    };
    PU.$("auto").onclick = () => {
      Object.assign(F, { sat: 112, con: 114, bri: 106 });
      sync();
    };
    PU.$("go-comms")?.addEventListener("click", () => {
      PU.audio.click();
      open("Links");
    });

    const switchTab = (n) => {
      const p1 = PU.$("player-pane");
      const p2 = PU.$("cert-pane");
      const t1 = PU.$("tp1");
      const t2 = PU.$("tp2");
      t1.classList.toggle("on", n === 1);
      t2.classList.toggle("on", n === 2);
      t1.setAttribute("aria-selected", String(n === 1));
      t2.setAttribute("aria-selected", String(n === 2));
      p1.hidden = n !== 1;
      p2.hidden = n !== 2;
      PU.audio.click();
    };
    PU.$("tp1").onclick = () => switchTab(1);
    PU.$("tp2").onclick = () => switchTab(2);

    sync();
    if (!PU.PHOTO_IMG.complete) PU.PHOTO_IMG.addEventListener("load", paintPortrait, { once: true });
  };

  /* Concise, honest Legal & Privacy Policy modal */
  const openLegal = () => {
    PU.ui.panel(
      `<h2>Legal &amp; Privacy</h2>
       <div class="legal-body">
         <p class="legal-note">Plain-English summary for this personal portfolio. This is general transparency information, not formal legal advice. Last updated: December 2026.</p>

         <h3>1. Who runs this site</h3>
         <p><b>${PU.esc(PU.CONFIG.REAL_NAME)}</b> (<code>${PU.esc(PU.CONFIG.PLAYER_NAME)}</code>) — independent student developer, not a registered company. Contact: <a href="mailto:${PU.esc(PU.CONFIG.EMAIL)}">${PU.esc(PU.CONFIG.EMAIL)}</a>.</p>

         <h3>2. Privacy &amp; data collected</h3>
         <p>No accounts, no login, no server-side visitor database, and <b>zero analytics or ad trackers</b>. The site only stores what is needed in your browser’s <code>localStorage</code>: game coins, visited rooms, skin choice, synth volume, saved pixel builds, optional custom Spotify link/consent, and (only if you enter one) your own Gemini API key.</p>
         <p>You can clear everything anytime via <b>Settings → Reset save</b> or your browser storage settings.</p>

         <h3>3. Cookies &amp; third-party embeds</h3>
         <p>This site sets <b>no first-party cookies</b>. Some optional features connect to third parties:</p>
         <ul>
           <li><b>Spotify Embed:</b> blocked until you click <i>Load Spotify Player</i>. Once enabled, <code>open.spotify.com</code> may set third-party cookies under Spotify’s privacy policy.</li>
           <li><b>AI Art (<code>generate</code>):</b> sends your prompt text to the configured backend (or <code>image.pollinations.ai</code> in demo mode). Do not submit sensitive or personal information.</li>
           <li><b>Google Fonts &amp; GitHub API:</b> loads display fonts and public repository metadata for <code>${PU.esc(PU.CONFIG.GH_USER)}</code>.</li>
           <li><b>Hosting (Vercel):</b> Vercel may process standard technical request logs (such as IP address and user agent) to deliver the site securely.</li>
         </ul>

         <h3>4. Terms &amp; acceptable use</h3>
         <p>Use this site respectfully. Do not use the AI image generator to create unlawful, abusive, infringing, or harmful content. External links lead to third-party sites governed by their own terms.</p>

         <h3>5. Refunds &amp; freelance work</h3>
         <p>Pixel Universe is free to use — no payments or purchases are processed on this site. Any paid freelance or custom project arranged via email has its own written scope, pricing, and refund terms.</p>

         <h3>6. Copyright &amp; assets</h3>
         <p>Original site code is licensed under the MIT License. Personal portrait photo is © ${PU.esc(PU.CONFIG.REAL_NAME)} (all rights reserved). Spotify album art and audio previews belong to their respective rights holders. AI-generated outputs are governed by the respective provider’s terms.</p>

         <h3>7. Accessibility &amp; applicable laws</h3>
         <p>Built with keyboard controls, descriptive labels, alt text, reduced-motion support, and high-contrast text. Designed with core privacy principles (including consent for third-party embeds and data minimization) relevant to visitors in India (DPDP Act) and globally (GDPR/ePrivacy). Found an accessibility issue or copyright concern? Email <a href="mailto:${PU.esc(PU.CONFIG.EMAIL)}">${PU.esc(PU.CONFIG.EMAIL)}</a>.</p>
       </div>`,
      [
        ...(PU.S.spotifyConsent
          ? [["Disable Spotify Embed", () => { PU.S.spotifyConsent = false; PU.save(); PU.spotify.render(); PU.toast("Spotify embed disabled"); openLegal(); }]]
          : []),
        ["Close", PU.ui.close],
      ]
    );
  };

  const open = (tab = "About") => {
    if (!TABS.includes(tab)) tab = "About";
    PU.world.setModal(true);
    PU.games.stopMini();
    PU.$("box").hidden = true;
    PU.$("modal-backdrop")?.classList.remove("show");
    PU.$("con").hidden = true;
    const site = PU.$("site");
    site.hidden = false;
    site.innerHTML =
      `<nav aria-label="Portfolio sections"></nav><main>${tab === "About" ? cardHTML() : PAGES[tab]()}` +
      `<footer>© 2026 ${PU.esc(PU.CONFIG.REAL_NAME)} · <a href="#" data-legal="1">Legal &amp; privacy</a><br>Zero first-party cookies or ad tracking.<br>HTML · CSS · JavaScript · Python · SVG</footer></main>`;

    const nav = site.firstChild;
    for (const t of [...TABS, PU.S.choice === "world" ? "✕ Close" : "🌍 Explore"]) {
      const b = document.createElement("button");
      b.textContent = LABEL[t] || t;
      if (t === tab) b.className = "on";
      b.onclick = () => {
        PU.audio.click();
        if (TABS.includes(t)) open(t);
        else if (PU.S.choice === "world") PU.ui.close();
        else PU.ui.chooser(PU.ui.enterWorld);
      };
      nav.append(b);
    }
    site.scrollTop = 0;

    if (tab === "About") initCard();
    if (tab === "Work") {
      const io = new IntersectionObserver(
        (entries) =>
          entries.forEach((e) => e.isIntersecting && e.target.classList.add("in")),
        { root: site, threshold: 0.12 }
      );
      site.querySelectorAll(".proj").forEach((a) => {
        io.observe(a);
        const toggle = (e) => {
          if (e.target.closest("a")) return;
          PU.audio.click();
          a.querySelector(".hint").textContent = a.classList.toggle("open") ? "－ less" : "＋ more";
        };
        a.onclick = toggle;
        a.onkeydown = (e) => e.key === "Enter" && toggle(e);
      });
    }
  };

  const openHire = () => {
    PU.ui.panel(
      `<h2>Hire me</h2><p>${PU.CONFIG.PITCH}</p><div class="status-wrap"><span class="status">● ${PU.esc(PU.CONFIG.STATUS)}</span></div>${linksHTML()}`
    );
  };

  addEventListener("click", (e) => {
    if (e.target.closest("[data-copy]")) copyDiscord();
    if (e.target.closest("[data-hire]")) openHire();
    if (e.target.closest("[data-legal]")) {
      e.preventDefault();
      openLegal();
    }
  });

  return {
    open,
    openHire,
    openLegal,
    linksHTML,
    ghLink,
    PAGES,
  };
})();
