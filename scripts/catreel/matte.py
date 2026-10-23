# Lean whole-subject cut-out for the cat reel: the isnet-general-use model (cached in D:/u2net) run straight through
# onnxruntime in float32, one frame at a time, so it fits when the laptop is near its memory limit (rembg's own
# pipeline allocates float64 buffers per frame and failed). Same output contract as scripts/rajini/fgmatte.py:
#   python matte.py <in.mp4> <out.webm> "a-b,c-d"   frames outside the ranges are written fully transparent
import json, subprocess, sys
import numpy as np
import onnxruntime as ort
from PIL import Image

opts = ort.SessionOptions()
opts.intra_op_num_threads = 2
opts.enable_cpu_mem_arena = False
sess = ort.InferenceSession("D:/u2net/models/isnet-general-use/isnet-general-use.onnx", opts, providers=["CPUExecutionProvider"])
inp = sess.get_inputs()[0].name

def alpha(img: np.ndarray) -> np.ndarray:
    h, w = img.shape[:2]
    x = np.asarray(Image.fromarray(img).resize((1024, 1024), Image.BILINEAR), dtype=np.float32) / 255.0
    x = (x - 0.5) / 1.0
    x = x.transpose(2, 0, 1)[None]
    m = sess.run(None, {inp: x})[0][0, 0]
    m = (m - m.min()) / max(1e-6, m.max() - m.min())
    a = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).resize((w, h), Image.BILINEAR), dtype=np.float32)
    # firm up see-through interiors, keep soft edges (as fgmatte.py)
    return (np.clip((a - 40) / 160, 0, 1) * 255).astype(np.uint8)

src, out = sys.argv[1], sys.argv[2]
probe = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate", "-of", "json", src]))["streams"][0]
W, H, fps = probe["width"], probe["height"], probe["r_frame_rate"]
num, den = map(float, fps.split("/"))
rate = num / den
ranges = [tuple(map(float, r.split("-"))) for r in sys.argv[3].split(",")] if len(sys.argv) > 3 else [(0.0, 1e9)]
rd = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
wr = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{W}x{H}", "-r", fps, "-i", "-",
                       "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "5M", "-deadline", "good", "-cpu-used", "4", "-row-mt", "1", out], stdin=subprocess.PIPE)
zeros = np.zeros((H, W), np.uint8)
n = 0
while True:
    buf = rd.stdout.read(W * H * 3)
    if len(buf) < W * H * 3:
        break
    img = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
    t = n / rate
    a = alpha(img) if any(a0 <= t <= a1 for a0, a1 in ranges) else zeros
    wr.stdin.write(np.dstack([img, a]).tobytes())
    n += 1
    if n % 24 == 0:
        print(n, flush=True)
wr.stdin.close()
wr.wait()
print("done", n, "frames ->", out)
