/* ==========================================================================
   Pixel Universe — Asset Loader & Canvas Drawing Helpers
   Loads extracted PNG sprites & portrait from assets/.
   ========================================================================== */
window.PU = window.PU || {};

PU.I = {};
PU.PHOTO_IMG = new Image();
PU.PHOTO_IMG.src = "assets/portrait.jpg";

PU.SPRITE_KEYS = [
  "player", "s1", "s2", "s3",
  "bedbg", "arcbg", "courtbg",
  "b_poster-a", "b_trophy-shelf", "b_wardrobe", "b_headphones",
  "b_basketball", "b_bookshelf", "b_desk", "b_chair", "b_plant",
  "b_poster-b", "b_window", "b_bed", "b_rug",
  "a_cabinet-pong", "a_cabinet-snake", "a_cabinet-invaders",
  "a_pinball", "a_racing", "a_prize-counter",
  "c_hoop", "c_basketball", "c_bench", "c_streetlight",
  "n0", "n1", "n2", "n3", "n4", "n5",
];

PU.loadAssets = () => {
  const promises = PU.SPRITE_KEYS.map((key) => {
    const img = new Image();
    PU.I[key] = img;
    return new Promise((resolve) => {
      img.onload = () => resolve(key);
      img.onerror = () => resolve(key);
      img.src = `assets/sprites/${key}.png`;
    });
  });
  return Promise.all(promises);
};

/* Canvas creation helper */
PU.mk = (w, h) => {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  return [cv, cv.getContext("2d")];
};

/* Fast rectangle helper */
PU.R = (ctx, x, y, w, h, col) => {
  ctx.fillStyle = col;
  ctx.fillRect(x, y, w, h);
};

/* Crisp outlined label helper */
PU.label = (ctx, text, x, y, col = "#fff", size = 12) => {
  ctx.font = `700 ${size + 1}px 'Space Grotesk', system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(0,0,0,0.85)";
  ctx.fillText(text, x + 1, y + 1);
  ctx.fillStyle = col;
  ctx.fillText(text, x, y);
};

PU.$ = (id) => document.getElementById(id);
