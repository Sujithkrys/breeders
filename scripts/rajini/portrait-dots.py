# Two real portraits (Wikimedia Commons, CC BY-SA 3.0) → one shared dot grid inside a disc, OpenAI-specimen style.
# Each dot gets a size per portrait (darker = bigger), so the film can morph one face into the other dot by dot.
# usage: python scripts/rajini/portrait-dots.py <classic.jpg> <today.jpg> <out.json> <preview.png>
import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageOps, ImageFilter
from rembg import remove, new_session

classic, today, out, preview = sys.argv[1:5]
N = 78  # dots across the disc
sess = new_session("isnet-general-use")
def prep(path, box):
    im = Image.open(path).convert("RGB").crop(box).resize((640, 640), Image.LANCZOS)
    cut = remove(im, session=sess, post_process_mask=True)
    a = np.asarray(cut)[..., 3].astype(float) / 255
    # equalise the tones inside the person only, so skin carries midtone dots and features read
    g = np.asarray(im.convert("L").filter(ImageFilter.GaussianBlur(1.0))).astype(float)
    inside = a > 0.5
    ranks = np.argsort(np.argsort(g[inside]))
    eq = g.copy(); eq[inside] = 255 * ranks / max(1, ranks.size - 1)
    # keep a little of the original contrast so highlights stay bright
    g = 0.7 * eq + 0.3 * g
    return g / 255, a
# square crops framing the head the same way: hair top near the upper edge, chin a little below centre
A = prep(classic, (150, 30, 870, 750))
B = prep(today, (25, 0, 475, 450))
dots = []
c = (N - 1) / 2
for j in range(N):
    for i in range(N):
        dx, dy = (i - c) / c, (j - c) / c
        if dx * dx + dy * dy > 1: continue
        x, y = int((i + 0.5) / N * 640), int((j + 0.5) / N * 640)
        sz = []
        for lum, alpha in (A, B):
            l = lum[y, x]; a = alpha[y, x]
            sz.append(round(float(a * (1 - l) ** 0.9), 3))
        dots.append([round(i / (N - 1), 4), round(j / (N - 1), 4), sz[0], sz[1]])
json.dump({"n": N, "dots": dots}, open(out, "w"))
# preview: both portraits as dots, side by side
pv = Image.new("RGB", (1300, 650), "white"); d = ImageDraw.Draw(pv)
step = 600 / N
for k in range(2):
    for u, v, s0, s1 in dots:
        s = (s0, s1)[k]
        r = max(0.8, step * 0.55 * s)
        x, y = 25 + k * 650 + u * 600, 25 + v * 600
        d.ellipse((x - r, y - r, x + r, y + r), fill=(12, 12, 12))
pv.save(preview)
print("dots", len(dots))
