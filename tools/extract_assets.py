#!/usr/bin/env python3
"""
Extract embedded base64 PNG sprites and JPEG portrait from the original
single-file Pixel Universe index.html into clean files under assets/.

Usage:
    python tools/extract_assets.py [path-to-original-index.html]
"""

from __future__ import annotations

import base64
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_SRC = ROOT.parent / "pixel-universe-orig" / "index.html"


def png_dimensions(data: bytes) -> tuple[int, int]:
    """Read width and height directly from PNG IHDR chunk."""
    if data[:8] != b"\x89PNG\r\n\x1a\n":
        return (0, 0)
    return (
        int.from_bytes(data[16:20], "big"),
        int.from_bytes(data[20:24], "big"),
    )


def extract(src_path: Path) -> None:
    if not src_path.exists():
        raise FileNotFoundError(f"Source file not found: {src_path}")

    html = src_path.read_text(encoding="utf-8")

    sprites_dir = ROOT / "assets" / "sprites"
    sprites_dir.mkdir(parents=True, exist_ok=True)

    # Extract ART dictionary using raw_decode to support chained declarations
    art_match = re.search(r"const ART=", html)
    if not art_match:
        raise ValueError("Could not locate `const ART=` in source HTML.")

    decoder = json.JSONDecoder()
    art, _ = decoder.raw_decode(html, art_match.end())
    manifest: dict[str, dict[str, object]] = {}

    for key, data_uri in art.items():
        if "," not in data_uri:
            continue
        _, b64 = data_uri.split(",", 1)
        raw = base64.b64decode(b64)
        out_file = sprites_dir / f"{key}.png"
        out_file.write_bytes(raw)
        w, h = png_dimensions(raw)
        manifest[key] = {
            "path": f"assets/sprites/{key}.png",
            "width": w,
            "height": h,
            "bytes": len(raw),
        }
        print(f"  [sprite] {key:22s} {w:4d}x{h:<4d} -> {out_file.relative_to(ROOT)} ({len(raw)} bytes)")

    # Extract LAYOUT constant if present
    layout_match = re.search(r"LAYOUT=", html)
    layout_data = []
    if layout_match:
        layout_data, _ = decoder.raw_decode(html, layout_match.end())

    # Extract PHOTO JPEG
    photo_match = re.search(r'const PHOTO="(data:image/jpeg;base64,[^"]+)";', html)
    photo_bytes = 0
    if photo_match:
        _, b64 = photo_match.group(1).split(",", 1)
        raw = base64.b64decode(b64)
        photo_out = ROOT / "assets" / "portrait.jpg"
        photo_out.write_bytes(raw)
        photo_bytes = len(raw)
        print(f"  [photo ] portrait.jpg           -> {photo_out.relative_to(ROOT)} ({photo_bytes} bytes)")

    manifest_out = ROOT / "assets" / "manifest.json"
    manifest_out.write_text(
        json.dumps(
            {
                "spriteCount": len(manifest),
                "sprites": manifest,
                "portrait": "assets/portrait.jpg" if photo_bytes else None,
                "apartmentLayout": layout_data,
            },
            indent=2,
        ),
        encoding="utf-8",
    )
    print(f"\nExtracted {len(manifest)} sprites + portrait. Manifest saved to {manifest_out.relative_to(ROOT)}")


if __name__ == "__main__":
    source = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_SRC
    extract(source)
