# Cut-out of every cat frame (public/catreel/frames/cC_NNN.jpg) -> public/catreel/matte/cC_NNN.webp (RGBA), so any frame
# the lip sync picks can sit in front of a depth title (or only those in matte/needed.txt). isnet-general-use through onnxruntime in float32 (lean enough for
# this laptop near its memory limit). Skips frames already done, so it can be stopped and resumed.
import glob, os
import numpy as np
import onnxruntime as ort
from PIL import Image

ROOT = "D:/Breeders/public/catreel"
opts = ort.SessionOptions()
opts.intra_op_num_threads = 4
opts.enable_cpu_mem_arena = False
sess = ort.InferenceSession("D:/u2net/models/isnet-general-use/isnet-general-use.onnx", opts, providers=["CPUExecutionProvider"])
inp = sess.get_inputs()[0].name

# Only the frames listed in matte/needed.txt (the ones the depth scenes use), when that list exists.
need = f"{ROOT}/matte/needed.txt"
if os.path.exists(need):
    files = [f"{ROOT}/frames/{n.strip()}.jpg" for n in open(need) if n.strip()]
else:
    files = sorted(glob.glob(f"{ROOT}/frames/c*_*.jpg"))
done = 0
for f in files:
    out = f"{ROOT}/matte/" + os.path.basename(f).replace(".jpg", ".webp")
    if os.path.exists(out):
        continue
    img = Image.open(f).convert("RGB")
    w, h = img.size
    x = np.asarray(img.resize((1024, 1024), Image.BILINEAR), dtype=np.float32) / 255.0 - 0.5
    m = sess.run(None, {inp: x.transpose(2, 0, 1)[None]})[0][0, 0]
    m = (m - m.min()) / max(1e-6, m.max() - m.min())
    a = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).resize((w, h), Image.BILINEAR), dtype=np.float32)
    a = (np.clip((a - 40) / 160, 0, 1) * 255).astype(np.uint8)
    rgba = img.copy()
    rgba.putalpha(Image.fromarray(a))
    rgba.save(out, "WEBP", quality=88, method=4)
    done += 1
    if done % 40 == 0:
        print(done, flush=True)
print("done", done)
