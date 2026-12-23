#!/usr/bin/env python3
"""
Generate 100% original Pixel-Art + LED Dot-Matrix SVG artwork for Arish Jamal's
README.md — matching Pixel Universe's midnight-blue, teal, neon purple, magenta,
and gold theme with animated LED dots, pixel sprites, and interactive-feel UI.

Pure Python stdlib (zero external dependencies).

Outputs under assets/readme/:
    ar1sh-matrix-banner.svg   Giant LED dot-matrix "AR1SH" billboard + animated sprite
    ar1sh-console-art.svg     Split terminal + 16x16 LED pixel samurai cat display
    ar1sh-district-map.svg    Top-down Neon District blueprint map with moving cars
    ar1sh-pixel-pulse.svg     Animated dot-matrix neon equalizer / build pulse strip
"""

from __future__ import annotations

import math
import random
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "assets" / "readme"

sys.path.insert(0, str(ROOT / "tools"))
import generate_readme_svg as sprite_gen  # noqa: E402

BG = "#070a18"
PANEL = "#0b0e1a"
OFF_DOT = "#151c38"
TEAL = "#00f5d4"
GREEN = "#82f0aa"
PURPLE = "#9d4edd"
PURPLE_SOFT = "#c792ff"
MAGENTA = "#ff2a85"
PINK_SOFT = "#ff9ed2"
GOLD = "#ffc857"
BLUE = "#5ad1ff"
TEXT = "#eef1ff"
MUTED = "#8d96be"

FONT_5X7 = {
    "A": ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
    "R": ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
    "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
    "S": ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
    "H": ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
}


def build_led_banner() -> Path:
    rng = random.Random(77)
    pitch = 14
    cols = 59
    rows = 16
    ox, oy = 20, 18

    # Build lit pixel coordinate map for "AR1SH" centered inside the LED grid
    lit: dict[tuple[int, int], str] = {}
    word = "AR1SH"
    start_c = 18
    start_r = 3
    palette = [TEAL, "#3ee6c4", PURPLE_SOFT, MAGENTA, GOLD]
    for idx, ch in enumerate(word):
        glyph = FONT_5X7[ch]
        col_color = palette[idx % len(palette)]
        for gr, row_str in enumerate(glyph):
            for gc, bit in enumerate(row_str):
                if bit == "1":
                    lit[(start_c + idx * 7 + gc, start_r + gr)] = col_color

    dots: list[str] = []
    for r in range(rows):
        for c in range(cols):
            cx = ox + c * pitch
            cy = oy + r * pitch
            if (c, r) in lit:
                color = lit[(c, r)]
                delay = (c * 0.09 + r * 0.06) % 2.4
                dots.append(
                    f'<circle cx="{cx}" cy="{cy}" r="5.1" fill="{color}" opacity="0.22"/>'
                    f'<circle cx="{cx}" cy="{cy}" r="3.6" fill="{color}" class="led" style="animation-delay:{delay:.2f}s"/>'
                )
            else:
                # Occasional subtle matrix twinkle in background LED grid
                if rng.random() < 0.055:
                    tc = TEAL if rng.random() < 0.5 else PURPLE
                    delay = rng.random() * 4.0
                    dots.append(
                        f'<circle cx="{cx}" cy="{cy}" r="2.6" fill="{tc}" opacity="0.2" class="bgled" style="animation-delay:{delay:.2f}s"/>'
                    )
                else:
                    dots.append(f'<circle cx="{cx}" cy="{cy}" r="2.2" fill="{OFF_DOT}"/>')

    # Real animated Arish sprite on the left side of the LED board
    _, _, px = sprite_gen.read_png_rgba(ROOT / "assets" / "sprites" / "player.png")
    f0 = sprite_gen.sprite_frame_to_svg_rects(px, 0, 0, 48, 48, scale=3, ox=0, oy=0)
    f1 = sprite_gen.sprite_frame_to_svg_rects(px, 48, 0, 48, 48, scale=3, ox=0, oy=0)

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 272" width="860" height="272" role="img" aria-label="AR1SH LED dot-matrix pixel billboard">
  <style>
    .led {{ animation: ledPulse 2.4s ease-in-out infinite; }}
    @keyframes ledPulse {{ 0%, 100% {{ opacity: 0.72; }} 50% {{ opacity: 1; }} }}
    .bgled {{ animation: bgTw 4.2s ease-in-out infinite; }}
    @keyframes bgTw {{ 0%, 100% {{ opacity: 0.08; }} 50% {{ opacity: 0.55; }} }}
    .bob {{ animation: bob 1.9s ease-in-out infinite; }}
    @keyframes bob {{ 0%, 100% {{ transform: translate(56px, 42px); }} 50% {{ transform: translate(56px, 37px); }} }}
    .f0, .f1 {{ opacity: 0; animation: swap 1.2s steps(1) infinite; }}
    .f1 {{ animation-delay: 0.6s; }}
    @keyframes swap {{ 0% {{ opacity: 1; }} 50% {{ opacity: 0; }} 100% {{ opacity: 0; }} }}
    .blink {{ animation: blink 1s steps(1) infinite; }}
    @keyframes blink {{ 0%, 50% {{ opacity: 1; }} 51%, 100% {{ opacity: 0; }} }}
    text {{ font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Consolas, monospace; }}
  </style>

  <rect width="860" height="272" rx="16" fill="{BG}" stroke="#31396e" stroke-width="1.5"/>
  {"".join(dots)}

  <!-- Subtle glowing frame around the sprite bay -->
  <rect x="44" y="34" width="168" height="168" rx="14" fill="{PANEL}" fill-opacity="0.72" stroke="{TEAL}" stroke-width="1.2"/>
  <g class="bob" shape-rendering="crispEdges">
    <g class="f0">{f0}</g>
    <g class="f1">{f1}</g>
  </g>
  <rect x="54" y="182" width="148" height="14" rx="4" fill="#070a18" opacity="0.9"/>
  <text x="128" y="192" text-anchor="middle" fill="{TEAL}" font-size="9" font-weight="700">&gt; press ~ to build<tspan class="blink">_</tspan></text>

  <!-- Crisp status bar at bottom -->
  <rect x="20" y="226" width="820" height="30" rx="8" fill="#0c1026" stroke="#31396e" stroke-width="1"/>
  <circle cx="38" cy="241" r="4" fill="{GOLD}" class="led"/>
  <text x="50" y="245" fill="{GOLD}" font-size="11" font-weight="700">LOOKING FOR OPPORTUNITIES</text>
  <text x="430" y="245" text-anchor="middle" fill="{MUTED}" font-size="11">ar1sh  ·  B.Tech CSE (AI/ML)  ·  Pixel Universe</text>
  <text x="822" y="245" text-anchor="end" fill="{TEAL}" font-size="11" font-weight="700">PLAY LIVE ↗</text>
