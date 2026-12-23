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
    <rect x="2" y="72" width="268" height="24" rx="12" fill="#ffc857" fill-opacity="0.14" stroke="#ffc857" stroke-width="1"/>
    <circle cx="16" cy="84" r="4" fill="#ffc857" class="pulse"/>
    <text x="27" y="88" fill="#ffe6a8" font-size="11" font-weight="700" class="mono">LOOKING FOR OPPORTUNITIES · PLAY ↗</text>

    <text x="284" y="88" fill="#9da6d6" font-size="12" class="mono">ar1sh@lab:~$ <tspan fill="#00f5d4">build</tspan><tspan fill="#ff2a85" class="cursor">_</tspan></text>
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


def build_matrix_svg() -> Path:
    """Generate a compact animated cyberpunk Matrix rain + terminal status strip."""
    glyphs = "01アイウネオンAR1SH>_*+#"
    cols_svg: list[str] = []
    for i in range(41):
        x = i * 20 + 6
        dur = 2.6 + (i % 5) * 0.55
        delay = -((i * 0.37) % dur)
        color = "#00f5d4" if i % 4 == 0 else "#9d4edd" if i % 6 == 0 else "#ff2a85" if i % 9 == 0 else "#7dff8a"
        chars = "".join(
            f'<tspan x="{x}" dy="13">{glyphs[(i * 7 + j * 3) % len(glyphs)]}</tspan>'
            for j in range(9)
        )
        cols_svg.append(
            f'<text class="col" x="{x}" y="-110" fill="{color}" opacity="{0.22 + (i % 4) * 0.14:.2f}" '
            f'style="animation-duration:{dur:.2f}s;animation-delay:{delay:.2f}s">{chars}</text>'
        )

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 124" width="820" height="124" role="img" aria-label="Animated Matrix rain terminal strip">
  <defs>
    <linearGradient id="mbg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#050714"/>
      <stop offset="50%" stop-color="#0b0e1a"/>
      <stop offset="100%" stop-color="#120c29"/>
    </linearGradient>
    <linearGradient id="scan" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#00f5d4" stop-opacity="0"/>
      <stop offset="50%" stop-color="#00f5d4" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#00f5d4" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="round">
      <rect width="820" height="124" rx="14"/>
    </clipPath>
  </defs>
  <style>
    text {{ font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 11px; }}
    .col {{ animation: drop linear infinite; }}
    @keyframes drop {{
      from {{ transform: translateY(-20px); }}
      to   {{ transform: translateY(250px); }}
    }}
    .sweep {{ animation: sweep 3.6s ease-in-out infinite; }}
    @keyframes sweep {{
      0%, 100% {{ transform: translateY(-40px); }}
      50%      {{ transform: translateY(130px); }}
    }}
    .blink {{ animation: blink 1s steps(1) infinite; }}
    @keyframes blink {{ 0%, 50% {{ opacity: 1; }} 51%, 100% {{ opacity: 0; }} }}
    .glow {{ animation: glow 2.8s ease-in-out infinite; }}
    @keyframes glow {{ 0%, 100% {{ opacity: 0.75; }} 50% {{ opacity: 1; }} }}
  </style>

  <g clip-path="url(#round)">
    <rect width="820" height="124" fill="url(#mbg)"/>
    {"".join(cols_svg)}

    <!-- Center dark frosted terminal chip -->
    <rect x="130" y="24" width="560" height="76" rx="12" fill="#070a18" fill-opacity="0.88" stroke="#9d4edd" stroke-width="1.4"/>
    <circle cx="152" cy="40" r="3.5" fill="#ff2a85"/>
    <circle cx="164" cy="40" r="3.5" fill="#ffc857"/>
    <circle cx="176" cy="40" r="3.5" fill="#00f5d4"/>
    <text x="192" y="44" fill="#9da6d6" font-size="10">pixel-universe // shell</text>

    <text x="152" y="68" fill="#00f5d4" font-size="13" font-weight="700" class="glow">ar1sh@lab:~$ <tspan fill="#eef1ff">generate neon city in pixel rain</tspan><tspan fill="#ff2a85" class="blink">█</tspan></text>
    <text x="152" y="88" fill="#82f0aa" font-size="11">● 2D RPG World   ·   AI Art Console   ·   Spotify Daily   ·   Pixel Studio</text>

    <!-- Subtle scanline sweep -->
    <rect x="0" y="0" width="820" height="28" fill="url(#scan)" class="sweep"/>
  </g>

  <rect x="1" y="1" width="818" height="122" rx="13" fill="none" stroke="#00f5d4" stroke-width="1.2" opacity="0.45"/>
