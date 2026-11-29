"""Crop sourced portraits to 4:5 head-and-shoulders prints for public/people.
  python3 people.py <raw dir> <out dir>    (only files present in <raw dir> are processed)"""
import os, sys
from PIL import Image, ImageOps
# key: (centre x, centre y, crop width) as fractions of the source image
CROPS = {
    "burgula": (0.50, 0.25, 0.62), "ranga": (0.50, 0.36, 0.95), "gopala": (0.55, 0.38, 0.92),
    "sanjiva": (0.50, 0.40, 0.95), "chenna": (0.50, 0.33, 0.80), "latchanna": (0.50, 0.30, 0.90), "fazl": (0.50, 0.38, 0.92),
}
raw, out = sys.argv[1:3]
for f in sorted(os.listdir(raw)):
    k, ext = os.path.splitext(f)
    if k not in CROPS: continue
    try: im = Image.open(os.path.join(raw, f))
    except Exception: continue
    im = ImageOps.grayscale(im).convert("RGB")
    cx, cy, cw = CROPS[k]
    w = cw * im.width; h = w * 1.25
    if h > im.height: h = im.height; w = h / 1.25
    l = min(max(0, cx * im.width - w / 2), im.width - w); t = min(max(0, cy * im.height - h / 2), im.height - h)
    im.crop((round(l), round(t), round(l + w), round(t + h))).resize((480, 600), Image.LANCZOS).save(os.path.join(out, k + ".jpg"), quality=90)
    print("ok", k)
