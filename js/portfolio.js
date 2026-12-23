/* ==========================================================================
   Pixel Universe — Portfolio Side Drawer, App Links (with ↗), Portrait FX
   Studio & Projects Timeline
   ========================================================================== */
window.PU = window.PU || {};

PU.portfolio = (() => {
  const FX = {
    pix: "Pixelated",
    gb: "Game Boy",
    crt: "CRT",
    cam: "Digicam",
    duo: "Cyberpunk",
    noir: "Noir",
  };
  const F = { sat: 100, con: 100, bri: 100, px: 8, on: {} };

  /* Crisp app-name link cards with brand icon + handle + up-right ↗ arrow */
  const linksHTML = () =>
    `<div class="links">` +
    PU.APP_LINKS.map(
      (item) => `
      <a class="app-link" href="${item.url}" target="_blank" rel="noopener noreferrer"
         style="--accent-color:${item.color}" ${item.copyOnClick ? 'data-copy="1"' : ""}>
        <span class="app-left">
          <span class="app-icon">${item.icon}</span>
          <span class="app-meta">
            <span class="app-name">${item.app}</span>
            <span class="app-sub">${item.handle}</span>
          </span>
        </span>
        <span class="app-arrow" aria-hidden="true">↗</span>
      </a>`
    ).join("") +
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

  const banner = (t) => {
    const [cv, x] = PU.mk(80, 28);
    const R = (a, b, w, h, c) => PU.R(x, a, b, w, h, c);
    R(0, 0, 80, 28, "#12163a");
    for (let i = 0; i < 18; i++) R((i * 37) % 80, (i * 11) % 14, 1, 1, "#cfd6ff");
    if (t === "CineMatch") {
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

  const PAGES = {
    About: () =>
      `<h2>Arish Jamal</h2><p><b>B.Tech CSE (AI/ML) student.</b></p><p>${PU.CONFIG.PITCH}</p><p><i>“${PU.quote()}”</i></p>`,
    Offer: () =>
      `<h2>What I can do for you</h2>` +
      PU.OFFER.map(([t, d]) => card(t, `<p>${d}</p>`)).join("") +
      `<button class="primary" data-hire="1">Hire me ↗</button>`,
    Work: () =>
      `<h2>Projects</h2><p>Scroll the timeline. Tap a card to expand it.</p><div class="rail">` +
      PU.allProjects()
        .map(
          ([t, k, d, r, u], i) => `
          <article class="proj" tabindex="0">
            <img alt="" src="${banner(t)}">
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
      `</div>`,
    Skills: () =>
      `<h2>Skills & Stack</h2>` +
      Object.entries(PU.SKILLS)
        .map(([k, v]) => card(k, `<p>${v}</p>`))
        .join(""),
    Education: () =>
      `<h2>Education</h2>` +
      card("B.Tech CSE (AI/ML)", "<p>Currently studying and shipping interactive builds.</p>"),
    Resume: () =>
      `<h2>Resume</h2>` +
      card(
        "Resume",
        PU.LINKS.Resume
          ? `<p><a href="${PU.LINKS.Resume}" target="_blank" rel="noopener noreferrer">Open Resume ↗</a></p>`
          : `<p class="dim">PDF coming soon. Until then, ask for a live build!</p>`
      ),
    Links: () =>
      `<h2>Comms</h2><p>Hiring or building something cool? Open any profile directly.</p>` +
      linksHTML() +
      `<div style="text-align:center"><button class="primary" data-hire="1">Hire me</button></div>`,
  };

  const TABS = ["About", "Offer", "Work", "Skills", "Education", "Resume", "Links"];
  const LABEL = { About: "Card", Offer: "For you" };

  const cardHTML = () => `
    <canvas id="pc" width="360" height="480" aria-label="Portrait of Arish Jamal"></canvas>
    ${[
      "sat:Saturation:0:200",
      "con:Contrast:50:160",
      "bri:Brightness:50:160",
      "px:Pixel size:3:20",
    ]
      .map((q) => {
        const [k, n, a, b] = q.split(":");
        return `<label id="l${k}">${n}<input type="range" data-f="${k}" min="${a}" max="${b}"></label>`;
      })
      .join("")}
    <div class="chips"><button id="auto">Auto</button><button id="rst">Reset</button></div>
    <div class="chips">${Object.entries(FX)
      .map(([k, n]) => `<button data-fx="${k}">${n}</button>`)
      .join("")}</div>
    <div class="status-wrap"><span class="status">● ${PU.CONFIG.STATUS}</span></div>
    <div class="chips">
      <button id="tp1" class="on">Profile</button>
      <button id="tp2">Featured Builds</button>
    </div>
    <div id="sub"></div>
  `;

  const paintPortrait = () => {
    const cv = PU.$("pc");
    if (!cv || !PU.PHOTO_IMG.complete || !PU.PHOTO_IMG.naturalWidth) return;
    const k = cv.getContext("2d");
    const W = 360, H = 480;
    const s = F.on.pix ? F.px : 1;
    const w = Math.ceil(W / s), h = Math.ceil(H / s);
    const [t, q] = PU.mk(w, h);
    q.drawImage(PU.PHOTO_IMG, 0, 0, w, h);

    try {
      const im = q.getImageData(0, 0, w, h);
      const d = im.data;
      const sa = F.sat / 100, co = F.con / 100, br = F.bri / 100;
      for (let i = 0; i < d.length; i += 4) {
        const x = (i / 4) % w, y = Math.floor(i / 4 / w);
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
        if (F.on.gb) {
          [r, g2, b] = [
            [15, 56, 15], [48, 98, 48], [139, 172, 15], [155, 188, 15],
          ][Math.min(3, Math.floor(l / 64))];
        }
        if (F.on.cam) {
          const n = (Math.random() - 0.5) * 42;
          const v = 1 - 0.55 * Math.pow(Math.hypot(x / w - 0.5, y / h - 0.5) * 1.4, 3);
          r = (r * 1.08 + 14 + n) * v;
          g2 = (g2 * 1.02 + 6 + n) * v;
          b = (b * 0.86 + n) * v;
        }
        d[i] = r; d[i + 1] = g2; d[i + 2] = b;
      }
      q.putImageData(im, 0, 0);
      k.imageSmoothingEnabled = false;
      k.drawImage(t, 0, 0, W, H);
      cv.style.filter = "none";
    } catch (_) {
      // Safe fallback when opened directly via file:// without HTTP server
      k.clearRect(0, 0, W, H);
      k.drawImage(PU.PHOTO_IMG, 0, 0, W, H);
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
    const sub = (n) => {
      PU.$("tp1").classList.toggle("on", n === 1);
      PU.$("tp2").classList.toggle("on", n === 2);
      PU.$("sub").innerHTML =
        n === 1
          ? PAGES.About()
          : PU.allProjects()
              .slice(0, 3)
              .map(([t, k, d, r, u]) => card(t, `<small>${k}</small><p>${d}</p>${ghLink(u)}`))
              .join("");
    };
    PU.$("tp1").onclick = () => sub(1);
    PU.$("tp2").onclick = () => sub(2);
    sub(1);
    sync();
    if (!PU.PHOTO_IMG.complete) PU.PHOTO_IMG.addEventListener("load", paintPortrait, { once: true });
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
      `<nav></nav><main>${tab === "About" ? cardHTML() : PAGES[tab]()}` +
      `<footer>© 2026 Arish Jamal<br>Client-side pixel world · No accounts or tracking.<br>HTML · CSS · JavaScript · Python · SVG</footer></main>`;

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
      `<h2>Hire me</h2><p>${PU.CONFIG.PITCH}</p><div class="status-wrap"><span class="status">● ${PU.CONFIG.STATUS}</span></div>${linksHTML()}`
    );
  };

  addEventListener("click", (e) => {
    if (e.target.closest("[data-copy]")) copyDiscord();
    if (e.target.closest("[data-hire]")) openHire();
  });

  return {
    open,
    openHire,
    linksHTML,
    ghLink,
    PAGES,
  };
})();
