#!/usr/bin/env python3
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = "/workspace/jeu-zelda-chretien"
FONT = ROOT + "/public/assets/fonts/Press_Start_2P/PressStart2P-Regular.ttf"
W, H = 1200, 630

def native(path):
    im = Image.open(path).convert("RGBA")
    return im.resize((320, 224), Image.Resampling.NEAREST)

court = native(ROOT + "/previews/og-src/courtyard-canvas.png")
temple = native(ROOT + "/previews/og-src/temple-canvas.png")

# Background: temple, scaled 4x (1280x896), center-cropped to 1200x630, darkened warm
bg = temple.resize((1280, 896), Image.Resampling.NEAREST)
top = (896 - H) // 2
bg = bg.crop((40, top, 40 + W, top + H))
dark = Image.new("RGBA", (W, H), (20, 12, 8, 150))
bg = Image.alpha_composite(bg, dark)

# Left warm gradient so title reads clearly
grad = Image.new("RGBA", (W, H), (0, 0, 0, 0))
gd = ImageDraw.Draw(grad)
for x in range(W):
    # stronger on left
    a = int(max(0, 190 * (1 - x / 760)))
    gd.line([(x, 0), (x, H)], fill=(18, 11, 7, a))
bg = Image.alpha_composite(bg, grad)

# Courtyard panel, 2x = 640x448, right side
panel = court.resize((640, 448), Image.Resampling.NEAREST)
px, py = 1200 - 640 - 36, (H - 448) // 2
# drop shadow
shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
sd = ImageDraw.Draw(shadow)
sd.rounded_rectangle((px - 6, py - 2, px + 640 + 10, py + 448 + 12), radius=10, fill=(0, 0, 0, 140))
bg = Image.alpha_composite(bg, shadow)
frame = Image.new("RGBA", (W, H), (0, 0, 0, 0))
fd = ImageDraw.Draw(frame)
fd.rectangle((px - 8, py - 8, px + 640 + 7, py + 448 + 7), fill=(61, 40, 23, 255))
fd.rectangle((px - 5, py - 5, px + 640 + 4, py + 448 + 4), fill=(217, 165, 54, 255))
fd.rectangle((px - 2, py - 2, px + 640 + 1, py + 448 + 1), fill=(61, 40, 23, 255))
bg = Image.alpha_composite(bg, frame)
bg.paste(panel, (px, py), panel)

draw = ImageDraw.Draw(bg)
title_font = ImageFont.truetype(FONT, 40)
sub_font = ImageFont.truetype(FONT, 16)
small_font = ImageFont.truetype(FONT, 14)

def text_shadow(xy, text, font, fill, shadow=(40, 22, 8, 255), off=4):
    x, y = xy
    draw.text((x + off, y + off), text, font=font, fill=shadow)
    draw.text((x, y), text, font=font, fill=fill)

# emblem
ex, ey, er = 78, 118, 34
draw.ellipse((ex - er, ey - er, ex + er, ey + er), fill=(217, 147, 38, 255), outline=(255, 243, 196, 255), width=3)
draw.ellipse((ex - 18, ey - 18, ex + 18, ey + 18), fill=(255, 232, 138, 255))
# star
star = [(ex, ey - 16), (ex + 5, ey - 5), (ex + 16, ey), (ex + 5, ey + 5), (ex, ey + 16), (ex - 5, ey + 5), (ex - 16, ey), (ex - 5, ey - 5)]
draw.polygon(star, fill=(92, 55, 12, 255))

text_shadow((48, 188), "SANCTUAIRE", title_font, (245, 203, 92, 255))
text_shadow((48, 246), "DE LUMIÈRE", title_font, (245, 203, 92, 255))
draw.text((50, 322), "Aventure 16-bit · Intro", font=sub_font, fill=(247, 236, 213, 255))
draw.text((50, 360), "Sanctuary of Light", font=small_font, fill=(201, 181, 147, 255))

# gold rule
draw.rectangle((50, 404, 300, 408), fill=(217, 165, 54, 255))
draw.text((50, 428), "FR · EN", font=small_font, fill=(245, 203, 92, 255))

out = ROOT + "/og-preview.png"
bg.convert("RGB").save(out, "PNG", optimize=True)
im = Image.open(out)
print(out, im.size, im.mode)
