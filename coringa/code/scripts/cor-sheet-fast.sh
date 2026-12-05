#!/bin/bash
# Fast Coringa sheet: N parallel workers, each renders its share of look ids; a look is rendered twice only when its
# Scene differs from the previous id's (the first frame after a scene switch can show the previous scene).
# Usage: cor-sheet-fast.sh <name> <worker index> <workers> <ids comma list> [scale]
cd /d/Breeders
N=$1; K=$2; NW=$3; IDS=$4; SC=${5:-0.4}; OUT=D:/render/dow/$N/w$K
export TEMP=D:/render/.tmp-cor$K TMP=D:/render/.tmp-cor$K; mkdir -p "$TEMP" "$OUT"; rm -f "${OUT:?}"/*
python - "$IDS" "$K" "$NW" "$OUT" <<'PY'
import json, re, sys
ids, k, nw, out = sys.argv[1].split(","), int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
src = open("kathavitu/coringa/src/Real.tsx", encoding="utf-8").read()
scene = {m.group(1): m.group(2) for m in re.finditer(r'\{ id: "([^"]+)", Scene: (\w+)', src)}
mine = ids[k::nw]; seq, keep, prev = [], [], None
for i in mine:
    if scene.get(i) != prev: seq.append(i)      # a throwaway warm-up frame for a new scene
    seq.append(i); keep.append(len(seq) - 1); prev = scene.get(i)
json.dump({"ids": seq}, open(out + "/props.json", "w")); json.dump({"keep": keep, "ids": mine}, open(out + "/keep.json", "w"))
print(len(seq))
PY
CNT=$(python -c "import json;print(len(json.load(open('$OUT/props.json'))['ids']))")
npx remotion render kathavitu/dowleswaram/src/entry.ts DowLook "$OUT" --sequence --image-format=jpeg --jpeg-quality=90 --public-dir=D:/render/dow/pubslim --scale=$SC --gl=angle --concurrency=1 --timeout=600000 --props=$OUT/props.json --frames=0-$((CNT-1)) > $OUT.log 2>&1
python - "$OUT" <<'PY'
import json, os, sys, glob
out = sys.argv[1]; k = json.load(open(out + "/keep.json"))
fr = sorted(glob.glob(out + "/element-*.jpeg"), key=lambda f: int(f.split("element-")[1].split(".")[0]))
for j, i in zip(k["keep"], k["ids"]):
    if j < len(fr): os.replace(fr[j], out + "/../keep-" + i + ".jpg")
print("worker done", len(k["ids"]))
PY
