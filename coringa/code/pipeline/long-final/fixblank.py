# Replace blank/half-loaded frames at shot starts (scene still loading) with the first good frame of that shot.
import json, glob, os, sys, statistics
from PIL import Image, ImageStat
R = 'D:/render/coringa/long/final'
def det(f): return ImageStat.Stat(Image.open(f).convert('L').resize((64, 36))).stddev[0]
def fix(b):
    sd = f'{R}/{b}/seq30g'; seq = sorted(glob.glob(sd + '/*.jpg'))
    s = json.load(open(f'{R}/{b}/sched115.json'))['sched']; n = 0
    for sid, st, du in s:
        a, e = int(round(st * 30)), min(len(seq), int(round((st + du) * 30)))
        if e - a < 12: continue
        ref = statistics.median(det(seq[i]) for i in range(a + 10, e, max(1, (e - a) // 8)))
        bad = [i for i in range(a, min(a + 24, e)) if det(seq[i]) < 0.55 * ref]
        if not bad: continue
        good = next(i for i in range(max(bad) + 1, e) if det(seq[i]) >= 0.8 * ref)
        for i in bad:
            os.remove(seq[i]); os.link(seq[good], seq[i]); n += 1
        print(b, sid, 'fixed frames', bad[0], '-', bad[-1], '-> frame', good)
    return n
for b in sys.argv[1:]: print(b, 'total fixed', fix(b))
