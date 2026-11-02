# Cut-outs of the baked, lip-synced cat (public/catreel/cat.mp4) for the output frames listed in
# public/catreel/matte/needed-out.txt (written by gen-data.py) -> public/catreel/matte/m_NNNNN.webp (RGBA, 720×1280).
# isnet-general-use through onnxruntime in float32 (~2 s a frame here). Skips frames already done, so it resumes.
import os
import cv2
import numpy as np
import onnxruntime as ort

ROOT = os.environ.get("CAT_ROOT", "D:/Breeders/public/catreel")   # CAT_ROOT=…/catreel2 for v2
opts = ort.SessionOptions()
# lean settings: the laptop is often near its memory limit (onnx "bad allocation" with 4 threads)
opts.intra_op_num_threads = int(os.environ.get("THREADS", "2"))
opts.enable_cpu_mem_arena = False
opts.enable_mem_pattern = False
opts.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_BASIC
sess = ort.InferenceSession("D:/u2net/models/isnet-general-use/isnet-general-use.onnx", opts, providers=["CPUExecutionProvider"])
inp = sess.get_inputs()[0].name
need = sorted(int(x) for x in open(f"{ROOT}/matte/needed-out.txt").read().split())
todo = {n for n in need if not os.path.exists(f"{ROOT}/matte/m_{n:05d}.webp")}
if "PART" in os.environ:                                   # PART=i/k: this process takes every k-th frame (parallel halves)
    pi, pk = map(int, os.environ["PART"].split("/"))
    todo = {n for n in todo if n % pk == pi}
print("to do", len(todo), "of", len(need), flush=True)
cap = cv2.VideoCapture(f"{ROOT}/cat.mp4")
n, done = 0, 0
while todo:
    ok, frame = cap.read()
    if not ok:
        break
    if n in todo:
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        h, w = rgb.shape[:2]
        x = cv2.resize(rgb, (1024, 1024), interpolation=cv2.INTER_LINEAR).astype(np.float32) / 255.0 - 0.5
        m = sess.run(None, {inp: x.transpose(2, 0, 1)[None]})[0][0, 0]
        m = (m - m.min()) / max(1e-6, m.max() - m.min())
        a = cv2.resize(m, (w, h), interpolation=cv2.INTER_LINEAR) * 255
        a = (np.clip((a - 40) / 160, 0, 1) * 255).astype(np.uint8)
        cv2.imwrite(f"{ROOT}/matte/m_{n:05d}.webp", np.dstack([frame, a]), [cv2.IMWRITE_WEBP_QUALITY, 88])
        cv2.imwrite(f"{ROOT}/matte/f_{n:05d}.jpg", frame, [cv2.IMWRITE_JPEG_QUALITY, 92])  # the plain frame, for freezes
        todo.discard(n)
        done += 1
        if done % 25 == 0:
            print(done, flush=True)
    n += 1
print("done", done)
