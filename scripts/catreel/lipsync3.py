# Lip sync v3 for the cat reel: a calm, continuous cat; only the mouth is replaced.
# v2 re-ordered whole frames, which meant joins: a crossfade and a small shift each time the take changed (it read as
# a lighting change and a pause at the end of lines, and the picture moved in the opening). Here:
#  1. The cat is the calmest stretch of footage ping-ponged through the whole reel, so the face never jumps or nods.
#  2. Per output frame a mouth is chosen from any source frame (Viterbi: match the voice's openness, similar head pose,
#     smooth mouth changes, prefer playing a mouth on), aligned to the take's face (track + phase correlation on the
#     nose), colour-matched to its surroundings and blended in with a feathered ellipse over the muzzle.
#  3. The voice target is smoothed (speech lips don't snap shut between syllables), so the mouth doesn't flap.
# Source frames: public/catreel/frames-clean (clean_frames.py). Analysis cache: D:/render/catreel-analysis.npz (lipsync2.py).
# Writes public/catreel/cat.mp4 (720×1280, 30 fps, no B-frames) and public/catreel/lipsync.json.
# Usage: python lipsync3.py <voice.wav>
import json, os, subprocess, sys
import cv2
import numpy as np

ROOT = "D:/Breeders/public/catreel"
SRC = f"{ROOT}/frames-clean"
CACHE = "D:/render/catreel-analysis.npz"
FPS, FW, FH = 30, 720, 1280
MOUTH_DY, MOUTH_RX, MOUTH_RY = 112, 98, 74   # muzzle ellipse below the eyes/nose track point (720×1280 px)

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
prev_off = None
for t in range(nout):
    b, p = base[t], path[t]
    B, P = load(b), load(p)
    bx, by = track[b][0] * FW, track[b][1] * FH
    px, py = track[p][0] * FW, track[p][1] * FH
    dx, dy = bx - px, by - py
    # refine on the nose/eyes (sub-pixel) so the muzzle lines up exactly
    if b != p:
        r0, r1, c0, c1 = int(by - 90), int(by + 60), int(bx - 90), int(bx + 90)
        Pw = cv2.warpAffine(P, np.float32([[1, 0, dx], [0, 1, dy]]), (FW, FH), borderMode=cv2.BORDER_REFLECT)
        gB = cv2.cvtColor(B[r0:r1, c0:c1], cv2.COLOR_BGR2GRAY)
        gP = cv2.cvtColor(Pw[r0:r1, c0:c1], cv2.COLOR_BGR2GRAY)
        win = cv2.createHanningWindow(gB.shape[::-1], cv2.CV_32F)
        (sx, sy), resp = cv2.phaseCorrelate(gP, gB, win)
        if resp > 0.15 and abs(sx) < 8 and abs(sy) < 8:
            dx, dy = dx + sx, dy + sy
    off = np.array([dx, dy])
    if prev_off is not None:                           # steady the patch a touch frame to frame
        off = 0.6 * off + 0.4 * prev_off
    prev_off = off
    Pw = cv2.warpAffine(P, np.float32([[1, 0, off[0]], [0, 1, off[1]]]), (FW, FH), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    mx, my = bx, by + MOUTH_DY
    ell = ((xx - mx) / MOUTH_RX) ** 2 + ((yy - my) / MOUTH_RY) ** 2
    mask = np.clip((1.25 - ell) / 0.5, 0, 1)                     # soft edge
    mask = cv2.GaussianBlur(mask, (0, 0), 6)[..., None] * wgt[t]
    ring = ((ell > 1.1) & (ell < 1.8))
    Pw += (B[ring].mean(0) - Pw[ring].mean(0))                   # match the surrounding fur's colour
    out = B * (1 - mask) + Pw * mask
    enc.stdin.write(np.clip(out, 0, 255).astype(np.uint8).tobytes())
enc.stdin.close()
enc.wait()
json.dump({"fps": FPS, "frames": [list(ids[b]) for b in base], "patch": [list(ids[p]) for p in path], "target": [round(float(x), 3) for x in target],
           "open": [round(float(openness[p]), 3) for p in path], "track": [[round(float(v), 4) for v in track[b]] for b in base],
           "xfade": [[-1, 1.0, 0.0, 0.0] for _ in range(nout)], "zoom": 1.0}, open(f"{ROOT}/lipsync.json", "w"))
print("wrote cat.mp4 and lipsync.json")
