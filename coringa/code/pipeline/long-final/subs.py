# Subtitle timeline per batch, from the shot schedule (1.15x) + each look's LCaps sub text in Real.tsx / LongOpen.tsx.
# Consecutive shots with the same line become one interval (no blink at a cut). Map shots carry their caption baked in.
import json, re
SRC = open("D:/Breeders/kathavitu/coringa/src/Real.tsx", encoding="utf-8").read()
OPEN = open("D:/Breeders/kathavitu/coringa/src/LongOpen.tsx", encoding="utf-8").read()
STARTS = [m.start() for m in re.finditer(r'\n  (\{ id: "|wideOf\(|fw\()', SRC)]
def sub_of(sid):
    if sid.startswith("map-"): return None
    m = re.search(r'\{ id: "' + re.escape(sid) + r'"[^\n]*?sub: "([^"]*)"', OPEN)
    if m and sid in ("lv-port", "lv-today", "lv-surge"): return m.group(1)
    i = SRC.find(f'"{sid}"')
    assert i > 0, sid
    nxt = min([p for p in STARTS if p > i] + [len(SRC)])
    seg = SRC[i:nxt]
    m = re.search(r'<LCaps[^>]*?sub="([^"]*)"', seg)
    return m.group(1) if m else None
def timeline(b):
    s = json.load(open(f"D:/render/coringa/long/final/{b}/sched115.json"))["sched"]
    out = []
    for sid, st, d in s:
        t = sub_of(sid)
        if t and out and out[-1][2] == t and abs(out[-1][1] - st) < 0.05: out[-1][1] = round(st + d, 3)
        elif t: out.append([round(st, 3), round(st + d, 3), t])
    return out
if __name__ == "__main__":
    allsubs = []
    for b in ["b1", "b2", "b3", "b4"]:
        tl = timeline(b); json.dump(tl, open(f"D:/render/coringa/long/final/{b}/subs.json", "w", encoding="utf-8"), ensure_ascii=False)
        for _, _, t in tl:
            if t not in allsubs: allsubs.append(t)
        print(b, len(tl), "lines")
    json.dump({"subs": allsubs}, open("D:/render/coringa/long/final/subsheet.json", "w", encoding="utf-8"), ensure_ascii=False)
    print("unique", len(allsubs))
