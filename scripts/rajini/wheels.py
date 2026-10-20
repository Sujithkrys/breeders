# Cuts each wheel out of the auto photo as a round texture (the ellipse un-squashed to a circle) so it can be spun,
# plus a mask of where that wheel is visible in the photo (tyre/rim pixels inside the ellipse, not the yellow mudguard).
# usage: python scripts/rajini/wheels.py <photo.png> <out dir>
import json, sys
import numpy as np
from PIL import Image, ImageDraw

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGBA"); a = np.asarray(im).astype(float)
WHEELS = {"front": (82, 574, 72, 64), "rear": (785, 537, 62, 66)}  # cx, cy, rx, ry in photo pixels
meta = {"w": im.width, "h": im.height, "wheels": {}}
yy, xx = np.mgrid[0:im.height, 0:im.width]
for name, (cx, cy, rx, ry) in WHEELS.items():
    box = (cx - rx, cy - ry, cx + rx, cy + ry)
    tex = im.crop(box).resize((256, 256), Image.LANCZOS)
    # body paint caught in the crop (the mudguard) would spin with the wheel: refill it with the wheel's own
    # colour at the same radius, so the texture is all tyre and rim
    t = np.asarray(tex).astype(float)
    ty, tx = np.mgrid[0:256, 0:256]; rad = np.hypot(tx - 127.5, ty - 127.5)
    bad = ((t[..., 0] > 130) & (t[..., 2] < 120) & (t[..., 0] - t[..., 2] > 50)) | (t[..., 3] < 128)
    for r0 in range(0, 130, 3):
        ring = (rad >= r0) & (rad < r0 + 3)
        good = ring & ~bad
        if good.sum() > 10:
            t[ring & bad, :3] = np.median(t[good, :3], axis=0)
    t[..., 3] = 255
    tex = Image.fromarray(t.astype(np.uint8), "RGBA")
    circ = Image.new("L", (256, 256), 0); ImageDraw.Draw(circ).ellipse((2, 2, 253, 253), fill=255)
    tex.putalpha(Image.fromarray(np.minimum(np.asarray(tex)[..., 3], np.asarray(circ)).astype(np.uint8)))
    tex.save(f"{out}/wheel_{name}.png")
    inside = ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2 <= 0.97
    yellowish = (a[..., 0] > 140) & (a[..., 1] > 95) & (a[..., 2] < 110) & (a[..., 0] - a[..., 2] > 60)
    vis = inside & ~yellowish & (a[..., 3] > 128)
    m = np.zeros((im.height, im.width, 4), np.uint8); m[..., 3] = vis * 255
    Image.fromarray(m, "RGBA").save(f"{out}/wheelmask_{name}.png")
    meta["wheels"][name] = {"cx": cx, "cy": cy, "rx": rx, "ry": ry}
json.dump(meta, open(f"{out}/wheels.json", "w"))
# check image: the photo with the ellipses drawn
chk = Image.new("RGBA", im.size, (255, 255, 255, 255)); chk.alpha_composite(im); d = ImageDraw.Draw(chk)
for cx, cy, rx, ry in WHEELS.values(): d.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), outline=(255, 0, 0, 255), width=2)
chk.convert("RGB").save(sys.argv[3] if len(sys.argv) > 3 else f"{out}/check.png")
print("ok")
