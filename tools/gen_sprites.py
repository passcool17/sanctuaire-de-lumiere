#!/usr/bin/env python3
"""Generates cohesive warm 16-bit ALttP-style pixel art spritesheets for Sanctuary of Light."""
import os
import math
from PIL import Image, ImageDraw

OUT_DIR = "/workspace/jeu-zelda-chretien/assets/sprites"
os.makedirs(OUT_DIR, exist_ok=True)

def rgba(hex_str, a=255):
    h = hex_str.lstrip('#')
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)

# Warm 16-bit ALttP Palette
C = {
    'none': (0, 0, 0, 0),
    'ink': rgba('#1d1410'),
    'void': rgba('#140f0c'),
    # Grass & foliage
    'g_deep': rgba('#1f4e2a'),
    'g_dark': rgba('#2f6e38'),
    'g_mid': rgba('#438e42'),
    'g_lit': rgba('#5fb052'),
    'g_hi': rgba('#87cf68'),
    # Flowers & water
    'fl_gold': rgba('#f7d559'),
    'fl_wht': rgba('#fff5d6'),
    'fl_red': rgba('#e06d53'),
    'w_deep': rgba('#26658c'),
    'w_mid': rgba('#4294c7'),
    'w_lit': rgba('#7fd1f5'),
    'w_hi': rgba('#d9f5ff'),
    # Sandstone & courtyard stone
    's_deep': rgba('#694b31'),
    's_dark': rgba('#8f6a47'),
    's_mid': rgba('#ba9367'),
    's_lit': rgba('#d9b686'),
    's_hi': rgba('#f0d8af'),
    # Temple brick & flagstone
    't_void': rgba('#241711'),
    't_deep': rgba('#3d281d'),
    't_dark': rgba('#593d2d'),
    't_mid': rgba('#7a5640'),
    't_lit': rgba('#a37758'),
    't_hi': rgba('#c99d77'),
    'f_dark': rgba('#47352a'),
    'f_mid': rgba('#5e4839'),
    'f_lit': rgba('#755c4a'),
    'f_hi': rgba('#8c705b'),
    # Gold & brass
    'au_dark': rgba('#7a5010'),
    'au_mid': rgba('#b87f1c'),
    'au_lit': rgba('#e8b535'),
    'au_hi': rgba('#fff099'),
    # Iron & steel
    'fe_dark': rgba('#353a45'),
    'fe_mid': rgba('#5c6475'),
    'fe_lit': rgba('#9aa6ba'),
    'fe_hi': rgba('#e3edf7'),
    # Wood / clay / crimson
    'wd_dark': rgba('#4a2816'),
    'wd_mid': rgba('#754123'),
    'wd_lit': rgba('#a16035'),
    'cl_dark': rgba('#783720'),
    'cl_mid': rgba('#b05632'),
    'cl_lit': rgba('#d97d4e'),
    'cl_hi': rgba('#f2ad7e'),
    'cr_dark': rgba('#6b1d24'),
    'cr_mid': rgba('#a62b35'),
    'cr_lit': rgba('#de4950'),
    'cr_hi': rgba('#ff9c9c'),
    # Fire
    'fi_red': rgba('#d9411e'),
    'fi_org': rgba('#f58822'),
    'fi_yel': rgba('#ffd84d'),
    'fi_wht': rgba('#fff9d6'),
    # Hero colors
    'h_skin': rgba('#f2c094'),
    'h_skd': rgba('#cc9164'),
    'h_hair': rgba('#5e341c'),
    'h_hairl': rgba('#87502d'),
    'h_blue': rgba('#294d80'),
    'h_bluel': rgba('#4170b0'),
    'h_ivo': rgba('#efe6cf'),
    'h_ivod': rgba('#bfb397'),
    'h_clok': rgba('#7a4427'),
    'h_clokd': rgba('#522b16'),
    # Enemy colors
    'en_purd': rgba('#2b1742'),
    'en_pur': rgba('#583085'),
    'en_purl': rgba('#965ad6'),
    'en_purh': rgba('#d3a6ff'),
    'en_batd': rgba('#2e1a24'),
    'en_bat': rgba('#573143'),
    'en_batl': rgba('#804c63'),
    # Elder
    'el_sage': rgba('#466e58'),
    'el_sagel': rgba('#67967a'),
    'el_hair': rgba('#d9d4c7'),
}

def put(img, x, y, col):
    if 0 <= x < img.width and 0 <= y < img.height:
        img.putpixel((x, y), col)

def rect(img, x, y, w, h, col):
    for j in range(y, y + h):
        for i in range(x, x + w):
            put(img, i, j, col)

