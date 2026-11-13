#!/bin/bash
# Render the Kaleshwaram frame sheet: every look (or the listed ones) twice, keep the second frame of each (the
# scene has settled by then), tile them with numbers. Usage: kathavitu/scripts/kal-sheet.sh <name> [scale] [comma list of looks]
cd /d/Breeders
export TEMP=D:/render/.tmp-humans TMP=D:/render/.tmp-humans
N=$1; SC=${2:-0.5}; LIST=$3; OUT=D:/render/kal/$N; mkdir -p "$OUT"; rm -f "${OUT:?}"/*
bash kathavitu/scripts/kal-pub.sh
[ -z "$LIST" ] && LIST=$(python -c "import re;s=open('kathavitu/kaleshwaram/src/Look.tsx',encoding='utf8').read();a=s[s.index('export const LOOKS'):s.index('export const KAL_LOOKS')];print(','.join(str(i) for i in range(len(re.findall(r'\n  \{ kind:', a)))))")
DUP=$(python -c "print(','.join(x+','+x for x in '$LIST'.split(',')))"); CNT=$(python -c "print(len('$DUP'.split(',')))")
echo "{\"only\":[$DUP]}" > $OUT.props.json
npx remotion render kathavitu/kaleshwaram/src/entry.ts KalLook "$OUT" --sequence --image-format=jpeg --jpeg-quality=92 --public-dir=D:/render/kal/pubslim --scale=$SC --gl=angle --concurrency=1 --timeout=400000 --props=$OUT.props.json --frames=0-$((CNT-1)) > $OUT.log 2>&1
echo "exit $?"; sed 's/\x1b\[[0-9;]*m//g' $OUT.log | grep -a "Error\|error" | grep -av "404" | head -5
python - <<PY
import glob
from PIL import Image, ImageDraw, ImageFont
fs = sorted(glob.glob('$OUT/element-*.jpeg'), key=lambda f: int(f.split('element-')[1].split('.')[0]))[1::2]
ids = '$LIST'.split(','); n = len(fs); print(n, 'frames')
if n:
    w, h = 432, 768; cols = min(n, 6); rows = (n + cols - 1) // cols
    sheet = Image.new('RGB', (w * cols + 8 * (cols + 1), h * rows + 8 * (rows + 1)), '#101214')
    d = ImageDraw.Draw(sheet)
    try: font = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 26)
    except Exception: font = None
    for i, f in enumerate(fs):
        x = 8 + (i % cols) * (w + 8); y = 8 + (i // cols) * (h + 8)
        sheet.paste(Image.open(f).resize((w, h), Image.LANCZOS), (x, y))
        d.rectangle([x, y, x + 46, y + 38], fill='#FF5A1F'); d.text((x + 9, y + 4), str(int(ids[i]) + 1), fill='white', font=font)
    sheet.save('$OUT' + '_sheet.jpg', quality=90); print(sheet.size)
PY
