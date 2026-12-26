/* ==========================================================================
   Pixel Universe — UI Panels, Dialogs, ARISH-OS, Books, Map & Settings
   ========================================================================== */
window.PU = window.PU || {};

PU.ui = (() => {
  const panel = (html, btns = [["Close", close]]) => {
    PU.world.setModal(true);
    PU.$("site").hidden = true;
    PU.$("con").hidden = true;
    const box = PU.$("box");
    const bd = PU.$("modal-backdrop");
    box.hidden = false;
    bd?.classList.add("show");
    box.innerHTML = html + `<div class="modal-actions"></div>`;
    const actions = box.lastChild;
    for (const [label, fn] of btns) {
      const b = document.createElement("button");
      b.textContent = label;
      if (label === "Close" || label === "Resume" || label === "Cancel") b.className = "ghost";
      b.onclick = () => {
        PU.audio.click();
        fn();
      };
      actions.append(b);
    }
  };

  const close = () => {
    PU.$("site").hidden = true;
    PU.$("con").hidden = true;
    PU.$("box").hidden = true;
    PU.$("modal-backdrop")?.classList.remove("show");
    PU.games.stopMini();
    PU.world.setModal(false);
  };

  const say = (name, ...lines) => {
    let i = 0;
    const next = () =>
      panel(
        `<b style="color:#3ee6c4;font-size:17px">${PU.esc(name)}</b><p style="margin:12px 0">${PU.esc(lines[i])}</p>`,
        [[i < lines.length - 1 ? "Next" : "OK", () => (++i < lines.length ? next() : close())]]
      );
    PU.audio.beep(440, 0.06, "triangle", 0.05);
    next();
  };

  const projectsViewer = (i = 0, expanded = false) => {
    const list = PU.allProjects();
    i = (i + list.length) % list.length;
    const [t, k, d, r, u] = list[i];
    const customIdx = i - PU.WORK.length - PU.REPOS.length;
    panel(
      `<small>Project ${i + 1} of ${list.length}</small><h2>${t}</h2><small>${k}</small>` +
        (expanded
          ? `<p>${d}</p>${r ? `<p>${r}</p>` : ""}${PU.portfolio.ghLink(u) || `<p class="dim">GitHub link coming soon</p>`}`
          : `<p>Tap More ➜ to inspect details.</p>`),
      [
        ["◀", () => projectsViewer(i - 1)],
        [expanded ? "Less" : "More ➜", () => projectsViewer(i, !expanded)],
        ["▶", () => projectsViewer(i + 1)],
        ...(customIdx >= 0
          ? [["Remove", () => { PU.S.repos.splice(customIdx, 1); PU.save(); projectsViewer(0); }]]
          : []),
        ["Close", close],
      ]
    );
  };

  const computer = () => {
    panel(
      `<b style="color:#3ee6c4;font-family:var(--font-mono);font-size:16px">ARISH-OS</b>` +
        `<div id="os"></div><div id="win">Tap an app, or type <b>help</b> below.</div>` +
        `<input id="cmd" aria-label="ARISH-OS command input" placeholder="> type a command" autocomplete="off" autocapitalize="off">`,
      [["Shut down", close]]
    );
    const w = PU.$("win");
    const show = (h) => {
      w.innerHTML = h;
      w.scrollTop = 0;
      PU.audio.click();
    };
    const apps = {
      "👤 About": () => show(PU.portfolio.PAGES.About()),
      "📁 Projects": () => {
        show("");
        for (const [t, k, d, r, u] of PU.allProjects()) {
          const b = document.createElement("button");
          b.textContent = t;
          b.onclick = () => show(`<h3>${t}</h3><small>${k}</small><p>${d} ${r}</p>${PU.portfolio.ghLink(u)}`);
          w.append(b);
        }
      },
      "🎨 Studio": () => PU.innovation.openBuildBoard("studio"),
      "💡 Forge": () => PU.innovation.openIdeaForge(),
      "🧠 Skills": () => show(PU.portfolio.PAGES.Skills()),
      "🔗 Links": () => show(PU.portfolio.linksHTML()),
      "🐍 Snake": () => PU.games.playMini("Snake"),
      "🎵 Music": () => {
        const on = PU.audio.toggleMusic();
        show(`Music ${on ? "ON ♪" : "OFF"}`);
      },
    };
    for (const [t, fn] of Object.entries(apps)) {
      const b = document.createElement("button");
      b.textContent = t;
      b.onclick = fn;
      PU.$("os").append(b);
    }
    PU.$("cmd").onkeydown = (e) => {
      if (e.key !== "Enter") return;
      const v = e.target.value.trim().toLowerCase();
      e.target.value = "";
      const builtIn = {
        help: () => show("about · projects · studio · forge · skills · links · snake · music · coffee · clear"),
        coffee: () => {
          PU.world.boostPlayer(30);
          show("☕ Espresso brewed! Speed boost for 30s.");
        },
        clear: () => show(""),
      };
      const matchKey = Object.keys(apps).find((k) => k.toLowerCase().endsWith(" " + v));
      if (builtIn[v]) builtIn[v]();
      else if (matchKey) apps[matchKey]();
      else show("Command not found. Try <b>help</b>.");
    };
  };

  const readBook = (title, page = 0) => {
    const pages = PU.BOOKS[title];
    panel(
      `<h3>${PU.esc(title)}</h3><p class="page">${PU.esc(pages[page])}</p><small>Page ${page + 1} of ${pages.length}</small>`,
      [
        ...(page ? [["◀", () => readBook(title, page - 1)]] : []),
        ...(page < pages.length - 1 ? [["▶", () => readBook(title, page + 1)]] : []),
        ["Shelf", shelfBooks],
        ["Close", close],
      ]
    );
  };

  const shelfBooks = () =>
    panel(
      `<h3>Bookshelf</h3><p><small>Pick a book to read.</small></p>`,
      [...Object.keys(PU.BOOKS).map((t) => ["📕 " + t, () => readBook(t, 0)]), ["Close", close]]
    );

  const openMap = () => {
    panel(
      `<h2>Neon District Map</h2><p><small>Tap a visited building to fast-travel there.</small></p><canvas width="640" height="768"></canvas>`
    );
    const m = PU.$("box").querySelector("canvas");
    const k = m.getContext("2d");
    m.style.cssText = "max-width:100%;max-height:48vh";
    const city = PU.rooms["Neon District"];
    const P = PU.world.P;
    const room = PU.world.getRoom();
    k.drawImage(city.bg, 0, 0, 640, 768);
    const at = PU.BUILDINGS.find((b) => b[0] === room.name);
    const px = at ? at[1] + at[3] / 2 : P.x;
    const py = at ? at[2] + at[4] : P.y;
    for (const [n, a, b, w, h, col] of PU.BUILDINGS) {
      if (!PU.S.seen[n]) PU.R(k, a / 2, b / 2, w / 2, h / 2, "#090b1fdd");
      PU.label(k, PU.S.seen[n] ? n : "? " + n, (a + w / 2) / 2, (b + h / 2) / 2, col, 18);
    }
    PU.label(k, "Court", 320, 610, "#ffc857", 18);
    PU.R(k, px / 2 - 7, py / 2 - 7, 14, 14, "#fff");
    PU.label(k, "YOU", px / 2, py / 2 - 12, "#fff", 16);
    m.onclick = (e) => {
      const r = m.getBoundingClientRect();
      const x = ((e.clientX - r.left) * 1280) / r.width;
      const y = ((e.clientY - r.top) * 1536) / r.height;
      const b = PU.BUILDINGS.find(([, a, c, w, h]) => x > a && x < a + w && y > c && y < c + h);
      if (!b) return;
      if (!PU.S.seen[b[0]]) return PU.toast("Walk there first to unlock it");
      close();
      PU.world.go("Neon District", b[1] + b[3] / 2, b[2] + b[4] + 22);
    };
  };

  const chooser = (done) => {
    panel(`<h2>Choose your character</h2><div id="skins"></div>`, []);
    const wrap = PU.$("skins");
    for (const [k, name] of Object.entries(PU.SKINS)) {
      const b = document.createElement("button");
      const [cv, x] = PU.mk(48, 48);
      if (PU.I[k]?.complete) x.drawImage(PU.I[k], 0, 0, 48, 48, 0, 0, 48, 48);
      cv.style.cssText = "width:72px;height:72px";
      b.append(cv, name);
      if ((PU.S.skin || "player") === k) b.style.borderColor = "#ffc857";
      b.onclick = () => {
        PU.S.skin = k;
        PU.save();
        PU.audio.beep(700, 0.08, "triangle", 0.06);
        done();
      };
      wrap.append(b);
    }
  };

  const enterWorld = () => {
    close();
    PU.S.choice = "world";
    PU.S.seen["Neon District"] = 1;
    PU.save();
    PU.ach("First Steps");
  };

  const welcome = () => {
    panel(
      `<h1>PIXEL UNIVERSE</h1>
       <p>A playable neon city portfolio built by <b>Arish Jamal</b>.</p>
       <p><i>“${PU.quote()}”</i></p>
       <p><small>Walk the city, shoot hoops, build pixel art in the Console & Innovation Lab, or inspect my work.</small></p>`,
      [
        [
          "Explore World",
          () =>
            chooser(() => {
              enterWorld();
              say(
                "Arish",
                "Welcome to my neon corner of the internet.",
                "Use the side dock for Portfolio, Console (~), Music & Map — or head north to the Innovation Lab to build something!"
              );
            }),
        ],
        [
          "View Portfolio",
          () => {
            PU.S.choice = "menu";
            PU.save();
            PU.portfolio.open("About");
          },
        ],
      ]
    );
  };

  const openSettings = () => {
    panel(
      `<h2>Settings</h2>
       <label style="display:block;text-align:left;margin:8px 0">♪ Music volume
         <input id="vol" type="range" min="0" max="100" value="${Math.round((PU.S.vol ?? 0.5) * 100)}" style="width:100%;accent-color:#3ee6c4">
       </label>
       <div class="card" style="font-size:13px">
         <b>Coins:</b> ${PU.S.coins} · <b>Builds:</b> ${PU.S.gallery.length}<br>
         <b>Badges:</b> ${Object.keys(PU.S.ach).join(", ") || "none yet"}<br>
         <b>Visited:</b> ${Object.keys(PU.rooms).filter((n) => PU.S.seen[n]).join(", ") || "Neon District"}
       </div>
       <p><small>Move: WASD / Arrows / Drag · Run: Shift · Interact: E / Space · Console: ~ · Map: Tab · Music: M</small></p>`,
      [
        ["Resume", close],
        ["Character", () => chooser(close)],
        ["Pixel Studio", () => PU.innovation.openBuildBoard("studio")],
        ["Start screen", () => { delete PU.S.choice; PU.save(); welcome(); }],
        [PU.audio.isMusicOn() ? "Music off" : "Music on", () => { PU.audio.toggleMusic(); openSettings(); }],
        [PU.audio.isMuted() ? "Sound on" : "Mute all", () => { PU.audio.toggleMute(); openSettings(); }],
        ["Legal & privacy", () => PU.portfolio.openLegal()],
        ["Reset save", () => { PU.resetSave(); close(); PU.toast("Save cleared"); }],
      ]
    );
    PU.$("vol").oninput = (e) => {
      PU.S.vol = e.target.value / 100;
      PU.save();
    };
  };

  return {
    panel,
    close,
    say,
    projectsViewer,
    computer,
    shelfBooks,
    openMap,
    chooser,
    enterWorld,
    welcome,
    openSettings,
  };
})();
