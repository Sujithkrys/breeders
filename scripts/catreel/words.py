# Word timings of the cat clips' Flow audio (public/catreel/clips/clip-N.mp4), so the edit can cut each script line from
# the right part of a clip. The user's own voice-over replaces this audio in the final reel.
import os, subprocess, sys
import numpy as np
os.environ.setdefault("HF_HOME", "D:/hf-cache")
from faster_whisper import WhisperModel

model = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=2)
for i in range(1, 6):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", f"D:/Breeders/public/catreel/clips/clip-{i}.mp4", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"])
    src = np.frombuffer(raw, np.float32).copy()
    segs, _ = model.transcribe(src, language="en", word_timestamps=True, vad_filter=False, beam_size=5)
    print(f"== clip-{i}")
    for s in segs:
        print("   " + " ".join(f"{w.word.strip()}@{w.start:.2f}-{w.end:.2f}" for w in s.words))
