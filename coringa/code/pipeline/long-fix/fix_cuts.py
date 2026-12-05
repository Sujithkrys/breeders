# Re-cut every piece boundary at a REAL pause (energy envelope), keep each piece at its old position on the timeline
# (so shots/subtitles stay in sync), rebuild voice.wav -> voice115.wav per batch. Reports every boundary it moved.
import subprocess, numpy as np, json, sys
L = "D:/render/coringa/long"
code = open(f"{L}/fix/build_audio.py", encoding="utf-8").read()
exec(code[:code.index("GAP = 0.18")])          # SRC, SIL, DUR, snap(), B
GAP = 0.18
SR = 16000
cache = {}
def pcm(k):
    if k not in cache:
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", SRC[k], "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True).stdout
        x = np.frombuffer(raw, dtype=np.float32); st = 0.02; n = int(len(x) / (SR * st))
        db = np.array([20 * np.log10(np.sqrt((x[int(i * st * SR):int((i + 1) * st * SR)] ** 2).mean()) + 1e-9) for i in range(n)])
        cache[k] = db
    return cache[k]
def quiet_runs(k, a, b):
    db = pcm(k); st = 0.02; i0, i1 = max(0, int(a / st)), min(len(db), int(b / st)); runs = []; s = None
    for i in range(i0, i1):
        q = db[i] < -38
        if q and s is None: s = i
        if (not q or i == i1 - 1) and s is not None:
            e = i if not q else i + 1
            if (e - s) * st >= 0.08: runs.append((s * st, e * st))
            s = None
    return runs
def recut(k, t):
    if t <= 0.05: return 0.0
    if t >= DUR[k] - 0.05: return DUR[k]
    best, bs = None, 1e9
    for a, b in quiet_runs(k, t - 1.0, t + 1.0):
        m = (a + b) / 2; sc = abs(m - t) - 0.5 * (b - a)
        if sc < bs: best, bs = m, sc
    return best if best is not None else t
# hand-set joins (measured pauses in the source takes), (start, end, extra shift on the timeline)
OV = {("b3", 1): (40.90, None, 0), ("b3", 8): (None, 62.05, 0), ("b3", 9): (None, None, 0.16), ("b3", 10): (None, 45.88, 0.16),
      ("b3", 11): (62.05, 71.20, 0), ("b3", 12): (None, None, 0.2), ("b3", 13): (71.20, 76.82, -0.5), ("b3", 14): (76.82, None, 0),
      ("b4", 7): (None, 120.85, 0), ("b4", 8): (None, None, 0.25)}
for bt in [b for b in B if len(sys.argv) < 2 or b in sys.argv[1:]]:
    pieces = B[bt]; t = 0.0; place = []
    for k, (shots, src, a, b) in enumerate(pieces):
        a2, b2 = snap(src, a), snap(src, b)
        if b2 - a2 < 0.4: a2, b2 = a, b
        prev = pieces[k - 1][1] if k else None
        gap = GAP if (k and (src != prev or abs(a - pieces[k - 1][3]) > 0.3)) else 0.0
        t += gap; old_pos = t; t += b2 - a2
        na, nb, sh = a2, b2, 0.0
        if (bt, k) in OV: na, nb, sh = OV[(bt, k)]; na = a2 if na is None else na; nb = b2 if nb is None else nb
        place.append([src, na, nb, old_pos + (na - a2) + sh, a2, b2])
        if abs(na - a2) > 0.06 or abs(nb - b2) > 0.06:
            print(f"{bt} piece {k} {shots[0][0]}: start {a2:.2f}->{na:.2f}  end {b2:.2f}->{nb:.2f}")
    if bt == "b4":   # re-recorded last line (the b4 take was cut off inside "ఇదొకటి"), fitted to the old slot
        SRC["M"] = f"{L}/fix/vo_mangrove_fit.wav"; dm = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", SRC["M"]], capture_output=True, text=True).stdout)
        k20 = next(i for i, pc in enumerate(pieces) if pc[0][0][0] == "b4-mangrove2"); place[k20] = ["M", 0.0, dm, place[k20][3] - (place[k20][1] - place[k20][4]) + 0.02, 0, dm]
    total = t + (2.5 if bt == "b4" else 1.2)
    for k in range(len(place) - 1):
        end = place[k][3] + place[k][2] - place[k][1]
        if end > place[k + 1][3] - 0.04: print(f"  !! {bt} overlap after piece {k}: ends {end:.2f}, next starts {place[k + 1][3]:.2f}")
    inp, fl = [], []
    for i, (src, na, nb, pos, _, _) in enumerate(place):
        inp += ["-i", SRC[src]]; d = nb - na
        fl.append(f"[{i}:a]atrim={na:.3f}:{nb:.3f},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=mono,afade=t=in:d=0.02,afade=t=out:st={max(0, d - 0.03):.3f}:d=0.03,adelay={int(max(0, pos) * 1000)}:all=1[p{i}]")
    fl.append("".join(f"[p{i}]" for i in range(len(place))) + f"amix=inputs={len(place)}:normalize=0:dropout_transition=0,apad=whole_dur={total:.3f},atrim=0:{total:.3f}[o]")
    out = f"{L}/final/{bt}/voice_fixed.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *inp, "-filter_complex", ";".join(fl), "-map", "[o]", "-ar", "44100", out], check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", out, "-af", "atempo=1.15", "-ar", "48000", f"{L}/final/{bt}/voice115b.wav"], check=True)
    print(bt, "written", round(total, 2))
