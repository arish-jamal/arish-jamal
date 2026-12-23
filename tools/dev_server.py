#!/usr/bin/env python3
"""
Zero-dependency local preview server + secure AI image endpoint for Pixel Universe.

Serves static files AND handles `POST /api/generate-image` so API keys stored in
a local `.env` file (or environment variables) are NEVER exposed to client code.
If IMAGE_API_KEY is unset, gracefully falls back to Pollinations AI demo mode.

Usage:
    python tools/dev_server.py [port]
"""

from __future__ import annotations

import base64
import functools
import http.server
import json
import os
import random
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MAX_PROMPT_LENGTH = 400
REQUEST_TIMEOUT_SEC = 25
PIXEL_STYLE_SUFFIX = ", 16-bit pixel art, cyberpunk style"


def load_dotenv(path: Path) -> None:
    """Minimal .env parser (never overrides existing environment variables)."""
    if not path.exists():
        return
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = value


def sanitize_prompt(raw: object) -> str:
    if not isinstance(raw, str):
        return ""
    cleaned = re.sub(r"[\x00-\x1f\x7f]", " ", raw)
    return re.sub(r"\s+", " ", cleaned).strip()


def pollinations_payload(final_prompt: str, original_prompt: str, style: str, note: str = "") -> dict:
    seed = random.randint(1, 999_999_999)
    encoded = urllib.parse.quote(final_prompt, safe="")
    return {
        "ok": True,
        "imageUrl": f"https://image.pollinations.ai/prompt/{encoded}?width=512&height=512&nologo=true&seed={seed}",
        "prompt": original_prompt,
        "finalPrompt": final_prompt,
        "style": style,
        "provider": "pollinations",
        "demo": True,
        "note": note or "Demo mode (Pollinations AI, no API key configured).",
    }


