#!/usr/bin/env python3
"""Bunga untuk Aul — digambar perlahan pakai Python (Pillow), frame demi frame,
lalu disimpan sebagai GIF animasi untuk website ulang tahun.

Alur gambar: batang tumbuh -> daun mekar -> kelopak luar mekar satu per satu ->
kelopak dalam -> pusat bunga -> kilau. Lalu bunga utuh ditahan sejenak.
Jalankan: python3 bunga.py  (hasil: ../images/bunga-python.gif)
"""
import math
import os
from PIL import Image, ImageDraw

W, H = 360, 470
BG = (10, 35, 56, 255)  # #0a2338, sama seperti kartu finale di website
CENTER = (180, 165)

STEM_GREEN = (52, 211, 153, 255)
LEAF_GREEN = (16, 185, 129, 255)
LEAF_DARK = (5, 150, 105, 255)
PETAL = (244, 114, 182, 255)
PETAL_LIGHT = (249, 168, 212, 255)
PETAL_DEEP = (219, 39, 119, 255)
PETAL_INNER = (251, 207, 232, 255)
CENTER_YELLOW = (250, 204, 21, 255)
CENTER_DARK = (217, 119, 6, 255)
SPARKLE = (191, 219, 254, 255)

N_FRAMES = 90
FRAME_MS = 70
HOLD_MS = 1600


def ease_out(t):
    return 1 - (1 - t) ** 3


def ease_in_out(t):
    return t * t * (3 - 2 * t)


def clamp01(x):
    return max(0.0, min(1.0, x))


def bezier(p0, p1, p2, t):
    x = (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0]
    y = (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]
    return (x, y)


def stem_points(n=60):
    return [bezier((180, 450), (140, 320), CENTER, i / (n - 1)) for i in range(n)]


def draw_glow(base, radius, alpha_max):
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(glow)
    steps = 24
    for i in range(steps, 0, -1):
        a = int(alpha_max * (1 - i / steps))
        r = radius * i / steps
        d.ellipse([CENTER[0] - r, CENTER[1] - r, CENTER[0] + r, CENTER[1] + r],
                  fill=(147, 197, 253, a))
    base.alpha_composite(glow)


def draw_leaf(base, cx, cy, angle_deg, scale):
    """Daun sebagai poligon elips yang diputar, lengkap dengan urat."""
    w, h = 62 * scale, 23 * scale
    if w < 2 or h < 2:
        return
    pts = []
    for k in range(24):
        a = 2 * math.pi * k / 24
        x = math.cos(a) * w / 2
        y = math.sin(a) * h / 2
        xr = x * math.cos(math.radians(angle_deg)) - y * math.sin(math.radians(angle_deg))
        yr = x * math.sin(math.radians(angle_deg)) + y * math.cos(math.radians(angle_deg))
        pts.append((cx + xr, cy + yr))
    d = ImageDraw.Draw(base)
    d.polygon(pts, fill=LEAF_GREEN)
    # urat daun
    ux = math.cos(math.radians(angle_deg)) * w / 2
    uy = math.sin(math.radians(angle_deg)) * w / 2
    d.line([cx - ux, cy - uy, cx + ux, cy + uy], fill=LEAF_DARK, width=2)


def draw_petal(base, angle_deg, scale, petal_len, petal_w, c_outer, c_inner, c_vein):
    """Satu kelopak: elips di atas pusat bunga, lalu diputar ke sudutnya."""
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    cx, cy = CENTER
    l = petal_len * scale
    w = petal_w * scale
    if l < 2 or w < 2:
        return
    d.ellipse([cx - w / 2, cy - l, cx + w / 2, cy + 10], fill=c_outer)
    d.ellipse([cx - w / 2 * 0.62, cy - l * 0.88, cx + w / 2 * 0.62, cy - 2], fill=c_inner)
    d.line([cx, cy - l * 0.92, cx, cy - 6], fill=c_vein, width=2)
    layer = layer.rotate(angle_deg, center=CENTER, resample=Image.BICUBIC)
    base.alpha_composite(layer)


def draw_sparkle(d, x, y, r, color):
    d.polygon([(x, y - r), (x + r * 0.25, y - r * 0.25), (x + r, y),
               (x + r * 0.25, y + r * 0.25), (x, y + r), (x - r * 0.25, y + r * 0.25),
               (x - r, y), (x - r * 0.25, y - r * 0.25)], fill=color)


