#!/usr/bin/env python3
"""
Generate animated pixel-art SVG character cards directly from the real
extracted sprite sheets (`player.png`, `s1.png`, `s2.png`, `s3.png`) for
embedding in GitHub's README.md (zero external dependencies — pure stdlib!).

Outputs:
    assets/readme/arish-character.svg   (hero animated interactive-style card)
    assets/readme/arish-cast.svg        (4-character skin lineup)
"""

from __future__ import annotations

import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SPRITES = ROOT / "assets" / "sprites"
OUT_DIR = ROOT / "assets" / "readme"


def read_png_rgba(path: Path) -> tuple[int, int, list[list[tuple[int, int, int, int]]]]:
    """Minimal pure-Python PNG decoder supporting 8-bit RGB/RGBA non-interlaced PNGs."""
    data = path.read_bytes()
    if data[:8] != b"\x89PNG\r\n\x1a\n":
        raise ValueError(f"Not a valid PNG: {path}")

    pos = 8
    width = height = bit_depth = color_type = 0
    idat = bytearray()

    while pos < len(data):
        length = struct.unpack(">I", data[pos : pos + 4])[0]
        ctype = data[pos + 4 : pos + 8]
        chunk = data[pos + 8 : pos + 8 + length]
        pos += 12 + length
        if ctype == b"IHDR":
            width, height, bit_depth, color_type = struct.unpack(">IIBB", chunk[:10])
        elif ctype == b"IDAT":
            idat.extend(chunk)
        elif ctype == b"IEND":
            break

    if bit_depth != 8 or color_type not in (2, 6):
        raise ValueError(f"Unsupported PNG format in {path}: bit_depth={bit_depth}, color_type={color_type}")

    bpp = 4 if color_type == 6 else 3
    stride = width * bpp
    raw = zlib.decompress(bytes(idat))

    def paeth(a: int, b: int, c: int) -> int:
        p = a + b - c
        pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
        if pa <= pb and pa <= pc:
            return a
        return b if pb <= pc else c

    rows_raw: list[bytearray] = []
    idx = 0
    for y in range(height):
        ftype = raw[idx]
        idx += 1
        row = bytearray(raw[idx : idx + stride])
        idx += stride
        prev = rows_raw[y - 1] if y > 0 else bytearray(stride)
        if ftype == 1:  # Sub
            for i in range(bpp, stride):
                row[i] = (row[i] + row[i - bpp]) & 0xFF
        elif ftype == 2:  # Up
            for i in range(stride):
                row[i] = (row[i] + prev[i]) & 0xFF
        elif ftype == 3:  # Average
            for i in range(stride):
                left = row[i - bpp] if i >= bpp else 0
                row[i] = (row[i] + ((left + prev[i]) >> 1)) & 0xFF
        elif ftype == 4:  # Paeth
            for i in range(stride):
                left = row[i - bpp] if i >= bpp else 0
                up_left = prev[i - bpp] if i >= bpp else 0
                row[i] = (row[i] + paeth(left, prev[i], up_left)) & 0xFF
        rows_raw.append(row)

    pixels: list[list[tuple[int, int, int, int]]] = []
    for row in rows_raw:
        line: list[tuple[int, int, int, int]] = []
        for x in range(width):
            o = x * bpp
            r, g, b = row[o], row[o + 1], row[o + 2]
            a = row[o + 3] if bpp == 4 else 255
            line.append((r, g, b, a))
        pixels.append(line)
    return width, height, pixels


def sprite_frame_to_svg_rects(
    pixels: list[list[tuple[int, int, int, int]]],
    fx: int,
    fy: int,
    fw: int = 48,
    fh: int = 48,
    scale: int = 3,
    ox: int = 0,
    oy: int = 0,
) -> str:
    """Convert a sprite frame into run-length-encoded SVG <rect> elements."""
    rects: list[str] = []
    for y in range(fh):
        row = pixels[fy + y]
        x = 0
        while x < fw:
            r, g, b, a = row[fx + x]
            if a < 128:
                x += 1
                continue
            run = 1
            while x + run < fw:
                nr, ng, nb, na = row[fx + x + run]
                if na >= 128 and (nr, ng, nb) == (r, g, b):
                    run += 1
                else:
                    break
            hex_col = f"#{r:02x}{g:02x}{b:02x}"
            rects.append(
                f'<rect x="{ox + x * scale}" y="{oy + y * scale}" width="{run * scale}" height="{scale}" fill="{hex_col}"/>'
            )
            x += run
    return "".join(rects)


