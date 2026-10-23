# Lip sync for the cat reel: re-orders the 960 frames of the five Flow clips so the cat's mouth follows a voice-over.
#  1. Every frame: track the face (template match on the nose/eyes area, the head sways a little), measure how open
#     the mouth is (share of dark pixels in the mouth box under the nose), keep a small face thumbnail.
#  2. The voice: loudness every 1/30 s (high-passed RMS in dB), mapped to a target openness 0..1, opening one frame
#     ahead of the sound like real speech.
#  3. Viterbi over the frames: match the target openness, prefer playing on (next frame) or holding, and only jump
#     between frames whose faces look alike, so the head motion stays smooth.
# Writes public/catreel/lipsync.json  {fps, frames: [[clip, n], ...]} and, once, the frames as JPEGs in
# public/catreel/frames/cC_NNN.jpg (720×1280) for the Remotion image sequence.
# Usage: python lipsync.py <voice.wav> [tail_seconds]
import json, os, subprocess, sys
import cv2
import numpy as np

ROOT = "D:/Breeders/public/catreel"
CLIPS = [1, 2, 3, 4, 5]
FPS_OUT = 30
W, H = 360, 640  # analysis size (half of 720×1280)
# in clip-1 frame 0 at analysis size: the face template, and the mouth box relative to it
TPL = (130, 205, 250, 295)  # x0, y0, x1, y1: eyes + nose
MOUTH = (-38, 32, 38, 78)   # x0, y0, x1, y1 relative to the template's centre

voice = sys.argv[1]
tail = float(sys.argv[2]) if len(sys.argv) > 2 else 0.6

def frames(clip, w, h, fmt="gray"):
    rd = subprocess.Popen(["ffmpeg", "-v", "error", "-i", f"{ROOT}/clips/clip-{clip}.mp4", "-vf", f"scale={w}:{h}", "-f", "rawvideo", "-pix_fmt", fmt, "-"], stdout=subprocess.PIPE)
    ch = 1 if fmt == "gray" else 3
    while True:
        b = rd.stdout.read(w * h * ch)
        if len(b) < w * h * ch:
            break
        yield np.frombuffer(b, np.uint8).reshape(h, w, ch) if ch == 3 else np.frombuffer(b, np.uint8).reshape(h, w)

# ---- 1. analyse every frame
tpl = None
ids, opens, thumbs, track = [], [], [], []
cx0, cy0 = (TPL[0] + TPL[2]) / 2, (TPL[1] + TPL[3]) / 2
for c in CLIPS:
    for n, g in enumerate(frames(c, W, H)):
        if tpl is None:
            tpl = g[TPL[1]:TPL[3], TPL[0]:TPL[2]].copy()
        sx0, sy0 = TPL[0] - 40, TPL[1] - 40
        win = g[sy0:TPL[3] + 40, sx0:TPL[2] + 40]
        r = cv2.matchTemplate(win, tpl, cv2.TM_CCOEFF_NORMED)
        _, _, _, (mx, my) = cv2.minMaxLoc(r)
        cx = sx0 + mx + (TPL[2] - TPL[0]) / 2
        cy = sy0 + my + (TPL[3] - TPL[1]) / 2
        m = g[int(cy + MOUTH[1]):int(cy + MOUTH[3]), int(cx + MOUTH[0]):int(cx + MOUTH[2])].astype(np.float32)
        fur = np.median(m)
        opens.append(float((m < fur * 0.55).mean()))
        face = g[int(cy - 110):int(cy + 150), int(cx - 120):int(cx + 120)]
        thumbs.append(cv2.resize(face, (40, 44), interpolation=cv2.INTER_AREA).astype(np.float32).ravel())
        ids.append((c, n))
        track.append((round(cx / W, 4), round(cy / H, 4)))  # face-template centre, as a fraction of the frame
opens = np.array(opens)
lo, hi = np.percentile(opens, 4), np.percentile(opens, 97)
openness = np.clip((opens - lo) / max(1e-6, hi - lo), 0, 1)
T = np.array(thumbs)
T -= T.mean(axis=1, keepdims=True)
sq = (T * T).sum(1)
D = np.sqrt(np.maximum(sq[:, None] + sq[None, :] - 2 * T @ T.T, 0))
D /= np.percentile(D, 50)
print("frames analysed", len(ids), "openness spread", round(float(lo), 3), round(float(hi), 3))

# ---- 2. the voice: target openness per output frame
raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", voice, "-ac", "1", "-ar", "16000", "-af", "highpass=f=250,lowpass=f=3500", "-f", "f32le", "-"])
a = np.frombuffer(raw, np.float32)
hop = 16000 // FPS_OUT
nout = int(len(a) / hop + tail * FPS_OUT)
rms = np.array([np.sqrt(np.mean(a[i * hop:(i + 1) * hop] ** 2) + 1e-10) if i * hop < len(a) else 1e-5 for i in range(nout)])
db = 20 * np.log10(rms)
speech = db[db > np.percentile(db, 30)]
floor, peak = np.percentile(speech, 15), np.percentile(speech, 95)
target = np.clip((db - floor) / max(1e-6, peak - floor), 0, 1)
target[db < floor - 6] = 0
target = np.roll(target, -1)  # the mouth opens just before the sound
sm = np.zeros_like(target)
for i, v in enumerate(target):  # fast attack, softer release
    p = sm[i - 1] if i else 0
    sm[i] = p + (v - p) * (0.75 if v > p else 0.45)
target = sm
print("output frames", nout)

# ---- 3. Viterbi
N = len(ids)
nxt = np.full(N, -1)
for i in range(N - 1):
    if ids[i + 1][0] == ids[i][0]:
        nxt[i] = i + 1
TRANS = 1.6 * D + 0.9           # jump: cost by how different the faces are
for i in range(N):
    TRANS[i, i] = 0.18          # hold a frame (too many holds look frozen)
    if nxt[i] >= 0:
        TRANS[i, nxt[i]] = 0.0  # play on
unary = lambda t: 6.0 * (openness - target[t]) ** 2
cost = unary(0).copy()
back = np.zeros((nout, N), np.int32)
for t in range(1, nout):
    tot = cost[:, None] + TRANS
    back[t] = np.argmin(tot, axis=0)
    cost = tot[back[t], np.arange(N)] + unary(t)
path = [int(np.argmin(cost))]
for t in range(nout - 1, 0, -1):
    path.append(int(back[t][path[-1]]))
path.reverse()
jumps = sum(1 for p, q in zip(path, path[1:]) if q != p and q != nxt[p])
err = float(np.mean(np.abs(openness[path] - target)))
print("jumps", jumps, "mean |openness - target|", round(err, 3))
json.dump({"fps": FPS_OUT, "frames": [list(ids[p]) for p in path], "target": [round(float(x), 3) for x in target], "open": [round(float(openness[p]), 3) for p in path], "track": [list(track[p]) for p in path]}, open(f"{ROOT}/lipsync.json", "w"))

# ---- frames for Remotion (once)
os.makedirs(f"{ROOT}/frames", exist_ok=True)
for c in CLIPS:
    if os.path.exists(f"{ROOT}/frames/c{c}_191.jpg"):
        continue
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{ROOT}/clips/clip-{c}.mp4", "-q:v", "3", "-start_number", "0", f"{ROOT}/frames/c{c}_%03d.jpg"], check=True)
print("done")
