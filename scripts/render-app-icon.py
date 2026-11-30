#!/usr/bin/env python3
"""Рендер иконки InterviewPro (PWA / favicon) — графит + lime, без текстовой заглушки."""
from __future__ import annotations

import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter


ROOT = Path(__file__).resolve().parents[1] / "public"
BG = (0x12, 0x16, 0x14)
SURFACE = (0x22, 0x29, 0x23)
LIME = (0xD7, 0xFF, 0x65)
LIME_SOFT = (0xA6, 0xC9, 0x57)


def rounded_rect_mask(size: int, radius: float) -> Image.Image:
    mask = Image.new("L", (size, size), 0)
    d = ImageDraw.Draw(mask)
    d.rounded_rectangle((0, 0, size - 1, size - 1), radius=radius, fill=255)
    return mask


def background(size: int) -> Image.Image:
    img = Image.new("RGBA", (size, size), BG + (255,))
    d = ImageDraw.Draw(img)
    pad = size * 0.06
    rad = size * 0.22
    d.rounded_rectangle((pad, pad, size - pad, size - pad), radius=rad, fill=BG)

    glow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    cx, cy = size * 0.5, size * 0.42
    for i in range(12, 0, -1):
        t = i / 12
        r = size * (0.08 + 0.28 * t)
        alpha = int(22 * t)
        gd.ellipse((cx - r, cy - r, cx + r, cy + r), fill=LIME + (alpha,))
    glow = glow.filter(ImageFilter.GaussianBlur(radius=size * 0.04))
    img = Image.alpha_composite(img, glow)
    return img


def draw_thick_arc(
    d: ImageDraw.ImageDraw,
    box: tuple[float, float, float, float],
    start: float,
    end: float,
    color: tuple[int, int, int],
    width: int,
) -> None:
    steps = 64
    pts: list[tuple[float, float]] = []
    cx = (box[0] + box[2]) / 2
    cy = (box[1] + box[3]) / 2
    rx = (box[2] - box[0]) / 2
    ry = (box[3] - box[1]) / 2
    for i in range(steps + 1):
        t = start + (end - start) * i / steps
        rad = math.radians(t)
        pts.append((cx + math.cos(rad) * rx, cy + math.sin(rad) * ry))
    d.line(pts, fill=color, width=width, joint="curve")


def symbol_layer(size: int) -> Image.Image:
    layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    s = size / 512.0
    stroke = max(2, int(10 * s))

    # Прогресс-дуга
    margin = size * 0.14
    arc_box = (margin, margin, size - margin, size - margin)
    draw_thick_arc(d, arc_box, 210, 330, LIME_SOFT, max(2, int(8 * s)))
    draw_thick_arc(d, arc_box, 330, 380, LIME, stroke)

    # Карточка (flashcard)
    bx1, by1 = size * 0.27, size * 0.34
    bx2, by2 = size * 0.73, size * 0.72
    br = size * 0.08
    d.rounded_rectangle((bx1, by1, bx2, by2), radius=br, fill=SURFACE, outline=LIME, width=max(2, int(6 * s)))

    # «Галочка знаю» внутри
    wx1, wy1 = size * 0.38, size * 0.52
    wx2, wy2 = size * 0.46, size * 0.60
    wx3, wy3 = size * 0.64, size * 0.42
    d.line([(wx1, wy1), (wx2, wy2), (wx3, wy3)], fill=LIME, width=max(3, int(12 * s)), joint="curve")

    # Точка-акцент (фокус)
    dot_r = size * 0.04
    d.ellipse(
        (
            size * 0.58 - dot_r,
            size * 0.28 - dot_r,
            size * 0.58 + dot_r,
            size * 0.28 + dot_r,
        ),
        fill=LIME,
    )
    return layer


def render(size: int) -> Image.Image:
    base = background(size)
    sym = symbol_layer(size)
    out = Image.alpha_composite(base, sym)
    mask = rounded_rect_mask(size, size * 0.22)
    flat = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    flat.paste(out, mask=mask)
    rgb = Image.new("RGB", (size, size), BG)
    rgb.paste(flat, mask=flat.split()[3])
    return rgb


def render_maskable(size: int) -> Image.Image:
    """Android maskable: символ в центральной зоне ~72%, без обрезки углов."""
    canvas = Image.new("RGB", (size, size), BG)
    inner = int(size * 0.72)
    tile = render(512).resize((inner, inner), Image.Resampling.LANCZOS)
    offset = (size - inner) // 2
    canvas.paste(tile, (offset, offset))
    return canvas


def main() -> None:
    ROOT.mkdir(parents=True, exist_ok=True)
    for name, size in [
        ("pwa-512x512.png", 512),
        ("pwa-192x192.png", 192),
        ("pwa-180x180.png", 180),
        ("favicon.png", 32),
    ]:
        render(size).save(ROOT / name, "PNG", optimize=True)
    for name, size in [
        ("pwa-maskable-512x512.png", 512),
        ("pwa-maskable-192x192.png", 192),
    ]:
        render_maskable(size).save(ROOT / name, "PNG", optimize=True)
    print("icons written to", ROOT)


if __name__ == "__main__":
    main()