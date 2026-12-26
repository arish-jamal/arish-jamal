/* ==========================================================================
   Pixel Universe — Art Engine: Smart Procedural Builder, Pixel Studio &
   Generative Neon Patterns. Works 100% offline with zero API keys!
   ========================================================================== */
window.PU = window.PU || {};

PU.art = (() => {
  let boardArt = null;
  let boardCtx = null;

  const hash = (str) => {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  };

  const rng = (seed) => {
    let s = seed || 1337;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  };

  const PAL_RGB = PU.PALETTE.map((h) => [
    parseInt(h.slice(1, 3), 16),
    parseInt(h.slice(3, 5), 16),
    parseInt(h.slice(5, 7), 16),
  ]);

  /* Paint the Innovation Lab wall board */
  const setBoardCtx = (ctx) => {
    boardCtx = ctx;
    paintBoard();
  };

  const paintBoard = () => {
    if (!boardCtx) return;
    const x = boardCtx;
    PU.R(x, 0, 0, 128, 68, "#2a2f63");
    PU.R(x, 2, 2, 124, 64, "#090b1f");
    if (boardArt) {
      x.imageSmoothingEnabled = false;
      x.drawImage(boardArt, 34, 4, 60, 60);
      // Neon corner ticks
      PU.R(x, 3, 3, 6, 2, "#3ee6c4");
      PU.R(x, 119, 3, 6, 2, "#ff4fbf");
      PU.R(x, 3, 63, 6, 2, "#ff4fbf");
      PU.R(x, 119, 63, 6, 2, "#3ee6c4");
    } else {
      PU.label(x, "BUILD", 64, 30, "#ffe6a8", 18);
      PU.label(x, "SOMETHING", 64, 49, "#8ff0df", 12);
    }
  };

  const mountArt = (canvasOrImg, silent = false) => {
    boardArt = canvasOrImg;
    paintBoard();
    if (!silent) PU.toast("Mounted to Innovation Lab board!");
  };

  const pixelate = (img) => {
    const [cv, x] = PU.mk(96, 96);
    x.drawImage(img, 0, 0, 96, 96);
    const im = x.getImageData(0, 0, 96, 96);
    const d = im.data;
    for (let i = 0; i < d.length; i += 4) {
      let best = PAL_RGB[0];
      let minD = Infinity;
      for (const p of PAL_RGB) {
        const err = (d[i] - p[0]) ** 2 + (d[i + 1] - p[1]) ** 2 + (d[i + 2] - p[2]) ** 2;
        if (err < minD) {
          minD = err;
          best = p;
        }
      }
      d[i] = best[0];
      d[i + 1] = best[1];
      d[i + 2] = best[2];
    }
    x.putImageData(im, 0, 0);
    return cv;
  };

  /* Rich Procedural Pixel Art Scene Builder (25+ keywords + seeded fallback) */
  const generateScene = (text) => {
    const [cv, x] = PU.mk(96, 96);
    const t = String(text || "neon city").toLowerCase();
    const r = rng(hash(t));
    const R = (a, b, w, h, c) => PU.R(x, Math.round(a), Math.round(b), Math.round(w), Math.round(h), c);

    // Sky gradient bands
    const skyCols =
      t.includes("sunset") || t.includes("fire") || t.includes("dawn")
        ? ["#241038", "#4d1d54", "#8a2b5d", "#d4555b", "#ff9d6e"]
        : t.includes("forest") || t.includes("nature") || t.includes("mint")
        ? ["#0a1f28", "#12343d", "#184f54", "#1f6861", "#2e8470"]
        : ["#090b24", "#131742", "#1e225c", "#2d286e", "#463082"];

    skyCols.forEach((c, i) => R(0, i * 15, 96, 16, c));

    // Stars / galaxy
    const starCount = t.includes("galaxy") || t.includes("space") || t.includes("star") ? 65 : 28;
    for (let i = 0; i < starCount; i++) {
      const sx = Math.floor(r() * 96);
      const sy = Math.floor(r() * 58);
      const col = r() > 0.78 ? "#8ff0df" : r() > 0.85 ? "#ff9ed2" : "#fff";
      R(sx, sy, 1, 1, col);
      if (r() > 0.92) {
        R(sx - 1, sy, 3, 1, col + "66");
        R(sx, sy - 1, 1, 3, col + "66");
      }
    }

    // Ground plane
    R(0, 74, 96, 22, "#19183a");
    for (let i = 0; i < 96; i += 8) R(i, 74, 4, 1, "#3ee6c444");

    // Celestial & background motifs
    const draw = {
      moon: () => {
        R(68, 8, 16, 16, "#ffe7a3");
        R(73, 6, 12, 14, skyCols[0]);
        R(67, 11, 2, 10, "#ffe7a3");
        R(71, 23, 10, 1, "#ffe7a3");
      },
      sun: () => {
        for (let i = 0; i < 16; i += 2) {
          R(38, 18 + i, 20, 2, i < 6 ? "#ffe7a3" : i < 12 ? "#ffc857" : "#ff4fbf");
        }
      },
      planet: () => {
        R(14, 14, 16, 16, "#9b6bff");
        R(16, 16, 12, 4, "#c29dff");
        R(10, 22, 24, 2, "#8ff0df");
        R(12, 24, 20, 1, "#3ee6c4");
      },
      mountain: () => {
        for (let i = 0; i < 34; i++) {
          R(2 + i, 74 - i, 68 - i * 2, 1, i > 24 ? "#a9b7f5" : "#25295a");
        }
        for (let i = 0; i < 24; i++) {
          R(48 + i, 74 - i, 48 - i * 2, 1, i > 17 ? "#cfd9ff" : "#1c1f4a");
        }
      },
      city: () => {
        for (let i = 0; i < 9; i++) {
          const w = 9 + Math.floor(r() * 4);
          const h = 22 + Math.floor(r() * 34);
          const bx = i * 11 - 2;
          R(bx, 74 - h, w, h, i % 2 ? "#1f1d4d" : "#2a235e");
          R(bx, 74 - h, w, 1, i % 3 === 0 ? "#3ee6c4" : "#ff4fbf");
          for (let y = 78 - h; y < 70; y += 6) {
            for (let wx = bx + 2; wx < bx + w - 2; wx += 3) {
              if (r() > 0.35) R(wx, y, 2, 3, r() > 0.5 ? "#ffe6a8" : "#5ad1ff");
            }
          }
        }
      },
      tower: () => {
        R(41, 18, 14, 56, "#2c2a63");
        R(47, 6, 2, 12, "#ff4fbf");
        R(46, 5, 4, 2, "#ffe6a8");
        for (let y = 24; y < 70; y += 5) R(44, y, 8, 2, y % 10 ? "#3ee6c4" : "#ffe6a8");
      },
      ocean: () => {
        R(0, 68, 96, 28, "#0f2e59");
        for (let y = 70; y < 94; y += 4) {
          R((Math.floor(r() * 60)), y, 18 + Math.floor(r() * 14), 1, "#5ad1ff88");
        }
      },
      water: () => draw.ocean(),
      house: () => {
        R(16, 48, 34, 26, "#7b4f4a");
        for (let i = 0; i < 12; i++) R(14 + i * 1.5, 48 - i, 38 - i * 3, 1, "#e8553d");
        R(27, 58, 10, 16, "#14102b");
        R(39, 54, 7, 7, "#ffe6a8");
        R(19, 54, 6, 6, "#5ad1ff");
      },
      tree: () => {
        R(73, 56, 6, 18, "#8c573c");
        R(63, 40, 26, 18, "#1e8f65");
        R(67, 32, 18, 12, "#3ee6c4");
        R(71, 27, 10, 7, "#7dff8a");
      },
      forest: () => {
        for (const tx of [14, 34, 62, 82]) {
          R(tx, 58, 4, 16, "#70422e");
          R(tx - 8, 42, 20, 18, "#197553");
          R(tx - 5, 34, 14, 10, "#2fae7a");
        }
      },
      rocket: () => {
        R(43, 20, 12, 34, "#f0f4ff");
        R(46, 12, 6, 8, "#ff4fbf");
        R(47, 26, 4, 6, "#5ad1ff");
        R(37, 42, 6, 12, "#ff4fbf");
        R(55, 42, 6, 12, "#ff4fbf");
        R(45, 54, 8, 12, "#ffc857");
        R(47, 62, 4, 10, "#ff4fbf");
      },
      ufo: () => {
        R(36, 22, 24, 6, "#8d92bd");
        R(42, 17, 12, 5, "#8ff0df");
        R(32, 27, 32, 4, "#3ee6c4");
        for (let i = 0; i < 4; i++) R(35 + i * 8, 28, 2, 2, "#ff4fbf");
        R(40, 31, 16, 42, "#3ee6c422");
      },
      robot: () => {
        R(39, 36, 18, 14, "#a6acd9");
        R(47, 30, 2, 6, "#ffc857");
        R(43, 41, 4, 4, "#3ee6c4");
        R(50, 41, 4, 4, "#3ee6c4");
        R(37, 51, 22, 16, "#7b59e6");
        R(44, 56, 8, 6, "#ff4fbf");
        R(41, 67, 5, 8, "#8d92bd");
        R(50, 67, 5, 8, "#8d92bd");
      },
      cat: () => {
        R(14, 62, 20, 12, "#ffc857");
        R(28, 52, 13, 12, "#ffc857");
        R(28, 48, 3, 4, "#ffc857");
        R(38, 48, 3, 4, "#ffc857");
        R(31, 56, 2, 2, "#090b1f");
        R(37, 56, 2, 2, "#090b1f");
        R(10, 52, 3, 14, "#ffc857");
      },
      car: () => {
        R(24, 66, 44, 11, "#ff4fbf");
        R(33, 57, 24, 9, "#ff4fbf");
        R(36, 59, 18, 6, "#5ad1ff");
        R(29, 75, 9, 7, "#090b1f");
        R(54, 75, 9, 7, "#090b1f");
        R(66, 68, 3, 4, "#ffe6a8");
        R(22, 68, 2, 4, "#ff9ed2");
      },
      ball: () => {
        R(62, 60, 14, 14, "#e8553d");
        R(68, 60, 2, 14, "#1a0d14");
        R(62, 66, 14, 2, "#1a0d14");
      },
      heart: () => {
        R(35, 22, 11, 11, "#ff4fbf");
        R(50, 22, 11, 11, "#ff4fbf");
        for (let i = 0; i < 16; i++) R(35 + i, 30 + i, 26 - i * 2, 1, "#ff4fbf");
      },
      crystal: () => {
        R(44, 26, 8, 44, "#3ee6c4");
        R(40, 38, 4, 26, "#5ad1ff");
        R(52, 36, 4, 28, "#8ff0df");
        R(46, 22, 4, 6, "#fff");
      },
      portal: () => {
        R(32, 24, 32, 44, "#6a4fc8");
        R(36, 28, 24, 36, "#090b1f");
        R(40, 32, 16, 28, "#3ee6c4");
        R(44, 36, 8, 20, "#ff9ed2");
      },
      code: () => {
        R(22, 32, 52, 34, "#121738");
        R(22, 32, 52, 4, "#3ee6c4");
        R(28, 42, 16, 2, "#ff4fbf");
        R(28, 48, 26, 2, "#7dff8a");
        R(32, 54, 20, 2, "#ffe6a8");
        R(28, 60, 12, 2, "#5ad1ff");
      },
      coffee: () => {
        R(38, 54, 18, 20, "#f0f4ff");
        R(56, 58, 5, 10, "#f0f4ff");
        R(40, 56, 14, 4, "#96603f");
        R(43, 44, 2, 8, "#ffffff88");
        R(49, 41, 2, 10, "#ffffff88");
      },
      music: () => {
        R(36, 28, 4, 26, "#ff4fbf");
        R(56, 24, 4, 26, "#3ee6c4");
        R(36, 24, 24, 5, "#ffc857");
        R(30, 50, 9, 8, "#ff4fbf");
        R(50, 46, 9, 8, "#3ee6c4");
      },
      rain: () => {
        for (let i = 0; i < 42; i++) {
          R(Math.floor(r() * 96), Math.floor(r() * 90), 1, 6, "#8ff0df88");
        }
      },
      lightning: () => {
        R(48, 6, 6, 16, "#ffe6a3");
        R(44, 22, 10, 6, "#ffc857");
        R(42, 28, 6, 18, "#ffe6a3");
        R(38, 46, 4, 14, "#fff");
      },
      fire: () => {
        R(38, 54, 20, 20, "#e8553d");
        R(42, 46, 12, 22, "#ffc857");
        R(45, 52, 6, 16, "#fff");
      },
    };

    const hits = Object.keys(draw).filter((k) => t.includes(k));
    if (hits.length) {
      hits.forEach((k) => draw[k]());
    } else {
      // Unique seeded abstract cyberpunk build for any custom phrase!
      const motifs = ["city", "mountain", "moon", "planet", "portal", "crystal", "robot", "ufo"];
      const pick = (n) => motifs[Math.floor(r() * n)];
      draw[r() > 0.5 ? "moon" : "planet"]();
      draw[r() > 0.5 ? "city" : "mountain"]();
      const fg = pick(motifs.length);
      if (fg !== "city" && fg !== "mountain") draw[fg]();
      // Floating neon glyph bars
      for (let i = 0; i < 5; i++) {
        R(10 + Math.floor(r() * 70), 78 + i * 3, 10 + Math.floor(r() * 14), 1, i % 2 ? "#3ee6c4" : "#ff4fbf");
      }
    }

    return cv;
  };

  /* Render animated generative neon pattern inside a canvas */
  const startPattern = (canvas, mode = "wave") => {
    const ctx = canvas.getContext("2d");
    const W = (canvas.width = 440);
    const H = (canvas.height = 160);
    let alive = true;
    let frame = 0;

    const cols = Array.from({ length: 44 }, (_, i) => ({
      y: Math.random() * H,
      spd: 1.5 + (i % 5) * 0.7,
    }));

    const stars = Array.from({ length: 70 }, () => ({
      x: (Math.random() - 0.5) * W,
      y: (Math.random() - 0.5) * H,
      z: Math.random() * 1 + 0.2,
    }));

    const tick = () => {
      if (!alive || !canvas.isConnected) return;
      frame += 0.04;

      if (mode === "matrix") {
        ctx.fillStyle = "rgba(5, 8, 22, 0.22)";
        ctx.fillRect(0, 0, W, H);
        ctx.font = "12px monospace";
        cols.forEach((c, i) => {
          const ch = "01アイウネオンARISH"[Math.floor(Math.random() * 13)];
          ctx.fillStyle = i % 6 === 0 ? "#8ff0df" : "#7dff8a";
          ctx.fillText(ch, i * 10 + 2, c.y);
          c.y = (c.y + c.spd * 3) % (H + 12);
        });
      } else if (mode === "starfield") {
        ctx.fillStyle = "#06081a";
        ctx.fillRect(0, 0, W, H);
        stars.forEach((s) => {
          s.z -= 0.012;
          if (s.z <= 0.04) {
            s.x = (Math.random() - 0.5) * W;
            s.y = (Math.random() - 0.5) * H;
            s.z = 1;
          }
          const px = W / 2 + (s.x / s.z) * 0.6;
          const py = H / 2 + (s.y / s.z) * 0.6;
          const sz = Math.max(1, (1 - s.z) * 3.5);
          ctx.fillStyle = s.z < 0.35 ? "#ff9ed2" : "#8ff0df";
          ctx.fillRect(px, py, sz, sz);
        });
      } else if (mode === "city") {
        ctx.fillStyle = "#0b0e28";
        ctx.fillRect(0, 0, W, H);
        // Retro grid floor
        ctx.strokeStyle = "#ff4fbf88";
        ctx.lineWidth = 1;
        for (let y = 105; y < H; y += 9) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(W, y);
          ctx.stroke();
        }
        // Sun
        const grad = ctx.createLinearGradient(0, 20, 0, 100);
        grad.addColorStop(0, "#ffe6a8");
        grad.addColorStop(1, "#ff4fbf");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(W / 2, 74, 38, 0, Math.PI * 2);
        ctx.fill();
        // Skyline
        for (let i = 0; i < 20; i++) {
          const bx = i * 22;
          const bh = 24 + ((i * 19 + Math.floor(frame * 2)) % 48);
          ctx.fillStyle = "#161942";
          ctx.fillRect(bx, 105 - bh, 20, bh);
          ctx.fillStyle = i % 2 ? "#3ee6c4" : "#ffc857";
          ctx.fillRect(bx + 4, 112 - bh, 4, 4);
        }
      } else if (mode === "circuit") {
        ctx.fillStyle = "rgba(7, 10, 26, 0.14)";
        ctx.fillRect(0, 0, W, H);
        for (let i = 0; i < 8; i++) {
          const x = ((frame * 48 + i * 63) % (W + 40)) - 20;
          const y = 18 + i * 18;
          ctx.fillStyle = i % 2 ? "#3ee6c4" : "#9b6bff";
          ctx.fillRect(x, y, 24, 2);
          ctx.fillRect(x + 22, y - 3, 6, 8);
        }
      } else {
        // Default: Neon Wave
        ctx.fillStyle = "#080b20";
        ctx.fillRect(0, 0, W, H);
        const colors = ["#3ee6c4", "#9b6bff", "#ff4fbf", "#ffc857"];
        colors.forEach((col, cIdx) => {
          ctx.strokeStyle = col;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          for (let x = 0; x <= W; x += 6) {
            const y =
              H / 2 +
              Math.sin(x * 0.022 + frame * (1.2 + cIdx * 0.25) + cIdx) * (24 + cIdx * 8) *
                Math.cos(frame * 0.4 + x * 0.004);
            x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
          }
          ctx.stroke();
        });
      }
      requestAnimationFrame(tick);
    };
    tick();
    return () => {
      alive = false;
    };
  };

  /* Interactive 16x16 Pixel Art Studio mounted into any container element */
  const createPixelStudio = (container, onMount) => {
    const N = 16;
    let color = PU.PALETTE[9]; // neon teal
    let tool = "draw"; // draw | erase | fill
    let mirror = false;
    let showGrid = true;
    const grid = Array.from({ length: N * N }, () => "#090b1f");
    const history = [];

    const pushHistory = () => {
      history.push(grid.slice());
      if (history.length > 25) history.shift();
    };

    const stamp = (name) => {
      pushHistory();
      grid.fill("#090b1f");
      const put = (x, y, c) => {
        if (x >= 0 && x < N && y >= 0 && y < N) grid[y * N + x] = c;
      };
      if (name === "heart") {
        const rows = [
          "0011100001110000",
          "0111110011111000",
          "1111111111111100",
          "1111111111111100",
          "0111111111111000",
          "0011111111110000",
          "0001111111100000",
          "0000111111000000",
          "0000011110000000",
          "0000001100000000",
        ];
        rows.forEach((r, y) => [...r].forEach((v, x) => v === "1" && put(x + 1, y + 3, "#ff4fbf")));
      } else if (name === "robot") {
        for (let y = 3; y <= 7; y++) for (let x = 4; x <= 11; x++) put(x, y, "#9b6bff");
        put(7, 1, "#ffc857"); put(7, 2, "#8ff0df");
        put(6, 5, "#3ee6c4"); put(9, 5, "#3ee6c4");
        for (let y = 8; y <= 12; y++) for (let x = 5; x <= 10; x++) put(x, y, "#6a4fc8");
        put(7, 10, "#ff4fbf"); put(8, 10, "#ff4fbf");
        put(6, 13, "#8ff0df"); put(6, 14, "#8ff0df");
        put(9, 13, "#8ff0df"); put(9, 14, "#8ff0df");
      } else if (name === "rocket") {
        for (let y = 2; y <= 11; y++) for (let x = 6; x <= 9; x++) put(x, y, "#f0f4ff");
        put(7, 1, "#ff4fbf"); put(8, 1, "#ff4fbf");
        put(7, 5, "#5ad1ff"); put(8, 5, "#5ad1ff");
        put(5, 9, "#ff4fbf"); put(4, 10, "#ff4fbf"); put(5, 10, "#ff4fbf");
        put(10, 9, "#ff4fbf"); put(11, 10, "#ff4fbf"); put(10, 10, "#ff4fbf");
        put(7, 12, "#ffc857"); put(8, 12, "#ffc857"); put(7, 13, "#e8553d");
      }
      render();
    };

    const floodFill = (sx, sy, target, replacement) => {
      if (target === replacement) return;
      const stack = [[sx, sy]];
      while (stack.length) {
        const [x, y] = stack.pop();
        if (x < 0 || x >= N || y < 0 || y >= N) continue;
        const idx = y * N + x;
        if (grid[idx] !== target) continue;
        grid[idx] = replacement;
        stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
      }
    };

    container.innerHTML = `
      <div class="studio-wrap">
        <canvas class="studio-canvas" width="288" height="288"></canvas>
        <div class="palette-row"></div>
        <div class="tool-row">
          <button data-t="draw" class="on">Brush</button>
          <button data-t="fill">Fill</button>
          <button data-t="erase">Erase</button>
          <button data-act="mirror">Mirror: Off</button>
          <button data-act="grid">Grid: On</button>
          <button data-act="undo">Undo</button>
          <button data-act="clear">Clear</button>
        </div>
        <div class="tool-row">
          <small style="align-self:center">Stamps:</small>
          <button data-st="heart" aria-label="Heart stamp">♥</button>
          <button data-st="robot" aria-label="Robot stamp">🤖</button>
          <button data-st="rocket" aria-label="Rocket stamp">🚀</button>
        </div>
        <div class="tool-row">
          <button class="primary" data-act="mount">Mount to Lab Board</button>
          <a class="btn-link" data-act="dl" download="pixel-build.png" href="#">Save PNG ↗</a>
        </div>
      </div>
    `;

    const cv = container.querySelector("canvas");
    const ctx = cv.getContext("2d");
    const palRow = container.querySelector(".palette-row");
    const dlLink = container.querySelector("[data-act='dl']");

    const toExportCanvas = () => {
      const [out, ox] = PU.mk(96, 96);
      const cell = 96 / N;
      for (let y = 0; y < N; y++) {
        for (let x = 0; x < N; x++) {
          ox.fillStyle = grid[y * N + x];
          ox.fillRect(x * cell, y * cell, cell, cell);
        }
      }
      return out;
    };

    const render = () => {
      const cell = cv.width / N;
      for (let y = 0; y < N; y++) {
        for (let x = 0; x < N; x++) {
          ctx.fillStyle = grid[y * N + x];
          ctx.fillRect(x * cell, y * cell, cell, cell);
        }
      }
      if (showGrid) {
        ctx.strokeStyle = "rgba(143, 240, 223, 0.14)";
        ctx.lineWidth = 1;
        for (let i = 1; i < N; i++) {
          ctx.beginPath();
          ctx.moveTo(i * cell, 0);
          ctx.lineTo(i * cell, cv.height);
          ctx.moveTo(0, i * cell);
          ctx.lineTo(cv.width, i * cell);
          ctx.stroke();
        }
      }
      if (mirror) {
        ctx.strokeStyle = "rgba(255, 79, 191, 0.55)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cv.width / 2, 0);
        ctx.lineTo(cv.width / 2, cv.height);
        ctx.stroke();
      }
      dlLink.href = toExportCanvas().toDataURL("image/png");
    };

    // Build palette swatches
    PU.PALETTE.forEach((hex) => {
      const sw = document.createElement("button");
      sw.className = "swatch" + (hex === color ? " active" : "");
      sw.style.background = hex;
      sw.title = hex;
      sw.onclick = () => {
        color = hex;
        tool = "draw";
        container.querySelectorAll(".swatch").forEach((s) => s.classList.remove("active"));
        sw.classList.add("active");
        container.querySelectorAll("[data-t]").forEach((b) =>
          b.classList.toggle("on", b.dataset.t === "draw")
        );
        PU.audio.click();
      };
      palRow.append(sw);
    });

    const paintAt = (ev) => {
      const rect = cv.getBoundingClientRect();
      const x = Math.floor(((ev.clientX - rect.left) / rect.width) * N);
      const y = Math.floor(((ev.clientY - rect.top) / rect.height) * N);
      if (x < 0 || x >= N || y < 0 || y >= N) return;
      if (tool === "fill") {
        floodFill(x, y, grid[y * N + x], color);
      } else {
        const c = tool === "erase" ? "#090b1f" : color;
        grid[y * N + x] = c;
        if (mirror) grid[y * N + (N - 1 - x)] = c;
      }
      render();
    };

    let painting = false;
    cv.onpointerdown = (e) => {
      pushHistory();
      painting = true;
      cv.setPointerCapture(e.pointerId);
      paintAt(e);
    };
    cv.onpointermove = (e) => painting && tool !== "fill" && paintAt(e);
    cv.onpointerup = cv.onpointercancel = () => {
      painting = false;
    };

    container.querySelectorAll("[data-t]").forEach((b) => {
      b.onclick = () => {
        tool = b.dataset.t;
        container.querySelectorAll("[data-t]").forEach((x) => x.classList.toggle("on", x === b));
        PU.audio.click();
      };
    });

    container.querySelectorAll("[data-st]").forEach((b) => {
      b.onclick = () => {
        stamp(b.dataset.st);
        PU.audio.beep(780, 0.06, "triangle", 0.05);
      };
    });

    container.querySelector("[data-act='mirror']").onclick = (e) => {
      mirror = !mirror;
      e.target.textContent = "Mirror: " + (mirror ? "On" : "Off");
      e.target.classList.toggle("on", mirror);
      render();
    };
    container.querySelector("[data-act='grid']").onclick = (e) => {
      showGrid = !showGrid;
      e.target.textContent = "Grid: " + (showGrid ? "On" : "Off");
      render();
    };
    container.querySelector("[data-act='undo']").onclick = () => {
      if (history.length) {
        const prev = history.pop();
        prev.forEach((v, i) => (grid[i] = v));
        render();
      }
    };
    container.querySelector("[data-act='clear']").onclick = () => {
      pushHistory();
      grid.fill("#090b1f");
      render();
    };
    container.querySelector("[data-act='mount']").onclick = () => {
      const exported = toExportCanvas();
      mountArt(exported);
      PU.saveBuildToGallery("Studio Canvas", exported.toDataURL("image/png"));
      if (onMount) onMount(exported);
    };

    // Start with a cool starter pixel heart glow
    stamp("robot");
  };

  return {
    setBoardCtx,
    paintBoard,
    mountArt,
    pixelate,
    generateScene,
    startPattern,
    createPixelStudio,
    getBoardArt: () => boardArt,
  };
})();
