# Splits one PrabhasArchive still into layers for 2.5D animation:
#   fg/<id>.png    him cut out (rembg isnet-general-use, firmed alpha), full frame with transparency
#   plate/<id>.png the scene with him removed (OpenCV inpainting over a dilated mask, then a soft blur inside the
#                  hole so the fill reads like the shallow-focus background around it)
# Usage: python layers.py <still.png> <id>      (writes into D:/Breeders/public/prabhas/)
import os, sys
os.environ.setdefault("U2NET_HOME", "D:/u2net")
import cv2
import numpy as np
from PIL import Image
from rembg import new_session, remove

src, sid = sys.argv[1], sys.argv[2]
out = "D:/Breeders/public/prabhas"
os.makedirs(f"{out}/fg", exist_ok=True)
os.makedirs(f"{out}/plate", exist_ok=True)

img = np.array(Image.open(src).convert("RGB"))
a = np.array(remove(Image.fromarray(img), session=new_session("isnet-general-use"), only_mask=True, post_process_mask=False), dtype=np.float32)
alpha = (np.clip((a - 40) / (200 - 40), 0, 1) * 255).astype(np.uint8)
Image.fromarray(np.dstack([img, alpha])).save(f"{out}/fg/{sid}.png")

# the hole: everything he covers, grown so no edge halo survives
mask = (alpha > 8).astype(np.uint8) * 255
mask = cv2.dilate(mask, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (61, 61)))
# inpaint at half size (faster, smoother), then bring the fill back up
h, w = mask.shape
small = cv2.resize(img, (w // 2, h // 2), interpolation=cv2.INTER_AREA)
msmall = cv2.resize(mask, (w // 2, h // 2), interpolation=cv2.INTER_NEAREST)
fill = cv2.inpaint(cv2.cvtColor(small, cv2.COLOR_RGB2BGR), msmall, 25, cv2.INPAINT_TELEA)
fill = cv2.cvtColor(cv2.resize(fill, (w, h), interpolation=cv2.INTER_CUBIC), cv2.COLOR_BGR2RGB)
fill = cv2.GaussianBlur(fill, (0, 0), 18)
soft = cv2.GaussianBlur(mask, (0, 0), 20).astype(np.float32)[..., None] / 255
plate = (img * (1 - soft) + fill * soft).astype(np.uint8)
Image.fromarray(plate).save(f"{out}/plate/{sid}.png")
print("done", sid)
