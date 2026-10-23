# Lip sync v5 for the cat reel: a calm head, a mouth that follows the voice, and eyes that live on their own.
#  - head and outline: the calmest stretch of footage (clip 3, frames 57-81) ping-ponged, so it never nods or jumps
#  - mouth: chosen per frame from any source frame to match the voice (Viterbi, as v3: the best match so far), aligned
#    on the nose, colour-matched, feathered; in pauses it fades back to the calm closed mouth
#  - eyes, brows and forehead: the real talking footage played straight through (clips 2,1,3,4,5 forward, then back),
#    so the eyes look around, squint, raise and blink as the footage does; aligned to the calm head with a Euclidean
#    ECC fit (shift + small tilt), eased across clip changes, plus a real blink laid in every 4-6 s
# (v4 swapped the whole face as one piece: the mouth then had to come with the eyes and stopped matching the voice.)
# Source frames: public/catreel/frames-clean. Analysis cache: D:/render/catreel-analysis.npz.
# Writes public/catreel/cat.mp4 (720×1280, 30 fps, no B-frames) and public/catreel/lipsync.json.
# Usage: python lipsync5.py <voice.wav>
import json, os, subprocess, sys
import cv2
import numpy as np

ROOT = "D:/Breeders/public/catreel"
SRC = f"{ROOT}/frames-clean"
CACHE = "D:/render/catreel-analysis.npz"
FPS, FW, FH = 30, 720, 1280
MOUTH_DY, MOUTH_RX, MOUTH_RY = 112, 98, 74   # muzzle ellipse below the eyes/nose track point (720×1280 px)
UP_DY, UP_RX, UP_RY = -48, 172, 88             # eyes + brows band above it
XF = 6                                          # frames to ease across a change of eye source

voice = sys.argv[1]
z = np.load(CACHE)
ids, opens, T, track = [tuple(map(int, x)) for x in z["ids"]], z["opens"], z["T"], z["track"]
N = len(ids)
lo, hi = np.percentile(opens, 4), np.percentile(opens, 97)
openness = np.clip((opens - lo) / max(1e-6, hi - lo), 0, 1)
Tn = T - T.mean(axis=1, keepdims=True)
sq = (Tn * Tn).sum(1)
D = np.sqrt(np.maximum(sq[:, None] + sq[None, :] - 2 * Tn @ Tn.T, 0))
D /= np.percentile(D, 50)
nxt = np.array([i + 1 if i + 1 < N and ids[i + 1][0] == ids[i][0] else -1 for i in range(N)])

# global motion of each source frame (paw waves, big moves), to keep base takes calm
small = []
for c, n in ids:
    g = cv2.imread(f"{SRC}/c{c}_{n:03d}.jpg", cv2.IMREAD_GRAYSCALE)
    small.append(cv2.resize(g, (90, 160), interpolation=cv2.INTER_AREA).astype(np.float32))
small = np.array(small)
motion = np.zeros(N)
for i in range(N):
    if nxt[i] >= 0:
        motion[i] = np.abs(small[nxt[i]] - small[i]).mean()
motion[nxt < 0] = np.median(motion)   # clip ends have no next frame

# ---- the voice → target openness, smoothed like real speech
raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", voice, "-ac", "1", "-ar", "16000", "-af", "highpass=f=250,lowpass=f=3500", "-f", "f32le", "-"])
a = np.frombuffer(raw, np.float32)
hop = 16000 // FPS
tl = json.load(open(f"{ROOT}/timeline.json"))
nout = int(round(tl["seconds"] * FPS)) + 2
rms = np.array([np.sqrt(np.mean(a[i * hop:(i + 1) * hop] ** 2) + 1e-10) if i * hop < len(a) else 1e-5 for i in range(nout)])
db = 20 * np.log10(rms)
speech = db[db > np.percentile(db, 30)]
floor, peak = np.percentile(speech, 15), np.percentile(speech, 95)
target = np.clip((db - floor) / max(1e-6, peak - floor), 0, 1)
target[db < floor - 6] = 0
target = np.roll(target, -1)                       # lips lead the sound a little
sm = np.zeros_like(target)
for i, v in enumerate(target):                     # softer attack and release than v2
    p = sm[i - 1] if i else 0
    sm[i] = p + (v - p) * (0.55 if v > p else 0.3)
target = np.convolve(np.pad(sm, 1, mode="edge"), np.ones(3) / 3, mode="valid")
target = np.clip(target * 0.9, 0, 1)               # never the widest mouth on every syllable

