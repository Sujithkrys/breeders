# Six ways to show a real auto-rickshaw photo as premium motion graphics, on a white vertical page, small at centre.
# usage: python scripts/rajini/treatments.py <cutout.png> <out dir>
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
W, H = 1080, 1920
SIZE = 330  # auto width on the page: ~30% so the look can be judged; the film uses 10–20%
YEL, INK = (255, 194, 14), (12, 12, 12)

cut = Image.open(src).convert("RGBA")
bb = cut.getbbox(); cut = cut.crop(bb)
sc = SIZE / cut.width
def at(scale):  # the cut-out at a working resolution
    return cut.resize((int(cut.width * sc * scale), int(cut.height * sc * scale)), Image.LANCZOS)
def page():
    return Image.new("RGB", (W, H), (255, 255, 255))
def place(im, pg, shadow=True):
    x, y = (W - im.width) // 2, (H - im.height) // 2
    if shadow:
        sh = Image.new("L", (W, H), 0); d = ImageDraw.Draw(sh)
        d.ellipse((x + im.width * 0.08, y + im.height - 18, x + im.width * 0.92, y + im.height + 14), fill=90)
        sh = sh.filter(ImageFilter.GaussianBlur(14))
        pg.paste((0, 0, 0), (0, 0), sh.point(lambda v: int(v * 0.5)))
    pg.paste(im, (x, y), im if im.mode == "RGBA" else None)
    return pg

# 1 · the real photo, clean cut-out with a contact shadow
place(at(1), page()).save(f"{out}/1_photo.png")

# 2 · halftone: black dots, size by darkness, inside the auto's shape
def halftone(step, colour_fn):
    im = at(1); a = np.asarray(im).astype(float)
    pg = page(); d = ImageDraw.Draw(pg)
    ox, oy = (W - im.width) // 2, (H - im.height) // 2
    for y in range(0, im.height, step):
        for x in range(0, im.width, step):
            px = a[y, x]
            if px[3] < 128: continue
            lum = (0.3 * px[0] + 0.59 * px[1] + 0.11 * px[2]) / 255
            col, k = colour_fn(px[:3], lum)
            r = step * 0.5 * k
            if r > 0.4: d.ellipse((ox + x - r, oy + y - r, ox + x + r, oy + y + r), fill=col)
    return pg
halftone(6, lambda c, l: (INK, 1 - l * 0.85)).save(f"{out}/2_halftone.png")

# 3 · two-colour halftone: the yellow paint in yellow dots, everything else in black
def two(c, l):
    r, g, b = c
    yellowish = r > 150 and g > 110 and b < 120 and r - b > 70
    return (YEL, 0.95) if yellowish else (INK, max(0.15, 1 - l))
halftone(6, two).save(f"{out}/3_duo_halftone.png")

# 4 · hairline engraving: the photo's edges drawn as fine black lines
im = at(2)
g = im.convert("L").filter(ImageFilter.GaussianBlur(1.2))
ed = np.asarray(g.filter(ImageFilter.FIND_EDGES)).astype(float)
mask = np.asarray(im)[..., 3] > 128
ed = np.where(mask, ed, 0)
line = Image.fromarray(np.clip(255 - ed * 4.5, 0, 255).astype(np.uint8)).resize((im.width // 2, im.height // 2), Image.LANCZOS)
pg = page(); pg.paste(line, ((W - line.width) // 2, (H - line.height) // 2), Image.fromarray((mask * 255).astype(np.uint8)).resize(line.size))
pg.save(f"{out}/4_engraving.png")

# 5 · particles: the auto as a cloud of dots, half assembled (the moment before it forms)
im = at(1); a = np.asarray(im)
pg = page(); d = ImageDraw.Draw(pg); rng = np.random.default_rng(3)
ox, oy = (W - im.width) // 2, (H - im.height) // 2
for y in range(0, im.height, 5):
    for x in range(0, im.width, 5):
        px = a[y, x]
        if px[3] < 128: continue
        k = rng.random()
        t = min(1, max(0, (x / im.width) * 1.6 - 0.3 + rng.normal(0, 0.08)))  # assembled from left to right
        sx = ox + x + (1 - t) * rng.normal(0, 140); sy = oy + y + (1 - t) * rng.normal(0, 140)
        col = tuple(int(v) for v in px[:3]) if t > 0.85 else INK
        r = 1.6 + 0.8 * k
        d.ellipse((sx - r, sy - r, sx + r, sy + r), fill=col)
pg.save(f"{out}/5_particles.png")

# 6 · duotone: the photo reduced to black + yellow + white, poster-flat but photographic
im = at(1); a = np.asarray(im).astype(float)
lum = (0.3 * a[..., 0] + 0.59 * a[..., 1] + 0.11 * a[..., 2]) / 255
yel = (a[..., 0] > 150) & (a[..., 1] > 110) & (a[..., 2] < 120) & (a[..., 0] - a[..., 2] > 70)
outc = np.where(yel[..., None], np.array(YEL), np.where((lum < 0.45)[..., None], np.array(INK), np.array([245, 243, 236])))
rgba = np.dstack([outc, a[..., 3]]).astype(np.uint8)
place(Image.fromarray(rgba, "RGBA"), page()).save(f"{out}/6_duotone.png")
print("ok")
