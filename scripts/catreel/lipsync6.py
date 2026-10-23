# Lip sync v6 for the cat reel: whole real frames, one unbroken take per scene, timed to the voice.
# The user liked v2's whole-frame cat (real mouth, real face, real expressions together) but not its joins: a jump to
# another take crossfaded and shifted, which read as a transition when a line ended and as flicker in the opening;
# patching parts of the face onto a still head (v3-v5) moved the face in odd ways. So:
#  - each scene plays ONE stretch of one Flow clip, never switching inside the scene; the only change of take is at the
#    scene's own cut
#  - inside that stretch the playback is time-warped (play on, hold a frame, skip a frame) by dynamic programming so the
#    take's own mouth openings land on the voice's syllables, like dubbing
#  - the take and its warp are chosen to match the voice's (smoothed) openness, to keep the head calm in the pauses,
#    and not to repeat the previous scene's take
# Source frames: public/catreel/frames-clean. Analysis cache: D:/render/catreel-analysis.npz (lipsync2.py).
# Writes public/catreel/cat.mp4 (720×1280, 30 fps, no B-frames) and public/catreel/lipsync.json.
# Usage: python lipsync6.py <voice.wav>
import json, subprocess, sys
import cv2
import numpy as np

ROOT = "D:/Breeders/public/catreel"
SRC = f"{ROOT}/frames-clean"
CACHE = "D:/render/catreel-analysis.npz"
FPS, FW, FH = 30, 720, 1280
HOLD, HOLD2, SKIP = 0.6, 3.0, 0.32  # warp costs: a held frame freezes the face (never two in a row), a skip speeds it up

voice = sys.argv[1]
z = np.load(CACHE)
ids, opens, track = [tuple(map(int, x)) for x in z["ids"]], z["opens"], z["track"]
N = len(ids)
lo, hi = np.percentile(opens, 4), np.percentile(opens, 97)
openness = np.clip((opens - lo) / max(1e-6, hi - lo), 0, 1)
clips = sorted({c for c, _ in ids})
idx = {k: i for i, k in enumerate(ids)}

# head motion of each source frame (face band), to keep the head calm in the pauses
head = np.zeros(N)
prev = None
for i, (c, n) in enumerate(ids):
    g = cv2.resize(cv2.imread(f"{SRC}/c{c}_{n:03d}.jpg", cv2.IMREAD_GRAYSCALE), (90, 160)).astype(np.float32)[25:95, 15:75]
    head[i] = np.abs(g - prev).mean() if prev is not None and n > 0 else 0
    prev = g
head /= np.median(head[head > 0])

# ---- the voice → target openness, smoothed like real speech (lips don't snap shut between syllables)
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
target = np.roll(target, -1)
sm = np.zeros_like(target)
for i, v in enumerate(target):
    p = sm[i - 1] if i else 0
    sm[i] = p + (v - p) * (0.5 if v > p else 0.28)
target = np.clip(np.convolve(np.pad(sm, 2, mode="edge"), np.ones(5) / 5, mode="valid") * 0.9, 0, 1)
quiet = target < 0.06

# ---- per scene: the best take and its time-warp (DP over one clip at a time)
frames = np.zeros(nout, int)
taken = []                                            # (clip, first, last) of every take used so far
for sc in tl["scenes"]:
    f0 = round(sc["t"] * FPS)
    f1 = nout if sc is tl["scenes"][-1] else min(nout, round((sc["t"] + sc["len"]) * FPS))
    T = f1 - f0
    best = (1e18, None)
    for c in clips:
        rows = [idx[(c, n)] for n in range(192)]
        op, hd = openness[rows], head[rows]
        M = len(rows)
        # two states per source frame: arrived by playing/skipping (0) or by holding (1)
        cost = np.full((2, M), 1e9)
        back = np.zeros((T, 2, M), np.int8)           # 0 hold-from-0, 1 hold-from-1, 2 play-from-0, 3 play-from-1, 4 skip-from-0, 5 skip-from-1
        for t in range(T):
            tt = f0 + t
            un = 5.0 * (op - target[tt]) ** 2 + (0.5 * hd if quiet[tt] else 0.08 * hd)
            if t == 0:
                cost[0] = un
                for c2, a2, b2 in taken:                 # start somewhere new
                    if c2 == c:
                        cost[0, max(0, a2 - 30):b2 + 30] += 2.0
                continue
            sh = lambda v, k: np.concatenate([np.full(k, 1e9), v[:-k]])
            hold = np.stack([cost[0] + HOLD, cost[1] + HOLD2])
            play = np.stack([sh(cost[0], 1), sh(cost[1], 1)])
            skip = np.stack([sh(cost[0], 2) + SKIP, sh(cost[1], 2) + SKIP])
            new_hold_k = np.argmin(hold, axis=0); new_hold = hold.min(axis=0)
            mv = np.concatenate([play, skip]); mv_k = np.argmin(mv, axis=0); new_mv = mv.min(axis=0)
            back[t, 1] = new_hold_k
            back[t, 0] = 2 + mv_k
            cost = np.stack([new_mv + un, new_hold + un])
        st, j = np.unravel_index(int(np.argmin(cost)), cost.shape)
        if cost[st, j] < best[0]:
            path = [j]
            for t in range(T - 1, 0, -1):
                k = back[t, st, j]
                if k <= 1:
                    st = k                                # hold: same frame
                elif k <= 3:
                    st, j = k - 2, j - 1                  # play
                else:
                    st, j = k - 4, j - 2                  # skip
                path.append(j)
            path.reverse()
            best = (cost.min(), [rows[p] for p in path], c, path[0], path[-1])
    _, seq, c, s0, s1 = best
    frames[f0:f1] = seq
    taken.append((c, s0, s1))
    holds = sum(1 for p, q in zip(seq, seq[1:]) if p == q)
    skips = sum(1 for p, q in zip(seq, seq[1:]) if q - p == 2)
    err = np.mean(np.abs(openness[seq] - target[f0:f1]))
    print(f"{sc['k']:8s} clip {c} frames {s0}-{s1} for {T} out-frames (holds {holds}, skips {skips}), mean |open-target| {err:.3f}")
corr = np.corrcoef(openness[frames], target[:nout])[0, 1]
print(f"voice vs mouth correlation {corr:.2f}")

# ---- write the cat: the chosen real frames, untouched
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{FW}x{FH}", "-r", str(FPS), "-i", "-",
                        "-c:v", "libx264", "-preset", "medium", "-crf", "14", "-bf", "0", "-g", "10", "-pix_fmt", "yuv420p", f"{ROOT}/cat.mp4"], stdin=subprocess.PIPE)
for t in range(nout):
    c, n = ids[frames[t]]
    enc.stdin.write(cv2.imread(f"{SRC}/c{c}_{n:03d}.jpg").tobytes())
enc.stdin.close()
enc.wait()
json.dump({"fps": FPS, "frames": [list(ids[f]) for f in frames], "target": [round(float(x), 3) for x in target],
           "open": [round(float(openness[f]), 3) for f in frames], "track": [[round(float(v), 4) for v in track[f]] for f in frames],
           "xfade": [[-1, 1.0, 0.0, 0.0] for _ in range(nout)], "zoom": 1.0}, open(f"{ROOT}/lipsync.json", "w"))
print("wrote cat.mp4 and lipsync.json")
