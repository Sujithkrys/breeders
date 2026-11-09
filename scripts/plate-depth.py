# plate-depth.py <image> <out.png>: nearness map (white = near) for a photo plate, used for camera parallax.
import sys
import numpy as np
import onnxruntime as ort
from PIL import Image, ImageFilter

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB')
W, H = im.size
s = 518 / min(W, H)
w, h = max(14, round(W * s / 14) * 14), max(14, round(H * s / 14) * 14)
x = np.asarray(im.resize((w, h), Image.BICUBIC), dtype=np.float32) / 255
x = ((x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]).astype(np.float32).transpose(2, 0, 1)[None]
so = ort.SessionOptions(); so.intra_op_num_threads = 2
sess = ort.InferenceSession('D:/models/depth/model.onnx', so, providers=['CPUExecutionProvider'])
d = sess.run(None, {sess.get_inputs()[0].name: x})[0].squeeze()
d = (d - d.min()) / (d.max() - d.min() + 1e-9)
g = Image.fromarray((d * 65535).astype(np.uint16)).resize((W, H), Image.BICUBIC)
g = Image.fromarray((np.asarray(g, dtype=np.float32) / 257).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))
g.save(out); print('depth', out, g.size)