def make_tiles():
    img = Image.new("RGBA", (256, 128), C['none'])
    def tile_origin(idx):
        return (idx % 16) * 16, (idx // 16) * 16

    # --- ROW 0: COURTYARD ---
    # 0: Grass A
    ox, oy = tile_origin(0)
    rect(img, ox, oy, 16, 16, C['g_mid'])
    for (dx, dy, c) in [(2,3,'g_lit'),(3,3,'g_lit'),(2,4,'g_dark'),(10,2,'g_lit'),(11,3,'g_dark'),
                        (6,9,'g_lit'),(7,9,'g_lit'),(7,10,'g_dark'),(13,12,'g_lit'),(12,13,'g_dark'),
                        (3,13,'g_dark'),(9,6,'g_lit')]:
        put(img, ox+dx, oy+dy, C[c])

    # 1: Grass B
    ox, oy = tile_origin(1)
    rect(img, ox, oy, 16, 16, C['g_mid'])
    for (dx, dy, c) in [(4,2,'g_lit'),(5,2,'g_dark'),(12,5,'g_lit'),(13,5,'g_hi'),(12,6,'g_dark'),
                        (2,10,'g_lit'),(3,11,'g_dark'),(8,13,'g_lit'),(9,13,'g_hi'),(9,14,'g_dark')]:
        put(img, ox+dx, oy+dy, C[c])

    # 2: Grass + Golden wildflowers
    ox, oy = tile_origin(2)
    img.paste(img.crop((0, 0, 16, 16)), (ox, oy))
    for fx, fy in [(4, 5), (11, 10), (10, 3)]:
        put(img, ox+fx, oy+fy, C['fl_wht'])
        put(img, ox+fx-1, oy+fy, C['fl_gold'])
        put(img, ox+fx+1, oy+fy, C['fl_gold'])
        put(img, ox+fx, oy+fy-1, C['fl_gold'])
        put(img, ox+fx, oy+fy+1, C['g_dark'])

    # 3: Grass + Coral/White blossoms
    ox, oy = tile_origin(3)
    img.paste(img.crop((16, 0, 32, 16)), (ox, oy))
    for fx, fy, col in [(5, 9, 'fl_red'), (11, 4, 'fl_wht'), (3, 3, 'fl_gold')]:
        put(img, ox+fx, oy+fy, C['fl_wht'])
        put(img, ox+fx-1, oy+fy, C[col])
        put(img, ox+fx+1, oy+fy, C[col])
        put(img, ox+fx, oy+fy-1, C[col])
        put(img, ox+fx, oy+fy+1, C['g_dark'])

    # 4: Sandstone path center
    ox, oy = tile_origin(4)
    rect(img, ox, oy, 16, 16, C['s_lit'])
    for j in range(16):
        for i in range(16):
            if (i == 0 or j == 0 or (i == 8 and j < 8) or (i == 4 and j >= 8) or j == 8):
                put(img, ox+i, oy+j, C['s_dark'])
            elif (i == 1 or j == 1 or j == 9):
                put(img, ox+i, oy+j, C['s_hi'])
            elif (i + j * 3) % 7 == 0:
                put(img, ox+i, oy+j, C['s_mid'])

    # 5: Sandstone path bordered
    ox, oy = tile_origin(5)
    img.paste(img.crop((4*16, 0, 5*16, 16)), (ox, oy))
    rect(img, ox, oy, 16, 1, C['s_deep'])
    rect(img, ox, oy+15, 16, 1, C['s_deep'])

    # 6: Temple steps (sandstone stairs)
    ox, oy = tile_origin(6)
    for row in range(4):
        y = oy + row * 4
        rect(img, ox, y, 16, 1, C['s_hi'])
        rect(img, ox, y+1, 16, 2, C['s_lit'])
        rect(img, ox, y+3, 16, 1, C['s_deep'])
    rect(img, ox, oy, 1, 16, C['s_dark'])
    rect(img, ox+15, oy, 1, 16, C['s_dark'])

    # 7: Courtyard stone wall top
    ox, oy = tile_origin(7)
    rect(img, ox, oy, 16, 16, C['s_mid'])
    rect(img, ox, oy, 16, 2, C['s_hi'])
    rect(img, ox, oy+14, 16, 2, C['s_deep'])
    for x in (0, 8):
        rect(img, ox+x, oy, 1, 16, C['s_dark'])

    # 8: Courtyard stone wall face
    ox, oy = tile_origin(8)
    rect(img, ox, oy, 16, 16, C['s_dark'])
    for row, shift in [(0,0), (5,4), (10,0)]:
        rect(img, ox, oy+row, 16, 4, C['s_mid'])
        rect(img, ox, oy+row, 16, 1, C['s_lit'])
        rect(img, ox, oy+row+4, 16, 1, C['s_deep'])
        for bx in (shift, (shift+8)%16):
            rect(img, ox+bx, oy+row, 1, 4, C['s_deep'])
    rect(img, ox, oy+15, 16, 1, C['ink'])

    # 9 & 10: Sanctuary archway pillars (left/right)
    for idx, side in [(9, 'L'), (10, 'R')]:
        ox, oy = tile_origin(idx)
        rect(img, ox, oy, 16, 16, C['s_mid'])
        rect(img, ox+2, oy, 12, 16, C['s_lit'])
        rect(img, ox+4, oy, 8, 16, C['s_hi'])
        rect(img, ox+1, oy, 1, 16, C['s_deep'])
        rect(img, ox+14, oy, 1, 16, C['s_deep'])
        # Gold trim band
        rect(img, ox+2, oy+2, 12, 2, C['au_lit'])
        rect(img, ox+2, oy+4, 12, 1, C['au_dark'])
        rect(img, ox+2, oy+13, 12, 2, C['au_mid'])

    # 11: Dark temple entrance doorway
    ox, oy = tile_origin(11)
    rect(img, ox, oy, 16, 16, C['void'])
    rect(img, ox, oy, 16, 2, C['t_deep'])
    rect(img, ox+2, oy+13, 12, 3, C['t_dark'])

    # 12 & 13: Water sparkling A & B
    for idx, phase in [(12, 0), (13, 1)]:
        ox, oy = tile_origin(idx)
        rect(img, ox, oy, 16, 16, C['w_mid'])
        rect(img, ox, oy, 16, 2, C['w_deep'])
        for j in (4, 9, 13):
            sx = (3 + phase * 4 + j) % 12
            rect(img, ox+sx, oy+j, 4, 1, C['w_lit'])
            put(img, ox+sx+1, oy+j, C['w_hi'])

    # 14: Stone fountain basin edge
    ox, oy = tile_origin(14)
    rect(img, ox, oy, 16, 16, C['s_mid'])
    rect(img, ox+1, oy+1, 14, 14, C['s_hi'])
    rect(img, ox+3, oy+3, 10, 10, C['w_mid'])
    rect(img, ox+4, oy+4, 8, 8, C['w_lit'])
    rect(img, ox+6, oy+6, 4, 4, C['w_hi'])
    rect(img, ox, oy+15, 16, 1, C['s_deep'])

    # 15: Cypress/olive hedge bush
    ox, oy = tile_origin(15)
    rect(img, ox, oy, 16, 16, C['g_mid'])
    rect(img, ox+2, oy+2, 12, 12, C['g_deep'])
    rect(img, ox+3, oy+2, 10, 10, C['g_dark'])
    rect(img, ox+4, oy+3, 8, 6, C['g_mid'])
    rect(img, ox+5, oy+3, 5, 3, C['g_lit'])
    put(img, ox+6, oy+4, C['g_hi'])
    put(img, ox+10, oy+6, C['fl_gold'])

    # --- ROW 1: TEMPLE ---
    # 16: Temple flagstone A
    ox, oy = tile_origin(16)
    rect(img, ox, oy, 16, 16, C['f_mid'])
    rect(img, ox, oy, 16, 1, C['f_dark'])
    rect(img, ox, oy, 1, 16, C['f_dark'])
    rect(img, ox+1, oy+1, 14, 1, C['f_lit'])
    rect(img, ox+1, oy+1, 1, 14, C['f_lit'])
    rect(img, ox+8, oy, 1, 8, C['f_dark'])
    rect(img, ox, oy+8, 16, 1, C['f_dark'])
    rect(img, ox+1, oy+9, 14, 1, C['f_lit'])
    put(img, ox+12, oy+12, C['f_hi'])

    # 17: Temple flagstone B (worn grain)
    ox, oy = tile_origin(17)
    img.paste(img.crop((0, 16, 16, 32)), (ox, oy))
    put(img, ox+5, oy+5, C['f_dark'])
    put(img, ox+6, oy+6, C['f_dark'])
    put(img, ox+11, oy+11, C['f_hi'])

    # 18: Temple royal gold-trimmed carpet/runner
    ox, oy = tile_origin(18)
    rect(img, ox, oy, 16, 16, C['cr_mid'])
    rect(img, ox, oy, 2, 16, C['au_lit'])
    rect(img, ox+14, oy, 2, 16, C['au_lit'])
    rect(img, ox+2, oy, 1, 16, C['au_dark'])
    rect(img, ox+13, oy, 1, 16, C['au_dark'])
    for y in (3, 11):
        rect(img, ox+6, oy+y, 4, 2, C['au_mid'])
        put(img, ox+7, oy+y, C['au_hi'])

    # 19: Stained-glass sunlit nave floor
    ox, oy = tile_origin(19)
    img.paste(img.crop((0, 16, 16, 32)), (ox, oy))
    # Warm golden sunlit mosaic shimmer
    for j in range(2, 14):
        for i in range(2, 14):
            if (i + j) % 2 == 0:
                put(img, ox+i, oy+j, rgba('#d9b675', 160))

    # 20: Temple wall top bevel
    ox, oy = tile_origin(20)
    rect(img, ox, oy, 16, 16, C['t_deep'])
    rect(img, ox, oy+10, 16, 6, C['t_dark'])
    rect(img, ox, oy+12, 16, 2, C['t_lit'])
    rect(img, ox, oy+14, 16, 2, C['t_hi'])

    # 21: Temple wall face upper (carved warm sandstone + gold trim)
    ox, oy = tile_origin(21)
    rect(img, ox, oy, 16, 16, C['t_mid'])
    rect(img, ox, oy, 16, 2, C['t_hi'])
    rect(img, ox, oy+2, 16, 1, C['au_lit'])
    rect(img, ox, oy+3, 16, 1, C['au_dark'])
    for row, sh in [(4, 0), (10, 8)]:
        rect(img, ox, oy+row, 16, 5, C['t_lit'])
        rect(img, ox, oy+row, 16, 1, C['t_hi'])
        rect(img, ox, oy+row+5, 16, 1, C['t_deep'])
        rect(img, ox+sh, oy+row, 1, 5, C['t_deep'])

    # 22: Temple wall face lower
    ox, oy = tile_origin(22)
    rect(img, ox, oy, 16, 16, C['t_dark'])
    rect(img, ox, oy, 16, 10, C['t_mid'])
    rect(img, ox, oy, 16, 1, C['t_lit'])
    rect(img, ox+4, oy, 1, 10, C['t_deep'])
    rect(img, ox+12, oy, 1, 10, C['t_deep'])
    rect(img, ox, oy+10, 16, 2, C['t_deep'])
    rect(img, ox, oy+12, 16, 4, C['t_void'])

    # 23: Temple wall side pillar
    ox, oy = tile_origin(23)
    rect(img, ox, oy, 16, 16, C['t_dark'])
    rect(img, ox+2, oy, 12, 16, C['t_mid'])
    rect(img, ox+4, oy, 8, 16, C['t_lit'])
    rect(img, ox+5, oy, 3, 16, C['t_hi'])
    rect(img, ox, oy, 2, 16, C['t_void'])
    rect(img, ox+14, oy, 2, 16, C['t_void'])

    # 24: Open doorway threshold
    ox, oy = tile_origin(24)
    rect(img, ox, oy, 16, 16, C['f_dark'])
    rect(img, ox+2, oy+2, 12, 12, C['f_mid'])
    rect(img, ox+4, oy+4, 8, 8, C['f_lit'])

    # 25: Barred gate CLOSED
    ox, oy = tile_origin(25)
    rect(img, ox, oy, 16, 16, C['t_void'])
    for bx in (2, 6, 10, 14):
        rect(img, ox+bx, oy, 2, 16, C['fe_mid'])
        rect(img, ox+bx, oy, 1, 16, C['fe_lit'])
    rect(img, ox, oy+3, 16, 2, C['fe_dark'])
    rect(img, ox, oy+11, 16, 2, C['fe_dark'])

    # 26: Barred gate OPEN
    ox, oy = tile_origin(26)
    img.paste(img.crop((8*16, 16, 9*16, 32)), (ox, oy))
    rect(img, ox, oy, 2, 16, C['fe_dark'])
    rect(img, ox+14, oy, 2, 16, C['fe_dark'])

    # 27: Locked Ornate Gold/Iron Door
    ox, oy = tile_origin(27)
    rect(img, ox, oy, 16, 16, C['wd_dark'])
    rect(img, ox+1, oy+1, 14, 14, C['wd_mid'])
    rect(img, ox+2, oy+2, 12, 12, C['wd_lit'])
    # Gold border & keyhole plate
    rect(img, ox, oy, 16, 2, C['au_lit'])
    rect(img, ox, oy+14, 16, 2, C['au_dark'])
    rect(img, ox, oy, 2, 16, C['au_mid'])
    rect(img, ox+14, oy, 2, 16, C['au_mid'])
    rect(img, ox+5, oy+5, 6, 6, C['au_lit'])
    rect(img, ox+6, oy+6, 4, 4, C['au_hi'])
    rect(img, ox+7, oy+7, 2, 3, C['ink'])

    # 28: Courtyard exit stairs
    ox, oy = tile_origin(28)
    img.paste(img.crop((6*16, 0, 7*16, 16)), (ox, oy))

    # 29: Stone Altar Pedestal
    ox, oy = tile_origin(29)
    rect(img, ox, oy, 16, 16, C['f_mid'])
    rect(img, ox+1, oy+1, 14, 14, C['s_dark'])
    rect(img, ox+2, oy+2, 12, 11, C['s_lit'])
    rect(img, ox+3, oy+3, 10, 8, C['s_hi'])
    rect(img, ox+2, oy+11, 12, 2, C['au_lit'])
    # Subtle cross relief
    rect(img, ox+7, oy+4, 2, 6, C['au_mid'])
    rect(img, ox+5, oy+6, 6, 2, C['au_mid'])

    # 30: Carved temple pillar
    ox, oy = tile_origin(30)
    rect(img, ox, oy, 16, 16, C['f_dark'])
    rect(img, ox+2, oy+1, 12, 14, C['s_dark'])
    rect(img, ox+3, oy+1, 10, 11, C['s_lit'])
    rect(img, ox+4, oy+2, 5, 9, C['s_hi'])
    rect(img, ox+2, oy+1, 12, 2, C['au_lit'])
    rect(img, ox+2, oy+13, 12, 2, C['t_deep'])

    # 31: Dark void
    ox, oy = tile_origin(31)
    rect(img, ox, oy, 16, 16, C['void'])

    # --- ROW 2: INTERACTIVE OBJECTS ---
    # 32: Terracotta clay pot
    ox, oy = tile_origin(32)
    rect(img, ox+4, oy+13, 8, 2, rgba('#140f0c', 120)) # shadow
    rect(img, ox+4, oy+2, 8, 2, C['cl_lit'])
    rect(img, ox+5, oy+2, 6, 1, C['cl_hi'])
    rect(img, ox+5, oy+4, 6, 2, C['cl_dark'])
    rect(img, ox+3, oy+6, 10, 6, C['cl_mid'])
    rect(img, ox+4, oy+6, 6, 5, C['cl_lit'])
    rect(img, ox+5, oy+7, 2, 3, C['cl_hi'])
    rect(img, ox+4, oy+12, 8, 2, C['cl_dark'])
    # Outline accents
    for x in (3, 12):
        rect(img, ox+x, oy+6, 1, 6, C['ink'])
    rect(img, ox+4, oy+14, 8, 1, C['ink'])

    # 33: Broken pot shards
    ox, oy = tile_origin(33)
    for sx, sy, sw, sh, col in [(3,10,4,3,'cl_mid'), (9,11,4,2,'cl_lit'), (6,7,3,2,'cl_dark'), (11,7,2,2,'cl_mid')]:
        rect(img, ox+sx, oy+sy, sw, sh, C[col])

    # 34: Floor switch UNPRESSED
    ox, oy = tile_origin(34)
    rect(img, ox+1, oy+1, 14, 14, C['t_deep'])
    rect(img, ox+2, oy+2, 12, 12, C['s_mid'])
    rect(img, ox+3, oy+2, 10, 9, C['s_hi'])
    rect(img, ox+6, oy+5, 4, 4, C['au_mid'])
    rect(img, ox+2, oy+12, 12, 2, C['s_deep'])

    # 35: Floor switch PRESSED (glowing gold)
    ox, oy = tile_origin(35)
    rect(img, ox+1, oy+1, 14, 14, C['t_deep'])
    rect(img, ox+2, oy+3, 12, 11, C['au_dark'])
    rect(img, ox+3, oy+4, 10, 9, C['au_lit'])
    rect(img, ox+5, oy+6, 6, 5, C['au_hi'])

    # 36: Pushable carved stone block
    ox, oy = tile_origin(36)
    rect(img, ox+1, oy+1, 14, 14, C['ink'])
    rect(img, ox+2, oy+2, 12, 12, C['s_mid'])
    rect(img, ox+2, oy+2, 12, 2, C['s_hi'])
    rect(img, ox+2, oy+2, 2, 12, C['s_lit'])
    rect(img, ox+2, oy+12, 12, 2, C['s_deep'])
    rect(img, ox+12, oy+2, 2, 12, C['s_deep'])
    # Sun/Cross engraving
    rect(img, ox+7, oy+4, 2, 8, C['au_lit'])
    rect(img, ox+4, oy+7, 8, 2, C['au_lit'])
    rect(img, ox+7, oy+7, 2, 2, C['au_hi'])

    # 37: Treasure Chest CLOSED
    ox, oy = tile_origin(37)
    rect(img, ox+1, oy+2, 14, 13, C['ink'])
    rect(img, ox+2, oy+3, 12, 11, C['wd_mid'])
    rect(img, ox+2, oy+3, 12, 4, C['wd_lit'])
    # Gold bands
    rect(img, ox+2, oy+7, 12, 2, C['au_lit'])
    rect(img, ox+3, oy+3, 2, 11, C['au_mid'])
    rect(img, ox+11, oy+3, 2, 11, C['au_mid'])
    rect(img, ox+6, oy+6, 4, 4, C['au_hi'])
    rect(img, ox+7, oy+8, 2, 2, C['ink'])

    # 38: Treasure Chest OPEN
    ox, oy = tile_origin(38)
    rect(img, ox+1, oy+1, 14, 14, C['ink'])
    rect(img, ox+2, oy+2, 12, 4, C['wd_dark'])
    rect(img, ox+2, oy+6, 12, 3, C['au_hi']) # glowing open interior
    rect(img, ox+2, oy+9, 12, 5, C['wd_mid'])
    rect(img, ox+3, oy+9, 2, 5, C['au_mid'])
    rect(img, ox+11, oy+9, 2, 5, C['au_mid'])
    rect(img, ox+6, oy+9, 4, 2, C['au_lit'])

    # 39, 40, 41: Wall Torch frames 0, 1, 2
    for idx, f in [(39, 0), (40, 1), (41, 2)]:
        ox, oy = tile_origin(idx)
        # Iron sconce
        rect(img, ox+6, oy+9, 4, 5, C['fe_dark'])
        rect(img, ox+7, oy+9, 2, 5, C['fe_mid'])
        rect(img, ox+5, oy+8, 6, 2, C['au_mid'])
        # Flame
        shift = [-1, 0, 1][f]
        rect(img, ox+5, oy+4, 6, 4, C['fi_red'])
        rect(img, ox+6+shift, oy+2, 4, 5, C['fi_org'])
        rect(img, ox+6, oy+4, 4, 3, C['fi_yel'])
        rect(img, ox+7, oy+5, 2, 2, C['fi_wht'])

    # 42: Floor Brazier UNLIT
    ox, oy = tile_origin(42)
    rect(img, ox+3, oy+11, 10, 4, C['ink'])
    rect(img, ox+4, oy+11, 8, 3, C['au_dark'])
    rect(img, ox+2, oy+7, 12, 5, C['au_dark'])
    rect(img, ox+3, oy+8, 10, 3, C['au_mid'])
    rect(img, ox+4, oy+7, 8, 2, C['t_deep'])

    # 43, 44: Floor Brazier LIT frames 0, 1
    for idx, f in [(43, 0), (44, 1)]:
        ox, oy = tile_origin(idx)
        img.paste(img.crop((10*16, 32, 11*16, 48)), (ox, oy))
        sh = f
        rect(img, ox+4, oy+3, 8, 5, C['fi_red'])
        rect(img, ox+5+sh, oy+1, 5, 6, C['fi_org'])
        rect(img, ox+5, oy+4, 6, 4, C['fi_yel'])
        rect(img, ox+6, oy+5, 4, 2, C['fi_wht'])

    # 45: Heart pickup
    ox, oy = tile_origin(45)
    heart_rows = [
        "..XX..XX..",
        ".XHHXXHHX.",
        "XHHHHHHHHX",
        "XHHWWHHHHX",
        "XHHHHHHHHX",
        ".XHHHHHHX.",
        "..XHHHHX..",
        "...XHHX...",
        "....XX...."
    ]
    for ry, row in enumerate(heart_rows):
        for rx, ch in enumerate(row):
            if ch == 'X': put(img, ox+3+rx, oy+4+ry, C['cr_dark'])
            elif ch == 'H': put(img, ox+3+rx, oy+4+ry, C['cr_lit'])
            elif ch == 'W': put(img, ox+3+rx, oy+4+ry, C['cr_hi'])

    # 46: Gold sun-coin pickup
    ox, oy = tile_origin(46)
    rect(img, ox+5, oy+4, 6, 8, C['au_dark'])
    rect(img, ox+4, oy+5, 8, 6, C['au_dark'])
    rect(img, ox+5, oy+5, 6, 6, C['au_lit'])
    rect(img, ox+6, oy+6, 4, 4, C['au_hi'])
    put(img, ox+7, oy+7, C['fi_wht'])

    # 47: Sanctuary Key (ornate golden key)
    ox, oy = tile_origin(47)
    rect(img, ox+5, oy+2, 6, 5, C['au_dark'])
    rect(img, ox+6, oy+3, 4, 3, C['au_hi'])
    rect(img, ox+7, oy+4, 2, 1, C['ink'])
    rect(img, ox+7, oy+7, 2, 7, C['au_lit'])
    rect(img, ox+9, oy+10, 3, 2, C['au_hi'])
    rect(img, ox+9, oy+13, 2, 1, C['au_lit'])

    # --- ROW 3: RELIC, SCROLL, HUD, TREES ---
    # 48: Ancient Scroll
    ox, oy = tile_origin(48)
    rect(img, ox+3, oy+3, 10, 10, C['s_deep'])
    rect(img, ox+4, oy+4, 8, 8, C['s_hi'])
    rect(img, ox+2, oy+3, 12, 2, C['au_lit'])
    rect(img, ox+2, oy+11, 12, 2, C['au_lit'])
    rect(img, ox+6, oy+6, 4, 1, C['t_dark'])
    rect(img, ox+6, oy+8, 4, 1, C['t_dark'])
    rect(img, ox+7, oy+9, 2, 2, C['cr_lit'])

    # 49 & 50: Lantern Relic frames 0, 1
    for idx, bright in [(49, False), (50, True)]:
        ox, oy = tile_origin(idx)
        rect(img, ox+6, oy+1, 4, 2, C['au_lit'])
        rect(img, ox+4, oy+3, 8, 2, C['au_mid'])
        rect(img, ox+4, oy+5, 8, 7, C['au_dark'])
        rect(img, ox+5, oy+5, 6, 7, C['fi_yel'] if not bright else C['fi_wht'])
        rect(img, ox+6, oy+6, 4, 5, C['fi_wht'])
        rect(img, ox+3, oy+12, 10, 2, C['au_lit'])
        rect(img, ox+4, oy+14, 8, 1, C['au_dark'])
        if bright:
            for (px, py) in [(2,6),(13,6),(2,10),(13,10),(7,0)]:
                put(img, ox+px, oy+py, C['au_hi'])

    # 51: HUD Heart Full
    ox, oy = tile_origin(51)
    img.paste(img.crop((13*16, 32, 14*16, 48)), (ox, oy))

    # 52: HUD Heart Half
    ox, oy = tile_origin(52)
    img.paste(img.crop((13*16, 32, 14*16, 48)), (ox, oy))
    for j in range(4, 13):
        for i in range(8, 13):
            if img.getpixel((ox+i, oy+j))[3] > 0:
                put(img, ox+i, oy+j, C['t_deep'])

    # 53: HUD Heart Empty
    ox, oy = tile_origin(53)
    img.paste(img.crop((13*16, 32, 14*16, 48)), (ox, oy))
    for j in range(4, 13):
        for i in range(3, 13):
            if img.getpixel((ox+i, oy+j))[3] > 0:
                put(img, ox+i, oy+j, C['t_deep'])

    # 54: Sword HUD icon
    ox, oy = tile_origin(54)
    for k in range(8):
        put(img, ox+12-k, oy+3+k, C['fe_hi'])
        put(img, ox+11-k, oy+3+k, C['fe_lit'])
    rect(img, ox+3, oy+9, 5, 2, C['au_lit'])
    rect(img, ox+3, oy+11, 2, 3, C['wd_lit'])

    # 55: Lantern HUD icon
    ox, oy = tile_origin(55)
    img.paste(img.crop((1*16, 48, 2*16, 64)), (ox, oy))

    # 56: Key HUD icon
    ox, oy = tile_origin(56)
    img.paste(img.crop((15*16, 32, 16*16, 48)), (ox, oy))

    # 57, 58, 59, 60: 32x32 Olive/Cypress Tree (4 tiles)
    tree = Image.new("RGBA", (32, 32), C['none'])
    # Shadow
    rect(tree, 6, 26, 20, 5, rgba('#140f0c', 90))
    # Trunk
    rect(tree, 12, 19, 8, 10, C['wd_dark'])
    rect(tree, 13, 19, 5, 10, C['wd_mid'])
    rect(tree, 14, 20, 2, 8, C['wd_lit'])
    # Canopy layered circles
    d = ImageDraw.Draw(tree)
    d.ellipse((3, 2, 28, 23), fill=C['g_deep'], outline=C['ink'])
    d.ellipse((5, 3, 26, 20), fill=C['g_dark'])
    d.ellipse((7, 4, 24, 16), fill=C['g_mid'])
    d.ellipse((9, 5, 20, 12), fill=C['g_lit'])
    d.ellipse((11, 6, 16, 9), fill=C['g_hi'])
    for idx, (sx, sy) in [(57,(0,0)), (58,(16,0)), (59,(0,16)), (60,(16,16))]:
        ox, oy = tile_origin(idx)
        img.paste(tree.crop((sx, sy, sx+16, sy+16)), (ox, oy))

    # 61 & 62: Sanctuary Stone Cross Monument (top & base)
    ox, oy = tile_origin(61)
    rect(img, ox+6, oy+2, 4, 14, C['s_dark'])
    rect(img, ox+7, oy+3, 2, 13, C['s_hi'])
    rect(img, ox+3, oy+5, 10, 4, C['s_dark'])
    rect(img, ox+4, oy+6, 8, 2, C['s_hi'])
    ox, oy = tile_origin(62)
    rect(img, ox+3, oy+8, 10, 6, C['s_dark'])
    rect(img, ox+4, oy+9, 8, 4, C['s_lit'])
    rect(img, ox+6, oy, 4, 9, C['s_dark'])
    rect(img, ox+7, oy, 2, 9, C['s_hi'])

    # 63: Stained-glass arched window (wall decor)
    ox, oy = tile_origin(63)
    rect(img, ox, oy, 16, 16, C['t_mid'])
    rect(img, ox+3, oy+2, 10, 12, C['au_dark'])
    rect(img, ox+4, oy+3, 8, 10, C['w_mid'])
    rect(img, ox+5, oy+4, 6, 8, C['au_hi'])
    rect(img, ox+7, oy+3, 2, 10, C['au_dark'])
    rect(img, ox+4, oy+7, 8, 2, C['au_dark'])

    img.save(os.path.join(OUT_DIR, "tiles.png"))

def draw_hero_frame(img, ox, oy, direction, frame):
    # 24x24 Pilgrim-Knight hero
    # Shadow
    rect(img, ox+7, oy+20, 10, 3, rgba('#140f0c', 110))
    bob = -1 if frame in (1, 2) else 0
    stepL = 1 if frame == 1 else (-1 if frame == 2 else 0)
    stepR = -stepL

    # Boots
    rect(img, ox+8, oy+18+stepL, 3, 4, C['h_hair'])
    rect(img, ox+13, oy+18+stepR, 3, 4, C['h_hair'])

    # Cloak back (if facing UP) or tunic body
    if direction == 'UP':
        rect(img, ox+6, oy+10+bob, 12, 9, C['h_clokd'])
        rect(img, ox+7, oy+10+bob, 10, 8, C['h_clok'])
        rect(img, ox+9, oy+11+bob, 6, 6, C['h_clok'])
    else:
        # Blue tunic + ivory tabard + small golden cross
        rect(img, ox+6, oy+10+bob, 12, 9, C['h_blue'])
        rect(img, ox+7, oy+10+bob, 10, 8, C['h_bluel'])
        rect(img, ox+9, oy+11+bob, 6, 8, C['h_ivo'])
        rect(img, ox+11, oy+12+bob, 2, 5, C['au_lit'])
        rect(img, ox+10, oy+13+bob, 4, 2, C['au_lit'])
        # Cloak shoulders
        rect(img, ox+6, oy+10+bob, 3, 5, C['h_clok'])
        rect(img, ox+15, oy+10+bob, 3, 5, C['h_clok'])

    # Head
    rect(img, ox+7, oy+3+bob, 10, 8, C['ink'])
    rect(img, ox+8, oy+4+bob, 8, 6, C['h_skin'])
    # Hair
    rect(img, ox+7, oy+3+bob, 10, 3, C['h_hair'])
    rect(img, ox+8, oy+3+bob, 7, 2, C['h_hairl'])
    if direction == 'UP':
        rect(img, ox+8, oy+4+bob, 8, 6, C['h_hair'])
        rect(img, ox+9, oy+4+bob, 6, 4, C['h_hairl'])
    elif direction == 'DOWN':
        put(img, ox+9, oy+7+bob, C['ink'])
        put(img, ox+14, oy+7+bob, C['ink'])
    elif direction == 'LEFT':
        rect(img, ox+12, oy+4+bob, 4, 6, C['h_hair'])
        put(img, ox+9, oy+7+bob, C['ink'])
    elif direction == 'RIGHT':
        rect(img, ox+8, oy+4+bob, 4, 6, C['h_hair'])
        put(img, ox+14, oy+7+bob, C['ink'])

    # Warm Lantern at hip
    if direction != 'UP':
        lx = ox + (16 if direction != 'RIGHT' else 6)
        rect(img, lx, oy+14+bob, 3, 4, C['au_dark'])
        rect(img, lx+1, oy+15+bob, 1, 2, C['fi_yel'])

    # Attack pose (frame 3): Sword of Truth thrust/slash!
    if frame == 3:
        if direction == 'DOWN':
            rect(img, ox+11, oy+17, 2, 7, C['fe_hi'])
            rect(img, ox+9, oy+16, 6, 2, C['au_lit'])
        elif direction == 'UP':
            rect(img, ox+11, oy+0, 2, 6, C['fe_hi'])
            rect(img, ox+9, oy+5, 6, 2, C['au_lit'])
        elif direction == 'LEFT':
            rect(img, ox+0, oy+12, 7, 2, C['fe_hi'])
            rect(img, ox+6, oy+10, 2, 6, C['au_lit'])
        elif direction == 'RIGHT':
            rect(img, ox+17, oy+12, 7, 2, C['fe_hi'])
            rect(img, ox+16, oy+10, 2, 6, C['au_lit'])

def make_hero():
    img = Image.new("RGBA", (96, 96), C['none'])
    dirs = ['DOWN', 'UP', 'LEFT', 'RIGHT']
    for r, d in enumerate(dirs):
        for c in range(4):
            draw_hero_frame(img, c*24, r*24, d, c)
    img.save(os.path.join(OUT_DIR, "hero.png"))

def make_slash():
    img = Image.new("RGBA", (96, 24), C['none'])
    # 4 frames of golden-white sword crescent arc
    for f in range(4):
        ox = f * 24
        d = ImageDraw.Draw(img)
        if f == 0:
            d.arc((ox+2, 2, ox+21, 21), start=200, end=330, fill=C['au_hi'], width=3)
        elif f == 1:
            d.arc((ox+2, 2, ox+21, 21), start=180, end=355, fill=C['fe_hi'], width=4)
            d.arc((ox+4, 4, ox+19, 19), start=190, end=350, fill=C['au_lit'], width=2)
        elif f == 2:
            d.arc((ox+2, 2, ox+21, 21), start=220, end=360, fill=C['au_hi'], width=3)
        else:
            d.arc((ox+4, 4, ox+20, 20), start=260, end=355, fill=rgba('#fff099', 150), width=2)
    img.save(os.path.join(OUT_DIR, "slash.png"))

def make_elder():
    img = Image.new("RGBA", (48, 24), C['none'])
    for f in range(2):
        ox = f * 24
        bob = -f
        rect(img, ox+7, oy := 20, 10, 3, rgba('#140f0c', 110))
        # Sage robe
        rect(img, ox+6, 10+bob, 12, 11, C['el_sage'])
        rect(img, ox+8, 10+bob, 8, 10, C['el_sagel'])
        rect(img, ox+10, 11+bob, 4, 9, C['h_ivo'])
        # Head + silver beard
        rect(img, ox+8, 4+bob, 8, 6, C['h_skin'])
        rect(img, ox+7, 3+bob, 10, 3, C['el_hair'])
        rect(img, ox+8, 9+bob, 8, 4, C['el_hair'])
        put(img, ox+9, 7+bob, C['ink'])
        put(img, ox+14, 7+bob, C['ink'])
        # Wooden staff
        rect(img, ox+18, 5+bob, 2, 16, C['wd_lit'])
        rect(img, ox+17, 4+bob, 4, 2, C['au_lit'])
    img.save(os.path.join(OUT_DIR, "npc_elder.png"))

def make_enemies():
    img = Image.new("RGBA", (96, 72), C['none'])
    # Row 0: Stone Beetle (4 frames)
    for f in range(4):
        ox, oy = f*24, 0
        bob = -1 if f % 2 == 1 else 0
        rect(img, ox+6, oy+18, 12, 3, rgba('#140f0c', 110))
        # Legs
        lx = 1 if f % 2 else 0
        for ly in (11, 14, 17):
            rect(img, ox+4, oy+ly+lx, 3, 2, C['fe_dark'])
            rect(img, ox+17, oy+ly+(1-lx), 3, 2, C['fe_dark'])
        # Armored shell
        rect(img, ox+6, oy+7+bob, 12, 11, C['ink'])
        rect(img, ox+7, oy+8+bob, 10, 9, C['fe_mid'])
        rect(img, ox+8, oy+9+bob, 8, 6, C['fe_lit'])
        rect(img, ox+11, oy+8+bob, 2, 9, C['fe_dark'])
        # Bronze trim & glowing amber eyes
        rect(img, ox+8, oy+15+bob, 8, 2, C['au_mid'])
        put(img, ox+9, oy+15+bob, C['fi_yel'])
        put(img, ox+14, oy+15+bob, C['fi_yel'])

    # Row 1: Shadow Wisp (4 frames)
    for f in range(4):
        ox, oy = f*24, 24
        dy = [0, -1, -2, -1][f]
        rect(img, ox+8, oy+19, 8, 2, rgba('#140f0c', 80))
        rect(img, ox+7, oy+6+dy, 10, 10, C['en_purd'])
        rect(img, ox+8, oy+5+dy, 8, 10, C['en_pur'])
        rect(img, ox+9, oy+7+dy, 6, 7, C['en_purl'])
        rect(img, ox+10, oy+3+dy+(f%2), 4, 3, C['en_purh'])
        # Eyes
        rect(img, ox+9, oy+10+dy, 2, 2, C['fi_yel'])
        rect(img, ox+13, oy+10+dy, 2, 2, C['fi_yel'])

    # Row 2: Temple Bat (4 frames)
    for f in range(4):
        ox, oy = f*24, 48
        wing_up = f in (0, 3)
        dy = -1 if wing_up else 1
        rect(img, ox+9, oy+19, 6, 2, rgba('#140f0c', 80))
        # Wings
        wy = 7 if wing_up else 11
        rect(img, ox+2, oy+wy+dy, 7, 5, C['en_batd'])
        rect(img, ox+3, oy+wy+1+dy, 5, 3, C['en_bat'])
        rect(img, ox+15, oy+wy+dy, 7, 5, C['en_batd'])
        rect(img, ox+16, oy+wy+1+dy, 5, 3, C['en_bat'])
        # Body + ears + red eyes
        rect(img, ox+9, oy+8+dy, 6, 8, C['en_batd'])
        rect(img, ox+10, oy+9+dy, 4, 6, C['en_batl'])
        put(img, ox+9, oy+7+dy, C['en_bat'])
        put(img, ox+14, oy+7+dy, C['en_bat'])
        put(img, ox+10, oy+11+dy, C['cr_lit'])
        put(img, ox+13, oy+11+dy, C['cr_lit'])

    img.save(os.path.join(OUT_DIR, "enemies.png"))

if __name__ == "__main__":
    make_tiles()
    make_hero()
    make_slash()
    make_elder()
    make_enemies()
    print("Generated all 16-bit pixel art spritesheets in", OUT_DIR)
