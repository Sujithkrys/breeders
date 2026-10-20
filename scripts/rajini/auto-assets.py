# Builds the auto demo's assets from the cut-out photo: the photo, a duotone (yellow/black/paper), a hairline
# engraving (transparent), and a dot field (positions, size, colour) for the particle and halftone stages.
# usage: python scripts/rajini/auto-assets.py <cutout.png> <out dir>
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
cut = Image.open(src).convert("RGBA")
cut = cut.crop(cut.getbbox())
WPX = 880  # 4x the 220 px it occupies on the 1080 page, so it stays sharp at 4K
im = cut.resize((WPX, round(cut.height * WPX / cut.width)), Image.LANCZOS)
a = np.asarray(im).astype(float)
im.save(f"{out}/photo.png")
lum = (0.3 * a[..., 0] + 0.59 * a[..., 1] + 0.11 * a[..., 2]) / 255
yel = (a[..., 0] > 140) & (a[..., 1] > 95) & (a[..., 2] < 110) & (a[..., 0] - a[..., 2] > 70)
paper = np.array([246, 244, 238]); Y = np.array([255, 194, 14]); K = np.array([12, 12, 12])
duo = np.where(yel[..., None], Y, np.where((lum < 0.42)[..., None], K, paper))
Image.fromarray(np.dstack([duo, a[..., 3]]).astype(np.uint8), "RGBA").save(f"{out}/duo.png")
g = im.convert("L").filter(ImageFilter.GaussianBlur(1.4))
ed = np.asarray(g.filter(ImageFilter.FIND_EDGES)).astype(float)
ink = np.clip(ed * 4.0, 0, 255) * (a[..., 3] > 128)
Image.fromarray(np.dstack([np.zeros_like(ink), np.zeros_like(ink), np.zeros_like(ink), ink]).astype(np.uint8), "RGBA").save(f"{out}/engrave.png")
# dots on a grid: 64 across the auto
step = WPX / 64
dots = []
for y in np.arange(step / 2, im.height, step):
    for x in np.arange(step / 2, WPX, step):
        px = a[int(y), int(x)]
        if px[3] < 128: continue
        l = (0.3 * px[0] + 0.59 * px[1] + 0.11 * px[2]) / 255
        isY = bool(px[0] > 140 and px[1] > 95 and px[2] < 110 and px[0] - px[2] > 70)
        dots.append([round(x / WPX, 4), round(y / WPX, 4), round(max(0.12, 1 - l * 0.9), 3), 1 if isY else 0])
json.dump({"aspect": round(im.height / WPX, 4), "step": round(1 / 64, 5), "dots": dots}, open(f"{out}/dots.json", "w"))
print("dots", len(dots), "size", im.size)
