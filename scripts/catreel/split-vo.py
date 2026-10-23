# Splits the user's voice-over (one file, the 13 script lines in order) into public/catreel/audio/lines/NN.wav.
# Whisper word timings find where each line starts and ends: each script line is matched to the next run of spoken
# words, and the cut sits in the middle of the pause after its last word. Writes words.json for checking.
# Usage: python split-vo.py <voice file>
import json, os, re, subprocess, sys
import numpy as np
os.environ.setdefault("HF_HOME", "D:/hf-cache")
from faster_whisper import WhisperModel
sys.path.insert(0, os.path.dirname(__file__))

ROOT = "D:/Breeders/public/catreel"
SR = 44100
LINES = [
    "This is how I make my videos look this good, with Claude. Watch.",
    "Want your title behind your head?",
    "Or your product floating around you?",
    "Put your app on the wall behind you.",
    "Labels that follow you around.",
    "Show your app like a keynote.",
    "Show the proof, side by side.",
    "Rank anything in seconds.",
    "Numbers that pop the moment you say them.",
    "An intro like a movie.",
    "Captions that actually look premium.",
    "And demos that keep you on screen.",
    "Comment breeders and I'll send you the whole pack. It's free.",
]
src = sys.argv[1]
raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", src, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"])
a16 = np.frombuffer(raw, np.float32).copy()
model = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=2)
segs, _ = model.transcribe(a16, language="en", word_timestamps=True, vad_filter=False, beam_size=5,
                           initial_prompt=" ".join(LINES))
words = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]
norm = lambda s: re.sub(r"[^a-z0-9']", "", s.lower())
print(" ".join(f"{w}@{s:.2f}" for w, s, e in words))
# walk the words, giving each line as many words as it has
i, spans = 0, []
for line in LINES:
    n = len([w for w in line.split() if norm(w)])
    seg = words[i:i + n]
    spans.append((seg[0][1], seg[-1][2], " ".join(w for w, _, _ in seg)))
    i += n
for k, (s, e, txt) in enumerate(spans):
    print(f"{k:02d} {s:6.2f}-{e:6.2f}  {txt}")
raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", src, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"])
a = np.frombuffer(raw, np.float32)
os.makedirs(f"{ROOT}/audio/lines", exist_ok=True)
# the real pauses (whisper's word edges can be off by a word), to snap each cut into the middle of one
log = subprocess.run(["ffmpeg", "-v", "info", "-i", src, "-af", "silencedetect=noise=-38dB:d=0.25", "-f", "null", "-"], capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r"silence_start: ([0-9.]+)", log)]
en = [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", log)]
pauses = [(x + y) / 2 for x, y in zip(st, en)]
cuts = []
for k in range(len(spans) - 1):
    guess = (spans[k][1] + spans[k + 1][0]) / 2
    near = min(pauses, key=lambda p: abs(p - guess)) if pauses else guess
    cuts.append(near if abs(near - guess) < 0.7 else guess)
print("cuts", [round(c, 2) for c in cuts])
for k, (s, e, _) in enumerate(spans):
    s0 = cuts[k - 1] if k else max(0, s - 0.15)
    e0 = cuts[k] if k < len(cuts) else min(len(a) / SR, e + 0.4)
    seg = a[int(s0 * SR):int(e0 * SR)]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", f"{ROOT}/audio/lines/{k:02d}.wav"], input=seg.tobytes(), check=True)
starts = [max(0, spans[0][0] - 0.15)] + cuts
json.dump({"words": words, "spans": spans, "starts": starts}, open(f"{ROOT}/audio/words.json", "w"), indent=1)
print("wrote", len(spans), "lines")
