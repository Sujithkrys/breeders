# A clean "sticker" cut-out of one frame of the v2 cat (for the freeze-intro): isnet alone loses the black T-shirt
# against the dark room, so GrabCut refines it — sure foreground = isnet's confident cat + the shirt band under the
# face, sure background = everything outside an oval round the cat — then the largest blob is kept, holes filled and
# the edge feathered. Writes public/catreel2/matte/m_NNNNN.webp and f_NNNNN.jpg for that frame.
# Usage: python sticker_matte.py <frame>
import sys
import cv2
import numpy as np

ROOT = "D:/Breeders/public/catreel2"
n = int(sys.argv[1])
cap = cv2.VideoCapture(f"{ROOT}/cat.mp4")
cap.set(cv2.CAP_PROP_POS_FRAMES, n)
ok, f = cap.read()
h, w = f.shape[:2]
old = cv2.imread(f"{ROOT}/matte/isnet_{n:05d}.webp", cv2.IMREAD_UNCHANGED)   # isnet's own cut-out, kept aside
a = old[..., 3] if old is not None else np.zeros((h, w), np.uint8)
import json, re
track = json.loads(re.search(r"TRACK: \[number, number\]\[\] = (\[.*?\]);", open("D:/Breeders/src/catreel2/data.ts", encoding="utf8").read()).group(1))
tx, ty = track[n][0] * w, track[n][1] * h
m = np.full((h, w), cv2.GC_BGD, np.uint8)
cv2.ellipse(m, (int(tx), int(ty + 0.17 * h)), (int(0.31 * w), int(0.43 * h)), 0, 0, 360, cv2.GC_PR_BGD, -1)
cv2.ellipse(m, (int(tx), int(ty + 0.13 * h)), (int(0.25 * w), int(0.33 * h)), 0, 0, 360, cv2.GC_PR_FGD, -1)
inner = np.zeros((h, w), np.uint8)                              # the cat's own outline
cv2.ellipse(inner, (int(tx), int(ty + 0.13 * h)), (int(0.25 * w), int(0.33 * h)), 0, 0, 360, 1, -1)
m[(a > 200) & (inner > 0)] = cv2.GC_FGD                         # isnet counts only inside it: the office chair stays out
cv2.ellipse(m, (int(tx), int(ty + 0.17 * h)), (int(0.16 * w), int(0.07 * h)), 0, 0, 360, cv2.GC_FGD, -1)   # the shirt
bgd, fgd = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
cv2.grabCut(f, m, None, bgd, fgd, 6, cv2.GC_INIT_WITH_MASK)
fg = np.where((m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
k, lab, stats, _ = cv2.connectedComponentsWithStats(fg)
fg = np.where(lab == 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA]), 255, 0).astype(np.uint8)
ff = fg.copy(); cv2.floodFill(ff, np.zeros((h + 2, w + 2), np.uint8), (0, 0), 255)
fg = fg | cv2.bitwise_not(ff)                                   # holes filled
fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
alpha = cv2.GaussianBlur(fg, (0, 0), 1.6)
near = cv2.dilate(fg, np.ones((15, 15), np.uint8)) > 0          # isnet's fine fur edge, but only where it touches the cat
alpha = np.maximum(alpha, np.where((a > 128) & near, a, 0)).astype(np.uint8)
cv2.imwrite(f"{ROOT}/matte/m_{n:05d}.webp", np.dstack([f, alpha]), [cv2.IMWRITE_WEBP_QUALITY, 92])
cv2.imwrite(f"{ROOT}/matte/f_{n:05d}.jpg", f, [cv2.IMWRITE_JPEG_QUALITY, 92])
bg = np.full((h, w, 3), (232, 239, 242), np.uint8)
k = (alpha / 255.0)[..., None]
cv2.imwrite(f"D:/render/sticker_{n}.jpg", cv2.resize((f * k + bg * (1 - k)).astype(np.uint8), (360, 640)))
print("sticker matte", n)
