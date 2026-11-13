#!/bin/bash
# Motion audit: every look at its own moment and one second later, camera locked; prints how much of the picture
# changes per shot (only the action moves). Usage: kathavitu/scripts/dow-motion-audit.sh <name> <props.json>
cd /d/Breeders
export TEMP=D:/render/.tmp-dow TMP=D:/render/.tmp-dow
N=$1; OUT=D:/render/dow/$N; LOCK=D:/render/dow/.lock
until mkdir "$LOCK" 2>/dev/null; do sleep 5; done; trap 'rmdir "$LOCK" 2>/dev/null' EXIT
mkdir -p "$OUT"; rm -f "${OUT:?}"/*
bash kathavitu/scripts/dow-pub.sh
CNT=$(python -c "import json;print(len(json.load(open('$2'))['ids']))")
npx remotion render kathavitu/dowleswaram/src/entry.ts DowLook "$OUT" --sequence --image-format=jpeg --jpeg-quality=90 --public-dir=D:/render/dow/pubslim --scale=0.25 --gl=angle --concurrency=1 --timeout=400000 --props=$2 --frames=0-$((CNT-1)) > $OUT.log 2>&1
echo "exit $?"
python - "$OUT" "$2" <<'PY'
import glob, json, sys
from PIL import Image, ImageChops
out, props = sys.argv[1], json.load(open(sys.argv[2]))
fs = sorted(glob.glob(out + '/element-*.jpeg'), key=lambda f: int(f.split('element-')[1].split('.')[0]))
ids = props['ids'][::4]
for k, i in enumerate(ids):
    a, b = Image.open(fs[4 * k + 1]).convert('L'), Image.open(fs[4 * k + 3]).convert('L')
    w, h = a.size
    box = (0, int(h * 0.2), w, int(h * 0.58))              # the picture between the label/tags band and the caption
    box2 = (0, int(h * 0.72), w, int(h * 0.95))            # and below the caption
    ch = 0; tot = 0
    for bx in (box, box2):
        d = ImageChops.difference(a.crop(bx), b.crop(bx)); px = d.getdata(); ch += sum(1 for v in px if v > 10); tot += len(px)
    print(f"{k+1:2d} {i:16s} {100 * ch / tot:5.1f}% changed")
PY
