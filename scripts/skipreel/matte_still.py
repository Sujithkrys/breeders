# Cut-out of a still (the cat in front, everything else transparent) so kinetic words can pass behind it.
# isnet-general-use through onnxruntime (lean settings for this laptop). Usage: python matte_still.py <in.png> <out.png>
import sys
import cv2
import numpy as np
import onnxruntime as ort

src, out = sys.argv[1], sys.argv[2]
o = ort.SessionOptions()
o.intra_op_num_threads = 2
o.enable_cpu_mem_arena = False
o.enable_mem_pattern = False
s = ort.InferenceSession("D:/u2net/models/isnet-general-use/isnet-general-use.onnx", o, providers=["CPUExecutionProvider"])
img = cv2.imread(src)
h, w = img.shape[:2]
x = cv2.resize(cv2.cvtColor(img, cv2.COLOR_BGR2RGB), (1024, 1024)).astype(np.float32) / 255.0 - 0.5
m = s.run(None, {s.get_inputs()[0].name: x.transpose(2, 0, 1)[None]})[0][0, 0]
m = (m - m.min()) / max(1e-6, m.max() - m.min())
a = (np.clip((cv2.resize(m, (w, h)) * 255 - 40) / 160, 0, 1) * 255).astype(np.uint8)
cv2.imwrite(out, np.dstack([img, a]))
print("wrote", out)
