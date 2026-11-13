#!/bin/bash
# Storyboard of the Kaleshwaram film: one still per cut at its middle (or at the given seconds), rendered in one
# process (each time twice, the second kept: the first frame after a scene switch still shows the previous scene),
# tiled with cut numbers. Usage: kathavitu/scripts/kal-board.sh <name> [scale] ["seconds ..."]
cd /d/Breeders
export TEMP=D:/render/.tmp-humans TMP=D:/render/.tmp-humans
N=$1; SC=${2:-0.5}; TS=${3:-$(node kathavitu/scripts/kal-cuts.js mid)}; OUT=D:/render/kal/$N; mkdir -p "$OUT"; rm -f "${OUT:?}"/*
bash kathavitu/scripts/kal-pub.sh
python -c "import json;t='$TS'.split();json.dump({'at':[float(x) for x in t for _ in (0,1)]},open('$OUT.props.json','w'))"
CNT=$(python -c "print(2*len('$TS'.split()))")
npx remotion render kathavitu/kaleshwaram/src/entry.ts KalFilm "$OUT" --sequence --image-format=jpeg --jpeg-quality=90 --public-dir=D:/render/kal/pubslim --scale=$SC --gl=angle --concurrency=1 --timeout=400000 --props=$OUT.props.json --frames=0-$((CNT-1)) --muted > $OUT.log 2>&1
echo "exit $?"; sed 's/\x1b\[[0-9;]*m//g' $OUT.log | grep -a "Error\|error" | grep -av "404" | head -5
python - <<PY
import glob
from PIL import Image, ImageDraw, ImageFont
fs = sorted(glob.glob('$OUT/element-*.jpeg'), key=lambda f: int(f.split('element-')[1].split('.')[0]))[1::2]
ts = '$TS'.split(); n = len(fs); print(n, 'frames')
if n:
    w, h = 300, 533; cols = min(n, 8); rows = (n + cols - 1) // cols
    for part in range(0, rows, 3):
        chunk = fs[part * cols:(part + 3) * cols]; r = (len(chunk) + cols - 1) // cols
        sheet = Image.new('RGB', (w * cols + 6 * (cols + 1), h * r + 6 * (r + 1)), '#101214'); d = ImageDraw.Draw(sheet)
        try: font = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 22)
        except Exception: font = None
        for j, f in enumerate(chunk):
            i = part * cols + j; x = 6 + (j % cols) * (w + 6); y = 6 + (j // cols) * (h + 6)
            sheet.paste(Image.open(f).resize((w, h), Image.LANCZOS), (x, y))
            d.rectangle([x, y, x + 40, y + 32], fill='#FF5A1F'); d.text((x + 6, y + 4), str(i + 1), fill='white', font=font)
        sheet.save('$OUT' + f'_sheet{part // 3}.jpg', quality=88); print(sheet.size)
PY
