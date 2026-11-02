# The freeze-intro sticker the v1 way: not just the cat but the whole foreground — cat, boom mic, desk and laptop — so
# the frozen frame, zoomed in, becomes one big die-cut sticker that runs off the bottom (v1's look). Starts from the
# clean cat cut-out (sticker_matte.py), adds the desk + laptop (sure foreground below the paws) and draws the
# mic from its outline (too dark for GrabCut); the chair and the wall stay out. Overwrites public/catreel2/matte/m_NNNNN.webp.
# Usage: python sticker_full.py <frame>   (run sticker_matte.py <frame> first)
import sys
import cv2
import numpy as np

ROOT = "D:/Breeders/public/catreel2"
n = int(sys.argv[1])
cap = cv2.VideoCapture(f"{ROOT}/cat.mp4")
cap.set(cv2.CAP_PROP_POS_FRAMES, n)
ok, f = cap.read()
h, w = f.shape[:2]
cat = cv2.imread(f"{ROOT}/matte/m_{n:05d}.webp", cv2.IMREAD_UNCHANGED)[..., 3]
m = np.full((h, w), cv2.GC_BGD, np.uint8)
m[730:, 440:] = cv2.GC_PR_FGD                                # the laptop
m[900:, :] = cv2.GC_FGD                                      # the desk, down to the bottom edge
m[cat > 128] = cv2.GC_FGD
# the office chair behind the cat is part of the sticker too (user: like v1, nothing cut round the cat); the camera is
# locked, so its outline is fixed (720×1280 frame)
CHAIR = np.array([(132, 560), (165, 524), (605, 518), (642, 548), (648, 905), (126, 905)], np.int32)
cv2.fillPoly(m, [CHAIR], cv2.GC_FGD)
# the mic is dark on a dark wall, so GrabCut can't see it: its outline as sure foreground (720×1280 frame)
cv2.polylines(m, [np.array([(0, 765), (90, 705), (195, 645), (248, 625)], np.int32)], False, cv2.GC_FGD, 92)   # body + head
cv2.polylines(m, [np.array([(8, 500), (70, 545), (118, 598)], np.int32)], False, cv2.GC_FGD, 26)              # the arm
bgd, fgd = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
cv2.grabCut(f, m, None, bgd, fgd, 6, cv2.GC_INIT_WITH_MASK)
fg = np.where((m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
k, lab, stats, _ = cv2.connectedComponentsWithStats(fg)
fg = np.where(lab == 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA]), 255, 0).astype(np.uint8)
pad = cv2.copyMakeBorder(fg, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=0)   # a 1 px frame: wall touching any edge is outside
cv2.floodFill(pad, np.zeros((h + 4, w + 4), np.uint8), (0, 0), 255)
fg = fg | cv2.bitwise_not(pad[1:-1, 1:-1])                      # fill only truly enclosed gaps (between arm, chair and desk)
fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
alpha = np.maximum(cv2.GaussianBlur(fg, (0, 0), 1.6), cat).astype(np.uint8)
cv2.imwrite(f"{ROOT}/matte/m_{n:05d}.webp", np.dstack([f, alpha]), [cv2.IMWRITE_WEBP_QUALITY, 92])
bg = np.full((h, w, 3), (232, 239, 242), np.uint8); a = (alpha / 255.0)[..., None]
cv2.imwrite(f"D:/render/sticker_full_{n}.jpg", cv2.resize((f * a + bg * (1 - a)).astype(np.uint8), (360, 640)))
print("full sticker", n)