# ---- 1. the base: the calmest stretch of footage (clip 3, frames 57-81: eyes open, head still), played forward and
#         back for the whole reel. The Flow takes nod their heads every second or two as if talking; once the voice
#         stopped that read as cuts, so the head now stays calm and only the mouth (and natural blinks) moves.
CALM = (3, 57, 81)
calm = [ids.index((CALM[0], n)) for n in range(CALM[1], CALM[2] + 1)]
cycle = calm + calm[-2:0:-1]                         # 57..81..58, then again: no repeated end frames
base = np.array([cycle[t % len(cycle)] for t in range(nout)])
print(f"base: clip {CALM[0]} frames {CALM[1]}-{CALM[2]} ping-pong, cycle {len(cycle)} frames")

# ---- 2. the mouth per frame (Viterbi over all source frames)
TRANS = 0.45 + 1.6 * np.abs(openness[:, None] - openness[None, :])   # switching mouths: smooth changes only
for i in range(N):
    TRANS[i, i] = 0.12                                                # hold a mouth shape briefly
    if nxt[i] >= 0:
        TRANS[i, nxt[i]] = 0.0                                         # play a real mouth movement on
cost = None
back = np.zeros((nout, N), np.int32)
for t in range(nout):
    un = 5.0 * (openness - target[t]) ** 2 + 0.7 * D[base[t]]
    if cost is None:
        cost = un.copy()
        continue
    tot = cost[:, None] + TRANS
    back[t] = np.argmin(tot, axis=0)
    cost = tot[back[t], np.arange(N)] + un
path = [int(np.argmin(cost))]
for t in range(nout - 1, 0, -1):
    path.append(int(back[t][path[-1]]))
path.reverse()
err = float(np.mean(np.abs(openness[path] - target)))
print(f"mouth: mean |open - target| {err:.3f}, switches {sum(1 for p, q in zip(path, path[1:]) if q != p and q != nxt[p])}")

# ---- 3. compose: base take + aligned, colour-matched, feathered mouth
def load(i):
    c, n = ids[i]
    return cv2.imread(f"{SRC}/c{c}_{n:03d}.jpg").astype(np.float32)
yy, xx = np.mgrid[0:FH, 0:FW].astype(np.float32)
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{FW}x{FH}", "-r", str(FPS), "-i", "-",
                        "-c:v", "libx264", "-preset", "medium", "-crf", "14", "-bf", "0", "-g", "10", "-pix_fmt", "yuv420p", f"{ROOT}/cat.mp4"], stdin=subprocess.PIPE)
# how much of the swapped-in mouth shows: all of it while talking, none in pauses (fade in fast, out gently)
talk = np.clip((target - 0.03) / 0.12, 0, 1)
wgt = np.zeros(nout)
for t in range(nout):
    p_ = wgt[t - 1] if t else 0
    wgt[t] = p_ + (talk[t] - p_) * (0.6 if talk[t] > p_ else 0.18)
# the eyes' source: the talking footage played straight through, forward then back
order = [c for c in (2, 1, 3, 4, 5)]
fwd = [ids.index((c, n)) for c in order for n in range(192)]
upseq = (fwd + fwd[::-1]) * 2
up = [upseq[t] for t in range(nout)]
clip_change = {t for t in range(1, nout) if ids[up[t]][0] != ids[up[t - 1]][0] or abs(ids[up[t]][1] - ids[up[t - 1]][1]) > 1}
# real blinks on an uneven rhythm (clip 2 frames 82-88; some slowed)
BLINK = [ids.index((2, n)) for n in range(82, 89)]
SLOW = [ids.index((2, n)) for n in (82, 83, 84, 85, 85, 85, 86, 86, 87, 88)]
rng = np.random.default_rng(11)
blinks, tb = {}, int(1.6 * FPS)
while tb < nout - 12:
    for k, q in enumerate(SLOW if rng.random() < 0.3 else BLINK):
        blinks[tb + k] = q
    tb += int(rng.uniform(4.0, 6.0) * FPS)
