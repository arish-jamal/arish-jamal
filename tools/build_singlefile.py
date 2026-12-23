#!/usr/bin/env python3
"""
Optional single-file bundler for Pixel Universe.
Inlines CSS, JS, and assets into dist/index.html for offline single-file sharing.

Usage:
    python tools/build_singlefile.py
"""

from __future__ import annotations

import base64
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"


def inline_asset(path: Path, mime: str) -> str:
    b64 = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{b64}"


def build() -> None:
    html = (ROOT / "index.html").read_text(encoding="utf-8")

    # Inline CSS stylesheets
    def replace_css(match: re.Match[str]) -> str:
        css_path = ROOT / match.group(1)
        return f"<style>\n{css_path.read_text(encoding='utf-8')}\n</style>"

    html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', replace_css, html)

    # Inline JS scripts and rewrite sprite/portrait paths inside JS to data URIs
    sprite_map = {
        f"assets/sprites/{p.name}": inline_asset(p, "image/png")
        for p in (ROOT / "assets" / "sprites").glob("*.png")
    }
    portrait_uri = inline_asset(ROOT / "assets" / "portrait.jpg", "image/jpeg")

    def replace_js(match: re.Match[str]) -> str:
        js_path = ROOT / match.group(1)
        code = js_path.read_text(encoding="utf-8")
        if js_path.name == "assets.js":
            code = code.replace('"assets/portrait.jpg"', f'"{portrait_uri}"')
            code = code.replace(
                "img.src = `assets/sprites/${key}.png`;",
                "img.src = (window.__PU_INLINE_SPRITES && window.__PU_INLINE_SPRITES[key]) || `assets/sprites/${key}.png`;",
            )
            inline_json = ",".join(
                f'"{Path(k).stem}":"{v}"' for k, v in sprite_map.items()
            )
            code = f"window.__PU_INLINE_SPRITES = {{{inline_json}}};\n" + code
        return f"<script>\n{code}\n</script>"

    html = re.sub(r'<script defer src="([^"]+)"></script>', replace_js, html)

    DIST.mkdir(parents=True, exist_ok=True)
    out = DIST / "index.html"
    out.write_text(html, encoding="utf-8")
    print(f"Built standalone bundle -> {out.relative_to(ROOT)} ({out.stat().st_size:,} bytes)")


if __name__ == "__main__":
    build()
