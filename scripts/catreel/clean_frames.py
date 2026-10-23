# Cleans the cat's source frames (public/catreel/frames/cC_NNN.jpg) → public/catreel/frames-clean/ (same names):
#  1. paints out Google Flow's watermark (the sparkle on the laptop, bottom right, same place in every frame)
#  2. matches every clip's colour and exposure to clip 1 (clip 5 is lit ~8% brighter and warmer, so the face jumped
#     lighter whenever the lip sync used it), per channel in Lab
#  3. smooths small frame-to-frame exposure flicker inside each clip
# lipsync2.py reads frames-clean/ when it exists.
import glob, os, re
import cv2
import numpy as np

ROOT = "D:/Breeders/public/catreel"
OUT = f"{ROOT}/frames-clean"
LOGO = (600, 1160, 27)  # centre x, y and radius of the sparkle (720×1280 frames)
os.makedirs(OUT, exist_ok=True)

# the sparkle's shape (a four-point astroid), a little larger so no edge is left
yy, xx = np.mgrid[0:1280, 0:720].astype(np.float32)
cx, cy, r = LOGO
mask = ((np.abs(xx - cx) / r) ** (2 / 3) + (np.abs(yy - cy) / r) ** (2 / 3) <= 1).astype(np.uint8) * 255
mask = cv2.dilate(mask, np.ones((7, 7), np.uint8))

files = sorted(glob.glob(f"{ROOT}/frames/c*_*.jpg"))
clips = {}
for f in files:
    c = int(re.search(r"c(\d)_", os.path.basename(f)).group(1))
    clips.setdefault(c, []).append(f)

def lab_stats(paths):
    acc = []
    for p in paths[::6]:
        lab = cv2.cvtColor(cv2.imread(p), cv2.COLOR_BGR2LAB).astype(np.float32)
        acc.append(lab.reshape(-1, 3))
    a = np.concatenate(acc)
    return a.mean(0), a.std(0)

ref_m, ref_s = lab_stats(clips[1])
for c, paths in sorted(clips.items()):
    m, s = lab_stats(paths)
    # per-frame lightness, smoothed over ~0.5 s, to take out flicker
    lum = np.array([cv2.cvtColor(cv2.imread(p), cv2.COLOR_BGR2LAB)[:, :, 0].mean() for p in paths], np.float32)
    k = 13
    pad = np.pad(lum, (k // 2, k // 2), mode="edge")
    smooth = np.convolve(pad, np.ones(k) / k, mode="valid")
    for p, l, sm in zip(paths, lum, smooth):
        img = cv2.imread(p)
        img = cv2.inpaint(img, mask, 6, cv2.INPAINT_TELEA)
        lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB).astype(np.float32)
        lab[:, :, 0] += sm - l                      # flicker out
        lab = (lab - m) / s * ref_s + ref_m         # clip → clip 1's look
        img = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
        cv2.imwrite(f"{OUT}/{os.path.basename(p)}", img, [cv2.IMWRITE_JPEG_QUALITY, 94])
    print(f"clip {c}: {len(paths)} frames, L {m[0]:.1f} -> {ref_m[0]:.1f}, flicker +-{np.abs(lum - smooth).max():.1f}", flush=True)
print("done")