crit = (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 40, 1e-4)
def aligned(B, b, p):
    """source frame p warped onto base frame b: track offset, then ECC (shift + small tilt) on the eyes and nose"""
    P = load(p)
    bx, by = track[b][0] * FW, track[b][1] * FH
    px, py = track[p][0] * FW, track[p][1] * FH
    Pw = cv2.warpAffine(P, np.float32([[1, 0, bx - px], [0, 1, by - py]]), (FW, FH), borderMode=cv2.BORDER_REFLECT)
    r0, r1, c0, c1 = int(by - 130), int(by + 60), int(bx - 160), int(bx + 160)
    gB = cv2.GaussianBlur(cv2.cvtColor(B, cv2.COLOR_BGR2GRAY)[r0:r1, c0:c1], (0, 0), 1.5)
    gP = cv2.GaussianBlur(cv2.cvtColor(Pw, cv2.COLOR_BGR2GRAY)[r0:r1, c0:c1], (0, 0), 1.5)
    W2 = np.eye(2, 3, dtype=np.float32)
    try:
        _, W2 = cv2.findTransformECC(gB, gP, W2, cv2.MOTION_EUCLIDEAN, crit, None, 1)
        if abs(W2[0, 2]) > 12 or abs(W2[1, 2]) > 12 or abs(W2[0, 1]) > 0.06:
            W2 = np.eye(2, 3, dtype=np.float32)
    except cv2.error:
        W2 = np.eye(2, 3, dtype=np.float32)
    Tc = np.array([[1, 0, -c0], [0, 1, -r0], [0, 0, 1]], np.float64)
    full = np.linalg.inv(Tc) @ np.vstack([W2, [0, 0, 1]]).astype(np.float64) @ Tc
    return cv2.warpAffine(Pw, full[:2].astype(np.float32), (FW, FH), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REFLECT)
def blend(out, F, cx, cy, rx, ry, soft):
    ell = ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2
    m = cv2.GaussianBlur(np.clip((1.12 - ell) / 0.42, 0, 1), (0, 0), soft)[..., None]
    ring = (ell > 1.05) & (ell < 1.7)
    F = F + (out[ring].mean(0) - F[ring].mean(0))   # match the surrounding fur's colour
    return out * (1 - m) + F * m, m
# how much of the swapped-in mouth shows: all of it while talking, none in pauses
talk = np.clip((target - 0.03) / 0.12, 0, 1)
wgt = np.zeros(nout)
for t in range(nout):
    p_ = wgt[t - 1] if t else 0
    wgt[t] = p_ + (talk[t] - p_) * (0.6 if talk[t] > p_ else 0.18)
prev_off, change_at = None, -99
for t in range(nout):
    b, p = base[t], path[t]
    B = load(b)
    bx, by = track[b][0] * FW, track[b][1] * FH
    out = B.copy()
    # eyes + brows: living footage (or a blink), eased across source changes
    if t in clip_change:
        change_at = t
    E = aligned(B, b, blinks.get(t, up[t]))
    k = t - change_at
    if k < XF and t not in blinks:
        E = E * ((k + 1) / (XF + 1)) + aligned(B, b, up[change_at - 1]) * (1 - (k + 1) / (XF + 1))
    out, _ = blend(out, E, bx, by + UP_DY, UP_RX, UP_RY, 7)
    # mouth: matches the voice
    P = load(p)
    px, py = track[p][0] * FW, track[p][1] * FH
    dx, dy = bx - px, by - py
    if b != p:
        r0, r1, c0, c1 = int(by - 90), int(by + 60), int(bx - 90), int(bx + 90)
        Pw = cv2.warpAffine(P, np.float32([[1, 0, dx], [0, 1, dy]]), (FW, FH), borderMode=cv2.BORDER_REFLECT)
        gB = cv2.cvtColor(B[r0:r1, c0:c1], cv2.COLOR_BGR2GRAY)
        gP = cv2.cvtColor(Pw[r0:r1, c0:c1], cv2.COLOR_BGR2GRAY)
        (sx, sy), resp = cv2.phaseCorrelate(gP, gB, cv2.createHanningWindow(gB.shape[::-1], cv2.CV_32F))
        if resp > 0.15 and abs(sx) < 8 and abs(sy) < 8:
            dx, dy = dx + sx, dy + sy
    off = np.array([dx, dy])
    if prev_off is not None:
        off = 0.6 * off + 0.4 * prev_off
    prev_off = off
    Pw = cv2.warpAffine(P, np.float32([[1, 0, off[0]], [0, 1, off[1]]]), (FW, FH), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    mixed, _ = blend(out, Pw, bx, by + MOUTH_DY, MOUTH_RX, MOUTH_RY, 6)
    out = out + (mixed - out) * wgt[t]                 # the voice's mouth while talking, the calm one in pauses
    enc.stdin.write(np.clip(out, 0, 255).astype(np.uint8).tobytes())
enc.stdin.close()
enc.wait()
json.dump({"fps": FPS, "frames": [list(ids[b]) for b in base], "patch": [list(ids[p]) for p in path], "target": [round(float(x), 3) for x in target],
           "open": [round(float(openness[p]), 3) for p in path], "track": [[round(float(v), 4) for v in track[b]] for b in base],
           "xfade": [[-1, 1.0, 0.0, 0.0] for _ in range(nout)], "zoom": 1.0}, open(f"{ROOT}/lipsync.json", "w"))
print("wrote cat.mp4 and lipsync.json")