def build_hero_svg() -> Path:
    _, _, px = read_png_rgba(SPRITES / "player.png")
    # Idle down frame 0 & frame 1 + walking frame + wave/action frame
    f_idle0 = sprite_frame_to_svg_rects(px, 0, 0, 48, 48, scale=3, ox=0, oy=0)
    f_idle1 = sprite_frame_to_svg_rects(px, 48, 0, 48, 48, scale=3, ox=0, oy=0)
    f_walk0 = sprite_frame_to_svg_rects(px, 0, 4 * 48, 48, 48, scale=3, ox=0, oy=0)
    f_walk1 = sprite_frame_to_svg_rects(px, 96, 4 * 48, 48, 48, scale=3, ox=0, oy=0)

    stars = "".join(
        f'<circle cx="{(i * 97 + 31) % 820}" cy="{(i * 43 + 17) % 150}" r="{1 + (i % 2) * 0.7}" '
        f'fill="{"#8ff0df" if i % 4 == 0 else "#ff9ed2" if i % 5 == 0 else "#eef1ff"}" '
        f'class="star s{i % 3}"/>'
        for i in range(36)
    )

    skyline = "".join(
        f'<rect x="{i * 46}" y="{218 - h}" width="40" height="{h}" fill="{"#15183c" if i % 2 else "#1d1b4a"}"/>'
        f'<rect x="{i * 46}" y="{218 - h}" width="40" height="2" fill="{"#3ee6c4" if i % 3 == 0 else "#ff4fbf" if i % 2 else "#ffc857"}" opacity="0.65"/>'
        for i, h in enumerate([64, 92, 54, 112, 78, 46, 102, 72, 122, 66, 88, 52, 110, 84, 60, 96, 70, 108])
    )

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 260" width="820" height="260" role="img" aria-label="Interactive animated Arish Jamal pixel character">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#090b1f"/>
      <stop offset="55%" stop-color="#141842"/>
      <stop offset="100%" stop-color="#281d54"/>
    </linearGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#171b45"/>
      <stop offset="100%" stop-color="#0b0d24"/>
    </linearGradient>
    <radialGradient id="pedGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#3ee6c4" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#3ee6c4" stop-opacity="0"/>
    </radialGradient>
    <filter id="neonText">
      <feGaussianBlur stdDeviation="2.5" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>

  <style>
    .star {{ animation: twinkle 3.2s ease-in-out infinite; }}
    .s1 {{ animation-delay: 1.1s; }}
    .s2 {{ animation-delay: 2.2s; }}
    @keyframes twinkle {{ 0%, 100% {{ opacity: 0.25; }} 50% {{ opacity: 1; }} }}

    .bob {{ animation: bob 1.8s ease-in-out infinite; transform-origin: 120px 185px; }}
    @keyframes bob {{ 0%, 100% {{ transform: translateY(0px); }} 50% {{ transform: translateY(-5px); }} }}

    .f0, .f1, .f2, .f3 {{ opacity: 0; animation: cycle 1.6s steps(1) infinite; }}
    .f0 {{ animation-delay: 0s; }}
    .f1 {{ animation-delay: 0.4s; }}
    .f2 {{ animation-delay: 0.8s; }}
    .f3 {{ animation-delay: 1.2s; }}
    @keyframes cycle {{ 0% {{ opacity: 1; }} 25% {{ opacity: 0; }} 100% {{ opacity: 0; }} }}

    .msg {{ opacity: 0; animation: talk 12s ease-in-out infinite; }}
    .m1 {{ animation-delay: 0s; }}
    .m2 {{ animation-delay: 4s; }}
    .m3 {{ animation-delay: 8s; }}
    @keyframes talk {{
      0%, 2% {{ opacity: 0; transform: translateY(4px); }}
      6%, 28% {{ opacity: 1; transform: translateY(0px); }}
      33%, 100% {{ opacity: 0; transform: translateY(-4px); }}
    }}

    .pulse {{ animation: pulse 2.4s ease-in-out infinite; }}
    @keyframes pulse {{ 0%, 100% {{ opacity: 0.7; }} 50% {{ opacity: 1; }} }}

    .rain {{ animation: fall 1.3s linear infinite; }}
    @keyframes fall {{ from {{ transform: translateY(-20px); }} to {{ transform: translateY(220px); }} }}

    .cursor {{ animation: blink 1s steps(1) infinite; }}
    @keyframes blink {{ 0%, 50% {{ opacity: 1; }} 51%, 100% {{ opacity: 0; }} }}

    text {{ font-family: 'Space Grotesk', ui-sans-serif, system-ui, sans-serif; }}
    .mono {{ font-family: 'JetBrains Mono', ui-monospace, monospace; }}
  </style>

  <!-- Sky & Frame -->
  <rect width="820" height="260" rx="18" fill="url(#sky)"/>
  {stars}

  <!-- Soft neon moon -->
  <circle cx="744" cy="54" r="24" fill="#ffe6a8" opacity="0.92"/>
  <circle cx="754" cy="48" r="21" fill="#0d1030"/>

  <!-- Skyline -->
  {skyline}

  <!-- Subtle falling rain -->
  <g stroke="#8ff0df" stroke-width="1" opacity="0.22" class="rain">
    <line x1="65" y1="0" x2="65" y2="14"/>
    <line x1="185" y1="40" x2="185" y2="54"/>
    <line x1="340" y1="15" x2="340" y2="29"/>
    <line x1="510" y1="60" x2="510" y2="74"/>
    <line x1="640" y1="22" x2="640" y2="36"/>
    <line x1="775" y1="45" x2="775" y2="59"/>
  </g>

  <!-- Ground -->
  <rect x="0" y="218" width="820" height="42" fill="url(#floor)"/>
  <line x1="0" y1="218" x2="820" y2="218" stroke="#3ee6c4" stroke-width="2" opacity="0.7"/>

  <!-- Glowing pedestal under character -->
  <ellipse cx="122" cy="218" rx="68" ry="14" fill="url(#pedGlow)" class="pulse"/>
  <ellipse cx="122" cy="218" rx="46" ry="7" fill="#090b1f" stroke="#3ee6c4" stroke-width="1.5" opacity="0.85"/>

  <!-- Animated real pixel character (Arish sprite!) -->
  <g class="bob" transform="translate(50, 74)" shape-rendering="crispEdges">
    <g class="f0">{f_idle0}</g>
    <g class="f1">{f_walk0}</g>
    <g class="f2">{f_idle1}</g>
    <g class="f3">{f_walk1}</g>
  </g>

  <!-- Animated Speech Bubble -->
  <g transform="translate(215, 34)">
    <rect x="0" y="0" width="560" height="58" rx="14" fill="#101538" fill-opacity="0.92" stroke="#8b7cf0" stroke-width="1.5"/>
    <polygon points="0,30 -14,38 0,44" fill="#101538" stroke="#8b7cf0" stroke-width="1.5"/>
    <rect x="-1" y="29" width="4" height="16" fill="#101538"/>

    <g class="msg m1">
      <text x="20" y="25" fill="#8ff0df" font-size="13" font-weight="700">ARISH &gt; Hey, welcome to Pixel Universe!</text>
      <text x="20" y="45" fill="#cdd4ff" font-size="13">Click this card to explore my neon city, build pixel art &amp; shoot hoops.</text>
    </g>
    <g class="msg m2">
      <text x="20" y="25" fill="#ff9ed2" font-size="13" font-weight="700">ARISH &gt; Building things, breaking things, learning things.</text>
      <text x="20" y="45" fill="#cdd4ff" font-size="13">Press ~ in the app for the Build Console: pixel art, patterns &amp; ideas.</text>
    </g>
    <g class="msg m3">
      <text x="20" y="25" fill="#ffe6a8" font-size="13" font-weight="700">ARISH &gt; Scroll down to chat with my character dialogue tree!</text>
      <text x="20" y="45" fill="#cdd4ff" font-size="13">Open to internships &amp; freelance — let&apos;s ship something memorable.</text>
    </g>
  </g>

  <!-- Title & Prompt Area -->
  <g transform="translate(215, 114)">
    <text x="0" y="34" fill="#ff9ed2" font-size="36" font-weight="800" filter="url(#neonText)" letter-spacing="1.5">PIXEL UNIVERSE</text>
    <text x="2" y="59" fill="#8ff0df" font-size="15" font-weight="600" class="mono">Arish Jamal · B.Tech CSE (AI/ML) · Developer &amp; Builder</text>
    <rect x="2" y="72" width="218" height="24" rx="12" fill="#7dff8a" fill-opacity="0.14" stroke="#7dff8a" stroke-width="1"/>
    <circle cx="16" cy="84" r="4" fill="#7dff8a" class="pulse"/>
    <text x="27" y="88" fill="#7dff8a" font-size="11" font-weight="700" class="mono">OPEN TO WORK · LAUNCH APP ↗</text>

    <text x="242" y="88" fill="#9da6d6" font-size="12" class="mono">arish@lab:~$ <tspan fill="#7dff8a">build universe</tspan><tspan fill="#7dff8a" class="cursor">_</tspan></text>
  </g>

  <!-- Border glow -->
  <rect x="1" y="1" width="818" height="258" rx="17" fill="none" stroke="#8b7cf0" stroke-width="1.5" opacity="0.7"/>
