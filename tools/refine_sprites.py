#!/usr/bin/env python3
"""Refines hero/enemy silhouettes and generates additive warm light halo."""
import os, math
from PIL import Image, ImageDraw
import sys
sys.path.insert(0, "/workspace/jeu-zelda-chretien/tools")
import gen_sprites as g

OUT_DIR = "/workspace/jeu-zelda-chretien/assets/sprites"

def make_light_halo():
    img = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
    cx, cy = 31.5, 31.5
    for y in range(64):
        for x in range(64):
            d = math.hypot(x - cx, y - cy) / 31.5
            if d < 1.0:
                falloff = (1.0 - d) ** 1.9
                r = int(255)
                gr = int(198 + 45 * (1.0 - d))
                b = int(90 + 80 * (1.0 - d) ** 2)
                a = int(min(255, falloff * 185))
                img.putpixel((x, y), (r, gr, b, a))
    img.save(os.path.join(OUT_DIR, "light_halo.png"))

def round_corners(img, ox, oy, x, y, w, h):
    for cx, cy in [(x, y), (x+w-1, y), (x, y+h-1), (x+w-1, y+h-1)]:
        img.putpixel((ox+cx, oy+cy), (0, 0, 0, 0))

def refine_hero():
    p = os.path.join(OUT_DIR, "hero.png")
    img = Image.open(p).convert("RGBA")
    for r in range(4):
        for c in range(4):
            ox, oy = c * 24, r * 24
            bob = -1 if c in (1, 2) else 0
            # Soften head top corners for organic ALttP silhouette
            img.putpixel((ox+7, oy+3+bob), (0, 0, 0, 0))
            img.putpixel((ox+16, oy+3+bob), (0, 0, 0, 0))
            # Soften shoulder outer pixels
            img.putpixel((ox+6, oy+10+bob), (0, 0, 0, 0))
            img.putpixel((ox+17, oy+10+bob), (0, 0, 0, 0))
    img.save(p)

def refine_enemies():
    p = os.path.join(OUT_DIR, "enemies.png")
    img = Image.open(p).convert("RGBA")
    # Round beetle shell corners (row 0)
    for c in range(4):
        ox, oy = c * 24, 0
        bob = -1 if c % 2 == 1 else 0
        for cx, cy in [(6, 7+bob), (17, 7+bob), (6, 17+bob), (17, 17+bob)]:
            img.putpixel((ox+cx, oy+cy), (0, 0, 0, 0))
    # Taper wisp flame top & bottom (row 1)
    for c in range(4):
        ox, oy = c * 24, 24
        dy = [0, -1, -2, -1][c]
        for cx, cy in [(7, 6+dy), (16, 6+dy), (7, 15+dy), (16, 15+dy)]:
            img.putpixel((ox+cx, oy+cy), (0, 0, 0, 0))
    img.save(p)

if __name__ == "__main__":
    make_light_halo()
    refine_hero()
    refine_enemies()
    print("Refined sprites + generated light_halo.png")
