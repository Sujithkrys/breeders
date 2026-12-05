# Rebuild each batch's voice from pieces: original batch takes + the pickup (corrected lines) + the numbers re-reads.
# Every cut snaps to the nearest silence in its source (no clipped words). Writes final/<batch>/voice.wav + sched.json.
import json, subprocess, os
L = "D:/render/coringa/long"
SRC = {"b1": f"{L}/b1/vo.mp3", "b2": f"{L}/b2/vo.mp3", "b3": f"{L}/b3/vo_full.mp3", "b4": f"{L}/b4/vo.mp3",
       "P": f"{L}/fix/vo_pickup.mp3", "N": f"{L}/fix/vo_numbers.mp3", "L": f"{L}/fix/vo_last.mp3"}
SIL = {k: [tuple(map(float, l.split())) for l in open(v + ".sil")] for k, v in SRC.items()}
DUR = {k: float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", v], capture_output=True, text=True).stdout) for k, v in SRC.items()}
def snap(k, t, w=0.6):
    if t <= 0.05: return 0.0
    if t >= DUR[k] - 0.05: return DUR[k]
    best = None
    for a, b in SIL[k]:
        m = (a + b) / 2
        if abs(m - t) <= w and (best is None or abs(m - t) < abs(best - t)): best = m
    return best if best is not None else t
# piece = (shots, src, t0, t1); shots = list of (id, weight) splitting the piece's time by weight (or one id)
def S(*ids): return [(i, 1.0) for i in ids]
B = {}
B["b1"] = [
 (S("lv-port"), "b1", 0, 4.36),
 (S("lv-today"), "P", 0, 6.0),
 (S("lv-surge"), "b1", 7.14, 10.44),
 (S("lv-claims"), "b1", 10.44, 18.76), (S("lv-letters"), "b1", 18.76, 23.71), (S("lv-letters2"), "b1", 23.71, 28.93), (S("lv-books"), "b1", 28.93, 31.10),
 (S("map-ap"), "b1", 31.10, 36.21), (S("map-close"), "b1", 36.21, 40.18), (S("lv-bay"), "b1", 40.18, 44.94), (S("lv-anchor"), "b1", 44.94, 51.56),
 (S("lv-cloth"), "N", 9.80, 20.36),
 (S("lv-bales"), "P", 17.0, 25.0),
 ([("lv-wright", 1), ("lv-mud", 1), ("lv-porters", 1), ("lv-rice2", 1), ("lv-houses", 1.4), ("lv-town", 1.2)], "P", 25.0, 33.96),
 (S("lv-may"), "N", 0, 6.28),
 (S("lv-wind"), "P", 41.88, 47.64),
 (S("lv-wind2"), "N", 6.64, 9.28),
 (S("lv-wreck"), "b1", 89.32, 95.09),
 ([("lv-eve", 1), ("lv-unaware", 1.2)], "P", 48.12, 51.60),
]
B["b2"] = [
 (S("b2-title"), "N", 21.0, 22.48),
 (S("b2-hurricane"), "b2", 1.80, 4.41),
 ([("b2-9am", 1), ("b2-9am2", 1)], "N", 22.88, 29.36),
 (S("b2-10am"), "P", 58.10, 67.10),
 ([("b2-parson", 1.2), ("b2-run", 1)], "P", 67.10, 73.10), (S("b2-run2"), "P", 73.10, 75.10), ([("b2-11am", 1), ("b2-bore", 1)], "P", 75.10, 80.10),
 (S("b2-noon"), "b2", 28.75, 32.71), (S("map-flood"), "b2", 32.71, 35.86),
 ([("b2-roofs", 1), ("b2-family", 0.8)], "P", 80.10, 86.10),
 (S("b2-collapse"), "b2", 43.09, 45.85), (S("b2-collapse2"), "b2", 45.85, 48.50), (S("b2-4000"), "b2", 48.50, 53.84),
 (S("b2-letter"), "P", 86.10, 89.86),
 (S("b2-terrace"), "b2", 55.79, 58.4), (S("b2-beams"), "b2", 58.4, 61.05),
 (S("b2-receded"), "P", 89.86, 101.38),
 (S("b2-toll"), "P", 101.38, 110.30),
 (S("b2-well"), "b2", 77.43, 83.18), (S("b2-rice"), "b2", 83.18, 86.42),
 (S("b2-why"), "P", 110.86, 115.82),
 (S("b2-topping"), "N", 29.36, 36.36),
 (S("map-wind"), "b2", 95.95, 101.23), (S("map-bag"), "b2", 101.23, 107.73), (S("b2-moon"), "b2", 107.73, 111.51),
 (S("b2-calmbay"), "b2", 111.51, 113.75), (S("b2-samebay"), "b2", 113.75, 116.06),
 (S("b2-told"), "N", 36.36, 40.36),
 (S("b2-uppena"), "b2", 120.16, 124.45),
]
B["b3"] = [
 (S("b3-alive"), "b3", 0, 2.8),
 ([("b3-dock", 1), ("b3-dock-top", 1)], "N", 40.36, 48.36),
 ([("b3-steam", 1), ("b3-dockin", 1)], "P", 131.02, 133.98),
 (S("map-ct"), "L", 0, 8.20),
 (S("b3-lighthouse"), "N", 48.36, 53.36),
 (S("b3-sail"), "b3", 22.22, 25.6),
 (S("b3-laplace"), "N", 53.36, 57.36),
 (S("b3-told"), "L", 8.20, 12.20),
 (S("b3-legend"), "N", 57.36, 61.36),
 (S("b3-legend2"), "b3", 37.4, 41.64), (S("b3-books"), "b3", 41.64, 46.08),
 (S("b3-topping"), "N", 61.36, 70.36),
 (S("b3-thames"), "b3", 52.88, 59.0),
 (S("b3-1787"), "N", 70.36, 76.36), (S("b3-43"), "N", 76.36, 82.36),
 (S("b3-1832"), "N", 82.36, 86.36), (S("b3-1832b"), "b3", 73.0, 74.88),
 (S("b3-stocks"), "b3", 74.88, 78.92),
 (S("b3-title"), "N", 86.36, 92.36), (S("map-track"), "N", 92.36, 100.36),
 (S("b3-2pm"), "b3", 92.88, 99.1), (S("b3-8pm"), "b3", 99.1, 101.94), (S("b3-inside"), "b3", 101.94, 105.95), (S("b3-lantern"), "b3", 105.95, 108.32),
 (S("b3-hell"), "b3", 108.32, 113.3), (S("b3-treasure"), "L", 12.20, 24.10), (S("b3-dawn"), "b3", 120.66, 124.3), (S("b3-jungle"), "L", 24.10, 30.06),
 (S("b3-inland"), "P", 133.98, 141.98),
 (S("b3-60"), "b3", 130.3, 138.05),
 (S("b3-collector"), "P", 141.98, 146.29),
 (S("b3-toll"), "b3", 142.19, 148.50),
]
B["b4"] = [
 (S("b4-claims"), "b4", 0, 4.4), (S("b4-twist"), "b4", 4.4, 7.4),
 (S("b4-mag"), "N", 100.36, 108.36),
 (S("b4-mag2"), "b4", 15.9, 24.98),
 (S("map-1737"), "b4", 24.98, 28.6),
 ([("b4-pop", 1), ("b4-pop2", 0.75)], "b4", 28.6, 37.28),
 (S("b4-book"), "N", 108.36, 114.36),
 (S("b4-chain2"), "N", 114.36, 120.36),
 (S("b4-chain3"), "L", 30.06, 37.26),
 (S("b4-rumour"), "b4", 57.36, 62.36),
 ([("b4-truth", 1.3), ("b4-truth2", 1)], "b4", 62.36, 71.36),
 (S("b4-silt"), "b4", 71.36, 76.36), (S("b4-silt2"), "b4", 76.36, 80.36), (S("b4-silt3"), "b4", 80.36, 89.36),
 (S("map-kak"), "b4", 89.36, 93.36), (S("b4-trade"), "L", 37.26, 46.38), (S("b4-zero"), "L", 46.38, 50.94),
 (S("b4-inland"), "L", 50.94, 59.94), (S("b4-kakinada"), "b4", 121.76, 126.56),
 (S("b4-mangrove"), "b4", 126.56, 132.84), (S("b4-mangrove2"), "b4", 132.84, DUR["b4"]),
 (S("map-montha"), "L", 59.94, 64.94), (S("b4-shelter"), "L", 64.94, 70.94), (S("b4-shelter2"), "L", 70.94, 75.94),
 (S("b4-changed"), "L", 75.94, 83.94), (S("b4-1787"), "L", 83.94, 88.94), (S("b4-hope"), "L", 88.94, 93.94), (S("b4-end"), "L", 93.94, DUR["L"]),
]
GAP = 0.18   # breath between pieces from different sources
os.makedirs(f"{L}/final", exist_ok=True)
import sys
for bt, pieces in B.items():
    if len(sys.argv) > 1 and bt not in sys.argv[1:]: continue
    os.makedirs(f"{L}/final/{bt}", exist_ok=True)
    parts, sched, t = [], [], 0.0
    for k, (shots, src, a, b) in enumerate(pieces):
        a2, b2 = snap(src, a), snap(src, b)
        if b2 - a2 < 0.4: a2, b2 = a, b
        d = b2 - a2
        prev = pieces[k - 1][1] if k else None
        gap = GAP if (k and (src != prev or abs(a - pieces[k - 1][3]) > 0.3)) else 0.0
        parts.append((src, a2, b2, gap))
        t += gap
        tw = sum(w for _, w in shots); u = t
        for sid, w in shots:
            sched.append([sid, round(u, 3), round(d * w / tw, 3)]); u += d * w / tw
        t += d
    # make the audio: trim each piece, pad the gap before it, concat
    fl, inp = [], []
    for i, (src, a2, b2, gap) in enumerate(parts):
        inp += ["-i", SRC[src]]
        fl.append(f"[{i}:a]atrim={a2:.3f}:{b2:.3f},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=mono,adelay={int(gap*1000)}:all=1[p{i}]")
    tail = 2.5 if bt == 'b4' else 1.2
    fl.append("".join(f"[p{i}]" for i in range(len(parts))) + f"concat=n={len(parts)}:v=0:a=1,apad=pad_dur={tail}[o]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", *inp, "-filter_complex", ";".join(fl), "-map", "[o]", "-ar", "44100", f"{L}/final/{bt}/voice.wav"], check=True)
    total = t + tail
    sched[-1][2] = round(total - sched[-1][1], 3)
    for i in range(len(sched) - 1): sched[i][2] = round(sched[i + 1][1] - sched[i][1], 3)
    json.dump({"sched": sched, "fast": True}, open(f"{L}/final/{bt}/sched.json", "w"))
    print(bt, "total", round(total, 2), "shots", len(sched), "min shot", min(s[2] for s in sched))