def frame(progress):
    img = Image.new("RGBA", (W, H), BG)
    d = ImageDraw.Draw(img)

    # kilau lembut di belakang bunga, muncul pelan di awal
    g = ease_in_out(clamp01(progress / 0.15))
    if g > 0:
        draw_glow(img, 135, int(34 * g))

    # 1. batang tumbuh (0.00 - 0.22)
    t_stem = ease_in_out(clamp01(progress / 0.22))
    pts = stem_points()
    n = max(2, int(len(pts) * t_stem))
    pen = None
    if n > 1:
        d.line(pts[:n], fill=STEM_GREEN, width=6, joint="curve")
    if 0 < t_stem < 1:
        pen = pts[n - 1]

    # 2. daun mekar (0.22 - 0.35)
    t_leaf = ease_in_out(clamp01((progress - 0.22) / 0.13))
    if t_leaf > 0:
        draw_leaf(img, 152, 318, -28, t_leaf)
        draw_leaf(img, 192, 298, 28, t_leaf)

    # 3. kelopak luar, 8 kelopak berurutan (0.35 - 0.65)
    t_out = clamp01((progress - 0.35) / 0.30)
    for i in range(8):
        local = clamp01(t_out * 8 - i)
        if local > 0:
            draw_petal(img, i * 45, ease_out(local), 100, 56, PETAL, PETAL_LIGHT, PETAL_DEEP)

    # 4. kelopak dalam, 5 kelopak (0.65 - 0.82)
    t_in = clamp01((progress - 0.65) / 0.17)
    for i in range(5):
        local = clamp01(t_in * 5 - i)
        if local > 0:
            draw_petal(img, i * 72 + 36, ease_out(local), 62, 40,
                       PETAL_LIGHT, PETAL_INNER, PETAL_DEEP)

    # 5. pusat bunga (0.82 - 0.90)
    t_c = ease_in_out(clamp01((progress - 0.82) / 0.08))
    if t_c > 0:
        r = 24 * t_c
        d.ellipse([CENTER[0] - r, CENTER[1] - r, CENTER[0] + r, CENTER[1] + r],
                  fill=CENTER_YELLOW)
        for ang in range(0, 360, 60):
            bx = CENTER[0] + math.cos(math.radians(ang)) * r * 0.55
            by = CENTER[1] + math.sin(math.radians(ang)) * r * 0.55
            d.ellipse([bx - 2.5, by - 2.5, bx + 2.5, by + 2.5], fill=CENTER_DARK)

    # 6. kilau bintang (0.90 - 1.00)
    t_s = clamp01((progress - 0.90) / 0.10)
    if t_s > 0:
        for x, y, r in [(100, 95, 10), (275, 80, 8), (295, 255, 9),
                        (70, 270, 8), (180, 55, 7), (315, 160, 6)]:
            draw_sparkle(d, x, y, r, SPARKLE[:3] + (int(220 * t_s),))

    # pena gambar: titik terang di ujung goresan batang
    if pen:
        d.ellipse([pen[0] - 5, pen[1] - 5, pen[0] + 5, pen[1] + 5], fill=(255, 255, 255, 255))
        d.ellipse([pen[0] - 9, pen[1] - 9, pen[0] + 9, pen[1] + 9],
                  outline=(255, 255, 255, 120), width=2)

    return img.convert("RGB")


def main():
    here = os.path.dirname(os.path.abspath(__file__))
    out_path = os.path.join(here, "..", "images", "bunga-python.gif")
    frames = [frame(i / (N_FRAMES - 1)) for i in range(N_FRAMES)]
    # satu palet global dari frame terakhir (paling banyak warna) supaya
    # tidak berkedip antar frame
    palette = frames[-1].convert("P", palette=Image.ADAPTIVE, colors=128)
    pal_frames = [f.quantize(palette=palette) for f in frames]
    durations = [FRAME_MS] * (N_FRAMES - 1) + [HOLD_MS]
    pal_frames[0].save(out_path, save_all=True, append_images=pal_frames[1:],
                       duration=durations, loop=0, optimize=True)
    size_kb = os.path.getsize(out_path) / 1024
    print(f"OK: {out_path} ({N_FRAMES} frame, {size_kb:.0f} KB)")


if __name__ == "__main__":
    main()