</svg>
'''
    out = OUT_DIR / "ar1sh-matrix-banner.svg"
    out.write_text(svg, encoding="utf-8")
    return out


def build_console_art() -> Path:
    """Split terminal mockup + real 16x16 circular LED matrix pixel cat art."""
    # 16x16 pixel samurai neon cat sprite encoded with color letters
    grid = [
        "................",
        "..P........P....",
        "..PP......PP....",
        "..PTPPPPPPPT....",
        "..PPPPPPPPPP....",
        "..PPTTPPTTPP..G.",
        "..PPPPPPPPPP..G.",
        "..PPMMMMMMPP.GG.",
        "..PPPPPPPPPP.G..",
        "...BTTTTTTB.GG..",
        "..BBMMMMMMBBG...",
        "..BBPPPPPPBBG...",
        "..BBPPPPPPBB....",
        "...B..BB..B.....",
        "...T..TT..T.....",
        "................",
    ]
    cmap = {
        "P": PURPLE_SOFT,
        "T": TEAL,
        "M": MAGENTA,
        "G": GOLD,
        "B": "#5d439c",
    }
    dots: list[str] = []
    ox, oy, pitch = 562, 36, 11.5
    for r, row in enumerate(grid):
        for c, ch in enumerate(row):
            cx = ox + c * pitch
            cy = oy + r * pitch
            if ch in cmap:
                col = cmap[ch]
                dots.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="5.0" fill="{col}" opacity="0.22"/>')
                dots.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="3.6" fill="{col}"/>')
            else:
                dots.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="1.9" fill="#171f3f"/>')

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 250" width="860" height="250" role="img" aria-label="Interactive build console and LED dot-matrix pixel cat">
  <style>
    text {{ font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Consolas, monospace; }}
    .prog {{ animation: load 3.4s ease-in-out infinite; }}
    @keyframes load {{
      0%   {{ width: 120px; }}
      65%  {{ width: 320px; }}
      88%  {{ width: 380px; }}
      100% {{ width: 120px; }}
    }}
    .blink {{ animation: blink 1s steps(1) infinite; }}
    @keyframes blink {{ 0%, 50% {{ opacity: 1; }} 51%, 100% {{ opacity: 0; }} }}
    .glow {{ animation: glow 2.4s ease-in-out infinite; }}
    @keyframes glow {{ 0%, 100% {{ opacity: 0.78; }} 50% {{ opacity: 1; }} }}
  </style>

  <rect width="860" height="250" rx="16" fill="{BG}" stroke="#31396e" stroke-width="1.5"/>

  <!-- Left: Interactive Build Console -->
  <rect x="20" y="20" width="498" height="210" rx="12" fill="{PANEL}" stroke="{PURPLE}" stroke-width="1.4"/>
  <rect x="20" y="20" width="498" height="32" rx="12" fill="#121636"/>
  <rect x="20" y="40" width="498" height="12" fill="#121636"/>
  <circle cx="40" cy="36" r="4" fill="{MAGENTA}"/>
  <circle cx="54" cy="36" r="4" fill="{GOLD}"/>
  <circle cx="68" cy="36" r="4" fill="{TEAL}"/>
  <text x="86" y="40" fill="{MUTED}" font-size="11">build-console ~</text>
  <rect x="386" y="27" width="118" height="18" rx="9" fill="#2a194a" stroke="{MAGENTA}" stroke-width="1"/>
  <text x="445" y="39" text-anchor="middle" fill="{PINK_SOFT}" font-size="9.5" font-weight="700">16-bit Pixel Art</text>

  <text x="38" y="80" fill="{TEAL}" font-size="12.5" font-weight="700">ar1sh@lab:~$ <tspan fill="{TEXT}">generate samurai cat neon</tspan></text>
  <text x="38" y="102" fill="{PURPLE_SOFT}" font-size="11.5">[AI_ART] Rendering dot-matrix prompt...</text>
  <rect x="38" y="114" width="380" height="8" rx="4" fill="#1a2142"/>
  <rect x="38" y="114" width="120" height="8" rx="4" fill="{TEAL}" class="prog"/>

  <text x="38" y="148" fill="{GREEN}" font-size="11.5">♫ spotify daily  →  Aruarian Dance · Nujabes</text>
  <text x="38" y="170" fill="{GOLD}" font-size="11.5">★ innovation lab →  mounted to wall board</text>
  <text x="38" y="198" fill="{TEAL}" font-size="12.5" font-weight="700">ar1sh@lab:~$ <tspan fill="{MUTED}">build · draw · pattern · innovate</tspan><tspan fill="{MAGENTA}" class="blink">█</tspan></text>

  <!-- Right: 16x16 LED Matrix Display -->
  <rect x="538" y="20" width="302" height="210" rx="12" fill="{PANEL}" stroke="{TEAL}" stroke-width="1.4"/>
  <g class="glow">{"".join(dots)}</g>
  <text x="689" y="222" text-anchor="middle" fill="{TEAL}" font-size="9.5" letter-spacing="1.4">LIVE 16×16 DOT MATRIX OUTPUT</text>
</svg>
'''
    out = OUT_DIR / "ar1sh-console-art.svg"
    out.write_text(svg, encoding="utf-8")
    return out


