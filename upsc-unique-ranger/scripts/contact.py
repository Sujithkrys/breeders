"""Contact sheet: python3 -I scripts/contact.py <out.jpg> <cols> <thumb_w> <img...>  (label = file name)"""
import sys, os
from PIL import Image, ImageDraw, ImageFont
out, cols, tw = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); files = sys.argv[4:]
th = int(tw * 16 / 9); pad = 10; lab = 28
rows = (len(files) + cols - 1) // cols
sheet = Image.new("RGB", (cols * (tw + pad) + pad, rows * (th + lab + pad) + pad), (18, 18, 20))
d = ImageDraw.Draw(sheet)
try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 18)
except Exception: font = ImageFont.load_default()
for i, f in enumerate(files):
    r, c = divmod(i, cols); x = pad + c * (tw + pad); y = pad + r * (th + lab + pad)
    im = Image.open(f).convert("RGB").resize((tw, th)); sheet.paste(im, (x, y + lab))
    d.text((x + 4, y + 4), os.path.splitext(os.path.basename(f))[0], fill=(230, 230, 230), font=font)
sheet.save(out, quality=88)
