# Smooth lip sync for the cat reel (replaces the frame-by-frame lipsync.py). The five Flow clips are real talking
# footage, so instead of picking a frame per output frame, this plays long natural stretches of it: talking stretches
# while the voice speaks, closed-mouth stretches in the pauses, timed so the mouth opens on the voice's loud syllables.
#  1. Every source frame: face track, mouth openness, face thumbnail (cached in D:/render/catreel-analysis.npz).
#  2. The voice: loudness every 1/30 s mapped to a target openness, plus speech/silence.
#  3. Viterbi: playing on is free, skipping a frame is cheap (lets the tempo follow the voice), holding is costly
#     (looks frozen) and a jump is expensive (only between look-alike faces), so it picks long natural segments.
#  4. Compose: at each jump the old segment keeps playing under a 4-frame crossfade, and the new segment is shifted
#     so the faces line up, then eased back over 10 frames, so no cut ever pops.
# Reads the cleaned frames (clean_frames.py: no watermark, matched colour) and zooms 6% so joins never show at the
# edges. Writes public/catreel/cat.mp4 (720×1280, 30 fps, the lip-synced cat), public/catreel/lipsync.json
# ({fps, frames, open, target, track, xfade}) for the edit, and keeps public/catreel/frames for the cut-outs.
# Usage: python lipsync2.py <voice.wav> [tail_seconds]
import json, os, subprocess, sys
import cv2
import numpy as np

ROOT = "D:/Breeders/public/catreel"
CACHE = "D:/render/catreel-analysis.npz"
CLIPS = [1, 2, 3, 4, 5]
FPS = 30
W, H = 360, 640  # analysis size
FW, FH = 720, 1280  # frame size
TPL = (130, 205, 250, 295)
MOUTH = (-38, 32, 38, 78)
XF, ALIGN = 4, 10  # crossfade frames, alignment ease frames
ZOOM = 1.06        # a slight zoom so the alignment shifts at joins (up to ~20 px) never reach the frame edge
SRC = f"{ROOT}/frames-clean" if os.path.isdir(f"{ROOT}/frames-clean") else f"{ROOT}/frames"  # clean_frames.py output

voice = sys.argv[1]
tail = float(sys.argv[2]) if len(sys.argv) > 2 else 0.6


def frames(clip, w, h):
    rd = subprocess.Popen(["ffmpeg", "-v", "error", "-i", f"{ROOT}/clips/clip-{clip}.mp4", "-vf", f"scale={w}:{h}", "-f", "rawvideo", "-pix_fmt", "gray", "-"], stdout=subprocess.PIPE)
    while True:
        b = rd.stdout.read(w * h)
        if len(b) < w * h:
            break
        yield np.frombuffer(b, np.uint8).reshape(h, w)


# ---- 1. analysis (cached)
if os.path.exists(CACHE):
    z = np.load(CACHE)
    ids, opens, T, track = [tuple(x) for x in z["ids"]], z["opens"], z["T"], z["track"]
else:
    tpl = None
    ids, opens, thumbs, track = [], [], [], []
    for c in CLIPS:
        for n, g in enumerate(frames(c, W, H)):
            if tpl is None:
                tpl = g[TPL[1]:TPL[3], TPL[0]:TPL[2]].copy()
            sx0, sy0 = TPL[0] - 40, TPL[1] - 40
            r = cv2.matchTemplate(g[sy0:TPL[3] + 40, sx0:TPL[2] + 40], tpl, cv2.TM_CCOEFF_NORMED)
            _, _, _, (mx, my) = cv2.minMaxLoc(r)
            cx, cy = sx0 + mx + (TPL[2] - TPL[0]) / 2, sy0 + my + (TPL[3] - TPL[1]) / 2
            m = g[int(cy + MOUTH[1]):int(cy + MOUTH[3]), int(cx + MOUTH[0]):int(cx + MOUTH[2])].astype(np.float32)
            opens.append(float((m < np.median(m) * 0.55).mean()))
            face = g[int(cy - 110):int(cy + 150), int(cx - 120):int(cx + 120)]
            thumbs.append(cv2.resize(face, (40, 44), interpolation=cv2.INTER_AREA).astype(np.float32).ravel())
            ids.append((c, n))
            track.append((cx / W, cy / H))
    opens, T, track = np.array(opens), np.array(thumbs), np.array(track)
    np.savez(CACHE, ids=np.array(ids), opens=opens, T=T, track=track)
lo, hi = np.percentile(opens, 4), np.percentile(opens, 97)
openness = np.clip((opens - lo) / max(1e-6, hi - lo), 0, 1)
Tn = T - T.mean(axis=1, keepdims=True)
sq = (Tn * Tn).sum(1)
D = np.sqrt(np.maximum(sq[:, None] + sq[None, :] - 2 * Tn @ Tn.T, 0))
D /= np.percentile(D, 50)
N = len(ids)

