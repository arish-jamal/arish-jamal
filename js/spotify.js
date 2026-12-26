/* ==========================================================================
   Pixel Universe — Spotify Daily Track & Jukebox Widget
   Rotates automatically every day using the local calendar date, and lets
   visitors switch tracks, shuffle, or paste ANY Spotify track/album/playlist
   link (persisted in localStorage). Uses official Spotify Embed iframes —
   zero OAuth or API keys required.
   ========================================================================== */
window.PU = window.PU || {};

PU.spotify = (() => {
  const ALLOWED_TYPES = new Set(["track", "album", "playlist", "episode", "show"]);

  const todayKey = () => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  const dailyIndex = () => {
    const list = PU.SPOTIFY_TRACKS || [];
    if (!list.length) return 0;
    const d = new Date();
    const dayNum = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
    return ((dayNum % list.length) + list.length) % list.length;
  };

  /* Strictly parse Spotify URL or URI to prevent arbitrary iframe origins */
  const parseSpotifyLink = (raw) => {
    const text = String(raw || "").trim();
    if (!text) return null;

    // URI form: spotify:track:ID
    const uriMatch = text.match(/^spotify:(track|album|playlist|episode|show):([A-Za-z0-9]{15,30})$/i);
    if (uriMatch) {
      return {
        type: uriMatch[1].toLowerCase(),
        id: uriMatch[2],
      };
    }

    // URL form: https://open.spotify.com/[intl-xx/]track/ID[?...]
    try {
      const u = new URL(text);
      if (u.hostname !== "open.spotify.com") return null;
      const parts = u.pathname.split("/").filter(Boolean);
      const offset = /^intl-/i.test(parts[0] || "") ? 1 : 0;
      const type = (parts[offset] || "").toLowerCase();
      const id = (parts[offset + 1] || "").replace(/[^A-Za-z0-9]/g, "");
      if (ALLOWED_TYPES.has(type) && id.length >= 15 && id.length <= 30) {
        return { type, id };
      }
    } catch (_) {
      return null;
    }
    return null;
  };

  const getCurrent = () => {
    const list = PU.SPOTIFY_TRACKS || [];
    const custom = PU.S.spotifyCustom;
    if (custom && ALLOWED_TYPES.has(custom.type) && custom.id) {
      return {
        ...custom,
        mode: "custom",
        index: -1,
      };
    }
    const pick = PU.S.spotifyPick;
    const today = todayKey();
    if (pick && pick.date === today && typeof pick.index === "number" && list[pick.index]) {
      return {
        ...list[pick.index],
        mode: pick.index === dailyIndex() ? "daily" : "browse",
        index: pick.index,
      };
    }
    const idx = dailyIndex();
    return {
      ...list[idx],
      mode: "daily",
      index: idx,
    };
  };

  const embedUrl = (item) =>
    `https://open.spotify.com/embed/${item.type}/${item.id}?utm_source=generator&theme=0`;

  const externalUrl = (item) =>
    `https://open.spotify.com/${item.type}/${item.id}`;

  const render = () => {
    const drawer = PU.$("spotify-drawer");
    if (!drawer) return;
    const item = getCurrent();
    const list = PU.SPOTIFY_TRACKS || [];
    const badge =
      item.mode === "custom"
        ? "CUSTOM LINK"
        : item.mode === "daily"
        ? `DAILY · ${todayKey()}`
        : `PICK ${item.index + 1}/${list.length}`;

    const titleText = item.title
      ? `${item.title} — ${item.artist}`
      : `Custom Spotify ${item.type}`;
    const vibeText = item.vibe || (item.mode === "custom" ? "Saved in your browser" : "Auto-rotates daily");

    const iframe = drawer.querySelector("iframe");
    const consentBox = drawer.querySelector("[data-sp-consent]");
    const hasConsent = Boolean(PU.S.spotifyConsent);
    if (consentBox) consentBox.hidden = hasConsent;
    if (iframe) {
      iframe.hidden = !hasConsent;
      if (hasConsent) {
        const targetSrc = embedUrl(item);
        if (iframe.getAttribute("src") !== targetSrc) iframe.setAttribute("src", targetSrc);
      } else if (iframe.getAttribute("src")) {
        iframe.setAttribute("src", "");
      }
    }

    const badgeEl = drawer.querySelector("[data-sp-badge]");
    const titleEl = drawer.querySelector("[data-sp-title]");
    const vibeEl = drawer.querySelector("[data-sp-vibe]");
    const extEl = drawer.querySelector("[data-sp-ext]");
    const synthBtn = drawer.querySelector("[data-sp-synth]");
    const volSlider = drawer.querySelector("[data-sp-vol]");
    const volPct = drawer.querySelector("[data-sp-vol-pct]");
    const muteBtn = drawer.querySelector("[data-sp-mute]");

    if (badgeEl) badgeEl.textContent = badge;
    if (titleEl) titleEl.textContent = titleText;
    if (vibeEl) vibeEl.textContent = vibeText;
    if (extEl) extEl.href = externalUrl(item);
    if (synthBtn) {
      const on = PU.audio.isMusicOn();
      synthBtn.textContent = on ? "Synth: On" : "Synth: Off";
      synthBtn.classList.toggle("on", on);
    }
    const pct = Math.round((PU.S.vol ?? 0.5) * 100);
    const muted = PU.audio.isMuted() || pct === 0;
    if (volSlider) volSlider.value = String(pct);
    if (volPct) volPct.textContent = `${pct}%`;
    if (muteBtn) muteBtn.textContent = muted ? "🔇" : pct < 45 ? "🔉" : "🔊";
  };

  const open = () => {
    const drawer = PU.$("spotify-drawer");
    if (!drawer) return;
    drawer.hidden = false;
    PU.$("btn-spotify")?.classList.add("sp-open");
    render();
  };

  const close = () => {
    const drawer = PU.$("spotify-drawer");
    if (!drawer) return;
    drawer.hidden = true;
    PU.$("btn-spotify")?.classList.remove("sp-open");
  };

  const toggle = () => {
    const drawer = PU.$("spotify-drawer");
    if (!drawer) return;
    if (drawer.hidden) open();
    else close();
  };

  const stepTrack = (delta) => {
    const list = PU.SPOTIFY_TRACKS || [];
    if (!list.length) return;
    const cur = getCurrent();
    const base = cur.index >= 0 ? cur.index : dailyIndex();
    const nextIdx = (base + delta + list.length) % list.length;
    delete PU.S.spotifyCustom;
    PU.S.spotifyPick = { date: todayKey(), index: nextIdx };
    PU.save();
    render();
    PU.toast(`♫ ${list[nextIdx].title} — ${list[nextIdx].artist}`);
    return list[nextIdx];
  };

  const shuffle = () => {
    const list = PU.SPOTIFY_TRACKS || [];
    if (list.length < 2) return;
    const cur = getCurrent();
    let idx = cur.index;
    while (idx === cur.index) idx = Math.floor(Math.random() * list.length);
    delete PU.S.spotifyCustom;
    PU.S.spotifyPick = { date: todayKey(), index: idx };
    PU.save();
    render();
    PU.toast(`🔀 ${list[idx].title} — ${list[idx].artist}`);
    return list[idx];
  };

  const resetToDaily = () => {
    delete PU.S.spotifyCustom;
    delete PU.S.spotifyPick;
    PU.save();
    const cur = getCurrent();
    render();
    PU.toast(`📅 Today's track: ${cur.title} — ${cur.artist}`);
    return cur;
  };

  const setCustomUrl = (raw) => {
    const parsed = parseSpotifyLink(raw);
    if (!parsed) {
      PU.toast("Paste a valid open.spotify.com track/album/playlist link");
      return { ok: false, error: "Invalid Spotify link. Example: https://open.spotify.com/track/..." };
    }
    PU.S.spotifyCustom = {
      type: parsed.type,
      id: parsed.id,
      title: "",
      artist: "",
      vibe: `Custom ${parsed.type} · saved locally`,
    };
    PU.save();
    render();
    PU.toast(`Loaded your Spotify ${parsed.type}!`);
    return { ok: true, item: PU.S.spotifyCustom };
  };

  const wire = () => {
    const drawer = PU.$("spotify-drawer");
    if (!drawer) return;

    PU.$("btn-spotify")?.addEventListener("click", () => {
      PU.audio.click();
      toggle();
    });
    drawer.querySelector("[data-sp-close]")?.addEventListener("click", close);
    drawer.querySelector("[data-sp-enable]")?.addEventListener("click", () => {
      PU.S.spotifyConsent = true;
      PU.save();
      render();
      PU.toast("Spotify embed enabled");
    });
    drawer.querySelector("[data-sp-prev]")?.addEventListener("click", () => stepTrack(-1));
    drawer.querySelector("[data-sp-next]")?.addEventListener("click", () => stepTrack(1));
    drawer.querySelector("[data-sp-shuffle]")?.addEventListener("click", shuffle);
    drawer.querySelector("[data-sp-daily]")?.addEventListener("click", resetToDaily);
    drawer.querySelector("[data-sp-synth]")?.addEventListener("click", () => {
      PU.audio.toggleMusic();
      render();
    });

    const volSlider = drawer.querySelector("[data-sp-vol]");
    volSlider?.addEventListener("input", (e) => {
      const val = Math.max(0, Math.min(100, Number(e.target.value)));
      PU.S.vol = val / 100;
      PU.save();
      if (val > 0 && PU.audio.isMuted()) PU.audio.toggleMute();
      const pctEl = drawer.querySelector("[data-sp-vol-pct]");
      const muteBtn = drawer.querySelector("[data-sp-mute]");
      if (pctEl) pctEl.textContent = `${val}%`;
      if (muteBtn) muteBtn.textContent = val === 0 ? "🔇" : val < 45 ? "🔉" : "🔊";
    });
    drawer.querySelector("[data-sp-mute]")?.addEventListener("click", () => {
      PU.audio.toggleMute();
      render();
    });

    const input = drawer.querySelector("[data-sp-input]");
    const loadBtn = drawer.querySelector("[data-sp-load]");
    const applyInput = () => {
      if (!input) return;
      const res = setCustomUrl(input.value);
      if (res.ok) input.value = "";
    };
    loadBtn?.addEventListener("click", applyInput);
    input?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") applyInput();
    });
  };

  return {
    todayKey,
    parseSpotifyLink,
    getCurrent,
    open,
    close,
    toggle,
    stepTrack,
    shuffle,
    resetToDaily,
    setCustomUrl,
    render,
    wire,
  };
})();