def call_openai(final_prompt: str, api_key: str, model: str) -> dict:
    chosen = model or "gpt-image-1"
    body: dict[str, object] = {
        "model": chosen,
        "prompt": final_prompt,
        "size": "1024x1024",
        "n": 1,
    }
    if chosen.startswith("dall-e"):
        body["response_format"] = "b64_json"
    req = urllib.request.Request(
        "https://api.openai.com/v1/images/generations",
        data=json.dumps(body).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {api_key}",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=REQUEST_TIMEOUT_SEC) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    item = (data.get("data") or [{}])[0]
    if item.get("b64_json"):
        return {"imageUrl": f"data:image/png;base64,{item['b64_json']}", "provider": "openai"}
    if item.get("url"):
        return {"imageUrl": item["url"], "provider": "openai"}
    raise RuntimeError("OpenAI returned no image payload.")


def call_huggingface(final_prompt: str, api_key: str, model: str) -> dict:
    chosen = model or "black-forest-labs/FLUX.1-schnell"
    req = urllib.request.Request(
        f"https://api-inference.huggingface.co/models/{chosen}",
        data=json.dumps({"inputs": final_prompt}).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {api_key}",
            "Accept": "image/png",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=REQUEST_TIMEOUT_SEC) as resp:
        mime = resp.headers.get("Content-Type", "image/png")
        b64 = base64.b64encode(resp.read()).decode("ascii")
    return {"imageUrl": f"data:{mime};base64,{b64}", "provider": "huggingface"}


def call_stability(final_prompt: str, api_key: str, model: str) -> dict:
    chosen = model or "core"
    boundary = f"----PixelUniverseBoundary{random.randint(100000, 999999)}"
    parts = [
        f"--{boundary}\r\nContent-Disposition: form-data; name=\"prompt\"\r\n\r\n{final_prompt}\r\n",
        f"--{boundary}\r\nContent-Disposition: form-data; name=\"output_format\"\r\n\r\npng\r\n",
        f"--{boundary}--\r\n",
    ]
    req = urllib.request.Request(
        f"https://api.stability.ai/v2beta/stable-image/generate/{chosen}",
        data="".join(parts).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {api_key}",
            "Accept": "image/*",
            "Content-Type": f"multipart/form-data; boundary={boundary}",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=REQUEST_TIMEOUT_SEC) as resp:
        b64 = base64.b64encode(resp.read()).decode("ascii")
    return {"imageUrl": f"data:image/png;base64,{b64}", "provider": "stability"}


class PixelUniverseHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    def _send_json(self, status: int, payload: dict) -> None:
        raw = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def do_POST(self) -> None:
        if self.path.split("?", 1)[0] != "/api/generate-image":
            self._send_json(404, {"ok": False, "error": "Endpoint not found."})
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            length = 0
        if length <= 0 or length > 16384:
            self._send_json(400, {"ok": False, "error": "Invalid request payload size."})
            return

        try:
            body = json.loads(self.rfile.read(length).decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            self._send_json(400, {"ok": False, "error": "Invalid JSON body."})
            return

        prompt = sanitize_prompt(body.get("prompt"))
        if not prompt:
            self._send_json(400, {"ok": False, "error": "Usage: generate <your image description>"})
            return
        if len(prompt) > MAX_PROMPT_LENGTH:
            self._send_json(
                400,
                {"ok": False, "error": f"Prompt too long ({len(prompt)}/{MAX_PROMPT_LENGTH} chars)."},
            )
            return

        style = "pixel" if body.get("style") == "pixel" else "standard"
        final_prompt = (
            f"{prompt}{PIXEL_STYLE_SUFFIX}"
            if style == "pixel" and "pixel art" not in prompt.lower()
            else prompt
        )

        provider = os.environ.get("IMAGE_PROVIDER", "pollinations").strip().lower()
        api_key = os.environ.get("IMAGE_API_KEY", "").strip()
        model = os.environ.get("IMAGE_MODEL", "").strip()

        if not api_key or provider == "pollinations":
            self._send_json(200, pollinations_payload(final_prompt, prompt, style))
            return

        try:
            if provider == "openai":
                result = call_openai(final_prompt, api_key, model)
            elif provider == "huggingface":
                result = call_huggingface(final_prompt, api_key, model)
            elif provider == "stability":
                result = call_stability(final_prompt, api_key, model)
            else:
                self._send_json(
                    200,
                    pollinations_payload(
                        final_prompt,
                        prompt,
                        style,
                        f'Unknown IMAGE_PROVIDER "{provider}", using demo mode.',
                    ),
                )
                return

            self._send_json(
                200,
                {
                    "ok": True,
                    "imageUrl": result["imageUrl"],
                    "prompt": prompt,
                    "finalPrompt": final_prompt,
                    "style": style,
                    "provider": result["provider"],
                    "demo": False,
                },
            )
        except urllib.error.HTTPError as err:
            if err.code == 429:
                self._send_json(429, {"ok": False, "error": "Rate limit reached. Wait a moment and retry."})
            else:
                self._send_json(502, {"ok": False, "error": f"Upstream API error ({err.code})."})
        except TimeoutError:
            self._send_json(504, {"ok": False, "error": "Image provider timed out. Please try again."})
        except Exception as err:
            self._send_json(502, {"ok": False, "error": str(err)[:160]})


def main() -> None:
    load_dotenv(ROOT / ".env")
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 4173
    provider = os.environ.get("IMAGE_PROVIDER", "pollinations").strip().lower()
    has_key = bool(os.environ.get("IMAGE_API_KEY", "").strip())
    handler = functools.partial(PixelUniverseHandler, directory=str(ROOT))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", port), handler)
    mode = f"{provider} (API key configured)" if has_key and provider != "pollinations" else "pollinations demo (no key required)"
    print(f"Pixel Universe running at http://127.0.0.1:{port}")
    print(f"POST /api/generate-image -> {mode}")
    print("Press Ctrl+C to stop.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")
        server.server_close()


if __name__ == "__main__":
    main()
