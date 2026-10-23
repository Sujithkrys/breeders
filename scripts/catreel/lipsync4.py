# Lip sync v4 for the cat reel: a calm head with a living face.
# v3 kept the head still (the Flow takes nod every second or two, which read as cuts) but only swapped the mouth, so
# the eyes froze. Here the head and outline stay on the calm base (the calmest stretch, ping-ponged), and the whole
# face (eyes, brows, cheeks, muzzle) comes from the real talking footage:
#  - per output frame a source frame is chosen (Viterbi): its mouth matches the voice (closed in pauses), it plays
#    real stretches of footage on (natural blinks, looks, expressions), and switches rarely, only between look-alike faces
#  - the source face is aligned to the base head with a Euclidean (shift + small tilt) ECC fit on the eyes and nose,
#    colour-matched to the surrounding fur and blended in through a wide feathered ellipse
#  - a switch of source eases over 4 frames, so the eyes never pop
# Source frames: public/catreel/frames-clean. Analysis cache: D:/render/catreel-analysis.npz.
# Writes public/catreel/cat.mp4 (720×1280, 30 fps, no B-frames) and public/catreel/lipsync.json.
# Usage: python lipsync4.py <voice.wav>
import json, os, subprocess, sys
import cv2
import numpy as np

ROOT = "D:/Breeders/public/catreel"
SRC = f"{ROOT}/frames-clean"
CACHE = "D:/render/catreel-analysis.npz"
FPS, FW, FH = 30, 720, 1280
FACE_DY, FACE_RX, FACE_RY = 46, 168, 178      # face ellipse (brows to chin) around the eyes/nose track point (720×1280 px)
XF = 4                                          # frames to ease across a change of source face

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
TRANS = 1.4 + 1.6 * np.abs(openness[:, None] - openness[None, :]) + 1.2 * D   # switching faces: rare, look-alikes
for i in range(N):
    TRANS[i, i] = 0.35                                                # holding freezes the eyes: avoid
    if nxt[i] >= 0:
        TRANS[i, nxt[i]] = 0.0                                         # play a real mouth movement on
cost = None
back = np.zeros((nout, N), np.int32)
for t in range(nout):
    un = 5.0 * (openness - target[t]) ** 2 + 0.5 * D[base[t]] + 0.6 * motion / np.median(motion) * (target[t] < 0.05)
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

# ---- 3. compose: calm base head + the aligned, colour-matched, feathered face
def load(i):
    c, n = ids[i]
    return cv2.imread(f"{SRC}/c{c}_{n:03d}.jpg").astype(np.float32)
yy, xx = np.mgrid[0:FH, 0:FW].astype(np.float32)
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{FW}x{FH}", "-r", str(FPS), "-i", "-",
                        "-c:v", "libx264", "-preset", "medium", "-crf", "14", "-bf", "0", "-g", "10", "-pix_fmt", "yuv420p", f"{ROOT}/cat.mp4"], stdin=subprocess.PIPE)
crit = (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 40, 1e-4)
def face_of(b, p):
    """source frame p's face warped onto base frame b (2×3 affine), by track offset then ECC (shift + tilt)"""
    B, P = load(b), load(p)
    bx, by = track[b][0] * FW, track[b][1] * FH
    px, py = track[p][0] * FW, track[p][1] * FH
    A = np.float32([[1, 0, bx - px], [0, 1, by - py]])
    r0, r1, c0, c1 = int(by - 120), int(by + 150), int(bx - 150), int(bx + 150)
    gB = cv2.GaussianBlur(cv2.cvtColor(B, cv2.COLOR_BGR2GRAY)[r0:r1, c0:c1], (0, 0), 1.5)
    Pw = cv2.warpAffine(P, A, (FW, FH), borderMode=cv2.BORDER_REFLECT)
    gP = cv2.GaussianBlur(cv2.cvtColor(Pw, cv2.COLOR_BGR2GRAY)[r0:r1, c0:c1], (0, 0), 1.5)
    W2 = np.eye(2, 3, dtype=np.float32)
    try:
        _, W2 = cv2.findTransformECC(gB, gP, W2, cv2.MOTION_EUCLIDEAN, crit, None, 1)
        if abs(W2[0, 2]) > 12 or abs(W2[1, 2]) > 12 or abs(W2[0, 1]) > 0.06:
            W2 = np.eye(2, 3, dtype=np.float32)
    except cv2.error:
        W2 = np.eye(2, 3, dtype=np.float32)
    # W2 maps base-crop coords to source-crop coords; turn it into a full-frame warp of the shifted source
    M = np.vstack([W2, [0, 0, 1]]).astype(np.float64)
    Tc = np.array([[1, 0, -c0], [0, 1, -r0], [0, 0, 1]], np.float64)
    full = np.linalg.inv(Tc) @ M @ Tc                 # base → shifted-source
    Pw2 = cv2.warpAffine(Pw, full[:2].astype(np.float32), (FW, FH), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REFLECT)
    return B, Pw2, bx, by
