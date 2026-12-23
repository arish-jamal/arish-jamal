/* ==========================================================================
   Pixel Universe — World Builder (Neon District, Apartment, Arcade,
   Cyber Cafe, Tech Tower, Link Hub with ALL 5 apps + ↗, Innovation Lab)
   ========================================================================== */
window.PU = window.PU || {};
PU.rooms = {};

PU.world = (() => {
  const P = { x: 640, y: 620, dir: 0, moving: false, run: false, sit: false, sleep: false, boost: 0 };
  let room = null;
  let modal = false;
  let bedSpots = null;

  const spot = (r, x, y, t, f) => r.spots.push({ x, y, t, f });
  const coin = (r, x, y) => r.coins.push({ x, y, id: r.name + x + "," + y });

  const addRoom = (name, w, h, paint) => {
    const [bg, x] = PU.mk(w, h);
    paint(x);
    return (PU.rooms[name] = {
      name, w, h, bg, objs: [], solids: [], spots: [], coins: [], npcs: [], cars: [], top: 60,
    });
  };

  const obj = (r, key, x, y, solid = true) => {
    const i = PU.I[key];
    if (!i || !i.naturalWidth) return;
    r.objs.push({ i, x, y, flat: !solid });
    if (solid) r.solids.push([x + 2, y + i.height * 0.55, i.width - 4, i.height * 0.45]);
  };

  const deco = (r, x, y, w, h, paint, solid = true) => {
    const [s, k] = PU.mk(w, h);
    paint(k);
    r.objs.push({ i: s, x, y });
    if (solid) r.solids.push([x, y + h * 0.55, w, h * 0.45]);
  };

  const person = (r, v, x, y, mode, name, lines) => {
    const n = { s: PU.I["n" + v], x, y, x0: x, mode, v: v % 2 ? 28 : -28 };
    r.npcs.push(n);
    if (name) {
      n.spot = { x, y: y + 8, t: "Talk to " + name, f: () => PU.ui.say(name, ...lines) };
      r.spots.push(n.spot);
    }
  };

  const rack = (k) => {
    PU.R(k, 0, 0, 44, 90, "#222a50");
    for (let j = 6; j < 84; j += 10) {
      PU.R(k, 4, j, 36, 6, "#0b1025");
      PU.R(k, 8, j + 2, 4, 2, j % 20 > 9 ? "#7dff8a" : "#ff4fbf");
      PU.R(k, 16, j + 2, 10, 2, j % 30 > 10 ? "#3ee6c4" : "#ffc857");
    }
  };

  const plant = (k) => {
    PU.R(k, 8, 30, 16, 16, "#96603f");
    PU.R(k, 4, 10, 24, 22, "#2fae7a");
    PU.R(k, 10, 2, 12, 12, "#46d693");
  };

  const sofa = (k) => {
    PU.R(k, 0, 0, 96, 44, "#7a3fd0");
    PU.R(k, 8, 14, 80, 22, "#9b6bff");
    PU.R(k, 0, 10, 10, 34, "#56299a");
    PU.R(k, 86, 10, 10, 34, "#56299a");
  };

  const inside = (n, w, h, floor, wall, col, paint) =>
    addRoom(n, w, h, (x) => {
      PU.R(x, 0, 0, w, h, floor);
      if (paint) paint(x);
      PU.R(x, 0, 0, w, 72, wall);
      PU.R(x, 0, 70, w, 4, col);
      PU.label(x, n.toUpperCase(), w / 2, 28, col, 18);
    });

  const desk = (r, x, y, v) => {
    obj(r, "b_desk", x, y, false);
    const o = r.objs.at(-1);
    if (o) {
      o.flat = false;
      o.s = 0.75;
    }
    r.solids.push([x, y + 28, 96, 20]);
    if (v != null) {
      person(r, v, x + 48, y + 74, "type");
      r.solids.push([x + 36, y + 60, 24, 14]);
    }
  };

  const facade = (x, n, a, b, w, h, col) => {
    const R = (px, py, pw, ph, c) => PU.R(x, px, py, pw, ph, c);
    const base = {
      Apartment: "#8a4b45",
      "Innovation Lab": "#1d5563",
      "Tech Tower": "#34306e",
      Arcade: "#4b1d63",
      "Cyber Cafe": "#173a5e",
      "Link Hub": "#1f4a3a",
    }[n];
    R(a, b, w, h, base);
    R(a, b, w, 34, "#0006");
    x.strokeStyle = col;
    x.lineWidth = 4;
    x.strokeRect(a, b, w, h);
    const mid = a + w / 2;

    if (n === "Apartment") {
      for (let j = b; j < b + h; j += 12) R(a, j, w, 2, "#0003");
      for (let j = b + 48; j < b + h - 80; j += 60) {
        for (let i = a + 24; i < a + w - 60; i += 90) {
          R(i, j, 40, 34, "#ffd98a");
          R(i + 19, j, 3, 34, "#6b3a30");
          R(i - 6, j + 34, 52, 8, "#2a1c2c");
          R(i + 4, j + 24, 8, 10, "#2fae7a");
        }
      }
    } else if (n === "Innovation Lab" || n === "Tech Tower") {
      for (let i = a + 10; i < a + w - 20; i += 34) {
        for (let j = b + 42; j < b + h - 70; j += 28) {
          R(i, j, 28, 22, (i + j) % 5 ? "#4fd8e8" : "#c8f6ff");
          R(i, j, 28, 4, "#fff4");
        }
      }
      R(mid - 2, b - 28, 4, 30, "#aab");
      R(mid - 6, b - 34, 12, 8, col);
    } else if (n === "Arcade") {
      for (let i = a + 10; i < a + w; i += 20) R(i, b + 8, 8, 8, i % 40 < 20 ? "#ffc857" : "#ff4fbf");
      for (const i of [a + 24, a + w - 104]) {
        R(i, b + 56, 80, 90, "#12082a");
        R(i + 12, b + 66, 24, 44, "#ff4fbf");
        R(i + 46, b + 66, 24, 44, "#3ee6c4");
        R(i + 16, b + 72, 16, 14, "#111");
        R(i + 50, b + 72, 16, 14, "#111");
      }
      R(mid - 30, b + 66, 60, 26, "#ffc857");
      R(mid - 4, b + 44, 8, 26, "#eee");
      R(mid - 10, b + 36, 20, 14, "#e33");
    } else if (n === "Cyber Cafe") {
      for (const i of [a + 16, a + w - 126]) {
        R(i, b + 90, 110, 100, "#8ff0ff33");
        for (let k = 0; k < 2; k++) {
          R(i + 12 + k * 48, b + 128, 38, 26, "#0b1025");
          R(i + 16 + k * 48, b + 132, 30, 3, "#3ee6c4");
          R(i + 16 + k * 48, b + 140, 20, 3, "#ff4fbf");
          R(i + 26 + k * 48, b + 154, 10, 10, "#667");
        }
        R(i, b + 164, 110, 6, "#c98a55");
      }
      for (let i = 0; i < w; i += 32) R(a + i, b + 66, Math.min(16, w - i), 18, "#5ad1ff");
      R(mid - 18, b + 40, 30, 20, "#fff");
      R(mid + 12, b + 44, 8, 10, "#fff");
      R(mid - 12, b + 30, 3, 8, "#fff");
      R(mid, b + 28, 3, 10, "#fff");
    } else {
      for (let k = 1; k < 4; k++) {
        x.beginPath();
        x.arc(mid, b + 100, k * 18, 3.6, 5.8);
        x.stroke();
      }
      R(mid - 6, b + 94, 12, 30, "#ccd");
      for (const i of [a + 20, a + w - 70]) R(i, b + 70, 50, 60, "#7dff8a44");
    }

    R(mid - 20, b + h - 46, 40, 46, "#0d0f24");
    R(mid - 20, b + h - 46, 40, 4, col);

    // Subtle shaded brick texture & glowing neon border
    const grad = x.createLinearGradient(a, 0, a + w, 0);
    grad.addColorStop(0, "#fff1");
    grad.addColorStop(0.6, "#0000");
    grad.addColorStop(1, "#0006");
    x.fillStyle = grad;
    x.fillRect(a, b, w, h);

    x.save();
    x.shadowColor = col;
    x.shadowBlur = 18;
    x.strokeStyle = col;
    x.lineWidth = 2;
    x.strokeRect(a - 3, b - 3, w + 6, h + 6);
    x.restore();

    const gl = x.createRadialGradient(mid, b + h + 4, 2, mid, b + h + 4, 72);
    gl.addColorStop(0, col + "77");
    gl.addColorStop(1, col + "00");
    x.fillStyle = gl;
    x.fillRect(mid - 72, b + h, 144, 60);
    R(mid - 28, b + h, 56, 6, "#9095bd");
    PU.label(x, n.toUpperCase(), mid, b + h - 54, col, 17);
  };

  const blocked = (a, b) =>
    a <= 12 || a >= room.w - 12 || b <= room.top || b >= room.h - 4 ||
    room.solids.some(([x, y, w, h]) => a + 8 > x && a - 8 < x + w && b > y && b - 6 < y + h);

  const unstick = () => {
    for (let d = 0; d < 200; d += 8) {
      for (let q = 0; q < 16; q++) {
        const x = P.x + Math.cos((q * Math.PI) / 8) * d;
        const y = P.y + Math.sin((q * Math.PI) / 8) * d;
        if (!blocked(x, y)) { P.x = x; P.y = y; return; }
      }
    }
  };

  const sleep = () => {
    bedSpots = room.spots;
    room.spots = [];
    P.sleep = true;
    P.x = 40;
    P.y = 150;
    P.moving = false;
    PU.toast("Zzz…");
  };

  const wake = () => {
    if (!P.sleep) return;
    P.sleep = false;
    PU.rooms.Apartment.spots = bedSpots || [];
    P.x = 44;
    P.y = 215;
    PU.audio.beep(500, 0.3, "sine", 0.08, 900);
    PU.toast("Good morning!");
  };

  const go = (name, x, y) => {
    wake();
    room = PU.rooms[name];
    P.x = x ?? room.w / 2;
    P.y = y ?? room.h - 40;
    P.sit = false;
    PU.S.seen[name] = 1;
    unstick();
    PU.audio.beep(220, 0.18, "sine", 0.08, 520);
    const visited = Object.keys(PU.rooms).filter((k) => PU.S.seen[k]).length;
    if (visited >= 5) PU.ach("Explorer");
    if (visited >= Object.keys(PU.rooms).length) PU.ach("City Legend");
    if (name === "Innovation Lab") PU.ach("Developer");
    PU.save();
    PU.toast(name);
  };

  const leave = () => {
    const b = PU.BUILDINGS.find((x) => x[0] === room.name);
    if (b) go("Neon District", b[1] + b[3] / 2, b[2] + b[4] + 22);
  };

  const build = () => {
    const city = addRoom("Neon District", 1280, 1536, (x) => {
      const R = (a, b, w, h, c) => PU.R(x, a, b, w, h, c);
      R(0, 0, 1280, 1536, "#272b60");
      for (let a = 0; a < 1280; a += 32) {
        for (let b = 0; b < 1536; b += 32) {
          R(a, b, 31, 31, (a * 7 + b * 3) % 160 < 32 ? "#353a7a" : "#2d3169");
        }
      }
      R(448, 480, 384, 384, "#3f3270");
      for (const [a, b, w, h] of [[0, 360, 1280, 104], [0, 884, 1280, 84], [416, 0, 80, 884], [860, 0, 64, 620]]) {
        R(a, b, w, h, "#12142d");
      }
      for (let a = 0; a < 1280; a += 64) {
        R(a, 410, 32, 4, "#ffc857");
        R(a, 924, 32, 4, "#ffc857");
      }
      for (let k = 0; k < 6; k++) {
        R(424 + k * 12, 480, 6, 40, "#dde");
        R(600 + k * 14, 888, 8, 76, "#dde");
      }
      for (let i = 0; i < 70; i++) {
        x.fillStyle = i % 2 ? "#3ee6c422" : "#ff4fbf22";
        x.beginPath();
        x.ellipse((i * 211) % 1280, (i * 157) % 1536, 22, 8, 0, 0, 7);
        x.fill();
      }
      for (const b of PU.BUILDINGS) facade(x, ...b);
      if (PU.I.courtbg?.naturalWidth) x.drawImage(PU.I.courtbg, 400, 990);
      x.strokeStyle = "#9aa3c8";
      x.lineWidth = 3;
      for (const a of [400, 880]) {
        x.beginPath();
        x.moveTo(a, 1054);
        x.lineTo(a, 1180);
        x.moveTo(a, 1260);
        x.lineTo(a, 1438);
        x.lineTo(640, 1438);
        x.stroke();
      }
      R(780, 1000, 90, 40, "#111");
      PU.label(x, "HOME  GUEST", 825, 1016, "#ff4fbf", 10);
      PU.label(x, "STREETBALL", 825, 1032, "#ffc857", 11);
      x.fillStyle = "#2bb8d6";
      x.strokeStyle = "#8a86b8";
      x.lineWidth = 10;
      x.beginPath();
      x.ellipse(640, 672, 64, 40, 0, 0, 7);
      x.fill();
      x.stroke();
      PU.label(x, "NEON DISTRICT", 640, 505, "#ff8fd8", 22);
      R(1190, 480, 64, 80, "#c0392b");
      PU.label(x, "DRINKS", 1222, 500);
      R(1040, 470, 80, 48, "#155e75");
      PU.label(x, "METRO", 1080, 500);

      // Warm ambient streetlamp glow
      for (const [lx, ly] of [[60, 356], [360, 356], [760, 356], [1200, 356], [60, 878], [340, 878], [900, 878], [1210, 878]]) {
        const gl = x.createRadialGradient(lx, ly, 2, lx, ly, 60);
        gl.addColorStop(0, "#ffd98a55");
        gl.addColorStop(1, "#ffd98a00");
        x.fillStyle = gl;
        x.fillRect(lx - 60, ly - 60, 120, 120);
      }
    });

    city.out = true;
    city.top = 8;
    city.solids.push([576, 640, 128, 66], [1190, 510, 64, 50], [400, 990, 480, 64]);
    for (const [n, a, b, w, h] of PU.BUILDINGS) {
      city.solids.push([a, b + 34, w, h - 34]);
      spot(city, a + w / 2, b + h + 10, "Enter " + n, () => go(n));
    }
    obj(city, "c_hoop", 592, 1062, false);
    for (const a of [410, 838]) obj(city, "c_streetlight", a, 1080);
    obj(city, "c_bench", 404, 1400);
    for (const [a, b] of [[30, 480], [370, 520], [960, 540], [1244, 780], [30, 800], [940, 1200], [1180, 1340], [560, 520], [720, 520]]) {
      deco(city, a, b, 32, 48, plant);
    }
    for (const [lx, ly] of [[60, 356], [360, 356], [760, 356], [1200, 356], [60, 878], [340, 878], [900, 878], [1210, 878]]) {
      deco(city, lx - 14, ly - 70, 28, 72, (q) => {
        PU.R(q, 12, 12, 4, 60, "#8d92bd");
        PU.R(q, 4, 2, 20, 12, "#2c2f55");
        PU.R(q, 8, 9, 12, 8, "#ffe7a3");
      }, false);
    }
    deco(city, 520, 730, 48, 60, (q) => {
      PU.R(q, 0, 0, 48, 44, "#2a2f63");
      PU.R(q, 5, 5, 38, 30, "#ff8fd8");
      PU.label(q, "ID", 24, 26, "#fff", 16);
      PU.R(q, 18, 44, 12, 16, "#556");
    });
    spot(city, 544, 802, "View player card", () => PU.portfolio.open("About"));
    spot(city, 850, 1390, "30s challenge", PU.games.startChallenge);
    spot(city, 640, 724, "Make a wish", () => {
      P.sit = true;
      PU.audio.beep(900, 0.4, "sine", 0.06, 1400);
      PU.ui.say("Fountain", "You sit and make a wish. “Please let the code compile.”");
    });
    spot(city, 1222, 574, "Buy drink (3 coins)", () => {
      if (PU.S.coins < 3) return PU.ui.say("Vending machine", "You need 3 coins. Explore a bit!");
      PU.S.coins -= 3;
      P.boost = 30;
      PU.save();
      PU.audio.jingle();
      PU.ui.say("Vending machine", "NEON FIZZ! Speed boost for 30 seconds.");
    });
    spot(city, 1080, 532, "Ride metro", () =>
      PU.ui.panel(
        `<h2>Metro</h2><p><small>Stops you have visited</small></p>`,
        [
          ...Object.keys(PU.rooms)
            .filter((k) => PU.S.seen[k])
            .map((n) => [n, () => {
              PU.ui.close();
              const b = PU.BUILDINGS.find((x) => x[0] === n);
              go("Neon District", b ? b[1] + b[3] / 2 : 1080, b ? b[2] + b[4] + 22 : 550);
            }]),
          ["Stay", PU.ui.close],
        ]
      )
    );
    person(city, 0, 540, 570, "stand", "Mina", ["Welcome! Check out the Innovation Lab north of the plaza.", "Press ~ anytime to open the Creative Build Console."]);
    person(city, 1, 840, 1180, "stand", "Coach Ray", ["Pick up the ball, hold Space or the pink button, release in the green."]);
    person(city, 2, 1252, 100, "stand", "???", ["You found the secret alley.", "Every bug you fix teaches you something."]);
    [[3, 200, 345], [4, 700, 345], [5, 1100, 345], [0, 120, 500], [1, 760, 480], [2, 980, 585], [3, 300, 872], [4, 1000, 875], [5, 520, 790]].forEach(
      ([v, x, y], i) => person(city, v, x, y, "walk", i % 3 ? null : ["Jun", "Kai", "Sora"][i / 3], ["Busy night in the district!"])
    );
    deco(city, 700, 540, 72, 52, (k) => {
      PU.R(k, 32, 30, 8, 22, "#96603f");
      PU.R(k, 0, 0, 72, 34, "#2a2f63");
      k.strokeStyle = "#ffc857";
      k.lineWidth = 3;
      k.strokeRect(2, 2, 68, 30);
      PU.label(k, "QUOTE", 36, 23, "#ffe6a8", 13);
    });
    spot(city, 736, 600, "Read the board", () => {
      PU.audio.beep(880, 0.1, "sine");
      PU.ui.say("Quote board", `“${PU.quote()}”`);
    });
    spot(city, 1252, 112, "Look around", () => PU.ach("Curious Mind"));
    city.cat = { x: 700, y: 760 };
    spot(city, 700, 770, "Pet cat", () => {
      PU.audio.beep(700, 0.25, "sawtooth", 0.04, 400);
      PU.toast("Meow ♥");
    });
    city.cars = [
      { x: 0, y: 388, v: 36, col: "#e879b9" },
      { x: 700, y: 940, v: -32, col: "#5fd4c4" },
    ];
    for (const p of [[60, 60], [1252, 200], [400, 330], [60, 520], [640, 845], [1252, 840], [700, 30], [900, 1420], [60, 1450], [1200, 1470]]) {
      coin(city, ...p);
    }

    // Apartment
    const apt = inside("Apartment", 384, 352, "#a8703f", "#5f8a80", "#7a3f32", (x) => {
      for (let j = 72; j < 352; j += 16) {
        PU.R(x, 0, j, 384, 1, "#0004");
        for (let i = (j % 48) * 2; i < 384; i += 96) PU.R(x, i, j, 1, 16, "#0004");
      }
      for (let i = 0; i < 384; i += 24) PU.R(x, i, 34, 10, 36, "#fff1");
    });
    for (const o of PU.APARTMENT_LAYOUT) {
      obj(apt, "b_" + o.key, o.x, o.y + (o.y < 60 ? 8 : 0), !/window|poster|trophy|rug|headphones/.test(o.key));
    }
    deco(apt, 210, 280, 44, 24, (k) => {
      PU.R(k, 6, 8, 30, 14, "#222");
      PU.R(k, 28, 0, 14, 14, "#222");
      PU.R(k, 28, 0, 4, 4, "#222");
      PU.R(k, 38, 0, 4, 4, "#222");
    }, false);
    spot(apt, 192, 128, "Use computer", PU.ui.computer);
    spot(apt, 40, 205, "Sleep", sleep);
    spot(apt, 344, 128, "Pick a book", PU.ui.shelfBooks);
    spot(apt, 304, 84, "See trophies", () => PU.ui.say("Trophies", Object.keys(PU.S.ach).join(", ") || "None yet."));
    spot(apt, 232, 300, "Pet sleeping cat", () => PU.ui.say("Cat", "Purrrr…"));
    coin(apt, 360, 320);

    // Arcade
    const arc = inside("Arcade", 640, 460, "#221650", "#3a1446", "#ff4fbf", (x) => {
      for (let i = 16; i < 640; i += 32) {
        for (let j = 88; j < 460; j += 32) {
          x.fillStyle = "#3b2a78";
          x.beginPath();
          x.arc(i, j, 9, 0, 7);
          x.fill();
        }
      }
    });
    [["a_cabinet-pong", 40, "Pong"], ["a_cabinet-snake", 120, "Snake"], ["a_cabinet-invaders", 200, "Invaders"], ["a_cabinet-pong", 280, "Pong"], ["a_cabinet-snake", 360, "Snake"]].forEach(
      ([k, x, n]) => { obj(arc, k, x, 56); spot(arc, x + 16, 130, "Play " + n, () => PU.games.playMini(n)); }
    );
    obj(arc, "a_racing", 450, 56);
    obj(arc, "a_pinball", 540, 56);
    for (let i = 0; i < 4; i++) obj(arc, i % 2 ? "a_pinball" : "a_racing", 240 + i * 90, 300);
    obj(arc, "a_prize-counter", 30, 320);
    spot(arc, 482, 160, "Race", () => { PU.audio.beep(80, 0.9, "sawtooth", 0.06, 420); PU.ui.say("Racer", "VROOOM! You take 1st place. In your head."); });
    spot(arc, 572, 160, "Flip pinball", () => { PU.audio.jingle(); PU.toast("Pinball: " + Math.floor(Math.random() * 99999)); });
    spot(arc, 94, 400, "Ask for prizes", () => PU.ui.say("Owner", "Beat your high scores. Glory is the prize."));
    person(arc, 4, 94, 330, "stand");
    person(arc, 1, 136, 136, "type");
    person(arc, 3, 376, 136, "type");
    person(arc, 5, 180, 250, "walk", "Gamer", ["Snake is harder than it looks."]);
    person(arc, 0, 430, 230, "walk");
    coin(arc, 600, 430);

    // Cyber Cafe
    const cafe = inside("Cyber Cafe", 480, 440, "#2a2038", "#173a5e", "#5ad1ff", (x) => {
      for (let i = 0; i < 480; i += 40) {
        for (let j = 72; j < 440; j += 40) if ((i + j) % 80) PU.R(x, i, j, 40, 40, "#332848");
      }
    });
    [1, 3, 4].forEach((v, i) => desk(cafe, 30 + i * 150, 90, v));
    [5, null, 2].forEach((v, i) => desk(cafe, 30 + i * 150, 220, v));
    obj(cafe, "a_prize-counter", 20, 350);
    deco(cafe, 420, 360, 32, 48, plant);
    deco(cafe, 280, 370, 96, 44, sofa);
    spot(cafe, 228, 292, "Use free PC", () => PU.console.open());
    spot(cafe, 84, 424, "Order coffee", () => {
      P.boost = 25;
      PU.audio.beep(300, 0.5, "sine", 0.05, 800);
      PU.ui.say("Barista", "One byte-sized espresso! Speed boost active.");
    });
    [[78, 170, "Coder"], [378, 170, "Streamer"], [378, 302, "Designer"]].forEach(([x, y, n]) =>
      spot(cafe, x, y, "Peek at " + n, () => PU.ui.say(n, "Shh… almost fixed this bug."))
    );

    // Link Hub — ALL 5 app profiles with app names + ↗ arrow!
    const hub = inside("Link Hub", 580, 350, "#10261f", "#163a2c", "#7dff8a", (x) => {
      for (let i = 0; i < 580; i += 32) PU.R(x, i, 72, 1, 278, "#7dff8a22");
    });
    PU.APP_LINKS.forEach((item, i) => {
      const kx = 26 + i * 108;
      deco(hub, kx, 96, 94, 92, (c) => {
        PU.R(c, 0, 0, 94, 92, "#1c2745");
        PU.R(c, 6, 6, 82, 48, "#071a14");
        c.strokeStyle = item.color;
        c.lineWidth = 2;
        c.strokeRect(6, 6, 82, 48);
        PU.label(c, item.app + " ↗", 47, 35, item.color, 11);
        PU.R(c, 16, 66, 62, 7, item.color);
      });
      spot(hub, kx + 47, 200, `${item.app} ↗`, () => {
        PU.ui.panel(
          `<h2>${item.app} ↗</h2><p>${PU.esc(item.handle)}</p>` +
            `<p><a class="btn-link primary" style="color:#07201c;padding:10px 18px" href="${item.url}" target="_blank" rel="noopener noreferrer" ${item.copyOnClick ? 'data-copy="1"' : ""}>Open ${item.app} Profile ↗</a></p>`
        );
      });
    });
    deco(hub, 70, 250, 96, 44, sofa);
    deco(hub, 20, 280, 32, 48, plant);
    deco(hub, 526, 280, 32, 48, plant);
    spot(hub, 290, 260, "All Links ↗", () => PU.portfolio.open("Links"));

    // Innovation Lab — Giant Live Build Board + Idea Forge + Toolbox PC + Gallery
    const gridPaint = (x, col) => {
      for (let i = 0; i < 480; i += 48) {
        PU.R(x, i, 72, 2, 348, col + "22");
        PU.R(x, 0, 96 + i, 480, 2, col + "22");
      }
    };
    const lab = inside("Innovation Lab", 480, 420, "#1d2650", "#141a40", "#3ee6c4", (x) => {
      gridPaint(x, "#3ee6c4");
      PU.label(x, "TOOLBOX", 240, 208, "#ffc857", 11);
      PU.label(x, "IDEA FORGE", 104, 250, "#ff9ed2", 11);
      PU.label(x, "GALLERY", 376, 250, "#8ff0df", 11);
    });
    [[56, 110], [328, 110], [56, 260], [328, 260]].forEach(([x, y], i) => {
      desk(lab, x, y, i === 1 ? 4 : null);
      if (i === 2) {
        spot(lab, x + 48, y + 64, "Open Idea Forge", () => PU.innovation.openIdeaForge());
      } else if (i === 3) {
        spot(lab, x + 48, y + 64, "Open Build Gallery", () => PU.innovation.openBuildBoard("gallery"));
      } else {
        spot(lab, x + 48, y + (i === 1 ? 96 : 64), "Inspect project " + (i + 1), () => PU.ui.projectsViewer(i));
      }
    });
    desk(lab, 192, 214);
    spot(lab, 240, 282, "Open Toolbox PC", () => PU.innovation.openToolbox());
    deco(lab, 6, 330, 44, 80, rack);
    deco(lab, 430, 330, 44, 80, rack);
    coin(lab, 240, 370);

    // Live Build Board mounted on the north wall of Innovation Lab
    const [boardCv, boardCtx] = PU.mk(128, 68);
    PU.art.setBoardCtx(boardCtx);
    lab.objs.push({ i: boardCv, x: 176, y: 56 });
    lab.solids.push([176, 92, 128, 32]);
    spot(lab, 240, 142, "Build Something", () => PU.innovation.openBuildBoard("generate"));

    // Tech Tower
    const tw = inside("Tech Tower", 480, 400, "#1d2650", "#141a40", "#9b6bff", (x) => gridPaint(x, "#9b6bff"));
    Object.entries(PU.SKILLS).forEach(([t, d], i) => {
      const x = 24 + i * 150;
      desk(tw, x, 120);
      spot(tw, x + 48, 182, t, () => PU.ui.say(t, d));
    });
    deco(tw, 16, 270, 44, 90, rack);
    deco(tw, 420, 270, 44, 90, rack);
    person(tw, 2, 120, 320, "walk", "Researcher", ["Check the desks for my technical stack."]);
    coin(tw, 380, 370);

    for (const n in PU.rooms) {
      if (n !== "Neon District") spot(PU.rooms[n], PU.rooms[n].w / 2, PU.rooms[n].h - 14, "Exit", leave);
    }

    room = PU.rooms["Neon District"];
  };

  return {
    P,
    build,
    go,
    leave,
    getRoom: () => room,
    isModal: () => modal,
    setModal: (v) => { modal = v; },
    boostPlayer: (sec) => { P.boost = sec; },
    wake,
  };
})();
