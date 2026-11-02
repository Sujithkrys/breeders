# Lip-syncs a Flow talking clip to the voice-over. The clip already says the same words (Flow generated the cat saying
# the line), only at its own pace, so: transcribe the clip's words, pair them with the voice-over's words for that line,
# and re-time the clip frame by frame (piecewise-linear between paired words) so every word lands when the voice says it.
# Writes a new clip that starts at the voice-over time `start` (seconds into the VO) and runs to `end`.
# Usage: python retime.py <clip.mp4> <vo_words.json> <start> <end> <out.mp4>
import json, os, re, subprocess, sys
import numpy as np
os.environ.setdefault("HF_HOME", "D:/hf-cache")
from faster_whisper import WhisperModel

clip, vo_json, t0, t1, out = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), sys.argv[5]
FPS = 24
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower().replace("three", "3").replace("one", "1").replace("two", "2"))

vo = [(norm(w), s) for w, s, e in json.load(open(vo_json)) if t0 - 0.05 <= s < t1]
raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", clip, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"])
m = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=2)
segs, _ = m.transcribe(np.frombuffer(raw, np.float32).copy(), language="en", word_timestamps=True, beam_size=5)
cw = [(norm(w.word), w.start) for s in segs for w in s.words]
# pair words in order (simple alignment: walk both lists, match equal words, skip unmatched)
pairs, j = [], 0
for w, s in vo:
    for k in range(j, min(j + 4, len(cw))):
        if cw[k][0] == w and w:
            pairs.append((s, cw[k][1]))
            j = k + 1
            break
print(f"{os.path.basename(clip)}: {len(pairs)}/{len(vo)} words paired")
if len(pairs) < 2:
    sys.exit("too few words paired")
vt = np.array([p[0] for p in pairs]); ct = np.array([p[1] for p in pairs])
# before the first / after the last word: run at normal speed
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", clip]))
n = int(round((t1 - t0) * FPS))
ts = t0 + np.arange(n) / FPS
src = np.interp(ts, vt, ct, left=np.nan, right=np.nan)
src = np.where(ts < vt[0], ct[0] - (vt[0] - ts), src)
src = np.where(ts > vt[-1], ct[-1] + (ts - vt[-1]), src)
src = np.clip(src, 0, dur - 1 / FPS)
# pull the needed frames (the clip at 24 fps) and write them in the new order
w, h = [int(x) for x in subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height", "-of", "csv=p=0", clip]).decode().strip().split(",")]
rd = subprocess.Popen(["ffmpeg", "-v", "error", "-i", clip, "-r", str(FPS), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
frames = []
while True:
    b = rd.stdout.read(w * h * 3)
    if len(b) < w * h * 3:
        break
    frames.append(b)
idx = np.clip(np.round(src * FPS).astype(int), 0, len(frames) - 1)
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}", "-r", str(FPS), "-i", "-",
                        "-c:v", "libx264", "-crf", "14", "-bf", "0", "-g", "12", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
for i in idx:
    enc.stdin.write(frames[i])
enc.stdin.close(); enc.wait()
speed = np.diff(src) * FPS
print(f"wrote {out}: {n} frames; speed range {np.percentile(speed, 5):.2f}–{np.percentile(speed, 95):.2f}x")
