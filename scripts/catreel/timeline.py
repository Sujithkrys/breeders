# The cat reel's master timeline. Every scene gets a slot; spoken lines sit inside their command's slot after a short
# code-reveal beat. Writes public/catreel/timeline.json and a master voice track public/catreel/audio/master.wav with
# each line placed at its slot (the lip sync and the edit both read these).
# Voice source: public/catreel/audio/lines/NN.wav, one file per line. Until the user's recording is split into those
# files, temp-lines.ps1 fills them with a Windows TTS voice.
# Usage: python timeline.py
import json, subprocess, wave
import numpy as np

ROOT = "D:/Breeders/public/catreel"
LINES = [
    "This is how I make videos that look this good. Watch.",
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
    "Comment breeders, and I'll send you the whole pack.",
]
CODE = 0.5   # the code-reveal beat before each command's line
TAIL = 0.25  # breath after each line
# (scene, line index or None, fixed length when there is no line, command)
PLAN = [
    ("hook", 0, None, None),
    ("select", None, 0.9, None),
    ("depth", 1, None, "/depth-title"),
    ("orbit", 2, None, "/ui-orbit"),
    ("wall", 3, None, "/wall-screen"),
    ("track", 4, None, "/track-label"),
    ("keynote", 5, None, "/keynote-device"),
    ("split", 6, None, "/split-screen"),
    ("slam", None, 0.85, None),
    ("rank", 7, None, "/rank-it"),
    ("data", 8, None, "/data-pop"),
    ("freeze", 9, None, "/freeze-intro"),
    ("caption", 10, None, "/caption-pro"),
    ("pip", 11, None, "/pip-demo"),
    ("graph", None, 1.1, None),
    ("colours", None, 1.0, None),
    ("sting", None, 1.0, None),
    ("cta", 12, None, None),
]
SR = 22050

def read(path):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"])
    a = np.frombuffer(raw, np.float32)
    # trim the TTS / recording silence at both ends
    idx = np.where(np.abs(a) > 0.01)[0]
    return a[max(0, idx[0] - 400): idx[-1] + 800] if len(idx) else a

scenes, t, audio_parts = [], 0.0, []
for k, li, fixed, cmd in PLAN:
    sc = {"k": k, "t": round(t, 3)}
    if li is None:
        sc["len"] = fixed
    else:
        a = read(f"{ROOT}/audio/lines/{li:02d}.wav")
        lead = CODE if cmd else 0.15
        hold = 1.6 if k == "cta" else TAIL
        dur = len(a) / SR
        sc.update({"line": li, "text": LINES[li], "lineT": round(t + lead, 3), "lineLen": round(dur, 3), "len": round(lead + dur + hold, 3)})
        audio_parts.append((t + lead, a))
    if cmd:
        sc["cmd"] = cmd
    scenes.append(sc)
    t += sc["len"]
total = round(t, 3)
mix = np.zeros(int(total * SR) + SR, np.float32)
for start, a in audio_parts:
    i = int(start * SR)
    mix[i:i + len(a)] += a
with wave.open(f"{ROOT}/audio/master.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
json.dump({"fps": 30, "seconds": total, "scenes": scenes}, open(f"{ROOT}/timeline.json", "w"), indent=1)
print("total", total, "s,", len(scenes), "scenes")