</svg>
'''
    out = OUT_DIR / "arish-character.svg"
    out.write_text(svg, encoding="utf-8")
    return out


def build_cast_svg() -> Path:
    skins = [
        ("player", "Arish", "#3ee6c4"),
        ("s1", "Ember", "#ff9d6e"),
        ("s2", "Mint", "#7dff8a"),
        ("s3", "Frost", "#5ad1ff"),
    ]
    cards: list[str] = []
    for i, (key, name, color) in enumerate(skins):
        _, _, px = read_png_rgba(SPRITES / f"{key}.png")
        frame = sprite_frame_to_svg_rects(px, 0, 0, 48, 48, scale=2, ox=22, oy=10)
        x = 16 + i * 198
        cards.append(
            f'''<g transform="translate({x}, 14)">
  <rect width="182" height="148" rx="14" fill="#12163b" stroke="{color}" stroke-width="1.5" opacity="0.95"/>
  <ellipse cx="91" cy="108" rx="34" ry="7" fill="{color}" opacity="0.22"/>
  <g class="hop h{i}" shape-rendering="crispEdges" transform="translate(21, 0)">{frame}</g>
  <text x="91" y="132" text-anchor="middle" fill="{color}" font-size="13" font-weight="700" font-family="Space Grotesk, sans-serif">{name}</text>
</g>'''
        )

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 176" width="820" height="176" role="img" aria-label="Playable character skins: Arish, Ember, Mint, Frost">
  <style>
    .hop {{ animation: hop 2.2s ease-in-out infinite; }}
    .h1 {{ animation-delay: 0.35s; }}
    .h2 {{ animation-delay: 0.7s; }}
    .h3 {{ animation-delay: 1.05s; }}
    @keyframes hop {{ 0%, 100% {{ transform: translate(21px, 0px); }} 50% {{ transform: translate(21px, -5px); }} }}
  </style>
  <rect width="820" height="176" rx="16" fill="#090b1f" stroke="#333a78" stroke-width="1.5"/>
  {"".join(cards)}
</svg>
'''
    out = OUT_DIR / "arish-cast.svg"
    out.write_text(svg, encoding="utf-8")
    return out


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    hero = build_hero_svg()
    cast = build_cast_svg()
    print(f"Generated {hero.relative_to(ROOT)} ({hero.stat().st_size:,} bytes)")
    print(f"Generated {cast.relative_to(ROOT)} ({cast.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
