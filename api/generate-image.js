/**
 * Pixel Universe — Serverless AI Image Generation Endpoint
 * Route: POST /api/generate-image
 *
 * Compatible with Vercel Functions, Netlify Functions (via Node adapter),
 * and easily adaptable to Next.js App Router (`app/api/generate-image/route.ts`).
 *
 * Environment variables (server-side ONLY — never exposed to the browser):
 *   IMAGE_PROVIDER  "openai" | "huggingface" | "stability" | "pollinations"
 *   IMAGE_API_KEY   Secret API key for the chosen provider (optional)
 *   IMAGE_MODEL     Optional model name override
 */

const MAX_PROMPT_LENGTH = 400;
const REQUEST_TIMEOUT_MS = 25000;
const PIXEL_STYLE_SUFFIX = ", 16-bit pixel art, cyberpunk style";

function sanitizePrompt(raw) {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function buildPollinationsResponse(finalPrompt, originalPrompt, style, reason) {
  const seed = Math.floor(Math.random() * 1_000_000_000);
  const encoded = encodeURIComponent(finalPrompt);
  return {
    ok: true,
    imageUrl: `https://image.pollinations.ai/prompt/${encoded}?width=512&height=512&nologo=true&seed=${seed}`,
    prompt: originalPrompt,
    finalPrompt,
    style,
    provider: "pollinations",
    demo: true,
    note: reason || "Demo mode (Pollinations AI, no API key configured).",
  };
}

async function fetchWithTimeout(url, options) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function generateWithOpenAI(finalPrompt, apiKey, model) {
  const chosenModel = model || "gpt-image-1";
  const body = {
    model: chosenModel,
    prompt: finalPrompt,
    size: "1024x1024",
    n: 1,
  };
  if (chosenModel.startsWith("dall-e")) {
    body.response_format = "b64_json";
  }
  const res = await fetchWithTimeout("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.error?.message || `OpenAI API error (${res.status})`);
    err.status = res.status;
    throw err;
  }
  const item = data?.data?.[0];
  if (item?.b64_json) {
    return { imageUrl: `data:image/png;base64,${item.b64_json}`, provider: "openai" };
  }
  if (item?.url) {
    return { imageUrl: item.url, provider: "openai" };
  }
  throw new Error("OpenAI returned no image payload.");
}

async function generateWithHuggingFace(finalPrompt, apiKey, model) {
  const chosenModel = model || "black-forest-labs/FLUX.1-schnell";
  const res = await fetchWithTimeout(
    `https://api-inference.huggingface.co/models/${chosenModel}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        Accept: "image/png",
      },
      body: JSON.stringify({ inputs: finalPrompt }),
    }
  );
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    const err = new Error(`Hugging Face API error (${res.status}): ${text.slice(0, 140)}`);
    err.status = res.status;
    throw err;
  }
  const buffer = Buffer.from(await res.arrayBuffer());
  const mime = res.headers.get("content-type") || "image/png";
  return {
    imageUrl: `data:${mime};base64,${buffer.toString("base64")}`,
    provider: "huggingface",
  };
}

async function generateWithStability(finalPrompt, apiKey, model) {
  const endpoint = model || "core";
  const form = new FormData();
  form.append("prompt", finalPrompt);
  form.append("output_format", "png");

  const res = await fetchWithTimeout(
    `https://api.stability.ai/v2beta/stable-image/generate/${endpoint}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: "image/*",
      },
      body: form,
    }
  );
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    const err = new Error(`Stability API error (${res.status}): ${text.slice(0, 140)}`);
    err.status = res.status;
    throw err;
  }
  const buffer = Buffer.from(await res.arrayBuffer());
  return {
    imageUrl: `data:image/png;base64,${buffer.toString("base64")}`,
    provider: "stability",
  };
}

export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.statusCode = 405;
    res.end(JSON.stringify({ ok: false, error: "Method not allowed. Use POST." }));
    return;
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      res.statusCode = 400;
      res.end(JSON.stringify({ ok: false, error: "Invalid JSON body." }));
      return;
    }
  }

  const prompt = sanitizePrompt(body?.prompt);
  if (!prompt) {
    res.statusCode = 400;
    res.end(JSON.stringify({ ok: false, error: "Usage: generate <your image description>" }));
    return;
  }
  if (prompt.length > MAX_PROMPT_LENGTH) {
    res.statusCode = 400;
    res.end(
      JSON.stringify({
        ok: false,
        error: `Prompt too long (${prompt.length}/${MAX_PROMPT_LENGTH} chars).`,
      })
    );
    return;
  }

  const style = body?.style === "pixel" ? "pixel" : "standard";
  const finalPrompt =
    style === "pixel" && !/pixel\s*art/i.test(prompt)
      ? `${prompt}${PIXEL_STYLE_SUFFIX}`
      : prompt;

  const provider = String(process.env.IMAGE_PROVIDER || "pollinations").trim().toLowerCase();
  const apiKey = String(process.env.IMAGE_API_KEY || "").trim();
  const model = String(process.env.IMAGE_MODEL || "").trim();

  if (!apiKey || provider === "pollinations") {
    res.statusCode = 200;
    res.end(JSON.stringify(buildPollinationsResponse(finalPrompt, prompt, style)));
    return;
  }

  try {
    let result;
    if (provider === "openai") {
      result = await generateWithOpenAI(finalPrompt, apiKey, model);
    } else if (provider === "huggingface") {
      result = await generateWithHuggingFace(finalPrompt, apiKey, model);
    } else if (provider === "stability") {
      result = await generateWithStability(finalPrompt, apiKey, model);
    } else {
      res.statusCode = 200;
      res.end(
        JSON.stringify(
          buildPollinationsResponse(
            finalPrompt,
            prompt,
            style,
            `Unknown IMAGE_PROVIDER "${provider}", using demo mode.`
          )
        )
      );
      return;
    }

    res.statusCode = 200;
    res.end(
      JSON.stringify({
        ok: true,
        imageUrl: result.imageUrl,
        prompt,
        finalPrompt,
        style,
        provider: result.provider,
        demo: false,
      })
    );
  } catch (err) {
    if (err?.name === "AbortError") {
      res.statusCode = 504;
      res.end(JSON.stringify({ ok: false, error: "Image provider timed out. Please try again." }));
      return;
    }
    const status = err?.status === 429 ? 429 : 502;
    const message =
      status === 429
        ? "Rate limit reached. Please wait a moment and try again."
        : String(err?.message || "Image generation failed.").slice(0, 180);
    res.statusCode = status;
    res.end(JSON.stringify({ ok: false, error: message }));
  }
}