</svg>
'''
    out = OUT_DIR / "arish-matrix.svg"
    out.write_text(svg, encoding="utf-8")
    return out


def build_divider_svg() -> Path:
    """Generate a minimalist glowing pixel divider bar."""
    blocks = "".join(
        f'<rect x="{i * 22 + 12}" y="6" width="12" height="4" rx="1" '
        f'fill="{"#00f5d4" if i % 3 == 0 else "#ff2a85" if i % 3 == 1 else "#9d4edd"}" '
        f'class="p p{i % 4}"/>'
        for i in range(36)
    )
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 16" width="820" height="16" role="img" aria-label="Neon pixel divider">
  <style>
    .p {{ animation: pulse 2.2s ease-in-out infinite; }}
    .p1 {{ animation-delay: 0.4s; }}
    .p2 {{ animation-delay: 0.8s; }}
    .p3 {{ animation-delay: 1.2s; }}
    @keyframes pulse {{ 0%, 100% {{ opacity: 0.25; }} 50% {{ opacity: 1; }} }}
  </style>
  <line x1="0" y1="8" x2="820" y2="8" stroke="#2c3366" stroke-width="1"/>
  {blocks}
</svg>
'''
    out = OUT_DIR / "arish-divider.svg"
    out.write_text(svg, encoding="utf-8")
    return out


