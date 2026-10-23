# Word-level transcript of the Hukum vocal stem (out/stems/hukum/vocals.wav, song 0-80 s) with faster-whisper, so the
# RajiniFilms lyrics can be timed to the voice. Prints one word per line as "start end word" in song seconds, for both
# Tamil script and a romanised pass. The user confirms the words before any of them go on screen.
# Usage: python transcribe.py [model]   (model weights cache in D:/hf-cache)
import os, subprocess, sys
import numpy as np
os.environ.setdefault("HF_HOME", "D:/hf-cache")
from faster_whisper import WhisperModel

model = WhisperModel(sys.argv[1] if len(sys.argv) > 1 else "medium", device="cpu", compute_type="int8", cpu_threads=2)
# decode with ffmpeg ourselves (16 kHz mono float), since the venv's PyAV is too new for faster-whisper's own loader
raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", "D:/Breeders/out/stems/hukum/vocals.wav", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"])
src = np.frombuffer(raw, np.float32).copy()
for lang in ["ta", "en"]:
    print(f"===== language={lang}")
    segs, info = model.transcribe(src, language=lang, word_timestamps=True, vad_filter=False, beam_size=5, condition_on_previous_text=False)
    for s in segs:
        print(f"-- segment {s.start:.2f}-{s.end:.2f}: {s.text.strip()}")
        for w in s.words:
            print(f"{w.start:7.2f} {w.end:7.2f} {w.word.strip()}")
