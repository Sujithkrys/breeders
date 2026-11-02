# Cat reel v2: the cat footage straight from Google Flow — no lip-sync warping. Each Flow clip (public/catreel2/clips,
# 9:16, 24 fps) already says its lines, so the edit takes unaltered stretches of the clips and fits the VOICE to them.
# Flow's cat speaks ~1.4× slower than the recording, so the gap is split: each recorded line is slowed (pitch kept,
# atempo, at most 20%), and only where that isn't enough the clip plays uniformly a little faster (at most 15%).
#   python build_cat2.py fit    → public/catreel2/audio/lines/NN.wav (the fitted lines), audio/words.json (word times
#                                  scaled to match), fit.json (per line: clip, its speech span, clip speed)
#   (then: CAT_ROOT=…/catreel2 python timeline2.py → catreel2/timeline.json + audio/master.wav, slots sized to the lines)
#   python build_cat2.py build  → public/catreel2/cat.mp4 (720×1280, 30 fps, no B-frames) + lipsync.json (face track,
#                                  voice loudness): each slot plays its clip so the cat starts its line on the line
import json, os, re, subprocess, sys, wave
import cv2
import numpy as np

SRC = "D:/Breeders/public/catreel"
OUT = "D:/Breeders/public/catreel2"
FPS, FW, FH, SR = 30, 720, 1280, 44100
# which clip says each line, and which of its utterances (0 = first)
LINE_CLIP = {0: ("H", 0), 1: ("P1", 0), 2: ("P1", 1), 3: ("P2", 0), 4: ("P2", 1), 5: ("P3", 0), 6: ("P3", 1),
             7: ("P4", 0), 8: ("P4", 1), 9: ("P5", 0), 10: ("P5", 1), 11: ("P6", 0), 12: ("CTA", 0)}
FACE0 = (0.51, 0.40)                                        # the face centre in the start frame (all clips share it)
WMASK = cv2.circle(np.zeros((FH, FW), np.uint8), (600, 1160), 27, 255, -1)   # Flow's sparkle (same spot as v1)
MAXSLOW, MAXFAST = 0.85, 1.35                               # voice tempo floor, clip speed ceiling
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
mode = sys.argv[1] if len(sys.argv) > 1 else "build"

def clip_dur(c):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"{OUT}/clips/{c}.mp4"]))

