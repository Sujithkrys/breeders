# Which lyric line is sung where: runs faster-whisper over the short vocal windows RajiniFilms actually uses, with the
# user's romanised lyrics (D:/flow/rajini/lyrics.txt) as the prompt, then matches each heard phrase to its closest lyric
# line. Prints reel-time word timings and the best line per phrase. The user confirms before anything goes on screen.
import difflib, os, subprocess, sys
import numpy as np
os.environ.setdefault("HF_HOME", "D:/hf-cache")
from faster_whisper import WhisperModel

BEAT = 60 / 136.02; BAR = 4 * BEAT
SB = lambda b: 19.093 + b * BAR
rb = lambda b, bt=0: b * BAR + bt * BEAT
# [label, reel start, song start, length]: the vocal lanes of scripts/compose-rajini-films.mjs
WINDOWS = [("intro", rb(0), 11.5, rb(2)), ("drums in", rb(2), SB(5), rb(2)), ("drop", rb(7), SB(9), rb(2)),
           ("chant", rb(9), SB(22), rb(2)), ("stutter", rb(11), SB(24), rb(1))]
lines = [l.strip() for l in open("D:/flow/rajini/lyrics.txt", encoding="utf8") if l.strip()]
prompt = ". ".join(dict.fromkeys(lines))
raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", "D:/Breeders/out/stems/hukum/vocals.wav", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"])
audio = np.frombuffer(raw, np.float32)
model = WhisperModel(sys.argv[1] if len(sys.argv) > 1 else "medium", device="cpu", compute_type="int8", cpu_threads=2)
norm = lambda s: "".join(ch for ch in s.lower() if ch.isalpha() or ch == " ")
for name, r0, s0, ln in WINDOWS:
    # a little context either side helps the model; times are shifted back to reel time
    pad = 1.0
    a = audio[int((s0 - pad) * 16000): int((s0 + ln + pad) * 16000)].copy()
    segs, _ = model.transcribe(a, language="en", initial_prompt=prompt, word_timestamps=True, vad_filter=False, beam_size=5, condition_on_previous_text=False)
    print(f"===== {name}: reel {r0:.2f}-{r0 + ln:.2f}")
    for s in segs:
        heard = s.text.strip()
        best = max(lines, key=lambda l: difflib.SequenceMatcher(None, norm(l), norm(heard)).ratio())
        score = difflib.SequenceMatcher(None, norm(best), norm(heard)).ratio()
        print(f"  heard [{r0 + s.start - pad:6.2f}-{r0 + s.end - pad:6.2f}] {heard!r}  ->  {best!r} ({score:.2f})")
        for w in s.words:
            t0, t1 = r0 + w.start - pad, r0 + w.end - pad
            if r0 - 0.1 <= t0 <= r0 + ln:
                print(f"      {t0:6.2f} {t1:6.2f} {w.word.strip()}")