# ---- 2. voice → target openness
raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", voice, "-ac", "1", "-ar", "16000", "-af", "highpass=f=250,lowpass=f=3500", "-f", "f32le", "-"])
a = np.frombuffer(raw, np.float32)
hop = 16000 // FPS
nout = int(len(a) / hop + tail * FPS)
rms = np.array([np.sqrt(np.mean(a[i * hop:(i + 1) * hop] ** 2) + 1e-10) if i * hop < len(a) else 1e-5 for i in range(nout)])
db = 20 * np.log10(rms)
speech = db[db > np.percentile(db, 30)]
floor, peak = np.percentile(speech, 15), np.percentile(speech, 95)
target = np.clip((db - floor) / max(1e-6, peak - floor), 0, 1)
target[db < floor - 6] = 0
target = np.roll(target, -1)
sm = np.zeros_like(target)
for i, v in enumerate(target):
    p = sm[i - 1] if i else 0
    sm[i] = p + (v - p) * (0.7 if v > p else 0.4)
target = sm
# silence = no voice for this frame and its neighbours: the mouth must rest closed there
quiet = np.convolve((target < 0.06).astype(float), np.ones(5) / 5, "same") > 0.99

# ---- 3. Viterbi
TRANS = 2.6 + 3.0 * D            # jump between segments: expensive, cheaper between look-alike faces
idx = np.arange(N)
for i in range(N):
    TRANS[i, i] = 0.7            # hold: looks frozen, rare
    if i + 1 < N and ids[i + 1][0] == ids[i][0]:
        TRANS[i, i + 1] = 0.0    # play on
    if i + 2 < N and ids[i + 2][0] == ids[i][0]:
        TRANS[i, i + 2] = 0.3    # skip one: a touch faster
def unary(t):
    u = 3.0 * (openness - target[t]) ** 2
    if quiet[t]:
        u = u + 4.0 * np.clip(openness - 0.25, 0, None)  # closed in the pauses
    return u
cost = unary(0).copy()
back = np.zeros((nout, N), np.int32)
for t in range(1, nout):
    tot = cost[:, None] + TRANS
    back[t] = np.argmin(tot, axis=0)
    cost = tot[back[t], idx] + unary(t)
path = [int(np.argmin(cost))]
for t in range(nout - 1, 0, -1):
    path.append(int(back[t][path[-1]]))
path.reverse()
def natural(p, q):
    return q in (p, p + 1, p + 2) and ids[q][0] == ids[p][0]
jumps = [t for t in range(1, nout) if not natural(path[t - 1], path[t])]
holds = sum(1 for p, q in zip(path, path[1:]) if p == q)
err = float(np.mean(np.abs(openness[path] - target)))
print(f"output {nout} frames, jumps {len(jumps)} (mean segment {nout / (len(jumps) + 1):.1f} frames), holds {holds}, mean |open-target| {err:.3f}")

# ---- 4. compose cat.mp4: crossfade + face alignment at every jump
def load(i):
    c, n = ids[i]
    return cv2.imread(f"{SRC}/c{c}_{n:03d}.jpg").astype(np.float32)
def shift(img, dx, dy):
    if abs(dx) < 0.05 and abs(dy) < 0.05:
        return img
    return cv2.warpAffine(img, np.float32([[1, 0, dx], [0, 1, dy]]), (FW, FH), borderMode=cv2.BORDER_REPLICATE)
ease = lambda k: k * k * (3 - 2 * k)
jset = set(jumps)
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{FW}x{FH}", "-r", str(FPS), "-i", "-",
                        "-c:v", "libx264", "-preset", "medium", "-crf", "14", "-bf", "0", "-g", "10", "-pix_fmt", "yuv420p", f"{ROOT}/cat.mp4"], stdin=subprocess.PIPE)
xfade = []                       # per output frame: [old source index or -1, mix of the new frame, dx, dy] for the cut-out pass
off = (0.0, 0.0)
last_jump, old = -999, -1
for t in range(nout):
    s = path[t]
    if t in jset:
        # align the new face to where the old one is, then ease that offset away
        p = path[t - 1]
        off = ((track[p][0] - track[s][0]) * FW, (track[p][1] - track[s][1]) * FH)
        last_jump, old = t, p
    k = t - last_jump
    a_off = 1 - ease(min(1, k / ALIGN))
    dx, dy = off[0] * a_off, off[1] * a_off
    img = shift(load(s), dx, dy)
    mix = 1.0
    o = -1
    if k < XF and old >= 0:
        # the old segment keeps playing underneath for the crossfade
        o = old + k + 1 if old + k + 1 < N and ids[old + k + 1][0] == ids[old][0] else old
        mix = ease((k + 1) / (XF + 1))
        img = img * mix + load(o) * (1 - mix)
    xfade.append([o, round(mix, 3), round(dx, 2), round(dy, 2)])
    zw, zh = int(round(FW * ZOOM)), int(round(FH * ZOOM))
    img = cv2.resize(img, (zw, zh), interpolation=cv2.INTER_CUBIC)[(zh - FH) // 2:(zh - FH) // 2 + FH, (zw - FW) // 2:(zw - FW) // 2 + FW]
    enc.stdin.write(np.clip(img, 0, 255).astype(np.uint8).tobytes())
enc.stdin.close()
enc.wait()
json.dump({"fps": FPS, "frames": [list(map(int, ids[p])) for p in path], "target": [round(float(x), 3) for x in target],
           "open": [round(float(openness[p]), 3) for p in path], "track": [[round(float(v), 4) for v in track[p]] for p in path], "xfade": xfade, "zoom": ZOOM},
          open(f"{ROOT}/lipsync.json", "w"))
print("wrote cat.mp4 and lipsync.json")
