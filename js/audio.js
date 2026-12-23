/* ==========================================================================
   Pixel Universe — Web Audio Ambient Synth & Sound Effects
   ========================================================================== */
window.PU = window.PU || {};

PU.audio = (() => {
  let ctx = null;
  let mute = false;
  let musicOn = true;
  let step = 0;
  let customAudio = null;

  // Chill cyberpunk lo-fi arpeggio (Hz)
  const MELODY = [220, 0, 329.6, 261.6, 0, 392, 329.6, 0, 174.6, 0, 261.6, 220, 0, 329.6, 293.7, 0];
  const BASS   = [110, 0, 0, 0, 130.8, 0, 0, 0, 87.3, 0, 0, 0, 98, 0, 0, 0];

  const unlock = () => {
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ctx = new AC();
      }
      if (ctx && ctx.state === "suspended") ctx.resume();
    } catch (_) {}
  };

  const beep = (freq, dur = 0.08, type = "square", vol = 0.05, endFreq = freq) => {
    if (!ctx || mute) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime;
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, freq), t);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur);
      gain.gain.setValueAtTime(Math.max(0.0005, vol), t);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur);
    } catch (_) {}
  };

  const jingle = () => {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
      setTimeout(() => beep(f, 0.14, "triangle", 0.06), i * 85)
    );
  };

  const click = () => beep(640, 0.04, "triangle", 0.04);

  const syncButtonUI = () => {
    const btn = document.getElementById("btn-music");
    if (!btn) return;
    btn.classList.toggle("playing", musicOn && !mute);
    btn.setAttribute("aria-pressed", String(musicOn));
    btn.dataset.tip = musicOn ? "Music: On (M)" : "Music: Off (M)";
  };

  const toggleMusic = () => {
    musicOn = !musicOn;
    syncButtonUI();
    return musicOn;
  };

  const toggleMute = () => {
    mute = !mute;
    syncButtonUI();
    return mute;
  };

  const startLoop = () => {
    if (PU.CONFIG.MUSIC_URL) {
      customAudio = new Audio(PU.CONFIG.MUSIC_URL);
      customAudio.loop = true;
      setInterval(() => {
        if (!customAudio) return;
        customAudio.volume = PU.S.vol ?? 0.5;
        const siteHidden = document.getElementById("site")?.hidden !== false;
        if (musicOn && !mute && ctx && siteHidden) {
          customAudio.play().catch(() => {});
        } else {
          customAudio.pause();
        }
      }, 450);
      return;
    }

    setInterval(() => {
      const siteHidden = document.getElementById("site")?.hidden !== false;
      if (!musicOn || mute || !siteHidden) return;
      const v = PU.S.vol ?? 0.5;
      if (v <= 0) return;
      const idx = step++ % MELODY.length;
      if (MELODY[idx]) beep(MELODY[idx], 0.28, "triangle", 0.045 * v);
      if (BASS[idx]) beep(BASS[idx], 0.42, "sine", 0.05 * v);
    }, 260);
  };

  addEventListener("pointerdown", unlock, { passive: true });
  addEventListener("keydown", unlock, { passive: true });

  return {
    unlock,
    beep,
    jingle,
    click,
    toggleMusic,
    toggleMute,
    syncButtonUI,
    startLoop,
    isMusicOn: () => musicOn,
    isMuted: () => mute,
    isUnlocked: () => Boolean(ctx),
  };
})();
