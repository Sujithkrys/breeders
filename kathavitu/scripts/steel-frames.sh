#!/bin/bash
# Render chosen frames of the steel sheet as half-size stills and tile them.
# Usage: kathavitu/scripts/steel-frames.sh <outname> [comma-separated shot indices]   (no list = all 24)
cd /d/Breeders
export TEMP=D:/render/.tmp-humans TMP=D:/render/.tmp-humans
N=$1; ONLY=$2; OUT=D:/render/steel/$N; mkdir -p $OUT; rm -f "${OUT:?}"/*
bash kathavitu/scripts/steel-pub.sh
if [ -n "$ONLY" ]; then CNT=$(echo $ONLY | tr ',' '\n' | wc -l); echo "{\"only\":[$ONLY]}" > $OUT.props.json; ARGS="--props=$OUT.props.json --frames=0-$((CNT-1))"; else ARGS=""; fi
npx remotion render kathavitu/steel/src/entry.ts ${COMP:-SteelFrames} $OUT --sequence --image-format=jpeg --public-dir=D:/render/steel/pubslim --scale=0.5 --gl=angle --concurrency=1 --timeout=300000 $ARGS > $OUT.log 2>&1
echo "exit $?"; sed 's/\x1b\[[0-9;]*m//g' $OUT.log | grep -a "Error\|error" | grep -av "404\|FBXLoader" | head -5
python - <<PY
import glob
from PIL import Image
fs = sorted(glob.glob('$OUT/*.jpeg')); n = len(fs); print(n, 'frames')
if n:
    w, h = 360, 640; cols = min(n, 6); rows = (n + cols - 1) // cols
    for part in range(0, rows, 2):
        chunk = fs[part * cols:(part + 2) * cols]; r = (len(chunk) + cols - 1) // cols
        sheet = Image.new('RGB', (w * cols, h * r), 'black')
        for i, f in enumerate(chunk): sheet.paste(Image.open(f).resize((w, h)), ((i % cols) * w, (i // cols) * h))
        sheet.save('$OUT' + f'_sheet{part // 2}.jpg', quality=88)
PY