def build_district_map() -> Path:
    """Original top-down Neon District blueprint map with blinking player & moving cars."""
    # Dot grid background
    dots: list[str] = []
    for y in range(28, 240, 18):
        for x in range(28, 840, 18):
            dots.append(f'<circle cx="{x}" cy="{y}" r="1.1" fill="#1d254a"/>')

    # 6 real buildings arranged cleanly like the Neon District map
    bldgs = [
        (56, 36, 174, 68, GOLD, "APARTMENT", "ARISH-OS · CAT"),
        (344, 36, 174, 68, TEAL, "INNOVATION LAB", "BUILD · FORGE"),
        (632, 36, 174, 68, PURPLE_SOFT, "TECH TOWER", "SKILLS · STACK"),
        (56, 152, 174, 68, MAGENTA, "ARCADE", "SNAKE · PONG"),
        (344, 152, 174, 68, GOLD, "STREETBALL", "30S CHALLENGE"),
        (632, 152, 174, 68, GREEN, "LINK HUB", "5 APPS ↗"),
    ]
    b_svg: list[str] = []
    for x, y, w, h, col, title, sub in bldgs:
        b_svg.append(
            f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8" fill="#0d122b" stroke="{col}" stroke-width="1.6"/>'
            f'<rect x="{x + 6}" y="{y + 6}" width="{w - 12}" height="4" rx="2" fill="{col}" opacity="0.65"/>'
            f'<text x="{x + w / 2}" y="{y + 36}" text-anchor="middle" fill="{col}" font-size="13" font-weight="700">{title}</text>'
            f'<text x="{x + w / 2}" y="{y + 54}" text-anchor="middle" fill="{MUTED}" font-size="9.5">{sub}</text>'
        )

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 256" width="860" height="256" role="img" aria-label="Neon District interactive blueprint map">
  <style>
    text {{ font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Consolas, monospace; }}
    .car1 {{ animation: driveR 6s linear infinite; }}
    .car2 {{ animation: driveL 7.5s linear infinite; }}
    @keyframes driveR {{ from {{ transform: translateX(-40px); }} to {{ transform: translateX(880px); }} }}
    @keyframes driveL {{ from {{ transform: translateX(880px); }} to {{ transform: translateX(-40px); }} }}
    .ping {{ animation: ping 1.8s ease-out infinite; transform-origin: 431px 128px; }}
    @keyframes ping {{ 0% {{ transform: scale(0.6); opacity: 0.9; }} 100% {{ transform: scale(2.2); opacity: 0; }} }}
  </style>

  <rect width="860" height="256" rx="16" fill="{BG}" stroke="#31396e" stroke-width="1.5"/>
  {"".join(dots)}

  <!-- Horizontal neon boulevard -->
  <rect x="20" y="114" width="820" height="28" rx="6" fill="#111633"/>
  <line x1="28" y1="128" x2="832" y2="128" stroke="#303869" stroke-width="2" stroke-dasharray="14 10"/>

  <!-- Vertical street connectors -->
  <rect x="268" y="24" width="38" height="208" rx="6" fill="#111633"/>
  <rect x="556" y="24" width="38" height="208" rx="6" fill="#111633"/>

  <!-- Moving neon cars -->
  <g class="car1"><rect x="0" y="119" width="22" height="7" rx="3" fill="{MAGENTA}"/><rect x="18" y="120" width="4" height="5" fill="{GOLD}"/></g>
  <g class="car2"><rect x="0" y="131" width="22" height="7" rx="3" fill="{TEAL}"/><rect x="0" y="132" width="4" height="5" fill="{TEXT}"/></g>

  {"".join(b_svg)}

  <!-- Blinking Player beacon in the plaza -->
  <circle cx="431" cy="128" r="10" fill="none" stroke="{TEAL}" stroke-width="1.6" class="ping"/>
  <circle cx="431" cy="128" r="5" fill="{TEAL}"/>
  <rect x="406" y="102" width="50" height="14" rx="4" fill="#070a18" stroke="{TEAL}" stroke-width="0.9"/>
  <text x="431" y="112" text-anchor="middle" fill="{TEAL}" font-size="8.5" font-weight="700">YOU</text>

  <text x="430" y="242" text-anchor="middle" fill="{MUTED}" font-size="10" letter-spacing="1.4">NEON DISTRICT · INTERACTIVE BLUEPRINT · ar1shjamal.vercel.app</text>
