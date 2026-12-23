/* ==========================================================================
   Pixel Universe — Game Loop, Input, Camera, Rendering & Initialization
   ========================================================================== */
(function () {
  const canvas = PU.$("world-canvas");
  const g = canvas.getContext("2d");
  const keys = {};
  let drag = null;
  let near = null;
  let mini = null;
  let cam = [1, 0, 0];
  let T = 0;
  let last = 0;
  let shade = null;
  let shadeKey = "";

  const rain = Array.from({ length: 90 }, () => [Math.random(), Math.random(), 0.9 + Math.random() * 0.5]);

  const press = () => {
    if (PU.world.P.sleep) return PU.world.wake();
    if (PU.world.isModal()) return;
    const { P } = PU.world;
    const { B2, isCourt } = PU.games;
    if (isCourt()) {
      if (B2.state === "held") { B2.charging = true; B2.charge = 0; return; }
      if (B2.state === "free" && Math.hypot(P.x - B2.x, P.y - B2.y) < 38) {
        B2.state = "held";
        PU.audio.beep(260, 0.06);
        return;
      }
    }
    if (near) near.f();
  };

  const release = () => {
    if (PU.games.B2.charging) PU.games.shoot();
  };

  const update = (dt) => {
    const miniGame = PU.games.getMini();
    if (miniGame) miniGame.tick(dt);
    T += dt;
    if (PU.world.P.sleep || PU.world.isModal()) return;

    const room = PU.world.getRoom();
    const { P } = PU.world;

    let x = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0);
    let y = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0);
    let run = Boolean(keys.shift);

    if (drag && Math.hypot(drag.dx, drag.dy) > 12) {
      x = drag.dx;
      y = drag.dy;
      run = Math.hypot(x, y) > 80;
    }

    const len = Math.hypot(x, y);
    P.moving = len > 0;
    P.run = run;
    if (len > 0) {
      P.sit = false;
      const spd = ((run ? 215 : 138) * (P.boost > 0 ? 1.48 : 1) * dt) / len;
      const isFree = (a, b) =>
        a > 12 && a < room.w - 12 && b > room.top && b < room.h - 4 &&
        !room.solids.some(([sx, sy, w, h]) => a + 8 > sx && a - 8 < sx + w && b > sy && b - 6 < sy + h);
      if (isFree(P.x + x * spd, P.y)) P.x += x * spd;
      if (isFree(P.x, P.y + y * spd)) P.y += y * spd;
      P.dir = Math.abs(x) > Math.abs(y) ? (x < 0 ? 2 : 3) : y < 0 ? 1 : 0;
      if (Math.floor(T * 4) !== Math.floor((T - dt) * 4)) {
        PU.audio.beep(85, 0.035, "triangle", 0.035);
      }
    }

    if (P.boost > 0) P.boost = Math.max(0, P.boost - dt);

    for (const c of room.coins) {
      if (!PU.S.got[c.id] && Math.hypot(P.x - c.x, P.y - c.y) < 22) {
        PU.S.got[c.id] = 1;
        PU.S.coins++;
        PU.save();
        PU.audio.beep(988, 0.1, "triangle", 0.06, 1568);
        PU.toast("+1 Coin");
      }
    }

    if (room.cat) room.cat.x = 700 + Math.sin(T * 0.5) * 40;

    for (const n of room.npcs) {
      if (n.mode === "walk") {
        n.stop = Math.hypot(P.x - n.x, P.y - n.y) < 44;
        if (!n.stop) {
          n.x += n.v * dt;
          if (Math.abs(n.x - n.x0) > 90) {
            n.v *= -1;
            n.x = Math.max(n.x0 - 90, Math.min(n.x0 + 90, n.x));
          }
        }
        if (n.spot) n.spot.x = n.x;
      }
    }

    for (const k of room.cars) {
      const d = (P.x - k.x) * Math.sign(k.v);
      if (Math.abs(P.y - k.y) < 26 && d > 0 && d < 80) {
        if (!k.w) PU.audio.beep(330, 0.14, "sine", 0.03);
        k.w = 1;
      } else {
        k.w = 0;
        k.x = ((k.x + 50 + k.v * dt + 1380) % 1380) - 50;
      }
    }

    if (room.name === "Neon District") PU.games.updateBall(dt, T);
    near = room.spots.find((s) => Math.hypot(P.x - s.x, P.y - s.y) < 52) || null;
  };

  const draw = () => {
    const vp = window.visualViewport;
    const W = Math.round(vp ? vp.width : innerWidth);
    const Hh = Math.round(vp ? vp.height : innerHeight);
    if (canvas.width !== W || canvas.height !== Hh) {
      canvas.width = W;
      canvas.height = Hh;
    }
    const room = PU.world.getRoom();
    if (!room) return;
    const { P } = PU.world;
    const { B2, H, isCourt, ideal, meter } = PU.games;

    g.imageSmoothingEnabled = false;
    PU.R(g, 0, 0, W, Hh, "#090b1f");

    const isPortrait = W < Hh;
    const isShort = Hh < 520;
    const padL = isPortrait ? 8 : 16;
    const padR = isShort ? 12 : W < 640 ? 58 : 76;
    const padT = isShort ? 50 : 60;
    const padB = isShort ? 48 : 66;
    const availW = Math.max(160, W - padL - padR);
    const availH = Math.max(160, Hh - padT - padB);

    const outZoom = isPortrait
      ? Math.max(0.68, Math.min(1.15, W / 500))
      : Math.max(0.85, Math.min(1.35, Hh / 620));
    const fitZoom = Math.min(availW / room.w, availH / room.h);
    const z = room.out
      ? outZoom
      : Math.max(isPortrait ? 0.52 : 0.65, Math.min(2.1, fitZoom));

    const at = (p, v, s) => (s < v / z ? (s - v / z) / 2 : Math.max(0, Math.min(s - v / z, p - v / z / 2)));
    const camX = room.out ? at(P.x, W, room.w) : room.w < availW / z ? (room.w - W / z) / 2 + (padR - padL) / (2 * z) : at(P.x, W, room.w);
    const camY = room.out ? at(P.y, Hh, room.h) : room.h < availH / z ? (room.h - Hh / z) / 2 + (padB - padT) / (2 * z) : at(P.y, Hh, room.h);

    g.save();
    g.scale(z, z);
    g.translate(-camX, -camY);
    g.drawImage(room.bg, 0, 0);

    for (const o of room.objs) if (o.flat) g.drawImage(o.i, o.x, o.y);

    const list = room.objs
      .filter((o) => !o.flat)
      .map((o) => [
        o.y + o.i.height * (o.s || 1),
        () => g.drawImage(o.i, o.x, o.y, o.i.width * (o.s || 1), o.i.height * (o.s || 1)),
      ]);

    for (const n of room.npcs) {
      if (!n.s || !n.s.naturalWidth) continue;
      list.push([
        n.y,
        () => {
          let row = 1, f = 0, y = n.y;
          if (n.mode === "walk") {
            row = n.stop ? 0 : n.v < 0 ? 2 : 3;
            f = n.stop ? 0 : Math.floor(T * 6) % 4;
          } else if (n.mode === "stand") row = 0;
          else y += Math.floor(T * 5 + n.x) % 2;
          g.drawImage(n.s, f * 48, row * 48, 48, 48, n.x - 24, y - 45, 48, 48);
        },
      ]);
    }

    for (const k of room.cars) {
      list.push([
        k.y + 10,
        () => {
          const cx = k.x - 36, cy = k.y - 22;
          PU.R(g, cx + 4, cy + 30, 64, 6, "#0006");
          PU.R(g, cx, cy + 12, 72, 20, k.col);
          PU.R(g, cx + 14, cy, 42, 14, k.col);
          PU.R(g, cx + 18, cy + 3, 15, 10, "#bff6ff");
          PU.R(g, cx + 37, cy + 3, 15, 10, "#bff6ff");
          for (const a of [8, 50]) PU.R(g, cx + a, cy + 28, 14, 10, "#111");
          PU.R(g, k.v > 0 ? cx + 70 : cx - 2, cy + 16, 5, 7, "#ffe29a");
        },
      ]);
    }

    const skin = PU.I[PU.S.skin] || PU.I.player;
    if (skin && skin.naturalWidth) {
      list.push([
        P.y,
        () => {
          let row = (P.moving ? (P.run ? 8 : 4) : 0) + P.dir;
          let f = P.moving ? Math.floor(T * (P.run ? 12 : 8)) % 4 : Math.floor(T * 2) % 2;
          if (P.sit) { row = 12; f = Math.floor(T) % 2; }
          if (B2.charging) { row = 13; f = 1; }
          if (B2.state === "air" && B2.t < 0.4) { row = 13; f = 3; }
          g.drawImage(skin, f * 48, row * 48, 48, 48, P.x - 24, P.y - 45, 48, 48);
        },
      ]);
    }

    if (room.cat) {
      const { x, y } = room.cat;
      list.push([
        y,
        () => {
          for (const [a, b, w, h] of [[-8, -8, 16, 8], [4, -16, 9, 9], [4, -19, 3, 3], [10, -19, 3, 3], [-11, -14, 3, 8]]) {
            PU.R(g, x + a, y + b, w, h, "#f2a65a");
          }
        },
      ]);
    }

    if (isCourt() && PU.I.c_basketball?.naturalWidth) {
      list.push([
        B2.y + 1,
        () => {
          PU.R(g, B2.x - 7, B2.y - 2, 14, 4, "#0006");
          g.drawImage(PU.I.c_basketball, B2.x - 12, B2.y - B2.z - 20);
        },
      ]);
    }

    list.sort((a, b) => a[0] - b[0]).forEach((item) => item[1]());

    for (const c of room.coins) {
      if (!PU.S.got[c.id]) {
        const w = Math.abs(Math.sin(T * 3)) * 10 + 2;
        PU.R(g, c.x - w / 2, c.y - 14, w, 12, "#ffc857");
      }
    }

    // Animated fountain splash
    if (room.name === "Neon District") {
      for (let i = 0; i < 8; i++) {
        const q = (T + i / 8) % 1;
        PU.R(g, 640 + (i - 3.5) * 12 * q, 650 + 40 * (q - 0.5) ** 2 * 4 - 30, 3, 3, "#bff6ff");
      }
    }

    // Basketball shot meter
    if (B2.charging) {
      const mx = P.x - 30, my = P.y - 60;
      PU.R(g, mx, my, 60, 8, "#000");
      PU.R(g, mx + (ideal() - 0.09) * 60, my, 0.18 * 60, 8, "#2fae7a");
      PU.R(g, mx + meter() * 58, my - 2, 3, 12, "#fff");
    }

    // Interactive spot markers
    for (const q of room.spots) {
      const d = Math.hypot(P.x - q.x, P.y - q.y);
      if (q === near) PU.label(g, q.t, q.x, q.y - 52, "#ffe6a8", 11);
      else if (d < 175) PU.label(g, "▼", q.x, q.y - 40 + Math.sin(T * 4) * 3, "#ffc857", 12);
    }

    // Sleep animation overlay
    if (P.sleep && PU.I.b_bed?.naturalWidth) {
      g.drawImage(PU.I.b_bed, 8, 96);
      if (skin?.naturalWidth) g.drawImage(skin, 12, 0, 24, 24, 28, 101, 24, 24);
      g.drawImage(PU.I.b_bed, 0, 30, 64, 66, 8, 126, 64, 66);
      PU.R(g, 0, 0, room.w, room.h, "#0a0c3888");
      for (let i = 0; i < 3; i++) {
        const q = (T / 2 + i / 3) % 1;
        PU.label(g, "z", 62 + q * 26, 108 - q * 46, "#cfe2ff", 9 + q * 12);
      }
    }

    cam = [z, camX, camY];
    g.restore();

    // Smooth atmospheric rain outdoors
    if (room.out) {
      for (const [a, b, spd] of rain) {
        PU.R(g, a * W, ((b + T * 1.15 * spd) % 1) * Hh, 1, 9, "#9fc8ff48");
      }
    }

    // Subtle radial vignette
    if (shadeKey !== `${W}x${Hh}`) {
      shadeKey = `${W}x${Hh}`;
      shade = g.createRadialGradient(W / 2, Hh / 2, Math.min(W, Hh) * 0.34, W / 2, Hh / 2, Math.max(W, Hh) * 0.78);
      shade.addColorStop(0, "rgba(0,0,0,0)");
      shade.addColorStop(1, "rgba(5,3,18,0.46)");
    }
    g.fillStyle = shade;
    g.fillRect(0, 0, W, Hh);

    // Compact outdoor minimap (hidden on very short landscape phones so view stays clean)
    if (room.out && !PU.world.isModal() && Hh >= 460) {
      const mw = Math.round(Math.max(76, Math.min(138, W * 0.2, Hh * 0.16)));
      const mh = Math.round(mw * 1.2);
      const my = Hh - mh - (W > 600 ? 46 : 16);
      g.globalAlpha = 0.9;
      g.drawImage(room.bg, 12, my, mw, mh);
      g.globalAlpha = 1;
      g.strokeStyle = "#8b7cf0";
      g.lineWidth = 2;
      g.strokeRect(12, my, mw, mh);
      PU.R(g, 12 + (P.x / 1280) * mw - 3, my + (P.y / 1536) * mh - 3, 6, 6, "#fff");
      mini = [12, my, mw, mh];
    } else {
      mini = null;
    }

    // Update top-left HUD
    const hud = PU.$("hud");
    hud.innerHTML =
      `<div class="hud-row"><span class="hud-room">${room.name}</span><span class="hud-coin">● ${PU.S.coins}</span></div>` +
      (isCourt()
        ? `<div class="hud-row"><small>Hoops ${H.score}/${H.shots} (${H.shots ? Math.round((H.score / H.shots) * 100) : 0}%)${H.time > 0 ? ` · ${Math.ceil(H.time)}s` : ""}</small></div>`
        : P.boost > 0
        ? `<div class="hud-boost">⚡ Speed Boost ${Math.ceil(P.boost)}s</div>`
        : "");

    // Action button state
    const btnAction = PU.$("btn-action");
    const btnExit = PU.$("btn-exit");
    if (P.sleep) {
      btnAction.hidden = false;
      btnAction.textContent = "☀ Wake up";
      btnExit.hidden = true;
    } else {
      const label =
        isCourt() && B2.state === "held"
          ? "HOLD to shoot"
          : isCourt() && Math.hypot(P.x - B2.x, P.y - B2.y) < 38
          ? "Pick up ball"
          : near
          ? near.t
          : "";
      btnAction.hidden = !label;
      btnAction.textContent = label;
      btnExit.hidden = room.name === "Neon District";
    }
  };

  const loop = (t) => {
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
    last = t;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  };

  const wireControls = () => {
    // Side dock buttons
    PU.$("btn-menu").onclick = () => { PU.audio.click(); PU.portfolio.open("About"); };
    PU.$("btn-console").onclick = () => { PU.audio.click(); PU.console.open(); };
    PU.$("btn-music").onclick = () => {
      const on = PU.audio.toggleMusic();
      PU.toast(on ? "♪ Music on" : "♪ Music off");
    };
    PU.$("btn-map").onclick = () => { PU.audio.click(); PU.ui.openMap(); };
    PU.$("btn-settings").onclick = () => { PU.audio.click(); PU.ui.openSettings(); };

    PU.$("btn-exit").onclick = () => PU.world.leave();
    PU.$("btn-action").onpointerdown = press;
    PU.$("btn-action").onpointerup = PU.$("btn-action").onpointercancel = release;

    PU.$("modal-backdrop").onclick = () => {
      if (PU.S.choice === "world") PU.ui.close();
    };

    // Pointer movement & click-to-interact
    canvas.onpointerdown = (e) => {
      if (mini && e.clientX >= mini[0] && e.clientX <= mini[0] + mini[2] && e.clientY >= mini[1] && e.clientY <= mini[1] + mini[3]) {
        return PU.ui.openMap();
      }
      drag = { id: e.pointerId, t: T, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
    };
    addEventListener("pointermove", (e) => {
      if (drag && e.pointerId === drag.id) {
        drag.dx = e.clientX - drag.x;
        drag.dy = e.clientY - drag.y;
      }
    });
    canvas.onpointercancel = () => { drag = null; };
    addEventListener("pointerup", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (!PU.world.isModal() && T - drag.t < 0.3 && Math.hypot(drag.dx, drag.dy) < 12) {
        const wx = e.clientX / cam[0] + cam[1];
        const wy = e.clientY / cam[0] + cam[2];
        const room = PU.world.getRoom();
        const { P } = PU.world;
        const target = room.spots.find(
          (q) => Math.hypot(wx - q.x, wy - q.y + 24) < 48 && Math.hypot(P.x - q.x, P.y - q.y) < 165
        );
        if (target) target.f();
      }
      drag = null;
    });

    // Keyboard controls
    addEventListener("keydown", (e) => {
      if (e.key === "~" || e.key === "`") {
        e.preventDefault();
        PU.console.open();
        return;
      }
      if (e.key === "Escape") {
        if (!PU.$("spotify-drawer").hidden && !PU.world.isModal()) PU.spotify.close();
        else if (!PU.$("site").hidden && PU.S.choice !== "world") PU.ui.enterWorld();
        else PU.ui.close();
        return;
      }
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      const k = e.key.toLowerCase();
      const miniGame = PU.games.getMini();
      if (miniGame) {
        miniGame.key(k);
        e.preventDefault();
        return;
      }
      keys[k] = 1;
      if (k === " ") e.preventDefault();
      if ((k === "e" || k === " ") && !e.repeat && !PU.world.isModal()) {
        if (k === "e" && PU.games.B2.state === "held" && PU.games.isCourt()) {
          PU.games.B2.state = "free";
          PU.games.B2.charging = false;
        } else {
          press();
        }
      }
      if (k === "tab") {
        e.preventDefault();
        PU.world.isModal() ? PU.ui.close() : PU.ui.openMap();
      }
      if (k === "m") {
        const on = PU.audio.toggleMusic();
        PU.toast(on ? "♪ Music on" : "♪ Music off");
      }
    });

    addEventListener("keyup", (e) => {
      keys[e.key.toLowerCase()] = 0;
      if (e.key === " ") release();
    });
    addEventListener("blur", () => {
      for (const k in keys) keys[k] = 0;
      drag = null;
    });

    PU.console.wire();
    PU.spotify.wire();
  };

  window.addEventListener("load", async () => {
    PU.ui.panel(`<p class="dim">Loading Neon District…</p>`, []);
    await Promise.all([
      PU.loadAssets(),
      Promise.race([
        Promise.all(
          ["600 16px 'Pixelify Sans'", "500 16px 'Space Grotesk'"].map((f) =>
            document.fonts.load(f)
          )
        ).catch(() => {}),
        new Promise((r) => setTimeout(r, 1200)),
      ]),
    ]);
    PU.world.build();
    wireControls();
    PU.audio.syncButtonUI();
    PU.audio.startLoop();
    PU.fetchGitHubProjects();
    requestAnimationFrame(loop);

    if (PU.S.choice === "menu") PU.portfolio.open("About");
    else if (PU.S.choice === "world") {
      PU.ui.enterWorld();
      PU.toast(`Welcome back. “${PU.quote()}”`);
    } else {
      PU.ui.welcome();
    }
  });
})();
