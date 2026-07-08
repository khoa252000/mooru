#!/usr/bin/env python3
"""Generate Mooru extension icons (16/32/48/128 px).

Draws a simple, clean anchor ("moor" = anchor safely) in brand indigo on a
rounded white tile. No external assets — pure PIL drawing so the mark scales
crisply at every size. Run with: npm run icons  (or: python3 tools/make_icons.py)
"""

import os
from PIL import Image, ImageDraw

BRAND = (79, 70, 229, 255)        # #4f46e5 indigo
TILE = (255, 255, 255, 255)       # white tile
SIZES = (16, 32, 48, 128)
OUT_DIR = os.path.join(os.path.dirname(__file__), "..", "assets", "icons")

# Supersample factor for smooth curves, then downscale.
SS = 8


def draw_anchor(d, s, color, w):
    """Draw an anchor centered in an s x s canvas, stroke width w."""
    cx = s / 2
    # Vertical proportions.
    top = s * 0.14
    ring_r = s * 0.085
    shank_top = top + ring_r * 2
    shank_bottom = s * 0.66
    arm_y = s * 0.42      # crossbar height
    arm_half = s * 0.17   # crossbar half-width
    fluke_half = s * 0.28
    base_y = s * 0.62     # where the curved base sits

    cap = "curve"  # round line ends look cleaner at small sizes

    def line(p0, p1):
        d.line([p0, p1], fill=color, width=w, joint=cap)

    # Ring (top loop).
    d.ellipse(
        [cx - ring_r, top, cx + ring_r, top + ring_r * 2],
        outline=color, width=w,
    )
    # Shank (vertical bar).
    line((cx, shank_top), (cx, shank_bottom))
    # Crossbar (stock).
    line((cx - arm_half, arm_y), (cx + arm_half, arm_y))

    # Curved base (the bend of the anchor) — a wide shallow arc.
    bb = [cx - fluke_half, base_y - fluke_half, cx + fluke_half, base_y + fluke_half * 0.7]
    d.arc(bb, start=25, end=155, fill=color, width=w)

    # Flukes: straight barbs angling up-and-out from each end of the base arc.
    import math
    for sign in (-1, 1):
        ang = math.radians(25) if sign < 0 else math.radians(155)
        # End point of the arc.
        ex = (bb[0] + bb[2]) / 2 + (fluke_half) * math.cos(ang)
        ey = (bb[1] + bb[3]) / 2 + (fluke_half * 0.85) * math.sin(ang)
        line((ex, ey), (ex + sign * fluke_half * 0.45, ey - fluke_half * 0.7))


def make(size):
    big = size * SS
    img = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    # Rounded white tile with a faint indigo border for definition.
    radius = int(big * 0.22)
    d.rounded_rectangle([0, 0, big - 1, big - 1], radius=radius, fill=TILE)

    stroke = max(SS, int(big * 0.055))
    draw_anchor(d, big, BRAND, stroke)

    return img.resize((size, size), Image.LANCZOS)


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    for s in SIZES:
        path = os.path.join(OUT_DIR, f"icon-{s}.png")
        make(s).save(path)
        print(f"wrote {os.path.normpath(path)}")


if __name__ == "__main__":
    main()
