#!/bin/bash
# Single-take QA stills: kathavitu/scripts/bridge-take-check.sh <name> "<t1,t2,...>" [scale]  -> D:/render/dow/<name>_sheet.jpg
cd /d/Breeders
export TEMP=D:/render/.tmp-dow TMP=D:/render/.tmp-dow; mkdir -p D:/render/.tmp-dow D:/render/dow
N=$1; TS=$2; SC=${3:-0.3}; OUT=D:/render/dow/$N; LOCK=D:/render/dow/.lock
until mkdir "$LOCK" 2>/dev/null; do sleep 5; done
trap 'rmdir "$LOCK" 2>/dev/null' EXIT
mkdir -p "$OUT"; rm -f "${OUT:?}"/*
bash kathavitu/scripts/dow-pub.sh
python -c "import json;ts=[float(x) for x in '$TS'.split(',')];json.dump({'frames':[round(t*40) for t in ts for _ in (0,1)]},open('$OUT.props.json','w'))"
CNT=$(python -c "print(2*len('$TS'.split(',')))")
npx remotion render kathavitu/dowleswaram/src/entry.ts BridgeFilmCheck "$OUT" --sequence --image-format=jpeg --jpeg-quality=90 --public-dir=D:/render/dow/pubslim --scale=$SC --gl=angle --concurrency=1 --timeout=400000 --props=$OUT.props.json --frames=0-$((CNT-1)) > $OUT.log 2>&1
echo "exit $?"; sed 's/\x1b\[[0-9;]*m//g' $OUT.log | grep -a "Error\|error" | grep -av "404" | head -6
python - <<PY
import glob
from PIL import Image, ImageDraw, ImageFont
fs = sorted(glob.glob('$OUT/element-*.jpeg'), key=lambda f: int(f.split('element-')[1].split('.')[0]))[1::2]
ts = '$TS'.split(','); n = len(fs); print(n, 'frames')
if n:
    w, h = 324, 576; cols = min(n, 8); rows = (n + cols - 1) // cols
    sheet = Image.new('RGB', (w * cols + 6 * (cols + 1), h * rows + 6 * (rows + 1)), '#101214'); d = ImageDraw.Draw(sheet)
    font = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 22)
    for i, f in enumerate(fs):
        x, y = 6 + (i % cols) * (w + 6), 6 + (i // cols) * (h + 6)
        sheet.paste(Image.open(f).resize((w, h)), (x, y)); d.rectangle([x, y, x + 74, y + 30], fill='#FF5A1F'); d.text((x + 6, y + 3), ts[i] + 's', fill='white', font=font)
    sheet.save('$OUT' + '_sheet.jpg', quality=88); print('$OUT' + '_sheet.jpg', sheet.size)
PY