if mode == "fit":
    os.environ.setdefault("HF_HOME", "D:/hf-cache")
    from faster_whisper import WhisperModel
    m = WhisperModel("base", device="cpu", compute_type="int8", cpu_threads=2, download_root="D:/whisper-models")
    utt, allw, snaps = {}, {}, {}
    for c in sorted({c for c, _ in LINE_CLIP.values()}):
        raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", f"{OUT}/clips/{c}.mp4", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"])
        segs, _ = m.transcribe(np.frombuffer(raw, np.float32).copy(), language="en", word_timestamps=True)
        ws = [(norm(w.word), w.start, w.end) for s in segs for w in s.words if norm(w.word)]
        runs = []
        for w in ws:
            if runs and w[1] - runs[-1][-1][2] < 0.6:
                runs[-1].append(w)
            else:
                runs.append([w])
        # whisper's word times drift at the edges (it often puts a first word at 0.00): snap each run to where the
        # clip's own audio really is speech (energy above the clip's speech floor), 10 ms hops
        au = np.frombuffer(raw, np.float32)
        vb = np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", f"{OUT}/clips/{c}.mp4", "-ac", "1", "-ar", "16000", "-af", "highpass=f=200,lowpass=f=4000", "-f", "f32le", "-"]), np.float32)
        db = 20 * np.log10(np.array([np.sqrt(np.mean(vb[i:i + 320] ** 2) + 1e-10) for i in range(0, len(vb) - 320, 160)]))
        on = db > np.percentile(db, 90) - 28          # Flow's clips are clean: speech −15…−35 dB, pauses −65…−77 dB
        def snap(a, b):
            i0, i1 = int(max(0, a - 0.25) * 100), int(min(len(on) / 100, b + 0.3) * 100)
            idx = np.where(on[i0:i1])[0]
            return (a, b) if not len(idx) else ((i0 + idx[0]) / 100, (i0 + idx[-1]) / 100)
        utt[c] = [(*snap(r[0][1], r[-1][2]), " ".join(x[0] for x in r)) for r in runs]
        def span(t_in, t_last, on=on, db=db):                # on=on: bind THIS clip's speech map (closures bind late)
            # the speech run that holds t_in (a word inside the line), walked out to 0.25 s of silence on each side —
            # whisper stretches a first word across a pause before it, so its start can't be trusted
            i, j = int(t_in * 100), int(t_last * 100)
            gap = lambda k, d: all(not on[min(len(on) - 1, max(0, k + d * g))] for g in range(1, 26))
            i0, j0 = i, j                              # never further than one word's length (breaths, hum)
            while i > max(0, i0 - 70) and not (not on[i - 1] and gap(i - 1, -1)):
                i -= 1
            while j < min(len(on) - 1, j0 + 70) and not (not on[j + 1] and gap(j + 1, 1)):
                j += 1
            loud = np.percentile(db, 90) - 18                # the first real syllable, not a breath before it
            while i < i0 and db[i] < loud:
                i += 1
            return i / 100, j / 100
        allw[c], snaps[c] = ws, span
        print(c, [f"{a:.2f}-{b:.2f} {t}" for a, b, t in utt[c]])
    LINES = [l for l in open("D:/Breeders/scripts/catreel/timeline2.py", encoding="utf-8").read().split("LINES = [")[1].split("]")[0].split("\n") if l.strip().startswith('"')]
    LINES = [json.loads(l.strip().rstrip(",")) for l in LINES]
    def match_words(c, text):
        # the line's own words inside the clip's word list (works even when the cat runs two lines together):
        # the window of len(line) words with the most matches; its first/last word times, snapped to the audio
        want = [norm(w) for w in text.split()]
        ws = allw[c]
        n = len(want)
        best, bi = -1, 0
        for i in range(0, max(1, len(ws) - n + 1)):
            sc = sum(1 for x, y in zip(ws[i:i + n], want) if x[0] == y)
            if sc > best:
                best, bi = sc, i
        win = ws[bi:bi + n]
        if best < max(2, n // 2):
            return None
        return snaps[c](win[1][1] if n > 1 else win[0][1], win[-1][1])   # from the 2nd word's start, to the last word's
    def match(c, k, text):
        mw = match_words(c, text)
        if mw:
            return mw
        # the utterance that best matches the line, joined with following pieces that are still this line
        # (whisper splits "…with Claude. | Watch." at the pause)
        want = set(norm(w) for w in text.split())
        U = utt[c]
        best = max(range(len(U)), key=lambda i: len(want & set(U[i][2].split())) - 0.01 * abs(i - k))
        a, b, txt = U[best]
        for j in range(best + 1, len(U)):
            words = set(U[j][2].split())
            if words and len(words & want) / len(words) > 0.8 and U[j][0] - b < 1.2:
                b, txt = U[j][1], txt + " " + U[j][2]
            else:
                break
        return a, b
    wj = json.load(open(f"{SRC}/audio/words.json"))
    counts = [len(l.split()) for l in LINES]
    os.makedirs(f"{OUT}/audio/lines", exist_ok=True)
    fit, words = {}, [list(w) for w in wj["words"]]
    for li, (c, k) in LINE_CLIP.items():
        a, b = match(c, k, LINES[li])
        raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", f"{SRC}/audio/lines/{li:02d}.wav", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"])
        x = np.frombuffer(raw, np.float32)
        idx = np.where(np.abs(x) > 0.01)[0]
        vo_len = (idx[-1] - idx[0]) / SR                        # the recorded line's spoken length
        cat_len = b - a
        r = cat_len / vo_len
        speed = float(np.clip(r / (1 / MAXSLOW), 1.0, MAXFAST))  # clip plays faster only past what the voice can give
        tempo = float(np.clip(vo_len * speed / cat_len, MAXSLOW, 1.2))
        st = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"atempo={tempo:.4f}", "-ar", str(SR), "-ac", "1", f"{OUT}/audio/lines/{li:02d}.wav", "-y"], input=x.tobytes(), capture_output=True)
        f = 1 / tempo
        w0 = sum(counts[:li])
        for w in words[w0:w0 + counts[li]]:                    # word times stretch with the line
            w[1] = wj["starts"][li] + (w[1] - wj["starts"][li]) * f
            w[2] = wj["starts"][li] + (w[2] - wj["starts"][li]) * f
        fit[li] = {"clip": c, "a": a, "b": b, "speed": round(speed, 4), "tempo": round(tempo, 4)}
        left = cat_len / speed - vo_len / tempo
        print(f"line {li:2d} {c:3s}: voice {vo_len:.2f}s cat {cat_len:.2f}s -> voice x{tempo:.2f}, clip x{speed:.2f} (left over {left:+.2f}s)")
    json.dump({**wj, "words": words}, open(f"{OUT}/audio/words.json", "w"))
    json.dump(fit, open(f"{OUT}/fit.json", "w"), indent=1)
    sys.exit()