def build_matrix_city_svg() -> Path:
    """Generate an epic animated Matrix-rain cyberpunk city skyline + synth grid."""
    glyphs = "01アイウエオネオンAR1SH▓▒░#*"
    rain_cols: list[str] = []
    for i in range(54):
        x = i * 15 + 4
        dur = 2.4 + (i % 6) * 0.45
        delay = -((i * 0.41) % dur)
        col = "#00f5d4" if i % 4 == 0 else "#7dff8a" if i % 3 == 0 else "#9d4edd" if i % 5 == 0 else "#ff2a85"
        chars = "".join(
            f'<tspan x="{x}" dy="12">{glyphs[(i * 5 + j * 3) % len(glyphs)]}</tspan>'
            for j in range(11)
        )
        rain_cols.append(
            f'<text class="drop" x="{x}" y="-130" fill="{col}" opacity="{0.16 + (i % 4) * 0.1:.2f}" '
            f'style="animation-duration:{dur:.2f}s;animation-delay:{delay:.2f}s">{chars}</text>'
        )

    # Multi-layer skyline buildings with flickering neon pixel windows
    buildings: list[str] = []
    heights = [78, 128, 94, 152, 68, 118, 166, 98, 138, 86, 156, 112, 74, 144, 102, 160, 88, 124, 96, 140, 72]
    for i, h in enumerate(heights):
        bx = i * 40 - 4
        by = 204 - h
        trim = "#00f5d4" if i % 3 == 0 else "#ff2a85" if i % 3 == 1 else "#9d4edd"
        fill = "#0c1028" if i % 2 == 0 else "#121536"
        buildings.append(f'<rect x="{bx}" y="{by}" width="36" height="{h}" fill="{fill}"/>')
        buildings.append(f'<rect x="{bx}" y="{by}" width="36" height="2" fill="{trim}" opacity="0.85"/>')
        if i % 4 == 1:
            buildings.append(f'<rect x="{bx + 17}" y="{by - 18}" width="2" height="18" fill="{trim}"/>')
            buildings.append(f'<circle cx="{bx + 18}" cy="{by - 20}" r="2.5" fill="#ff2a85" class="blink"/>')
        # Pixel windows
        for wy in range(by + 10, 198, 12):
            for wx in range(bx + 6, bx + 30, 9):
                if (wx * 7 + wy * 3 + i * 11) % 5 != 0:
                    wcol = "#ffe6a8" if (wx + wy) % 3 == 0 else "#00f5d4" if (wx + i) % 4 == 0 else "#ff9ed2"
                    cls = "win w1" if (wx + wy + i) % 7 == 0 else "win w2" if (wx + wy) % 11 == 0 else ""
                    buildings.append(f'<rect x="{wx}" y="{wy}" width="4" height="6" fill="{wcol}" opacity="0.82" class="{cls}"/>')

    # Synthwave perspective grid floor
    grid_lines: list[str] = []
    for k in range(1, 8):
        y = 204 + int((k ** 1.45) * 4.7)
        if y < 278:
            grid_lines.append(f'<line x1="0" y1="{y}" x2="820" y2="{y}" stroke="#ff2a85" stroke-width="1" opacity="{0.25 + k * 0.08:.2f}"/>')
    for x_top in range(40, 820, 48):
        dx = (x_top - 410) * 2.5
        grid_lines.append(f'<line x1="{x_top}" y1="204" x2="{410 + dx:.0f}" y2="280" stroke="#00f5d4" stroke-width="1" opacity="0.32"/>')

    # Striped retro neon sun
    sun_slices = "".join(
        f'<rect x="310" y="{54 + s * 10}" width="200" height="{6 - min(4, s // 2)}" fill="url(#sunGrad)" opacity="{1 - s * 0.05:.2f}"/>'
        for s in range(10)
    )

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 280" width="820" height="280" role="img" aria-label="Animated Matrix cyberpunk city skyline">
  <defs>
    <linearGradient id="csky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#050714"/>
      <stop offset="55%" stop-color="#110e2e"/>
      <stop offset="100%" stop-color="#2a124a"/>
    </linearGradient>
    <linearGradient id="sunGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#ffe6a8"/>
      <stop offset="50%" stop-color="#ff2a85"/>
      <stop offset="100%" stop-color="#9d4edd"/>
    </linearGradient>
    <clipPath id="sunClip"><circle cx="410" cy="112" r="68"/></clipPath>
    <clipPath id="cityRound"><rect width="820" height="280" rx="16"/></clipPath>
  </defs>
  <style>
    text {{ font-family: 'JetBrains Mono', ui-monospace, monospace; font-size: 10px; }}
    .drop {{ animation: fall linear infinite; }}
    @keyframes fall {{ from {{ transform: translateY(-20px); }} to {{ transform: translateY(340px); }} }}
    .blink {{ animation: blink 1.4s steps(1) infinite; }}
    @keyframes blink {{ 0%, 55% {{ opacity: 1; }} 56%, 100% {{ opacity: 0.15; }} }}
    .win {{ animation: flicker 3.2s ease-in-out infinite; }}
    .w2 {{ animation-delay: 1.5s; }}
    @keyframes flicker {{ 0%, 100% {{ opacity: 0.85; }} 45% {{ opacity: 0.15; }} 50% {{ opacity: 0.95; }} }}
    .packet {{ animation: zip 4.5s linear infinite; }}
    .pk2 {{ animation-delay: 2.2s; animation-direction: reverse; }}
    @keyframes zip {{ from {{ transform: translateX(-60px); }} to {{ transform: translateX(880px); }} }}
  </style>

  <g clip-path="url(#cityRound)">
    <rect width="820" height="280" fill="url(#csky)"/>
    {"".join(rain_cols)}

    <!-- Retro Matrix Sun -->
    <g clip-path="url(#sunClip)">{sun_slices}</g>

    <!-- Skyline -->
    {"".join(buildings)}

    <!-- Flying neon data packets -->
    <g class="packet"><rect x="0" y="72" width="26" height="3" rx="1.5" fill="#00f5d4"/><rect x="-18" y="73" width="16" height="1" fill="#00f5d4" opacity="0.45"/></g>
    <g class="packet pk2"><rect x="0" y="138" width="20" height="3" rx="1.5" fill="#ff2a85"/><rect x="22" y="139" width="14" height="1" fill="#ff2a85" opacity="0.45"/></g>

    <!-- Floor horizon -->
    <rect x="0" y="204" width="820" height="76" fill="#080719"/>
    <line x1="0" y1="204" x2="820" y2="204" stroke="#00f5d4" stroke-width="2" opacity="0.85"/>
    {"".join(grid_lines)}

    <!-- Subtle terminal watermark -->
    <rect x="210" y="232" width="400" height="30" rx="15" fill="#070a18" fill-opacity="0.85" stroke="#00f5d4" stroke-width="1"/>
    <text x="410" y="251" text-anchor="middle" fill="#00f5d4" font-size="11.5" font-weight="700" letter-spacing="1.4">// NEON DISTRICT · 2026 · AR1SH</text>
  </g>
  <rect x="1" y="1" width="818" height="278" rx="15" fill="none" stroke="#9d4edd" stroke-width="1.5" opacity="0.65"/>