</svg>
'''
    out = OUT_DIR / "ar1sh-district-map.svg"
    out.write_text(svg, encoding="utf-8")
    return out


def build_pixel_pulse() -> Path:
    """Animated LED dot-matrix neon equalizer / activity pulse strip."""
    rng = random.Random(909)
    cols = 48
    rows = 7
    ox, oy = 32, 22
    px, py = 16.9, 13.0
    dots: list[str] = []

    for c in range(cols):
        peak = 2 + int(abs(math.sin(c * 0.28) * 3.8 + math.cos(c * 0.61) * 1.4))
        peak = max(1, min(rows, peak))
        delay = (c * 0.08) % 1.8
        for r in range(rows):
            rr = rows - 1 - r
            cx = ox + c * px
            cy = oy + rr * py
            if r < peak:
                col = TEAL if r < 2 else PURPLE_SOFT if r < 4 else MAGENTA if r < 6 else GOLD
                dots.append(
                    f'<rect x="{cx - 4.5:.1f}" y="{cy - 3.5:.1f}" width="9" height="7" rx="2" fill="{col}" '
                    f'class="eq" style="animation-delay:{delay + r * 0.06:.2f}s"/>'
                )
            else:
                if rng.random() < 0.06:
                    dots.append(f'<rect x="{cx - 4.5:.1f}" y="{cy - 3.5:.1f}" width="9" height="7" rx="2" fill="#232c5c"/>')
                else:
                    dots.append(f'<rect x="{cx - 4.5:.1f}" y="{cy - 3.5:.1f}" width="9" height="7" rx="2" fill="#131933"/>')

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 132" width="860" height="132" role="img" aria-label="Animated LED dot-matrix equalizer pulse">
  <style>
    .eq {{ animation: eq 1.8s ease-in-out infinite; }}
    @keyframes eq {{ 0%, 100% {{ opacity: 0.32; }} 50% {{ opacity: 1; }} }}
    text {{ font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Consolas, monospace; }}
  </style>
  <rect width="860" height="132" rx="14" fill="{BG}" stroke="#31396e" stroke-width="1.3"/>
  {"".join(dots)}
  <text x="430" y="121" text-anchor="middle" fill="{MUTED}" font-size="9.5" letter-spacing="1.6">PYTHON · TYPESCRIPT · JAVA · CANVAS · WEB AUDIO · AI/ML · VERCEL</text>
</svg>
'''
    out = OUT_DIR / "ar1sh-pixel-pulse.svg"
    out.write_text(svg, encoding="utf-8")
    return out


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for fn in (build_led_banner, build_console_art, build_district_map, build_pixel_pulse):
        p = fn()
        print(f"Generated {p.relative_to(ROOT)} ({p.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