# ---------------- build ----------------
tl = json.load(open(f"{OUT}/timeline.json"))
fit = {int(k): v for k, v in json.load(open(f"{OUT}/fit.json")).items()}
dur = {c: clip_dur(c) for c in {v["clip"] for v in fit.values()}}
# per scene: clip time as a function of output time. Speech: the clip at its speed, its line's first spoken frame on the
# line's first word. Before that (the slot's typing), if the clip has less quiet lead-in than the slot needs, the lead-in
# plays slower so nothing ever freezes. "home" carries the hook clip on.
plan = []
for sc in tl["scenes"]:
    if "line" in sc:
        F = fit[sc["line"]]
        vo0 = sc["lineT"] + max(0.0, sc["words"][0][1])
        plan.append((sc, F["clip"], F["a"], vo0, F["speed"]))
    else:
        p = plan[-1]
        plan.append((sc, p[1], p[2], p[3], p[4]))
def clip_time(p, t):
    sc, c, a, vo0, v = p
    if t >= vo0 or sc["k"] == "home":
        return min(dur[c] - 1 / 24, a + (t - vo0) * v)
    lead = vo0 - sc["t"]                                     # the slot's time before the line
    have = a                                                 # the clip's quiet time before the line
    return a - (vo0 - t) * min(v, have / lead) if lead > 0 else a
for p in plan:
    sc = p[0]
    print(f"{sc['k']:8s} {p[1]:4s} clip {clip_time(p, sc['t']):5.2f}-{clip_time(p, sc['t'] + sc['len'] - 1e-3):5.2f}  x{p[4]:.2f}")

frames = {}
def frame(c, ct):
    if c not in frames:
        cap, fr = cv2.VideoCapture(f"{OUT}/clips/{c}.mp4"), []
        while True:
            ok, f = cap.read()
            if not ok:
                break
            fr.append(cv2.inpaint(cv2.resize(f, (FW, FH), interpolation=cv2.INTER_AREA), WMASK, 7, cv2.INPAINT_TELEA))
        frames[c] = fr
    fr = frames[c]
    return fr[int(np.clip(round(ct * 24), 0, len(fr) - 1))]

N = int(round(tl["seconds"] * FPS))
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{FW}x{FH}", "-r", str(FPS), "-i", "-",
                        "-c:v", "libx264", "-preset", "medium", "-crf", "14", "-bf", "0", "-g", "10", "-pix_fmt", "yuv420p", f"{OUT}/cat.mp4"], stdin=subprocess.PIPE)
track, tpl, pos, cur = [], None, None, None
for n in range(N):
    t = n / FPS
    p = next(q for q in reversed(plan) if q[0]["t"] <= t + 1e-6)
    f = frame(p[1], clip_time(p, t))
    enc.stdin.write(f.tobytes())
    # face track (template matching), re-anchored at every scene cut on the shared start position
    g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY).astype(np.float32)
    half, srch = 110, 60
    if cur is not p[0]:
        cur, pos, tpl = p[0], [FACE0[0] * FW, FACE0[1] * FH], None
    if tpl is None:
        tpl = g[int(pos[1]) - half:int(pos[1]) + half, int(pos[0]) - half:int(pos[0]) + half]
    else:
        x0, y0 = int(pos[0]) - half - srch, int(pos[1]) - half - srch
        win = g[max(0, y0):int(pos[1]) + half + srch, max(0, x0):int(pos[0]) + half + srch]
        _, _, _, loc = cv2.minMaxLoc(cv2.matchTemplate(win, tpl, cv2.TM_CCOEFF_NORMED))
        pos = [max(0, x0) + loc[0] + half, max(0, y0) + loc[1] + half]
        new = g[int(pos[1]) - half:int(pos[1]) + half, int(pos[0]) - half:int(pos[0]) + half]
        if new.shape == tpl.shape:
            tpl = tpl * 0.92 + new * 0.08
    track.append([round(pos[0] / FW, 4), round(pos[1] / FH, 4)])
enc.stdin.close(); enc.wait()
tr = np.array(track)
sm = np.stack([np.convolve(np.pad(tr[:, i], 3, mode="edge"), np.ones(7) / 7, mode="valid") for i in range(2)], 1)
# voice loudness per output frame (the reel's sound bars), from timeline2's master.wav
w = wave.open(f"{OUT}/audio/master.wav"); sr = w.getframerate()
a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
hop = sr // FPS
rms = np.array([np.sqrt(np.mean(a[i * hop:(i + 1) * hop] ** 2) + 1e-10) if i * hop < len(a) else 1e-5 for i in range(N)])
loud = np.clip((20 * np.log10(rms) + 45) / 30, 0, 1)
json.dump({"fps": FPS, "track": np.round(sm, 4).tolist(), "xfade": [[-1, 1.0, 0.0, 0.0]] * N, "zoom": 1.0,
           "target": np.round(loud, 3).tolist()}, open(f"{OUT}/lipsync.json", "w"))
print("wrote cat.mp4 + lipsync.json;", N, "frames")
