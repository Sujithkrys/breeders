# usage: python group_sheet.py <out.jpg> <id1,id2,...>
# Tiles the latest agent keep-<id>.jpg for each id (film order as given) into one numbered sheet.
import glob, os, re, sys
from PIL import Image, ImageDraw, ImageFont
out, ids = sys.argv[1], sys.argv[2].split(',')
best = {}
for f in glob.glob('D:/render/dow/*/keep-*.jpg'):
    d = os.path.basename(os.path.dirname(f))
    if not re.match(r'^(drw|dem|qry|ste|hro|sec|bld|riv|fin|tdy|dlt|fix|v14|mot)', d): continue
    i = os.path.basename(f)[5:-4]; m = os.path.getmtime(f)
    if i not in best or m > best[i][0]: best[i] = (m, f)
w, h = 540, 960; cols = min(len(ids), 5); pad = 10
rows = (len(ids) + cols - 1) // cols
S = Image.new('RGB', (cols * (w + pad) + pad, rows * (h + pad + 34) + pad), '#101214'); d = ImageDraw.Draw(S)
fb = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 26); fs = ImageFont.truetype('C:/Windows/Fonts/arial.ttf', 22)
miss = []
for k, i in enumerate(ids):
    x = pad + (k % cols) * (w + pad); y = pad + (k // cols) * (h + pad + 34)
    if i in best: S.paste(Image.open(best[i][1]).convert('RGB').resize((w, h), Image.LANCZOS), (x, y))
    else: d.rectangle([x, y, x + w, y + h], fill='#2A2D31'); miss.append(i)
    d.rectangle([x, y, x + 46, y + 36], fill='#FF5A1F'); d.text((x + 8, y + 4), str(k + 1), fill='white', font=fb)
    d.text((x + 4, y + h + 6), i, fill='#CCCCCC', font=fs)
S.save(out, quality=88); print(out, S.size, os.path.getsize(out) // 1024, 'KB', 'missing', miss)
