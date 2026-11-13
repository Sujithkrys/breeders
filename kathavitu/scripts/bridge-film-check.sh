#!/bin/bash
# Render Dowleswaram look frames (each twice, the second kept: the first frame after a scene switch can still show the
# previous scene) and tile them into a numbered sheet. Only ONE render runs at a time on this laptop (one weak GPU, low
# RAM): a lock folder makes parallel callers wait their turn.
# Film QA stills. Usage: kathavitu/scripts/dow-film-check.sh <name> <comma list of cut indices (0-50)> [scale] [u, default 0.97 = shot end]
#   output: D:/render/dow/<name>/keep-<id>.jpg for each look, and D:/render/dow/<name>_sheet.jpg
cd /d/Breeders
export TEMP=D:/render/.tmp-dow TMP=D:/render/.tmp-dow; mkdir -p D:/render/.tmp-dow D:/render/dow
N=$1; IDS=$2; SC=${3:-0.5}; OUT=D:/render/dow/$N; LOCK=D:/render/dow/.lock
[ -z "$N" ] && { echo "usage: dow-look.sh <name> [ids] [scale]"; exit 1; }
[ -z "$IDS" ] && IDS=branches,railway,wells,sand,body,closing,hero
until mkdir "$LOCK" 2>/dev/null; do sleep 5; done
trap 'rmdir "$LOCK" 2>/dev/null' EXIT
mkdir -p "$OUT"; rm -f "${OUT:?}"/*
bash kathavitu/scripts/dow-pub.sh
python -c "import json;ids='$IDS'.split(',');json.dump({'shots':[int(i) for i in ids for _ in (0,1)],'u':float('${4:-0.97}')},open('$OUT.props.json','w'))"
CNT=$(python -c "print(2*len('$IDS'.split(',')))")
npx remotion render kathavitu/dowleswaram/src/entry.ts BridgeFilmCheck "$OUT" --sequence --image-format=jpeg --jpeg-quality=92 --public-dir=D:/render/dow/pubslim --scale=$SC --gl=angle --concurrency=1 --timeout=400000 --props=$OUT.props.json --frames=0-$((CNT-1)) > $OUT.log 2>&1
echo "exit $?"; sed 's/\x1b\[[0-9;]*m//g' $OUT.log | grep -a "Error\|error" | grep -av "404" | head -8
python - <<PY
import glob, shutil
from PIL import Image, ImageDraw, ImageFont
fs = sorted(glob.glob('$OUT/element-*.jpeg'), key=lambda f: int(f.split('element-')[1].split('.')[0]))[1::2]
ids = '$IDS'.split(','); n = len(fs); print(n, 'frames')
for i, f in enumerate(fs): shutil.copy(f, '$OUT/keep-f' + ids[i] + '.jpg')
if n:
    w, h = 432, 768; cols = min(n, 6); rows = (n + cols - 1) // cols
    sheet = Image.new('RGB', (w * cols + 8 * (cols + 1), h * rows + 8 * (rows + 1)), '#101214')
    d = ImageDraw.Draw(sheet)
    try: font = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 26)
    except Exception: font = None
    for i, f in enumerate(fs):
        x = 8 + (i % cols) * (w + 8); y = 8 + (i // cols) * (h + 8)
        sheet.paste(Image.open(f).resize((w, h), Image.LANCZOS), (x, y))
        d.rectangle([x, y, x + 46, y + 38], fill='#FF5A1F'); d.text((x + 9, y + 4), str(i + 1), fill='white', font=font)
    sheet.save('$OUT' + '_sheet.jpg', quality=90); print('$OUT' + '_sheet.jpg', sheet.size)
PY
rm -f "$OUT"/element-*.jpeg   # keep-*.jpg and the sheet are kept; duplicates go (D: is nearly full)
