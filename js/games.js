/* ==========================================================================
   Pixel Universe — Basketball Court Physics & Arcade Mini-Games
   (Snake, Pong, Space Invaders)
   ========================================================================== */
window.PU = window.PU || {};

PU.games = (() => {
  const H = { score: 0, shots: 0, time: 0, streak: 0 };
  const B2 = {
    state: "free", x: 640, y: 1320, z: 0,
    vx: 0, vy: 0, vz: 0, charge: 0, charging: false, t: 0,
  };

  let activeMini = null;

  const isCourt = () => {
    const r = PU.world.getRoom();
    const P = PU.world.P;
    return r && r.name === "Neon District" && P.y > 1040 && P.x > 400 && P.x < 880;
  };

  const ideal = () => {
    const P = PU.world.P;
    return Math.min(0.92, 0.25 + Math.hypot(P.x - 640, P.y - 1140) / 420);
  };

  const meter = () => 1 - Math.abs((B2.charge % 2) - 1);

  const shoot = () => {
    const P = PU.world.P;
    const p = meter();
    const e = p - ideal();
    const d = Math.hypot(640 - P.x, 1140 - P.y) || 1;
    const miss = Math.abs(e) < 0.09 ? 0 : e * 220;
    Object.assign(B2, {
      state: "air", t: 0, sx: P.x, sy: P.y,
      tx: 640 + ((640 - P.x) / d) * miss,
      ty: 1140 + ((1140 - P.y) / d) * miss,
      err: Math.abs(miss), charging: false,
    });
    H.shots++;
    PU.audio.beep(300, 0.25, "sine", 0.08, 700);
  };

  const updateBall = (dt, T) => {
    const P = PU.world.P;
    const b = B2;
    if (b.charging) b.charge += dt * 1.4;
    if (b.state === "held") {
      b.x = P.x + 14;
      b.y = P.y;
      const was = b.z;
      b.z = P.moving ? Math.abs(Math.sin(T * 9)) * 20 : 14;
      if (P.moving && b.z < 4 && was >= 4) PU.audio.beep(110, 0.06, "sine", 0.14);
    } else if (b.state === "air") {
      b.t += dt / 0.9;
      const t = Math.min(1, b.t);
      b.x = b.sx + (b.tx - b.sx) * t;
      b.y = b.sy + (b.ty - b.sy) * t;
      b.z = 30 - 2 * t + 360 * t * (1 - t) * 0.4;
      if (t === 1) {
        b.state = "free";
        if (!b.err) {
          H.score++;
          H.streak++;
          b.vx = 0; b.vy = 20; b.vz = -40;
          PU.audio.jingle();
          PU.toast(`SWISH! Streak ${H.streak}`);
          PU.ach("Baller");
          if (H.streak >= 5) PU.ach("Sharpshooter");
        } else {
          H.streak = 0;
          const rim = b.err < 40;
          PU.audio.beep(rim ? 800 : 150, 0.2, rim ? "square" : "sine", 0.08, rim ? 500 : 60);
          PU.toast(rim ? "Clank! Off the rim" : "Airball!");
          b.vx = (Math.random() - 0.5) * 120;
          b.vy = b.ty < 1100 ? 130 : 60 + Math.random() * 60;
          b.vz = rim ? 110 : 0;
        }
      }
    } else {
      b.vz -= 420 * dt;
      b.z += b.vz * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.z < 0) {
        b.z = 0;
        if (b.vz < -50) PU.audio.beep(100, 0.08, "sine", 0.13);
        b.vz *= -0.6;
        b.vx *= 0.75;
        b.vy *= 0.75;
      }
      if (b.x < 480 || b.x > 800) {
        b.vx *= -1;
        b.x = Math.max(480, Math.min(800, b.x));
      }
      if (b.y < 1100 || b.y > 1400) {
        b.vy *= -1;
        b.y = Math.max(1100, Math.min(1400, b.y));
      }
    }

    if (H.time > 0) {
      H.time -= dt;
      if (H.time <= 0) {
        PU.S.best.hoops = Math.max(PU.S.best.hoops || 0, H.score);
        PU.save();
        PU.ui.say("Scoreboard", `Time! You scored ${H.score}. Best: ${PU.S.best.hoops}`);
      }
    }
  };

  const startChallenge = () => {
    Object.assign(H, { score: 0, shots: 0, time: 30, streak: 0 });
    B2.state = "held";
    PU.toast("30s Hoops Challenge — Go!");
  };

  const playMini = (name) => {
    PU.S.seen["g" + name] = 1;
    PU.ui.panel(
      `<h2>${name}</h2><p><small>Drag or use arrow keys</small></p><canvas width="240" height="240"></canvas>`,
      [["Restart", () => playMini(name)], ["Quit", PU.ui.close]]
    );
    const cv = PU.$("box").querySelector("canvas");
    const k = cv.getContext("2d");
    let score = 0, over = false, px = 120, dir = [1, 0];
    let body = [[5, 5]], food = [9, 9], bl = [120, 120, 95, 115];
    let shot = null, en = [], t = 0, acc = 0;
    for (let i = 0; i < 18; i++) en.push([20 + (i % 6) * 36, 20 + Math.floor(i / 6) * 26]);

    cv.onpointermove = cv.onpointerdown = (e) => {
      const r = cv.getBoundingClientRect();
      const a = ((e.clientX - r.left) * 240) / r.width;
      const b = ((e.clientY - r.top) * 240) / r.height;
      px = a;
      if (name === "Snake") {
        const dx = a - body[0][0] * 16 - 8;
        const dy = b - body[0][1] * 16 - 8;
        const d = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
        if (d[0] !== -dir[0] || d[1] !== -dir[1]) dir = d;
      }
    };

    activeMini = {
      key(code) {
        const d = {
          arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1],
          a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1],
        }[code];
        if (!d) return;
        px = Math.max(16, Math.min(224, px + d[0] * 24));
        if (d[0] !== -dir[0] || d[1] !== -dir[1]) dir = d;
      },
      tick(dt) {
        if (over) return;
        t += dt;
        PU.R(k, 0, 0, 240, 240, "#080a1c");
        if (name === "Snake") {
          acc += dt;
          if (acc > 0.15) {
            acc = 0;
            const h = [body[0][0] + dir[0], body[0][1] + dir[1]];
            if (h.some((v) => v < 0 || v > 14) || body.some((p) => p[0] === h[0] && p[1] === h[1])) {
              over = true;
            } else {
              body.unshift(h);
              if (h[0] === food[0] && h[1] === food[1]) {
                score++;
                PU.audio.beep(820, 0.07, "triangle", 0.06);
                food = [Math.floor(Math.random() * 15), Math.floor(Math.random() * 15)];
              } else body.pop();
            }
          }
          body.forEach((p, idx) =>
            PU.R(k, p[0] * 16, p[1] * 16, 15, 15, idx === 0 ? "#8ff0df" : "#3ee6c4")
          );
          PU.R(k, food[0] * 16 + 3, food[1] * 16 + 3, 10, 10, "#ff4fbf");
        } else if (name === "Pong") {
          let [a, b, vx, vy] = bl;
          a += vx * dt;
          b += vy * dt;
          if (a < 4 || a > 236) vx = (a < 4 ? 1 : -1) * Math.abs(vx);
          if (b < 4) { vy = Math.abs(vy); PU.audio.beep(320, 0.05); }
          if (b > 218 && vy > 0 && Math.abs(a - px) < 28) {
            vy = -Math.abs(vy) * 1.07;
            vx = (a - px) * 6;
            score++;
            PU.audio.beep(540, 0.05);
          }
          if (b > 240) over = true;
          bl = [a, b, vx, vy];
          PU.R(k, px - 24, 224, 48, 7, "#3ee6c4");
          PU.R(k, a - 4, b - 4, 8, 8, "#ffc857");
        } else {
          if (!shot) {
            shot = [px, 215];
            PU.audio.beep(900, 0.04, "square", 0.02, 300);
          }
          shot[1] -= 320 * dt;
          const idx = en.findIndex((e) => Math.abs(e[0] - shot[0]) < 12 && Math.abs(e[1] - shot[1]) < 10);
          if (idx >= 0) {
            en.splice(idx, 1);
            score++;
            shot = null;
            PU.audio.beep(160, 0.08);
          } else if (shot[1] < 0) shot = null;
          for (const e of en) {
            e[0] += Math.sin(t * 2) * 30 * dt;
            e[1] += (7 + score / 4) * dt;
            PU.R(k, e[0] - 9, e[1] - 6, 18, 10, "#ff4fbf");
            PU.R(k, e[0] - 5, e[1] - 3, 3, 3, "#fff");
            PU.R(k, e[0] + 2, e[1] - 3, 3, 3, "#fff");
            if (e[1] > 205) over = true;
          }
          if (!en.length) {
            for (let j = 0; j < 18; j++) en.push([20 + (j % 6) * 36, 20 + Math.floor(j / 6) * 26]);
          }
          PU.R(k, px - 12, 220, 24, 10, "#3ee6c4");
          if (shot) PU.R(k, shot[0] - 1, shot[1], 3, 9, "#ffc857");
        }

        PU.label(k, `Score ${score}  Best ${Math.max(score, PU.S.best[name] || 0)}`, 120, 14, "#ffe6a8", 11);
        if (over) {
          PU.label(k, "GAME OVER", 120, 126, "#ff4fbf", 24);
          PU.S.best[name] = Math.max(score, PU.S.best[name] || 0);
          PU.save();
          PU.audio.beep(300, 0.45, "sawtooth", 0.07, 60);
          if (["Pong", "Snake", "Invaders"].every((q) => PU.S.seen["g" + q])) PU.ach("Gamer");
        }
      },
    };
  };

  return {
    H, B2,
    isCourt,
    ideal,
    meter,
    shoot,
    updateBall,
    startChallenge,
    playMini,
    getMini: () => activeMini,
    stopMini: () => { activeMini = null; },
  };
})();
