"""Align script lines to a voice-over without speech recognition.
Each line is spoken by espeak-ng, the TTS track and the real recording are matched by DTW on MFCCs
(plus a speech/silence feature), and every line start is snapped to the nearest real pause.
  PYTHONPATH=/tmp/upsc-pylib python3 align.py <voice.wav 16k mono> <lines.txt> <out.json> [workdir]
"""
import json, os, subprocess, sys
import numpy as np, librosa

wav, lines_txt, out = sys.argv[1:4]
work = sys.argv[4] if len(sys.argv) > 4 else "/tmp/align-work"
TOL = float(sys.argv[5]) if len(sys.argv) > 5 else 0.8  # max snap distance to a pause (s)
os.makedirs(work, exist_ok=True)
lines = [l.strip().split("|")[0].strip() for l in open(lines_txt) if l.strip()]  # "spoken | shown": only the spoken part is used
SR, HOP = 16000, 160  # 10 ms frames

def feats(y):
    m = librosa.feature.mfcc(y=y, sr=SR, n_mfcc=13, hop_length=HOP)[1:]
    m = (m - m.mean(1, keepdims=True)) / (m.std(1, keepdims=True) + 1e-6)
    e = librosa.feature.rms(y=y, hop_length=HOP)[0]
    sp = (librosa.amplitude_to_db(e, ref=np.max) > -35).astype(float) * 2 - 1
    n = min(m.shape[1], len(sp))
    return np.vstack([m[:, :n], 3 * sp[None, :n]])

tts, starts = [], []
for i, l in enumerate(lines):
    f = f"{work}/tts{i:02d}.wav"
    subprocess.run(["espeak-ng", "-v", "en-us", "-s", "150", "-w", f, l], check=True)
    y, _ = librosa.load(f, sr=SR)
    starts.append(sum(len(t) for t in tts) // HOP)
    tts.append(np.concatenate([y, np.zeros(int(0.35 * SR))]))
ytts = np.concatenate(tts)
yreal, _ = librosa.load(wav, sr=SR)
A, B = feats(ytts), feats(yreal)
_, wp = librosa.sequence.dtw(X=A, Y=B, metric="euclidean", global_constraints=True, band_rad=0.12)
wp = wp[::-1]
t2r = {}
for a, b in wp:
    t2r.setdefault(a, b)
real_starts = [t2r.get(min(s, A.shape[1] - 1), 0) * HOP / SR for s in starts]

# pauses in the real recording
e = librosa.feature.rms(y=yreal, hop_length=HOP)[0]
quiet = librosa.amplitude_to_db(e, ref=np.max) < -35
pauses, i = [], 0
while i < len(quiet):
    if quiet[i]:
        j = i
        while j < len(quiet) and quiet[j]: j += 1
        if (j - i) * HOP / SR >= 0.2: pauses.append(((i * HOP / SR), (j * HOP / SR)))
        i = j
    else: i += 1
speech_on = [p[1] for p in pauses]  # speech resumes at the end of a pause
snapped = [0.0]
for t in real_starts[1:]:
    c = min(speech_on, key=lambda x: abs(x - t)) if speech_on else t
    snapped.append(round(c if abs(c - t) < TOL else t, 2))
dur = len(yreal) / SR
res = [{"i": k, "start": snapped[k], "dtw": round(real_starts[k], 2), "end": round(snapped[k + 1] if k + 1 < len(snapped) else dur, 2), "text": lines[k]} for k in range(len(lines))]
json.dump({"duration": round(dur, 3), "lines": res}, open(out, "w"), indent=1)
for r in res: print(f"{r['start']:6.2f}  (dtw {r['dtw']:6.2f})  {r['text'][:70]}")
