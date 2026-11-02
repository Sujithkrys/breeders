# Cut-outs of the cat from a (re-timed) clip, for the frames where big words pass behind it: frame N of the clip →
# <outdir>/NNNN.webp (RGBA, cropped to the 4:3 centre the edit shows, 1440×1080). isnet-general-use via onnxruntime,
# lean settings for this laptop; resumable (skips frames already done).
# Usage: python matte_clip.py <clip.mp4> <outdir> <from_s> <to_s> [<from_s> <to_s> ...]   (seconds of the clip itself)
import os, sys
import cv2
import numpy as np
import onnxruntime as ort

clip, out = sys.argv[1], sys.argv[2]
ranges = [(float(a), float(b)) for a, b in zip(sys.argv[3::2], sys.argv[4::2])]
os.makedirs(out, exist_ok=True)
o = ort.SessionOptions()
o.intra_op_num_threads = int(os.environ.get("THREADS", "2"))
o.enable_cpu_mem_arena = False
o.enable_mem_pattern = False
o.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_BASIC
s = ort.InferenceSession("D:/u2net/models/isnet-general-use/isnet-general-use.onnx", o, providers=["CPUExecutionProvider"])
inp = s.get_inputs()[0].name
cap = cv2.VideoCapture(clip)
fps = cap.get(cv2.CAP_PROP_FPS) or 24
n, done = 0, 0
while True:
    ok, f = cap.read()
    if not ok:
        break
    t = n / fps
    path = f"{out}/{n:04d}.webp"
    if any(a <= t <= b for a, b in ranges) and not os.path.exists(path):
        h, w = f.shape[:2]
        x0 = (w - h * 4 // 3) // 2
        f = f[:, x0:x0 + h * 4 // 3]                     # the 4:3 centre, as the edit shows it
        f = cv2.resize(f, (1440, 1080), interpolation=cv2.INTER_AREA)
        x = cv2.resize(cv2.cvtColor(f, cv2.COLOR_BGR2RGB), (1024, 1024)).astype(np.float32) / 255.0 - 0.5
        m = s.run(None, {inp: x.transpose(2, 0, 1)[None]})[0][0, 0]
        m = (m - m.min()) / max(1e-6, m.max() - m.min())
        a = (np.clip((cv2.resize(m, (1440, 1080)) * 255 - 40) / 160, 0, 1) * 255).astype(np.uint8)
        cv2.imwrite(path, np.dstack([f, a]), [cv2.IMWRITE_WEBP_QUALITY, 90])
        done += 1
    n += 1
print(os.path.basename(clip), "cut-outs written:", done)
