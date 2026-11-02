# Motion-track a point in a clip for a tracked label: the patch around (x, y) — in the edit's 4:3 frame, 1440×1080 —
# is followed frame by frame (template matching in a search window, the template refreshed slowly so it survives
# small turns), and its centre written per frame (24 fps, the clip's own time) as JSON for the Remotion edit.
# Usage: python track.py <clip.mp4> <x> <y> <size> <from_s> <to_s> <out.json>
import json, sys
import cv2
import numpy as np

clip, x, y, size, t0, t1, out = sys.argv[1], *map(float, sys.argv[2:7]), sys.argv[7]
cap = cv2.VideoCapture(clip)
fps = cap.get(cv2.CAP_PROP_FPS) or 24
cap.set(cv2.CAP_PROP_POS_MSEC, t0 * 1000)
half, search = int(size / 2), int(size * 0.6)
pts, tpl, n = [], None, 0
while True:
    ok, f = cap.read()
    if not ok or n / fps > t1 - t0:
        break
    h, w = f.shape[:2]
    g = cv2.cvtColor(cv2.resize(f[:, (w - h * 4 // 3) // 2:(w + h * 4 // 3) // 2], (1440, 1080)), cv2.COLOR_BGR2GRAY)
    if tpl is None:
        tpl = g[int(y) - half:int(y) + half, int(x) - half:int(x) + half].astype(np.float32)
    else:
        x0, y0 = max(0, int(x) - half - search), max(0, int(y) - half - search)
        win = g[y0:int(y) + half + search, x0:int(x) + half + search].astype(np.float32)
        r = cv2.matchTemplate(win, tpl, cv2.TM_CCOEFF_NORMED)
        _, _, _, loc = cv2.minMaxLoc(r)
        x, y = x0 + loc[0] + half, y0 + loc[1] + half
        new = g[int(y) - half:int(y) + half, int(x) - half:int(x) + half].astype(np.float32)
        if new.shape == tpl.shape:
            tpl = tpl * 0.9 + new * 0.1
    pts.append([round(float(x), 1), round(float(y), 1)])
    n += 1
# light smoothing so the label glides instead of jittering
a = np.array(pts)
k = np.ones(5) / 5
sm = np.stack([np.convolve(np.pad(a[:, i], 2, mode="edge"), k, mode="valid") for i in range(2)], 1)
json.dump({"fps": fps, "from": t0, "pts": np.round(sm, 1).tolist()}, open(out, "w"))
print(f"{out}: {len(pts)} frames, moved {np.ptp(a[:, 0]):.0f}×{np.ptp(a[:, 1]):.0f} px")