# blinks: the face picker avoids closed eyes (they look least like the calm base), so real blinks are laid over the
# eyes on a natural, uneven rhythm: clip 2 frames 82-88 (half, closed, closed, half, open), sometimes slower
BLINK = [ids.index((2, n)) for n in range(82, 89)]
SLOW = [ids.index((2, n)) for n in (82, 83, 84, 85, 85, 85, 86, 86, 87, 88)]
rng = np.random.default_rng(7)
blinks, tb = {}, int(1.1 * FPS)
while tb < nout - 12:
    seq = SLOW if rng.random() < 0.3 else BLINK
    for k, q in enumerate(seq):
        blinks[tb + k] = q
    tb += int(rng.uniform(3.0, 4.6) * FPS)
print(f"blinks: {sum(1 for t in blinks if t - 1 not in blinks)}")
EYE_DY, EYE_RX, EYE_RY = -38, 158, 62
switch_at = -99
for t in range(nout):
    b, p = base[t], path[t]
    if t and p != path[t - 1] and p != nxt[path[t - 1]]:
        switch_at = t
    B, F, bx, by = face_of(b, p)
    k = t - switch_at
    if k < XF and t:
        q = path[switch_at - 1]                        # the previous face keeps playing under the ease
        q = min(q + k + 1, N - 1) if nxt[q] >= 0 else q
        _, Fq, _, _ = face_of(b, q)
        m = (k + 1) / (XF + 1)
        F = F * m + Fq * (1 - m)
    mx, my = bx, by + FACE_DY
    ell = ((xx - mx) / FACE_RX) ** 2 + ((yy - my) / FACE_RY) ** 2
    mask = cv2.GaussianBlur(np.clip((1.15 - ell) / 0.45, 0, 1), (0, 0), 8)[..., None]
    ring = (ell > 1.05) & (ell < 1.6)
    F = F + (B[ring].mean(0) - F[ring].mean(0))       # match the surrounding fur's colour
    out = B * (1 - mask) + F * mask
    if t in blinks:                                   # a real blink over the eyes only
        _, E, _, _ = face_of(b, blinks[t])
        ell_e = ((xx - bx) / EYE_RX) ** 2 + ((yy - (by + EYE_DY)) / EYE_RY) ** 2
        me = cv2.GaussianBlur(np.clip((1.1 - ell_e) / 0.4, 0, 1), (0, 0), 5)[..., None]
        ring_e = (ell_e > 1.05) & (ell_e < 1.7)
        E = E + (out[ring_e].mean(0) - E[ring_e].mean(0))
        out = out * (1 - me) + E * me
    enc.stdin.write(np.clip(out, 0, 255).astype(np.uint8).tobytes())
enc.stdin.close()
enc.wait()
json.dump({"fps": FPS, "frames": [list(ids[b]) for b in base], "patch": [list(ids[p]) for p in path], "target": [round(float(x), 3) for x in target],
           "open": [round(float(openness[p]), 3) for p in path], "track": [[round(float(v), 4) for v in track[b]] for b in base],
           "xfade": [[-1, 1.0, 0.0, 0.0] for _ in range(nout)], "zoom": 1.0}, open(f"{ROOT}/lipsync.json", "w"))
print("wrote cat.mp4 and lipsync.json")
