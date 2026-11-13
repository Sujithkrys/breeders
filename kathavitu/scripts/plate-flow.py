# plate-flow.py <name>: build the motion map for a photo plate from kathavitu/kaleshwaram/src/plates/<name>.json
#   R,G = which way the water runs and how far it is pushed (0.5 = still), B = where calm water ripples.
# The json gives points in "view" pixels (the size the plate was looked at when the points were read off).
import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

name = sys.argv[1]
spec = json.load(open(f'D:/Breeders/src/kaleshwaram/plates/{name}.json', encoding='utf8'))
im = Image.open(f'D:/Breeders/public/kaleshwaram/plates/{name}.jpg').convert('RGB')
W, H = im.size
k = W / spec['view'][0]
MAX = 32.0                                   # px of push that maps to full scale
vx = np.zeros((H, W), np.float32); vy = np.zeros((H, W), np.float32)

def blur(a, r): return np.asarray(Image.fromarray((a * 255).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32) / 255

for s in spec.get('strokes', []):
    pts = [(x * k, y * k) for x, y in s['pts']]; w = s['w'] * k; a0, a1 = s['amp'], s.get('end', s['amp'])
    n = len(pts) - 1
    for i in range(n):
        (x0, y0), (x1, y1) = pts[i], pts[i + 1]
        m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
        d.line([x0, y0, x1, y1], fill=255, width=max(2, int(w)))
        d.ellipse([x0 - w / 2, y0 - w / 2, x0 + w / 2, y0 + w / 2], fill=255); d.ellipse([x1 - w / 2, y1 - w / 2, x1 + w / 2, y1 + w / 2], fill=255)
        mk = blur(np.asarray(m, np.float32) / 255, max(2, w * 0.28))
        L = max(1e-6, float(np.hypot(x1 - x0, y1 - y0))); amp = a0 + (a1 - a0) * (i + 0.5) / n
        # where strokes overlap, the stronger one wins
        cur = np.hypot(vx, vy); new = mk * amp; win = new > cur
        vx = np.where(win, new * (x1 - x0) / L, vx); vy = np.where(win, new * (y1 - y0) / L, vy)

rip = np.zeros((H, W), np.float32)
for r in spec.get('ripple', []):
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon([(x * k, y * k) for x, y in r['poly']], fill=255)
    rip = np.maximum(rip, np.asarray(m, np.float32) / 255 * r.get('k', 1))
if spec.get('noSand', True):
    a = np.asarray(im.filter(ImageFilter.GaussianBlur(2)), np.float32)
    sand = ((a[..., 0] > 168) & (a[..., 0] - a[..., 2] > 42)).astype(np.float32)
    rip = rip * (1 - blur(sand, 3).clip(0, 1))
rip = blur(rip, 5)
out = np.stack([(0.5 + 0.5 * vx / MAX), (0.5 + 0.5 * vy / MAX), rip], -1)
Image.fromarray((out * 255).clip(0, 255).astype(np.uint8)).save(f'D:/Breeders/public/kaleshwaram/plates/{name}_flow.png')
print('flow', name, (W, H), 'max push', float(np.hypot(vx, vy).max()))
