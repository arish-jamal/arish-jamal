/* ==========================================================================
   Pixel Universe — AI Art Service (Frontend Client)
   Calls the secure backend endpoint `POST /api/generate-image` (so API keys
   never touch the browser). Falls back gracefully to Pollinations AI public
   no-key demo mode on static hosts (e.g., GitHub Pages).
   ========================================================================== */
window.PU = window.PU || {};

PU.aiArt = (() => {
  const MAX_PROMPT_LENGTH = 400;
  const REQUEST_TIMEOUT_MS = 28000;
  const PIXEL_STYLE_SUFFIX = ", 16-bit pixel art, cyberpunk style";

  const sanitizePrompt = (raw) =>
    String(raw || "")
      .replace(/[\x00-\x1f\x7f]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  const validatePrompt = (raw) => {
    const prompt = sanitizePrompt(raw);
    if (!prompt) {
      return { ok: false, error: "Usage: generate <your image description>" };
    }
    if (prompt.length > MAX_PROMPT_LENGTH) {
      return {
        ok: false,
        error: `Prompt too long (${prompt.length}/${MAX_PROMPT_LENGTH} chars). Keep it concise!`,
      };
    }
    return { ok: true, prompt };
  };

  const applyStyle = (prompt, style) => {
    if (style === "pixel" && !/pixel\s*art/i.test(prompt)) {
      return `${prompt}${PIXEL_STYLE_SUFFIX}`;
    }
    return prompt;
  };

  const buildPollinationsUrl = (finalPrompt) => {
    const seed = Math.floor(Math.random() * 1_000_000_000);
    return `https://image.pollinations.ai/prompt/${encodeURIComponent(finalPrompt)}?width=512&height=512&nologo=true&seed=${seed}`;
  };

  const getStyle = () => (PU.S && PU.S.aiStyle === "pixel" ? "pixel" : "standard");
  const setStyle = (style) => {
    const next = style === "pixel" ? "pixel" : "standard";
    if (PU.S) {
      PU.S.aiStyle = next;
      PU.save();
    }
    return next;
  };

  /* Request image via secure backend endpoint, with graceful static demo fallback */
  const generate = async (rawPrompt, opts = {}) => {
    const check = validatePrompt(rawPrompt);
    if (!check.ok) {
      const err = new Error(check.error);
      err.code = "INVALID_PROMPT";
      throw err;
    }

    const style = opts.style === "pixel" ? "pixel" : getStyle();
    const prompt = check.prompt;
    const finalPrompt = applyStyle(prompt, style);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const res = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, style }),
        signal: controller.signal,
      });

      // On static hosts (GitHub Pages / file://), /api/generate-image won't exist
      if (res.status === 404 || res.status === 405 || res.status === 501) {
        return {
          ok: true,
          imageUrl: buildPollinationsUrl(finalPrompt),
          prompt,
          finalPrompt,
          style,
          provider: "pollinations",
          demo: true,
          note: "Demo mode (Pollinations AI — no backend detected).",
        };
      }

      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok || !data?.imageUrl) {
        if (res.status === 429) {
          throw Object.assign(
            new Error(data?.error || "Rate limit reached. Please wait a moment and try again."),
            { code: "RATE_LIMIT" }
          );
        }
        if (res.status === 400) {
          throw Object.assign(
            new Error(data?.error || "Invalid prompt."),
            { code: "INVALID_PROMPT" }
          );
        }
        throw Object.assign(
          new Error(data?.error || `Generation failed (HTTP ${res.status}).`),
          { code: "UPSTREAM_ERROR" }
        );
      }

      return data;
    } catch (err) {
      if (err?.name === "AbortError") {
        throw Object.assign(
          new Error("Generation timed out. Please try a shorter prompt or retry."),
          { code: "TIMEOUT" }
        );
      }
      if (
        err?.code === "RATE_LIMIT" ||
        err?.code === "INVALID_PROMPT" ||
        err?.code === "UPSTREAM_ERROR"
      ) {
        throw err;
      }
      // Network/CORS failure when running from file:// or pure static host: demo URL
      if (location.protocol === "file:" || err instanceof TypeError) {
        return {
          ok: true,
          imageUrl: buildPollinationsUrl(finalPrompt),
          prompt,
          finalPrompt,
          style,
          provider: "pollinations",
          demo: true,
          note: "Demo mode (Pollinations AI — direct client URL).",
        };
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  };

  /* Preload remote/data image with clean timeout so broken images fail gracefully */
  const preloadImage = (url, timeoutMs = 30000) =>
    new Promise((resolve, reject) => {
      const img = new Image();
      const timer = setTimeout(() => {
        img.src = "";
        reject(new Error("Image took too long to load. Try again or use Offline Build."));
      }, timeoutMs);
      img.onload = () => {
        clearTimeout(timer);
        resolve(img);
      };
      img.onerror = () => {
        clearTimeout(timer);
        reject(new Error("Could not load generated image. Check your connection or retry."));
      };
      img.src = url;
    });

  const slugify = (text) =>
    String(text || "ai-art")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 36) || "ai-art";

  /* Safe download handler for both data URLs and cross-origin URLs */
  const downloadImage = async (imageUrl, prompt) => {
    const filename = `pixel-universe-${slugify(prompt)}.png`;
    if (String(imageUrl).startsWith("data:")) {
      const a = document.createElement("a");
      a.href = imageUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      PU.toast("Downloading PNG…");
      return;
    }
    try {
      const res = await fetch(imageUrl);
      if (!res.ok) throw new Error("Download failed");
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
      PU.toast("Downloaded PNG!");
    } catch (_) {
      window.open(imageUrl, "_blank", "noopener,noreferrer");
      PU.toast("Opened image in new tab to save.");
    }
  };

  const copyPrompt = (prompt) => {
    if (navigator.clipboard?.writeText) {
      return navigator.clipboard.writeText(prompt).then(
        () => PU.toast("Prompt copied!"),
        () => PU.toast("Prompt: " + prompt.slice(0, 40))
      );
    }
    PU.toast("Prompt: " + prompt.slice(0, 40));
  };

  const saveToGallery = (prompt, imageUrl) => {
    PU.saveBuildToGallery(prompt, imageUrl);
    PU.toast("Saved AI art to Gallery!");
  };

  return {
    MAX_PROMPT_LENGTH,
    PIXEL_STYLE_SUFFIX,
    validatePrompt,
    applyStyle,
    getStyle,
    setStyle,
    generate,
    preloadImage,
    downloadImage,
    copyPrompt,
    saveToGallery,
  };
})();