</svg>
'''
    out = OUT_DIR / "arish-matrix-city.svg"
    out.write_text(svg, encoding="utf-8")
    return out


def build_matrix_art_svg() -> Path:
    """Generate a 3-panel glowing Matrix ASCII / pixel-glitch art gallery SVG."""
    cat_art = [
        "  /\\_/\\   ",
        " ( o.o )  ",
        "  > ^ <   ",
        " /|▓▒▓|\\  ",
        "(_|   |_) ",
        "  |_|_|   ",
    ]
    core_art = [
        "   ▄█▄    ",
        " ▄█████▄  ",
        "██▒ 1 ▒██ ",
        "██░ 0 ░██ ",
        " ▀█████▀  ",
        "   ▀█▀    ",
    ]
    bot_art = [
        "   [|]    ",
        " ╔═════╗  ",
        " ║ ◉ ◉ ║  ",
        " ║ ▀▀▀ ║  ",
        " ╚═╦═╦═╝  ",
        "  ▄╝ ╚▄   ",
    ]

    def panel_lines(rows: list[str], x0: int, y0: int, color: str) -> str:
        import html as _html
        return "".join(
            f'<text x="{x0}" y="{y0 + i * 20}" fill="{color}" font-size="16" font-weight="700" xml:space="preserve">{_html.escape(row)}</text>'
            for i, row in enumerate(rows)
        )

    bg_noise = "".join(
        f'<text x="{(i * 53 + 14) % 800}" y="{(i * 29 + 20) % 210}" fill="{"#00f5d4" if i % 3 == 0 else "#9d4edd"}" opacity="0.12" font-size="10">{"01" if i % 2 else "10"}</text>'
        for i in range(46)
    )

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 228" width="820" height="228" role="img" aria-label="Matrix ASCII pixel art trio: Cyber Cat, AI Core, Neon Bot">
  <style>
    text {{ font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Consolas, monospace; }}
    .glitch {{ animation: glitch 3.8s infinite; }}
    .g2 {{ animation-delay: 1.2s; }}
    .g3 {{ animation-delay: 2.3s; }}
    @keyframes glitch {{
      0%, 88%, 100% {{ transform: translate(0px, 0px); opacity: 1; }}
      90% {{ transform: translate(-2px, 0px); opacity: 0.85; }}
      92% {{ transform: translate(2px, -1px); opacity: 0.95; }}
      95% {{ transform: translate(0px, 0px); opacity: 1; }}
    }}
    .pulseCore {{ animation: pulseCore 2.2s ease-in-out infinite; }}
    @keyframes pulseCore {{ 0%, 100% {{ opacity: 0.35; }} 50% {{ opacity: 0.85; }} }}
    .blink {{ animation: blink 1.1s steps(1) infinite; }}
    @keyframes blink {{ 0%, 50% {{ opacity: 1; }} 51%, 100% {{ opacity: 0; }} }}
  </style>

  <rect width="820" height="228" rx="16" fill="#070a18" stroke="#333a78" stroke-width="1.5"/>
  {bg_noise}

  <!-- Panel 1: Cyber Cat -->
  <g transform="translate(18, 18)">
    <rect width="248" height="192" rx="12" fill="#0b0e1a" stroke="#00f5d4" stroke-width="1.4"/>
    <text x="16" y="24" fill="#00f5d4" font-size="11" font-weight="700">[01] CYBER_CAT.exe</text>
    <line x1="12" y1="34" x2="236" y2="34" stroke="#00f5d4" opacity="0.25"/>
    <g class="glitch" opacity="0.32">{panel_lines(cat_art, 74, 62, "#ff2a85")}</g>
    <g class="glitch">{panel_lines(cat_art, 72, 62, "#00f5d4")}</g>
    <text x="124" y="178" text-anchor="middle" fill="#82f0aa" font-size="10.5">status: purring in 01s</text>
  </g>

  <!-- Panel 2: AI Core -->
  <g transform="translate(286, 18)">
    <rect width="248" height="192" rx="12" fill="#0b0e1a" stroke="#9d4edd" stroke-width="1.4"/>
    <text x="16" y="24" fill="#c792ff" font-size="11" font-weight="700">[02] NEURAL_CORE.ai</text>
    <line x1="12" y1="34" x2="236" y2="34" stroke="#9d4edd" opacity="0.25"/>
    <circle cx="124" cy="108" r="56" fill="none" stroke="#9d4edd" stroke-width="1.2" stroke-dasharray="6 5" class="pulseCore"/>
    <circle cx="124" cy="108" r="44" fill="none" stroke="#00f5d4" stroke-width="1" stroke-dasharray="3 4" class="pulseCore"/>
    <g class="glitch g2" opacity="0.35">{panel_lines(core_art, 74, 62, "#00f5d4")}</g>
    <g class="glitch g2">{panel_lines(core_art, 72, 62, "#e0b3ff")}</g>
    <text x="124" y="178" text-anchor="middle" fill="#ffe6a8" font-size="10.5">track: B.Tech CSE (AI/ML)<tspan class="blink">_</tspan></text>
  </g>

  <!-- Panel 3: Arcade Bot -->
  <g transform="translate(554, 18)">
    <rect width="248" height="192" rx="12" fill="#0b0e1a" stroke="#ff2a85" stroke-width="1.4"/>
    <text x="16" y="24" fill="#ff9ed2" font-size="11" font-weight="700">[03] ARCADE_BOT.bin</text>
    <line x1="12" y1="34" x2="236" y2="34" stroke="#ff2a85" opacity="0.25"/>
    <g class="glitch g3" opacity="0.35">{panel_lines(bot_art, 74, 62, "#00f5d4")}</g>
    <g class="glitch g3">{panel_lines(bot_art, 72, 62, "#ff2a85")}</g>
    <text x="124" y="178" text-anchor="middle" fill="#ff9ed2" font-size="10.5">mode: building &amp; shipping</text>
  </g>
</svg>
'''
    out = OUT_DIR / "arish-matrix-art.svg"
    out.write_text(svg, encoding="utf-8")
    return out


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    hero = build_hero_svg()
    cast = build_cast_svg()
    matrix = build_matrix_svg()
    city = build_matrix_city_svg()
    art = build_matrix_art_svg()
    divider = build_divider_svg()
    print(f"Generated {hero.relative_to(ROOT)} ({hero.stat().st_size:,} bytes)")
    print(f"Generated {cast.relative_to(ROOT)} ({cast.stat().st_size:,} bytes)")
    print(f"Generated {matrix.relative_to(ROOT)} ({matrix.stat().st_size:,} bytes)")
    print(f"Generated {city.relative_to(ROOT)} ({city.stat().st_size:,} bytes)")
    print(f"Generated {art.relative_to(ROOT)} ({art.stat().st_size:,} bytes)")
    print(f"Generated {divider.relative_to(ROOT)} ({divider.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
