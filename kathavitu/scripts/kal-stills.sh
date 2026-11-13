#!/bin/bash
# Check stills of the Kaleshwaram film at given seconds, half size, tiled into one sheet.
# Usage: kathavitu/scripts/steel-stills.sh <name> "<seconds seconds ...>"
cd /d/Breeders
export TEMP=D:/render/.tmp-humans TMP=D:/render/.tmp-humans
N=$1; OUT=D:/render/kal/$N; mkdir -p $OUT; rm -f "${OUT:?}"/*
bash kathavitu/scripts/kal-pub.sh
for S in $2; do
  F=$(python -c "print(round($S*30))")
  npx remotion still kathavitu/kaleshwaram/src/entry.ts KalFilm $OUT/$(printf %06.2f $S).jpeg --frame=$F --image-format=jpeg --public-dir=D:/render/kal/pubslim --scale=0.5 --gl=angle --timeout=300000 > $OUT.log 2>&1 || { echo "FAIL $S"; sed 's/\x1b\[[0-9;]*m//g' $OUT.log | grep -a -i "error" | grep -av "404\|FBXLoader" | head -4; }
done
python - <<PY
import glob
from PIL import Image
fs = sorted(glob.glob('$OUT/*.jpeg')); n = len(fs); print(n, 'stills')
if n:
    w, h = 360, 640; cols = min(n, 6); rows = (n + cols - 1) // cols
    for part in range(0, rows, 2):
        chunk = fs[part * cols:(part + 2) * cols]; r = (len(chunk) + cols - 1) // cols
        sheet = Image.new('RGB', (w * cols, h * r), 'black')
        for i, f in enumerate(chunk): sheet.paste(Image.open(f).resize((w, h)), ((i % cols) * w, (i // cols) * h))
        sheet.save('$OUT' + f'_sheet{part // 2}.jpg', quality=88)
PY
