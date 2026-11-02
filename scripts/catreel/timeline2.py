# The cat reel's master timeline, Claude-chat format. Every command plays the full chat flow in its slot:
# type the command in Claude → send → Claude generates (motion graphics in the card) → the edit plays as a video in
# the card, the cat saying its line → it zooms to full screen. The slot stretches to fit the line.
# Writes public/catreel/timeline.json (with each line's word times, for captions and sound) and the voice track
# public/catreel/audio/master.wav; lipsync2.py then lip-syncs the cat to master.wav.
# Voice source: public/catreel/audio/lines/NN.wav (split-vo.py cuts them from the user's recording; words.json has
# the word times).
# Usage: python timeline2.py
import json, os, subprocess, wave
import numpy as np

ROOT = os.environ.get("CAT_ROOT", "D:/Breeders/public/catreel")   # CAT_ROOT=…/catreel2 for v2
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
CMDS = ["/depth-title", "/ui-orbit", "/wall-screen", "/track-label", "/keynote-device", "/split-screen", "/rank-it",
        "/data-pop", "/freeze-intro", "/caption-pro", "/pip-demo"]
KEYS = ["depth", "orbit", "wall", "track", "keynote", "split", "rank", "data", "freeze", "caption", "pip"]
CARD = float(os.environ.get("CAT_CARD", 1.6))         # the edit appears in the card (must match gen-data.py)
LINE_AT = float(os.environ.get("CAT_LINE_AT", 1.5))      # the cat starts its line just as the edit lands
MIN_AFTER = float(os.environ.get("CAT_MIN_AFTER", 2.2))    # the edit plays at least this long
HOME = float(os.environ.get("CAT_HOME", 1.1))         # Claude opens: greeting, take attached, "/" brings up the command list
CTA_LINE = 0.95    # the close: "Comment Breeders…" starts as the keyboard drops away (its subtitle never covers it)
CTA_MIN = 4.8      # the pack frame needs this long to land
SR = 22050

wj = json.load(open(f"{ROOT}/audio/words.json"))
words, starts = wj["words"], wj["starts"]
counts = [len(l.split()) for l in LINES]

def read(li):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", f"{ROOT}/audio/lines/{li:02d}.wav", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"])
    a = np.frombuffer(raw, np.float32)
    idx = np.where(np.abs(a) > 0.01)[0]
    s0 = max(0, idx[0] - 400) if len(idx) else 0
    a = a[s0: idx[-1] + 800] if len(idx) else a
    # this line's words, relative to the trimmed audio's start
    w0 = sum(counts[:li])
    ws = [[w, round(s - starts[li] - s0 / SR, 3)] for w, s, e in words[w0:w0 + counts[li]]]
    return a, ws

scenes, t, parts = [], 0.0, []
def add(k, li, at, length, cmd=None):
    global t
    sc = {"k": k, "t": round(t, 3)}
    if li is not None:
        a, ws = read(li)
        dur = len(a) / SR
        length = max(length, at + dur + float(os.environ.get("CAT_BREATH", 0.45)))   # a breath after each line
        sc.update({"line": li, "text": LINES[li], "lineT": round(t + at, 3), "lineLen": round(dur, 3), "words": ws})
        parts.append((t + at, a))
    sc["len"] = round(length, 3)
    if cmd:
        sc["cmd"] = cmd
    scenes.append(sc)
    t += sc["len"]

add("hook", 0, 0.1, 0)
add("home", None, 0, HOME)
for i, (k, cmd) in enumerate(zip(KEYS, CMDS)):
    add(k, i + 1, LINE_AT, CARD + MIN_AFTER, cmd)
add("cta", 12, CTA_LINE, CTA_MIN)
scenes[-1]["len"] = round(scenes[-1]["len"] + 1.2, 3)  # hold the pack frame after the last word
t = scenes[-1]["t"] + scenes[-1]["len"]
total = round(t, 3)
mix = np.zeros(int(total * SR) + SR, np.float32)
for start, a in parts:
    i = int(start * SR)
    mix[i:i + len(a)] += a
with wave.open(f"{ROOT}/audio/master.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
json.dump({"fps": 30, "seconds": total, "scenes": scenes}, open(f"{ROOT}/timeline.json", "w"), indent=1)
for s in scenes:
    print(f"{s['k']:8s} {s['t']:6.2f} {s['len']:5.2f}  {s.get('text', '')[:40]}")
print("total", total, "s")
