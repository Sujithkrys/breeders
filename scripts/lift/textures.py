# Extracts the textures embedded in each Mixamo character FBX (public/lift/people/<who>-<skin>.fbx) and saves them
# small: public/lift/people/tex/<who>_<1001|1002>_<diffuse|normal>.<jpg|png>. Mixamo embeds 4096px PNGs, which this
# laptop's GPU cannot upload (they render black); people.tsx rebuilds the materials from these files instead.
# 1001 = the body sheet (skin, clothes, shoes), 1002 = hair and eyelashes (keeps alpha, so PNG).
import io, os, re, sys
from PIL import Image

ROOT = "D:/Breeders/public/lift/people"
SIZE = 1024
os.makedirs(f"{ROOT}/tex", exist_ok=True)
skins = sys.argv[1:] or ["josh-idle", "elizabeth-idle", "pete-idle", "lewis-walk", "megan-idle"]
SIG = b"\x89PNG\r\n\x1a\n"
for f in skins:
    who = f.split("-")[0]
    b = open(f"{ROOT}/{f}.fbx", "rb").read()
    names = [(m.start(), m.group().decode("latin1")) for m in re.finditer(rb"Ch\d\d_(100\d)_([A-Za-z]+)\.png", b)]
    i = 0
    while True:
        s = b.find(SIG, i)
        if s < 0:
            break
        e = b.find(b"IEND", s) + 8
        before = [n for o, n in names if o < s]
        i = e
        if not before:
            continue
        m = re.match(r"Ch\d\d_(100\d)_([A-Za-z]+)\.png", before[-1])
        sheet, kind = m.group(1), m.group(2).lower()
        if kind not in ("diffuse", "normal"):
            continue
        im = Image.open(io.BytesIO(b[s:e]))
        im.thumbnail((SIZE, SIZE), Image.LANCZOS)
        if sheet == "1002" and kind == "diffuse":
            im.convert("RGBA").save(f"{ROOT}/tex/{who}_{sheet}_{kind}.png")
        else:
            im.convert("RGB").save(f"{ROOT}/tex/{who}_{sheet}_{kind}.jpg", quality=90)
        print(who, sheet, kind, im.size)
